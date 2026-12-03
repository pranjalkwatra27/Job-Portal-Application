/**
 * Pathlit End-to-End Automated Verification Test Suite
 * Covers:
 *  1. Candidate registration & authentication
 *  2. Recruiter & Admin authentication
 *  3. Job creation with micro-challenge
 *  4. Application submission with challenge results
 *  5. Duplicate application handling (code 11000 -> 409 friendly message)
 *  6. FSM Stage transitions (valid vs invalid transition rejection)
 *  7. Multer resume upload (valid PDF, wrong file type rejection, oversize rejection)
 *  8. IDOR-safe resume streaming (authorized stream vs unauthorized 403)
 *  9. Admin telemetry aggregations and CSV data export
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api';

const results = [];

const logTest = (name, passed, details = '') => {
  results.push({ name, passed, details });
  const icon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${icon}: ${name} ${details ? `(${details})` : ''}`);
};

const runSuite = async () => {
  console.log('====================================================');
  console.log('🧪 RUNNING PATHLIT END-TO-END VERIFICATION SUITE');
  console.log(`Target API: ${BASE_URL}`);
  console.log('====================================================\n');

  try {
    // 1. Health check
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    logTest('API Health Check', healthRes.status === 200 && healthData.status === 'online');

    // 2. Candidate Registration
    const testCandidateEmail = `cand.test.${Date.now()}@example.com`;
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Automated Test Candidate',
        email: testCandidateEmail,
        password: 'Password123!',
        role: 'candidate',
      }),
    });
    const regData = await regRes.json();
    const candidateToken = regData.token;
    logTest('Candidate Registration (POST /auth/register)', regRes.status === 201 && Boolean(candidateToken));

    // 3. Recruiter Login
    const recLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ruplaimangla.9842@gmail.com',
        password: '123456',
      }),
    });
    const recLoginData = await recLoginRes.json();
    const recruiterToken = recLoginData.token;
    logTest('Recruiter Login (POST /auth/login)', recLoginRes.status === 200 && Boolean(recruiterToken));

    // 4. Admin Login
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'pranjal.kwatra@gmail.com',
        password: '123456',
      }),
    });
    const adminLoginData = await adminLoginRes.json();
    const adminToken = adminLoginData.token;
    logTest('Admin Login (POST /auth/login)', adminLoginRes.status === 200 && Boolean(adminToken));

    // 5. Create Job Opening (Recruiter)
    const jobRes = await fetch(`${BASE_URL}/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterToken}`,
      },
      body: JSON.stringify({
        title: `Cloud Systems Architect ${Date.now()}`,
        role: 'Cloud Architect',
        department: 'Infrastructure',
        location: 'Bangalore, India (Hybrid)',
        workMode: 'Hybrid',
        minExp: 4,
        maxExp: 8,
        ctcRange: { min: 28, max: 42, currency: 'INR', isPublic: true },
        slaDays: 7,
        skills: ['Node.js', 'React', 'MongoDB', 'AWS', 'Docker'],
        description: 'Design distributed stream-processing architecture.',
        challenge: {
          enabled: true,
          title: 'Event Loop & Indexing Micro-Challenge',
          timeLimitMinutes: 20,
          passPercentage: 60,
          questions: [
            {
              id: 'q1',
              prompt: 'Which phase of the event loop executes setImmediate?',
              options: ['Timers', 'Poll', 'Check', 'Close'],
              correctOption: 2,
              points: 10,
            },
          ],
        },
      }),
    });
    const jobData = await jobRes.json();
    const createdJobId = jobData.job?._id;
    logTest('Job Creation with Challenge (POST /jobs)', jobRes.status === 201 && Boolean(createdJobId));

    // 6. Upload Valid PDF Resume (Candidate)
    const dummyPdfContent = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n164\n%%EOF`;
    const pdfBlob = new Blob([dummyPdfContent], { type: 'application/pdf' });
    const formData = new FormData();
    formData.append('resume', pdfBlob, 'candidate_resume.pdf');

    const resumeUploadRes = await fetch(`${BASE_URL}/profile/resume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${candidateToken}`,
      },
      body: formData,
    });
    const resumeUploadData = await resumeUploadRes.json();
    logTest('Valid PDF Resume Upload (POST /profile/resume)', resumeUploadRes.status === 201 && resumeUploadData.success);

    // 7. Multer Wrong File Type Rejection
    const txtBlob = new Blob(['Plain text document pretending to be resume'], { type: 'text/plain' });
    const badFormData = new FormData();
    badFormData.append('resume', txtBlob, 'invalid_resume.txt');

    const badUploadRes = await fetch(`${BASE_URL}/profile/resume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${candidateToken}`,
      },
      body: badFormData,
    });
    const badUploadData = await badUploadRes.json();
    logTest(
      'Multer Wrong File Type Rejection (.txt)',
      badUploadRes.status === 400 && badUploadData.message.includes('PDF'),
      `Status ${badUploadRes.status}`
    );

    // 7b. Multer File Too Large Rejection (> 5 MB)
    const largeBuffer = new Uint8Array(5.5 * 1024 * 1024);
    const header = new TextEncoder().encode('%PDF-1.4\n');
    largeBuffer.set(header, 0);
    const largeBlob = new Blob([largeBuffer], { type: 'application/pdf' });
    const largeFormData = new FormData();
    largeFormData.append('resume', largeBlob, 'oversized.pdf');

    const largeUploadRes = await fetch(`${BASE_URL}/profile/resume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${candidateToken}`,
      },
      body: largeFormData,
    });
    const largeUploadData = await largeUploadRes.json();
    logTest(
      'Multer File Too Large (>5MB) Rejection (LIMIT_FILE_SIZE)',
      largeUploadRes.status === 400 && largeUploadData.message.includes('5 MB'),
      `Status ${largeUploadRes.status}: "${largeUploadData.message}"`
    );

    // 8. Apply to Job (Candidate)
    const applyRes = await fetch(`${BASE_URL}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`,
      },
      body: JSON.stringify({
        jobId: createdJobId,
        coverNote: 'Excited about stream processing and distributed databases.',
        challengeAnswers: [{ questionId: 'q1', selectedOption: 2 }],
        timeTakenMinutes: 12,
      }),
    });
    const applyData = await applyRes.json();
    const applicationId = applyData.application?._id;
    logTest('Job Application with Challenge (POST /applications)', applyRes.status === 201 && Boolean(applicationId));

    // 9. Duplicate Apply Prevention (11000 Compound Index check)
    const dupRes = await fetch(`${BASE_URL}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`,
      },
      body: JSON.stringify({
        jobId: createdJobId,
        coverNote: 'Trying to apply a second time.',
      }),
    });
    const dupData = await dupRes.json();
    logTest(
      'Duplicate Application Prevention (Code 11000 -> 409 Conflict)',
      dupRes.status === 409 && dupData.message.includes('already applied'),
      `Status ${dupRes.status}: "${dupData.message}"`
    );

    // 10. Valid FSM Stage Transition (Recruiter: applied -> shortlisted)
    const validTransRes = await fetch(`${BASE_URL}/applications/${applicationId}/stage`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterToken}`,
      },
      body: JSON.stringify({
        stage: 'shortlisted',
        note: 'Micro-challenge score passed 100%. Moving to shortlist.',
      }),
    });
    const validTransData = await validTransRes.json();
    logTest('Valid FSM Stage Transition (applied -> shortlisted)', validTransRes.status === 200 && validTransData.application?.stage === 'shortlisted');

    // 11. Invalid FSM Stage Transition Rejection (shortlisted -> invalid state e.g. applied)
    const invalidTransRes = await fetch(`${BASE_URL}/applications/${applicationId}/stage`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterToken}`,
      },
      body: JSON.stringify({
        stage: 'applied',
        note: 'Attempting backward transition',
      }),
    });
    logTest(
      'Invalid FSM Transition Rejection (FSM boundary)',
      invalidTransRes.status === 400,
      `Status ${invalidTransRes.status}`
    );

    // 12. IDOR-Protected Resume Stream (Authorized Recruiter)
    const authStreamRes = await fetch(`${BASE_URL}/applications/${applicationId}/resume`, {
      headers: {
        Authorization: `Bearer ${recruiterToken}`,
      },
    });
    logTest(
      'Authorized Resume Stream (GET /applications/:id/resume)',
      authStreamRes.status === 200 && authStreamRes.headers.get('content-type') === 'application/pdf'
    );

    // 13. IDOR-Protected Resume Stream (Unauthorized User / Another Candidate)
    const anotherCandRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Unauthorized Candidate',
        email: `unauth.${Date.now()}@example.com`,
        password: 'Password123!',
        role: 'candidate',
      }),
    });
    const anotherCandData = await anotherCandRes.json();
    const unauthorizedToken = anotherCandData.token;

    const unauthStreamRes = await fetch(`${BASE_URL}/applications/${applicationId}/resume`, {
      headers: {
        Authorization: `Bearer ${unauthorizedToken}`,
      },
    });
    logTest(
      'IDOR Attack Blocked (Unauthorized user accessing resume)',
      unauthStreamRes.status === 403,
      `Blocked with Status ${unauthStreamRes.status} Forbidden`
    );

    // 14. Admin Telemetry & Aggregation Funnel
    const telemetryRes = await fetch(`${BASE_URL}/admin/telemetry`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    const telemetryData = await telemetryRes.json();
    logTest(
      'Admin Telemetry & Ghosting Rate ($facet Aggregation)',
      telemetryRes.status === 200 && telemetryData.success && telemetryData.telemetry?.ghostingRate !== undefined
    );

    // 15. Admin Authenticated CSV Export
    const csvRes = await fetch(`${BASE_URL}/admin/export/users.csv`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });
    const csvContent = await csvRes.text();
    logTest(
      'Admin Authenticated CSV Export (GET /admin/export/users.csv)',
      csvRes.status === 200 && csvContent.includes('ID,Name,Email')
    );

    console.log('\n====================================================');
    const passedCount = results.filter((r) => r.passed).length;
    console.log(`🏁 TEST RESULTS: ${passedCount}/${results.length} PASSED`);
    console.log('====================================================');

    if (passedCount === results.length) {
      console.log('🎉 ALL INTEGRATION TESTS PASSED WITHOUT ERRORS!');
      process.exit(0);
    } else {
      console.error('⚠️ SOME TESTS FAILED. Review logs above.');
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Test suite fatal failure:', err);
    process.exit(1);
  }
};

runSuite();
