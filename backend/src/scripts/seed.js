import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import { User } from '../models/User.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { RESUME_UPLOAD_PATH } from '../utils/fileHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedDatabase = async () => {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pathlit_db';
    console.log(`[Pathlit Seed] Connecting to MongoDB at ${uri}...`);
    await mongoose.connect(uri);

    console.log('[Pathlit Seed] Resetting collections...');
    await User.deleteMany({});
    await CandidateProfile.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});

    if (!fs.existsSync(RESUME_UPLOAD_PATH)) {
      fs.mkdirSync(RESUME_UPLOAD_PATH, { recursive: true });
    }
    const sampleResumeFilename = 'resume-ayushi-verified.pdf';
    const sampleResumePath = path.join(RESUME_UPLOAD_PATH, sampleResumeFilename);
    if (!fs.existsSync(sampleResumePath)) {
      fs.writeFileSync(
        sampleResumePath,
        '%PDF-1.4\n1 0 obj\n<< /Title (Ayushi Pathlit Verified Resume) /Author (Ayushi) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF'
      );
    }

    const defaultPassword = await User.hashPassword('123456');

    console.log('[Pathlit Seed] Creating primary evaluator personas (password: 123456)...');

    const adminUser = await User.create({
      name: 'Pranjal (Platform Admin)',
      email: 'pranjal.kwatra@gmail.com',
      username: 'pranjal',
      passwordHash: defaultPassword,
      role: 'admin',
      onboardingCompleted: true,
    });

    const recruiter1 = await User.create({
      name: 'Rupali (Lead Recruiter)',
      email: 'ruplaimangla.9842@gmail.com',
      username: 'rupali',
      passwordHash: defaultPassword,
      role: 'recruiter',
      company: {
        name: 'Stripe & TechVentures',
        website: 'https://stripe.com',
        location: 'Bangalore, India (Hybrid)',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&h=100&fit=crop&q=80',
        bio: 'Leading hiring across modern distributed systems, cloud infrastructure, and fintech.',
        responsivenessScore: 99,
        isLightsOn: true,
      },
      onboardingCompleted: true,
    });

    const recruiter2 = await User.create({
      name: 'Sarah Jenkins',
      email: 'sarah.recruiter@linear.demo',
      username: 'sarahj',
      passwordHash: defaultPassword,
      role: 'recruiter',
      company: {
        name: 'Linear Labs',
        website: 'https://linear.app',
        location: 'Remote',
        logoUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=100&h=100&fit=crop&q=80',
        bio: 'Linear is the issue tracker modern software teams love.',
        responsivenessScore: 96,
        isLightsOn: true,
      },
      onboardingCompleted: true,
    });

    const recruiter3 = await User.create({
      name: 'Marcus Bell',
      email: 'marcus.recruiter@vercel.demo',
      username: 'marcusb',
      passwordHash: defaultPassword,
      role: 'recruiter',
      company: {
        name: 'Vercel Infrastructure',
        website: 'https://vercel.com',
        location: 'Bangalore & Remote',
        logoUrl: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=100&h=100&fit=crop&q=80',
        bio: 'Frontend cloud platform powering Next.js and high-scale edge compute.',
        responsivenessScore: 94,
        isLightsOn: true,
      },
      onboardingCompleted: true,
    });

    const candidateDavid = await User.create({
      name: 'Ayushi',
      email: 'ayushi0190.becse24@chitkara.edu.in',
      username: 'ayushi',
      passwordHash: defaultPassword,
      role: 'candidate',
      onboardingCompleted: true,
    });

    const candidateNames = [
      { name: 'David Chen', email: 'david.candidate@gmail.demo', username: 'davidchen' },
      { name: 'Priya Sharma', email: 'priya.sharma@gmail.demo', username: 'priyasharma' },
      { name: 'Alex Rivera', email: 'alex.rivera@tech.demo', username: 'alexrivera' },
      { name: 'Ananya Roy', email: 'ananya.roy@dev.demo', username: 'ananyaroy' },
      { name: 'James Wilson', email: 'james.wilson@cloud.demo', username: 'jameswilson' },
      { name: 'Kavita Patel', email: 'kavita.patel@fullstack.demo', username: 'kavitap' },
      { name: 'Liam Vance', email: 'liam.vance@systems.demo', username: 'liamv' },
      { name: 'Rohan Mehra', email: 'rohan.mehra@node.demo', username: 'rohanm' },
    ];

    const extraCandidates = [];
    for (const cand of candidateNames) {
      const u = await User.create({
        name: cand.name,
        email: cand.email,
        username: cand.username,
        passwordHash: defaultPassword,
        role: 'candidate',
        onboardingCompleted: true,
      });
      extraCandidates.push(u);
    }

    console.log('[Pathlit Seed] Initializing Candidate Dossiers with Signal Scores...');

    const davidProfile = await CandidateProfile.create({
      userId: candidateDavid._id,
      headline: 'Full-Stack Distributed Systems Engineer | Node.js, React & MongoDB',
      bio: 'Senior engineer focused on building resilient high-throughput backend APIs, microservices, and sleek React user interfaces.',
      phone: '+91 98765 43210',
      location: 'Bangalore, India',
      skills: ['Node.js', 'React', 'MongoDB', 'Express', 'TypeScript', 'Docker', 'Redis', 'Tailwind CSS'],
      experienceYears: 4,
      expectedCtc: 24,
      currentCtc: 18,
      noticePeriod: '30 Days',
      portfolioLinks: {
        github: 'https://github.com/davidchen-demo',
        linkedin: 'https://linkedin.com/in/davidchen-demo',
        portfolio: 'https://davidchen.dev',
      },
      education: [
        {
          institution: 'National Institute of Technology',
          degree: 'B.Tech in Computer Science & Engineering',
          fieldOfStudy: 'Distributed Systems',
          startYear: 2018,
          endYear: 2022,
          grade: '8.9 CGPA',
        },
      ],
      experience: [
        {
          company: 'HyperScale Technologies',
          role: 'Full Stack Engineer',
          location: 'Bangalore',
          startDate: '2022-06',
          endDate: '',
          current: true,
          description: 'Engineered high-scale event ingestion pipeline processing 40M requests/day with sub-50ms latency.',
        },
      ],
      resumes: [
        {
          filename: sampleResumeFilename,
          originalName: 'David_Chen_Senior_FullStack_Resume.pdf',
          url: `/api/profile/resume`,
          size: 142850,
          mimeType: 'application/pdf',
          uploadedAt: new Date(),
        },
      ],
      verifiedSkills: [
        {
          skill: 'Node.js',
          verifiedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          sourceJobTitle: 'Backend Architecture Micro-Challenge',
          score: 95,
        },
        {
          skill: 'React',
          verifiedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          sourceJobTitle: 'React Concurrent & State Micro-Challenge',
          score: 90,
        },
        {
          skill: 'MongoDB',
          verifiedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          sourceJobTitle: 'Database Aggregation & Indexing Challenge',
          score: 88,
        },
      ],
      careerJournal: [
        {
          id: 'journal-1',
          company: 'Fintech Unicorn',
          role: 'Senior Backend Engineer',
          stageReached: 'interview',
          outcome: 'rejection',
          reflection: 'Tripped up on Raft consensus algorithm corner cases during the round 3 system design interview.',
          learnings: ['Review Raft leader election edge cases', 'Practice designing distributed write-ahead logs'],
          loggedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        },
        {
          id: 'journal-2',
          company: 'CloudScale AI',
          role: 'Full Stack Platform Lead',
          stageReached: 'offered',
          outcome: 'offer',
          reflection: 'Showcasing real GitHub open-source code and benchmark charts was the deciding factor for the CTO.',
          learnings: ['Quantifiable performance wins resonate far more than resume bullet points'],
          loggedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      ],
      isPublic: true,
      showResumePublicly: true,
    });

    davidProfile.calculateSignalScore();
    await davidProfile.save();

    for (const cand of extraCandidates) {
      await CandidateProfile.create({
        userId: cand._id,
        headline: `${cand.name} | Modern Web & Systems Developer`,
        bio: 'Passionate about transparent engineering benchmarks and building fast, accessible web applications.',
        location: 'India (Remote / Hybrid)',
        skills: ['React', 'Node.js', 'TypeScript', 'Docker', 'PostgreSQL', 'Tailwind CSS'],
        experienceYears: Math.floor(2 + Math.random() * 5),
        expectedCtc: 15 + Math.floor(Math.random() * 15),
        isPublic: true,
      });
    }

    console.log('[Pathlit Seed] Seeding 25 Real-World Job Openings from Dataset...');

    const datasetJobs = [
      {
        title: 'Frontend Intern (React / Next.js)',
        role: 'Frontend Intern',
        department: 'Engineering',
        companyName: 'TrueFoundry',
        location: 'Bengaluru, Karnataka',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 4, max: 8, currency: 'INR', isPublic: true },
        skills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Next.js', 'REST APIs', 'Git'],
        description: 'Build responsive user interfaces, develop reusable components, integrate APIs, fix UI bugs and collaborate with product and design teams.',
        requirements: ['Fresher / Internship', 'Strong fundamentals in React.js, Next.js, HTML, CSS, and JavaScript', 'Familiarity with REST APIs and Git'],
        responsibilities: ['Build responsive user interfaces', 'Develop reusable components', 'Integrate APIs and fix UI bugs'],
      },
      {
        title: 'Software Engineer (UI) – Winter Intern',
        role: 'Software Engineer (UI)',
        department: 'Frontend Engineering',
        companyName: 'Rubrik',
        location: 'Bengaluru, Karnataka',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 6, max: 12, currency: 'INR', isPublic: true },
        skills: ['TypeScript', 'React', 'GraphQL', 'JavaScript', 'UI Development'],
        description: 'Develop UI infrastructure, improve visualization and design libraries, build reusable interfaces and optimize frontend performance.',
        requirements: ['Internship / Fresher', 'Hands-on experience with TypeScript, React, and GraphQL', 'Strong interest in UI performance and design libraries'],
        responsibilities: ['Develop UI infrastructure', 'Improve visualization and design libraries', 'Optimize frontend performance'],
      },
      {
        title: 'Junior Full Stack Engineer – ETS',
        role: 'Junior Full Stack Engineer',
        department: 'Engineering',
        companyName: 'Apple',
        location: 'Hyderabad, Telangana',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 2,
        ctcRange: { min: 14, max: 24, currency: 'INR', isPublic: true },
        skills: ['JavaScript', 'React', 'Backend Development', 'APIs', 'Databases', 'Software Engineering'],
        description: 'Develop and maintain full-stack applications, build frontend components, integrate backend services and troubleshoot software issues.',
        requirements: ['0-2 years experience', 'Proficiency in JavaScript, React, backend APIs, and databases', 'Strong software engineering fundamentals'],
        responsibilities: ['Develop and maintain full-stack applications', 'Build frontend components and integrate backend services', 'Troubleshoot software issues'],
      },
      {
        title: 'Software Development Engineer I / Data Scientist Intern',
        role: 'SDE I / Data Scientist Intern',
        department: 'Engineering & Data Science',
        companyName: 'Amazon',
        location: 'Bengaluru / Hyderabad',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 12, max: 22, currency: 'INR', isPublic: true },
        skills: ['Java', 'Python', 'C++', 'DSA', 'OOP', 'SQL', 'Problem-Solving'],
        description: 'Design, develop, test and maintain scalable software services. The internship track involves data analysis, experimentation and machine learning.',
        requirements: ['Fresher / Internship', 'Strong knowledge of DSA, OOP, SQL, and Java/Python/C++', 'Analytical problem-solving skills'],
        responsibilities: ['Design, develop, test and maintain scalable software services', 'Perform data analysis, experimentation, and machine learning'],
      },
      {
        title: 'Software Engineer (Freshers)',
        role: 'Software Engineer',
        department: 'Cloud & Networking',
        companyName: 'Cisco',
        location: 'Hyderabad, Telangana',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 10, max: 18, currency: 'INR', isPublic: true },
        skills: ['C', 'C++', 'Java', 'Python', 'DSA', 'Networking', 'Linux', 'Debugging'],
        description: 'Develop and test software components, troubleshoot technical issues and contribute to networking or cloud-related products.',
        requirements: ['Fresher', 'Knowledge of C/C++/Java/Python and DSA', 'Understanding of networking fundamentals and Linux'],
        responsibilities: ['Develop and test software components', 'Troubleshoot technical issues', 'Contribute to networking and cloud products'],
      },
      {
        title: 'Software Engineer (Python)',
        role: 'Software Engineer (Python)',
        department: 'Cloud Data Protection',
        companyName: 'Commvault',
        location: 'Bengaluru / Hyderabad / Pune',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 2,
        ctcRange: { min: 10, max: 18, currency: 'INR', isPublic: true },
        skills: ['Python', 'OOP', 'Data Structures', 'SQL', 'Debugging', 'Software Testing'],
        description: 'Develop Python-based software, write and test code, troubleshoot application issues and contribute to data protection and cloud software products.',
        requirements: ['Batch 2024-26', 'Strong Python, OOP, Data Structures, and SQL skills', 'Experience with debugging and software testing'],
        responsibilities: ['Develop Python-based software', 'Write and test code', 'Contribute to data protection and cloud software products'],
      },
      {
        title: 'Associate Back-End Engineer',
        role: 'Associate Back-End Engineer',
        department: 'Backend Engineering',
        companyName: 'Light & Wonder',
        location: 'Pune, Maharashtra',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 2,
        ctcRange: { min: 8, max: 15, currency: 'INR', isPublic: true },
        skills: ['Java', 'Python', 'SQL', 'REST APIs', 'Databases', 'Git', 'Debugging'],
        description: 'Build backend services, maintain APIs, work with databases and help improve application performance and reliability.',
        requirements: ['Associate level', 'Proficiency in Java/Python, SQL, REST APIs, and Git', 'Strong debugging skills'],
        responsibilities: ['Build backend services and maintain APIs', 'Work with databases', 'Improve application performance and reliability'],
      },
      {
        title: 'Full Stack Engineer',
        role: 'Full Stack Engineer',
        department: 'Financial Technology',
        companyName: 'Capco',
        location: 'Pune, Maharashtra',
        workMode: 'Hybrid',
        minExp: 1,
        maxExp: 4,
        ctcRange: { min: 10, max: 20, currency: 'INR', isPublic: true },
        skills: ['JavaScript', 'React', 'Angular', 'Java', 'Spring Boot', 'REST APIs', 'SQL'],
        description: 'Build and maintain full-stack applications, integrate APIs, implement business logic and develop software solutions for financial services clients.',
        requirements: ['Full-time', 'Experience with React/Angular and Java/Spring Boot', 'Strong SQL and REST API integration skills'],
        responsibilities: ['Build and maintain full-stack applications', 'Integrate APIs and implement business logic', 'Deliver software solutions for financial services clients'],
      },
      {
        title: 'Software Engineer – PHP, Node.js & React',
        role: 'Software Engineer',
        department: 'Product Engineering',
        companyName: 'Entrata India',
        location: 'Pune, Maharashtra',
        workMode: 'On-site',
        minExp: 2,
        maxExp: 6,
        ctcRange: { min: 12, max: 24, currency: 'INR', isPublic: true },
        skills: ['PHP', 'Node.js', 'React', 'JavaScript', 'HTML', 'CSS', 'APIs', 'Databases'],
        description: 'Develop frontend and backend features, integrate services, maintain web applications and fix production issues.',
        requirements: ['2-6 years experience', 'Strong command of PHP, Node.js, React, and JavaScript', 'Database and API integration experience'],
        responsibilities: ['Develop frontend and backend features', 'Integrate services and maintain web applications', 'Fix production issues'],
      },
      {
        title: 'Software Engineer 1',
        role: 'Backend Software Engineer',
        department: 'Cloud & AI Technology',
        companyName: 'JLL',
        location: 'Bengaluru, Karnataka',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 3,
        ctcRange: { min: 10, max: 18, currency: 'INR', isPublic: true },
        skills: ['Python', 'FastAPI', 'SQL', 'Redis', 'Azure', 'Celery'],
        description: 'Develop backend services and APIs, work with databases and caching systems, and build scalable cloud-based software.',
        requirements: ['0-3 years · Freshers welcome', 'Experience with Python, FastAPI, SQL, and Redis', 'Familiarity with Azure and Celery'],
        responsibilities: ['Develop backend services and APIs', 'Work with databases and caching systems', 'Build scalable cloud-based software'],
      },
      {
        title: 'Associate Engineer – Systems Test Engineering',
        role: 'Systems Test Engineer',
        department: 'Systems Engineering',
        companyName: 'Qualcomm',
        location: 'Hyderabad, Telangana',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 10, max: 16, currency: 'INR', isPublic: true },
        skills: ['C', 'C++', 'Python', 'Linux', 'Operating Systems', 'Testing', 'Debugging'],
        description: 'Test software and systems, analyze defects, execute test cases and help validate engineering solutions.',
        requirements: ['Fresher', 'Knowledge of C, C++, Python, Linux, and Operating Systems', 'Strong defect analysis and debugging skills'],
        responsibilities: ['Test software and systems', 'Analyze defects and execute test cases', 'Validate engineering solutions'],
      },
      {
        title: 'Associate Engineer L1 – Google Cloud Admin',
        role: 'Cloud Administrator',
        department: 'Cloud Infrastructure',
        companyName: 'Wipro',
        location: 'Hyderabad, Telangana',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 4, max: 8, currency: 'INR', isPublic: true },
        skills: ['Google Cloud Platform', 'Linux', 'Networking', 'Cloud Administration', 'Scripting', 'Troubleshooting'],
        description: 'Support cloud infrastructure, monitor systems, troubleshoot cloud issues and assist with administration tasks.',
        requirements: ['Fresher', 'Understanding of Google Cloud Platform, Linux, and networking', 'Scripting and troubleshooting abilities'],
        responsibilities: ['Support cloud infrastructure and monitor systems', 'Troubleshoot cloud issues', 'Assist with administration tasks'],
      },
      {
        title: 'Software Engineering / DevOps Intern',
        role: 'DevOps Intern',
        department: 'DevOps & Infrastructure',
        companyName: 'Electronic Arts (EA)',
        location: 'Hyderabad, Telangana',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 6, max: 10, currency: 'INR', isPublic: true },
        skills: ['Python', 'Linux', 'Git', 'CI/CD', 'Docker', 'Cloud Fundamentals', 'Scripting'],
        description: 'Assist in automating development workflows, supporting deployment pipelines, monitoring applications and improving engineering infrastructure.',
        requirements: ['6-month internship', 'Knowledge of Python, Linux, Git, CI/CD, and Docker', 'Understanding of cloud fundamentals'],
        responsibilities: ['Automate development workflows', 'Support deployment pipelines', 'Monitor applications and improve engineering infrastructure'],
      },
      {
        title: 'Graduate Software Engineer – Open Source & Linux',
        role: 'Graduate Software Engineer',
        department: 'Open Source Engineering',
        companyName: 'Canonical',
        location: 'Remote / Home-based',
        workMode: 'Remote',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 10, max: 18, currency: 'INR', isPublic: true },
        skills: ['Python', 'Go', 'C/C++', 'Linux', 'Git', 'Networking', 'Open-Source'],
        description: 'Contribute to open-source software, develop Linux-related solutions, fix bugs and collaborate with distributed engineering teams.',
        requirements: ['Graduate · Fresher', 'Skills in Python, Go, or C/C++ and Linux', 'Interest in open-source software development'],
        responsibilities: ['Contribute to open-source software', 'Develop Linux-related solutions and fix bugs', 'Collaborate with distributed engineering teams'],
      },
      {
        title: 'Intern – AI Engineering',
        role: 'AI Engineering Intern',
        department: 'AI & ML',
        companyName: 'Icertis',
        location: 'Pune, Maharashtra',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 5, max: 10, currency: 'INR', isPublic: true },
        skills: ['Python', 'Machine Learning', 'NLP', 'LLMs', 'APIs', 'SQL', 'Prompt Engineering'],
        description: 'Assist with AI-powered software features, experiment with machine learning models and integrate AI capabilities into enterprise applications.',
        requirements: ['6-month internship', 'Python, Machine Learning, NLP, and LLM fundamentals', 'Familiarity with APIs, SQL, and prompt engineering'],
        responsibilities: ['Assist with AI-powered software features', 'Experiment with machine learning models', 'Integrate AI capabilities into enterprise applications'],
      },
      {
        title: 'IT Infrastructure Systems Administrator',
        role: 'Systems Administrator',
        department: 'IT Infrastructure',
        companyName: 'Hitachi Vantara',
        location: 'Hyderabad, Telangana',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 2,
        ctcRange: { min: 5, max: 10, currency: 'INR', isPublic: true },
        skills: ['Linux', 'Windows Server', 'Networking', 'Cloud', 'System Administration', 'Troubleshooting'],
        description: 'Monitor IT infrastructure, maintain systems, troubleshoot technical problems and support enterprise environments.',
        requirements: ['Fresher', 'Knowledge of Linux, Windows Server, networking, and cloud', 'System administration and troubleshooting skills'],
        responsibilities: ['Monitor IT infrastructure and maintain systems', 'Troubleshoot technical problems', 'Support enterprise environments'],
      },
      {
        title: 'Software Development Intern – CAP Intelligence Platform',
        role: 'Software Development Intern',
        department: 'FinTech Engineering',
        companyName: 'Nasdaq',
        location: 'Bengaluru, Karnataka',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 8, max: 14, currency: 'INR', isPublic: true },
        skills: ['Java', 'Python', 'SQL', 'Data Structures', 'Algorithms', 'Software Testing'],
        description: 'Assist in software development, build and test platform features, debug issues and contribute to financial technology products.',
        requirements: ['2027 internship', 'Strong Java, Python, SQL, and DSA skills', 'Knowledge of software testing and debugging'],
        responsibilities: ['Assist in software development', 'Build and test platform features', 'Contribute to financial technology products'],
      },
      {
        title: 'Pre-Sales Solutions Consultant – Graduate Engineer',
        role: 'Pre-Sales Solutions Consultant',
        department: 'Solutions Consulting',
        companyName: 'Zycus',
        location: 'Mumbai / Bengaluru',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 6, max: 11, currency: 'INR', isPublic: true },
        skills: ['Communication', 'SQL', 'APIs', 'Enterprise Software', 'Analytical Thinking', 'Presentation Skills'],
        description: 'Understand client requirements, demonstrate enterprise procurement software, support product presentations and work with sales and technical teams.',
        requirements: ['Graduate · 0-1 year', 'Strong communication, presentation, and analytical skills', 'Understanding of SQL, APIs, and enterprise software'],
        responsibilities: ['Understand client requirements', 'Demonstrate enterprise procurement software', 'Collaborate with sales and technical teams'],
      },
      {
        title: 'Analyst – GPS Industry Solution (UI/UX, Research & Presentations)',
        role: 'UI/UX & Research Analyst',
        department: 'Design & Advisory',
        companyName: 'Deloitte',
        location: 'Bengaluru, Karnataka',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 2,
        ctcRange: { min: 7, max: 12, currency: 'INR', isPublic: true },
        skills: ['UI/UX Design', 'Figma', 'PowerPoint', 'Research', 'Data Visualization', 'Communication'],
        description: 'Conduct research, prepare presentations, support industry solutions and communicate insights through clear visual designs.',
        requirements: ['Entry-level', 'Skills in UI/UX design, Figma, PowerPoint, and data visualization', 'Strong research and communication skills'],
        responsibilities: ['Conduct research and prepare presentations', 'Support industry solutions', 'Communicate insights through visual designs'],
      },
      {
        title: 'Associate Software Development Engineer',
        role: 'Associate Software Development Engineer',
        department: 'Enterprise Engineering',
        companyName: 'NTT DATA',
        location: 'Hyderabad, Telangana',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 5, max: 9, currency: 'INR', isPublic: true },
        skills: ['Java', 'Python', 'SQL', 'OOP', 'DSA', 'APIs', 'Software Testing'],
        description: 'Develop software modules, write and test code, debug applications and support enterprise software projects.',
        requirements: ['Fresher', 'Proficiency in Java, Python, SQL, OOP, and DSA', 'Understanding of APIs and software testing'],
        responsibilities: ['Develop software modules', 'Write and test code', 'Support enterprise software projects'],
      },
      {
        title: 'Talent Acquisition Intern',
        role: 'Talent Acquisition Intern',
        department: 'Human Resources',
        companyName: 'Paytm',
        location: 'India',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 3, max: 6, currency: 'INR', isPublic: true },
        skills: ['Communication', 'MS Excel', 'Google Sheets', 'Candidate Sourcing', 'Interview Scheduling', 'Recruitment Coordination'],
        description: 'Assist the recruitment team in sourcing candidates, screening resumes, coordinating interviews, maintaining applicant records and supporting hiring activities.',
        requirements: ['Fresher / Internship', 'Strong communication and interpersonal skills', 'Proficiency in MS Excel and Google Sheets'],
        responsibilities: ['Source candidates and screen resumes', 'Coordinate and schedule interviews', 'Maintain applicant records'],
      },
      {
        title: 'Content Intern',
        role: 'Content Intern',
        department: 'Content & Marketing',
        companyName: 'Groww',
        location: 'Bengaluru, Karnataka',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 3, max: 6, currency: 'INR', isPublic: true },
        skills: ['Content Writing', 'Research & Editing', 'English Communication', 'SEO Basics', 'Social Media'],
        description: 'Research financial and investment topics, write engaging content, assist with editing and create informative content for digital platforms.',
        requirements: ['Fresher', 'Strong content writing, research, and English communication skills', 'Awareness of SEO basics and social media'],
        responsibilities: ['Research financial and investment topics', 'Write and edit engaging content', 'Create informative content for digital platforms'],
      },
      {
        title: 'Associate – Operations',
        role: 'Operations Associate',
        department: 'Operations',
        companyName: 'S&P Global',
        location: 'Bengaluru, Karnataka',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 5, max: 8, currency: 'INR', isPublic: true },
        skills: ['MS Excel', 'Data Validation', 'Research & Analytics', 'Attention to Detail', 'Written Communication'],
        description: 'Process business and financial information, validate data, maintain records, perform quality checks and support operational workflows.',
        requirements: ['Fresher · 2025/2026 pass-outs', 'Strong MS Excel, data validation, and analytical skills', 'High attention to detail and written communication'],
        responsibilities: ['Process business and financial information', 'Validate data and maintain records', 'Perform quality checks and support operational workflows'],
      },
      {
        title: 'HR Analyst',
        role: 'HR Analyst',
        department: 'People Operations',
        companyName: 'Thermo Fisher Scientific',
        location: 'Bengaluru, Karnataka',
        workMode: 'Hybrid',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 5, max: 9, currency: 'INR', isPublic: true },
        skills: ['HRIS', 'MS Excel', 'Microsoft Outlook', 'ServiceNow', 'Workday'],
        description: 'Support HR operations, maintain employee information, manage HR-related requests, update records and assist with HR reporting and administrative activities.',
        requirements: ['Freshers · 2025/2026 batches', 'Knowledge of HRIS, MS Excel, Outlook, ServiceNow, and Workday', 'Strong organizational skills'],
        responsibilities: ['Support HR operations and maintain employee information', 'Manage HR-related requests and update records', 'Assist with HR reporting'],
      },
      {
        title: 'HR Voice Support Analyst',
        role: 'HR Voice Support Analyst',
        department: 'People Support',
        companyName: 'HCLTech',
        location: 'Chennai, Tamil Nadu',
        workMode: 'On-site',
        minExp: 0,
        maxExp: 1,
        ctcRange: { min: 3, max: 6, currency: 'INR', isPublic: true },
        skills: ['Verbal Communication', 'MS Excel', 'HRMS / HRIS', 'Case Management', 'Problem-Solving'],
        description: 'Handle employee queries, provide HR process support, update employee records, resolve service requests and coordinate with HR teams.',
        requirements: ['Fresher · 2025/2026 batches', 'Strong verbal communication and problem-solving skills', 'Familiarity with MS Excel, HRMS/HRIS, and case management'],
        responsibilities: ['Handle employee queries and provide HR process support', 'Update employee records', 'Resolve service requests and coordinate with HR teams'],
      },
    ];

    const recruitersPool = [recruiter1, recruiter2, recruiter3];
    const allCreatedJobs = [];

    for (let i = 0; i < datasetJobs.length; i++) {
      const item = datasetJobs[i];
      const rec = recruitersPool[i % recruitersPool.length];

      const job = await Job.create({
        recruiterId: rec._id,
        company: {
          name: item.companyName,
          website: `https://www.${item.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
          location: item.location,
          logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&h=100&fit=crop&q=80',
          responsivenessScore: 93 + (i % 7),
          isLightsOn: true,
        },
        title: item.title,
        role: item.role,
        department: item.department,
        description: item.description,
        requirements: item.requirements,
        responsibilities: item.responsibilities,
        skills: item.skills,
        location: item.location,
        workMode: item.workMode,
        minExp: item.minExp,
        maxExp: item.maxExp,
        ctcRange: item.ctcRange,
        marketFairness: { median: Math.round((item.ctcRange.min + item.ctcRange.max) / 2), status: 'fair', percentile: 65 },
        slaDays: 7,
        challenge: {
          enabled: true,
          title: `${item.role} Skill Test`,
          description: `Short role-based skill test for ${item.title} at ${item.companyName}.`,
          timeLimitMinutes: 10,
          passPercentage: 60,
          questions: [],
        },
        status: 'active',
      });
      allCreatedJobs.push(job);
    }

    console.log(`[Pathlit Seed] Seeded ${allCreatedJobs.length} active dataset jobs.`);

    console.log('[Pathlit Seed] Seeding 40+ Applications across the full Path View pipeline...');

    const stagesList = ['applied', 'screening', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'];
    const primaryJob = allCreatedJobs[0];

    const davidApp1 = await Application.create({
      jobId: primaryJob._id,
      candidateId: candidateDavid._id,
      resumeUrl: `/api/profile/resume`,
      resumeFilename: sampleResumeFilename,
      coverNote: 'Excited about the distributed architecture and high-throughput challenges at Stripe. Completed the skill challenge with 100% score.',
      stage: 'interview',
      stageHistory: [
        { stage: 'applied', changedBy: candidateDavid._id, actorName: 'Ayushi', actorRole: 'candidate', changedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), note: 'Applied with verified resume' },
        { stage: 'screening', changedBy: recruiter1._id, actorName: 'Rupali', actorRole: 'recruiter', changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), note: 'Passed technical challenge with flying colors' },
        { stage: 'shortlisted', changedBy: recruiter1._id, actorName: 'Rupali', actorRole: 'recruiter', changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), note: 'Shortlisted for engineering lead interview' },
        { stage: 'interview', changedBy: recruiter1._id, actorName: 'Rupali', actorRole: 'recruiter', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: 'Interview confirmed for upcoming Thursday' },
      ],
      challengeSubmission: {
        completed: true,
        score: 30,
        maxScore: 30,
        percentage: 100,
        passed: true,
        timeTakenMinutes: 14,
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      matchAnalysis: {
        score: 95,
        matchingSkills: ['Node.js', 'React', 'MongoDB', 'Express', 'TypeScript'],
        missingSkills: [],
        experienceFit: 'Exact Fit',
        salaryFit: 'Within Budget',
        summary: 'Exceptional match across all 5 required technical competencies with 4 years production experience.',
      },
      slaDays: 7,
      slaDeadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      slaBreached: false,
      interviewSlots: [
        { date: '2026-11-26', startTime: '14:00', endTime: '15:00', location: 'Pathlit Video Interview Room', timezone: 'IST (UTC+5:30)', selected: true },
        { date: '2026-11-27', startTime: '11:00', endTime: '12:00', location: 'Pathlit Video Interview Room', timezone: 'IST (UTC+5:30)', selected: false },
      ],
      selectedInterviewSlot: {
        date: '2026-11-26',
        startTime: '14:00',
        endTime: '15:00',
        location: 'Pathlit Video Interview Room',
        timezone: 'IST (UTC+5:30)',
        bookedAt: new Date(),
      },
      recruiterNotes: [
        { author: recruiter1._id, authorName: 'Rupali', note: 'Strong candidate portfolio with deep MongoDB aggregation pipeline expertise.', createdAt: new Date() },
      ],
    });

    const davidApp2 = await Application.create({
      jobId: allCreatedJobs[1]._id,
      candidateId: candidateDavid._id,
      resumeUrl: `/api/profile/resume`,
      resumeFilename: sampleResumeFilename,
      coverNote: 'Passionate about keyboard-first interfaces and design systems.',
      stage: 'offered',
      stageHistory: [
        { stage: 'applied', changedBy: candidateDavid._id, actorName: 'Ayushi', actorRole: 'candidate', changedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
        { stage: 'screening', changedBy: recruiter2._id, actorName: 'Sarah Jenkins', actorRole: 'recruiter', changedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        { stage: 'interview', changedBy: recruiter2._id, actorName: 'Sarah Jenkins', actorRole: 'recruiter', changedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
        { stage: 'offered', changedBy: recruiter2._id, actorName: 'Sarah Jenkins', actorRole: 'recruiter', changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: 'Formal offer extended: ₹36 LPA + equity.' },
      ],
      matchAnalysis: {
        score: 88,
        matchingSkills: ['React', 'TypeScript', 'Tailwind CSS'],
        missingSkills: ['Next.js'],
        experienceFit: 'Strong Fit',
        salaryFit: 'Within Budget',
        summary: 'Solid alignment on frontend systems and TypeScript architectural patterns.',
      },
      slaDays: 5,
      slaDeadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      slaBreached: false,
    });

    let appIndex = 0;
    for (const cand of extraCandidates) {
      for (let j = 0; j < 5; j++) {
        const targetJob = allCreatedJobs[(appIndex + j) % allCreatedJobs.length];
        const assignedStage = stagesList[(appIndex + j) % stagesList.length];
        const isSlaBreached = j === 4 && assignedStage === 'applied';

        await Application.create({
          jobId: targetJob._id,
          candidateId: cand._id,
          resumeUrl: `/api/profile/resume`,
          resumeFilename: sampleResumeFilename,
          coverNote: `I am thrilled to apply for the ${targetJob.title} position at ${targetJob.company.name}.`,
          stage: assignedStage,
          stageHistory: [
            {
              stage: 'applied',
              changedBy: cand._id,
              actorName: cand.name,
              actorRole: 'candidate',
              changedAt: new Date(Date.now() - (12 - j) * 24 * 60 * 60 * 1000),
              note: 'Application submitted.',
            },
          ],
          challengeSubmission: {
            completed: j % 2 === 0,
            score: 20,
            maxScore: 30,
            percentage: 67,
            passed: true,
            timeTakenMinutes: 18,
          },
          matchAnalysis: {
            score: 70 + (j * 5),
            matchingSkills: targetJob.skills.slice(0, 2),
            missingSkills: targetJob.skills.slice(2),
            experienceFit: 'Strong Fit',
            salaryFit: 'Within Budget',
            summary: `Candidate matches core competencies with strong fundamentals.`,
          },
          slaDays: 7,
          slaDeadline: isSlaBreached
            ? new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
            : new Date(Date.now() + (3 + j) * 24 * 60 * 60 * 1000),
          slaBreached: isSlaBreached,
          lastRecruiterActivityAt: new Date(Date.now() - (isSlaBreached ? 8 : 2) * 24 * 60 * 60 * 1000),
        });
        appIndex++;
      }
    }

    console.log('[Pathlit Seed] Seeding Real-Time In-App Notifications...');

    await Notification.create({
      recipientId: candidateDavid._id,
      title: 'Interview Confirmed',
      message: `Your technical interview for "${primaryJob.title}" at Stripe & TechVentures is scheduled for Thursday 2:00 PM IST.`,
      type: 'interview_invite',
      link: '/applications',
      read: false,
    });

    await Notification.create({
      recipientId: candidateDavid._id,
      title: 'Offer Extended!',
      message: `Congratulations! Linear Labs has extended an offer for "${allCreatedJobs[1].title}".`,
      type: 'stage_change',
      link: '/applications',
      read: false,
    });

    await Notification.create({
      recipientId: candidateDavid._id,
      title: 'Verified Skill Unlocked: Node.js (95%)',
      message: 'You scored 95% on the backend challenge. The verified skill badge has been added to your public profile.',
      type: 'challenge_passed',
      link: '/profile',
      read: true,
    });

    await Notification.create({
      recipientId: recruiter1._id,
      title: 'New Applicant Received',
      message: 'Ayushi submitted an application for "Senior Full Stack Engineer" with a 100% challenge score.',
      type: 'new_applicant',
      link: '/recruiter/applicants',
      read: false,
    });

    await Notification.create({
      recipientId: recruiter1._id,
      title: 'SLA Watchdog: 2 Applications Due',
      message: 'You have 2 applications approaching their 7-day Anti-Ghosting SLA deadline.',
      type: 'sla_warning',
      link: '/recruiter/applicants',
      read: false,
    });

    await AuditLog.create({
      adminId: adminUser._id,
      adminEmail: adminUser.email,
      action: 'system:seed_and_calibrate',
      targetType: 'system',
      details: { version: '2.0.0', platform: 'Pathlit', seedTime: new Date() },
    });

    console.log('------------------------------------------------------------');
    console.log('✅ PATHLIT DATABASE SEEDED SUCCESSFULLY!');
    console.log(`Database: ${uri}`);
    console.log('Live Evaluator Credentials (Password: 123456):');
    console.log('  1. Platform Admin:      pranjal.kwatra@gmail.com');
    console.log('  2. Technical Recruiter: ruplaimangla.9842@gmail.com');
    console.log('  3. Candidate Persona:   ayushi0190.becse24@chitkara.edu.in (Ayushi)');
    console.log('------------------------------------------------------------');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ [Pathlit Seed Error]:', err);
    process.exit(1);
  }
};

seedDatabase();
