import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, Building2, CheckCircle2, Clock, FileText, LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const RecruiterVerificationPage = () => {
  const { user, logout, refreshUser, submitRecruiterDocument } = useAuth();
  const [documentFile, setDocumentFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const status = user?.recruiterVerification?.status;

  if (status === 'approved') return <Navigate to="/recruiter/dashboard" replace />;

  const handleRefresh = async () => {
    setChecking(true);
    setError('');
    try {
      await refreshUser();
    } catch (err) {
      setError(err.message || 'Could not refresh verification status.');
    } finally {
      setChecking(false);
    }
  };

  const handleResubmit = async (event) => {
    event.preventDefault();
    if (!documentFile) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const result = await submitRecruiterDocument(documentFile);
      setMessage(result.message);
      setDocumentFile(null);
    } catch (err) {
      setError(err.message || 'Document upload failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[65vh] flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-7 sm:p-9 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#14B8A6]/15 text-[#14B8A6]">
            {status === 'rejected' ? <AlertCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Recruiter account</p>
            <h1 className="font-heading text-2xl font-extrabold text-white">
              {status === 'rejected' ? 'Document needs an update' : 'Waiting for approval'}
            </h1>
          </div>
        </div>

        <p className="text-sm text-slate-300">
          {status === 'rejected'
            ? 'An admin could not approve the company document. Review the note below and upload a corrected PDF.'
            : `Your company details for ${user?.company?.name || 'your company'} are being reviewed. Recruiter tools will be available after approval.`}
        </p>

        {status === 'rejected' && user?.recruiterVerification?.rejectionReason && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            <strong>Admin note:</strong> {user.recruiterVerification.rejectionReason}
          </div>
        )}

        {error && <p className="text-sm text-rose-400">{error}</p>}
        {message && <p className="text-sm text-emerald-400">{message}</p>}

        {status === 'rejected' && (
          <form onSubmit={handleResubmit} className="space-y-4">
            <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4 text-sm text-slate-200 cursor-pointer">
              <FileText className="w-5 h-5 text-[#14B8A6]" />
              <span className="flex-1 truncate">{documentFile?.name || 'Choose company registration PDF'}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                required
                onChange={(event) => setDocumentFile(event.target.files?.[0] || null)}
                className="sr-only"
              />
            </label>
            <button
              type="submit"
              disabled={!documentFile || loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#FFB020] px-4 py-3 font-bold text-slate-950 disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              {loading ? 'Uploading...' : 'Submit updated document'}
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={checking}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            {status === 'rejected' ? <RefreshCw className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {checking ? 'Checking...' : 'Check status'}
          </button>
          <Link to="/companies" className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-slate-300 hover:text-white">
            <Building2 className="w-4 h-4" /> Browse companies
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-slate-400 hover:text-white"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </section>
    </main>
  );
};
