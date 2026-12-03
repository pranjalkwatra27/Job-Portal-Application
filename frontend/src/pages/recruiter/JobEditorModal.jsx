import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/common/Modal';
import { apiClient } from '../../api/client';
import { AlertCircle, CheckCircle2, Sparkles, Award, Clock } from 'lucide-react';

export const JobEditorModal = ({ isOpen, onClose, jobToEdit, onJobSaved }) => {
  const isEditing = Boolean(jobToEdit);

  const [title, setTitle] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [minExp, setMinExp] = useState(2);
  const [maxExp, setMaxExp] = useState(5);
  const [ctcMin, setCtcMin] = useState(15);
  const [ctcMax, setCtcMax] = useState(25);
  const [slaDays, setSlaDays] = useState(7);
  const [skills, setSkills] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [deadline, setDeadline] = useState('');

  const [challengeEnabled, setChallengeEnabled] = useState(true);
  const [challengeTitle, setChallengeTitle] = useState('Core Engineering Micro-Challenge');
  const [challengeTimeLimit, setChallengeTimeLimit] = useState(20);
  const [challengePassPercent, setChallengePassPercent] = useState(60);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (jobToEdit) {
      setTitle(jobToEdit.title || '');
      setRole(jobToEdit.role || '');
      setDepartment(jobToEdit.department || 'Engineering');
      setLocation(jobToEdit.location || '');
      setWorkMode(jobToEdit.workMode || 'Hybrid');
      setMinExp(jobToEdit.minExp || 0);
      setMaxExp(jobToEdit.maxExp || 5);
      setCtcMin(jobToEdit.ctcRange?.min || 10);
      setCtcMax(jobToEdit.ctcRange?.max || 20);
      setSlaDays(jobToEdit.slaDays || 7);
      setSkills(Array.isArray(jobToEdit.skills) ? jobToEdit.skills.join(', ') : '');
      setDescription(jobToEdit.description || '');
      setRequirements(Array.isArray(jobToEdit.requirements) ? jobToEdit.requirements.join('\n') : '');
      setResponsibilities(
        Array.isArray(jobToEdit.responsibilities) ? jobToEdit.responsibilities.join('\n') : ''
      );
      setDeadline(jobToEdit.deadline ? new Date(jobToEdit.deadline).toISOString().split('T')[0] : '');

      if (jobToEdit.challenge) {
        setChallengeEnabled(Boolean(jobToEdit.challenge.enabled));
        setChallengeTitle(jobToEdit.challenge.title || 'Core Engineering Micro-Challenge');
        setChallengeTimeLimit(jobToEdit.challenge.timeLimitMinutes || 20);
        setChallengePassPercent(jobToEdit.challenge.passPercentage || 60);
      }
    } else {
      setTitle('');
      setRole('');
      setDepartment('Engineering');
      setLocation('Bangalore, India');
      setWorkMode('Hybrid');
      setMinExp(2);
      setMaxExp(6);
      setCtcMin(18);
      setCtcMax(30);
      setSlaDays(7);
      setSkills('React, Node.js, TypeScript, Express');
      setDescription('');
      setRequirements('');
      setResponsibilities('');
      setDeadline('');
      setChallengeEnabled(true);
      setChallengeTitle('Core Engineering Micro-Challenge');
      setChallengeTimeLimit(20);
      setChallengePassPercent(60);
    }
    setErrorMessage(null);
  }, [jobToEdit, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !skills.trim() || !location.trim()) {
      setErrorMessage('Please fill in all mandatory fields: Title, Location, Skills, and Description.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const defaultQuestions = [
      {
        id: 'q1',
        prompt: 'In Node.js, which phase of the event loop executes callbacks registered with setImmediate()?',
        options: ['Timers phase', 'Poll phase', 'Check phase', 'Close callbacks phase'],
        correctOption: 2,
        points: 10,
      },
      {
        id: 'q2',
        prompt: 'When indexing a MongoDB collection with an Equality, Sort, and Range query (ESR rule), what order must index keys follow?',
        options: ['Range fields first, then Sort, then Equality', 'Equality fields first, then Sort, then Range', 'Sort fields first, then Equality, then Range', 'Order does not matter as long as all fields are present'],
        correctOption: 1,
        points: 10,
      },
      {
        id: 'q3',
        prompt: 'What is the primary mechanism to avoid memory exhaustion when streaming large files (like PDFs) in Express?',
        options: ['fs.readFileSync into a global string buffer', 'fs.createReadStream piped to res via stream.pipeline', 'res.json with base64 encoding', 'Writing the file to temporary cookies'],
        correctOption: 1,
        points: 10,
      },
    ];

    const payload = {
      title: title.trim(),
      role: role.trim() || title.trim(),
      department,
      location: location.trim(),
      workMode,
      minExp: Number(minExp),
      maxExp: Number(maxExp),
      slaDays: Number(slaDays) || 7,
      ctcRange: {
        min: Number(ctcMin),
        max: Number(ctcMax),
        currency: 'INR',
        isPublic: true,
      },
      skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      description: description.trim(),
      requirements: requirements.split('\n').map((r) => r.trim()).filter(Boolean),
      responsibilities: responsibilities.split('\n').map((r) => r.trim()).filter(Boolean),
      deadline: deadline ? new Date(deadline) : undefined,
      challenge: {
        enabled: challengeEnabled,
        title: challengeTitle,
        timeLimitMinutes: Number(challengeTimeLimit) || 20,
        passPercentage: Number(challengePassPercent) || 60,
        questions: defaultQuestions,
      },
    };

    try {
      let res;
      if (isEditing) {
        res = await apiClient(`/jobs/${jobToEdit._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        res = await apiClient('/jobs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      if (res.success) {
        onJobSaved(res.job);
        onClose();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save job posting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Position' : 'Publish Opening to Pathlit'}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {errorMessage && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Position Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lead Full-Stack Architect"
              className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Role Track *
            </label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Full-Stack Engineer"
              className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Platform Engineering"
              className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Location *
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bangalore, India"
              className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Work Arrangement
            </label>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Anti-Ghosting SLA (Days)
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={slaDays}
              onChange={(e) => setSlaDays(e.target.value)}
              className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
            />
          </div>
        </div>

        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-800">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Min Exp (Yrs)
            </label>
            <input
              type="number"
              min="0"
              value={minExp}
              onChange={(e) => setMinExp(e.target.value)}
              className="w-full text-xs border border-slate-700 rounded-xl p-2 bg-slate-800 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Max Exp (Yrs)
            </label>
            <input
              type="number"
              min="0"
              value={maxExp}
              onChange={(e) => setMaxExp(e.target.value)}
              className="w-full text-xs border border-slate-700 rounded-xl p-2 bg-slate-800 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Min CTC (₹ LPA)
            </label>
            <input
              type="number"
              min="1"
              value={ctcMin}
              onChange={(e) => setCtcMin(e.target.value)}
              className="w-full text-xs border border-slate-700 rounded-xl p-2 bg-slate-800 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Max CTC (₹ LPA)
            </label>
            <input
              type="number"
              min="1"
              value={ctcMax}
              onChange={(e) => setCtcMax(e.target.value)}
              className="w-full text-xs border border-slate-700 rounded-xl p-2 bg-slate-800 text-white"
            />
          </div>
        </div>

        
        <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#FFB020]" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Proof-of-Skill Micro-Challenge
              </span>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={challengeEnabled}
                onChange={(e) => setChallengeEnabled(e.target.checked)}
                className="accent-[#FFB020] rounded"
              />
              <span>Attach Micro-Challenge</span>
            </label>
          </div>

          {challengeEnabled && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-700/60">
              <div className="sm:col-span-1">
                <label className="block text-[11px] text-slate-400 mb-1">Challenge Title</label>
                <input
                  type="text"
                  value={challengeTitle}
                  onChange={(e) => setChallengeTitle(e.target.value)}
                  className="w-full text-xs border border-slate-700 rounded-lg p-2 bg-slate-900 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Time Limit (Mins)</label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={challengeTimeLimit}
                  onChange={(e) => setChallengeTimeLimit(e.target.value)}
                  className="w-full text-xs border border-slate-700 rounded-lg p-2 bg-slate-900 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Passing Mark (%)</label>
                <input
                  type="number"
                  min="30"
                  max="100"
                  value={challengePassPercent}
                  onChange={(e) => setChallengePassPercent(e.target.value)}
                  className="w-full text-xs border border-slate-700 rounded-lg p-2 bg-slate-900 text-white"
                />
              </div>
            </div>
          )}
        </div>

        
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
            Required Skills (Comma separated) *
          </label>
          <input
            type="text"
            required
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="React, TypeScript, Node.js, Express, MongoDB"
            className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
          />
        </div>

        
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
            Role Overview & Mission *
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
          />
        </div>

        
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
            Core Responsibilities (One per line)
          </label>
          <textarea
            rows={2}
            value={responsibilities}
            onChange={(e) => setResponsibilities(e.target.value)}
            className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
          />
        </div>

        
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
            Technical Requirements (One per line)
          </label>
          <textarea
            rows={2}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            className="w-full text-xs sm:text-sm border border-slate-700 rounded-xl p-2.5 bg-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-[#FFB020]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#FFB020] hover:bg-[#F59E0B] text-slate-950 font-heading font-bold text-xs shadow-md transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : isEditing ? 'Update Position' : 'Publish Opening'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
