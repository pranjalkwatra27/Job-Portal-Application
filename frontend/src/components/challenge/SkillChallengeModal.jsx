import React, { useState, useEffect } from 'react';
import { Clock, Award, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, Code2 } from 'lucide-react';
import { Modal } from '../common/Modal';

export const SkillChallengeModal = ({ isOpen, onClose, challenge, onComplete }) => {
  if (!challenge || !challenge.questions || challenge.questions.length === 0) return null;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [secondsRemaining, setSecondsRemaining] = useState((challenge.timeLimitMinutes || 20) * 60);
  const [submitting, setSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);

  useEffect(() => {
    if (!isOpen || isFinished) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, isFinished]);

  const handleSelectOption = (qId, optionIdx) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qId]: optionIdx,
    }));
  };

  const handleAutoSubmit = () => {
    handleGradeAndFinish();
  };

  const handleGradeAndFinish = () => {
    setSubmitting(true);
    let earned = 0;
    let totalPossible = 0;
    const formattedAnswers = [];

    challenge.questions.forEach((q) => {
      const qPts = q.points || 10;
      totalPossible += qPts;
      const selected = selectedAnswers[q.id || q._id] !== undefined ? selectedAnswers[q.id || q._id] : -1;
      const isCorrect = selected === q.correctOption;
      if (isCorrect) earned += qPts;

      formattedAnswers.push({
        questionId: q.id || q._id,
        selectedOption: selected,
        correctOption: q.correctOption,
        isCorrect,
        pointsAwarded: isCorrect ? qPts : 0,
      });
    });

    const percentage = totalPossible > 0 ? Math.round((earned / totalPossible) * 100) : 0;
    const passed = percentage >= (challenge.passPercentage || 60);

    const result = {
      score: earned,
      maxScore: totalPossible,
      percentage,
      passed,
      answers: formattedAnswers,
      timeTakenMinutes: Math.max(1, Math.round(((challenge.timeLimitMinutes || 20) * 60 - secondsRemaining) / 60)),
    };

    setScoreResult(result);
    setIsFinished(true);
    setSubmitting(false);

    if (onComplete) {
      onComplete(result);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;
  };

  const currentQ = challenge.questions[currentIdx];
  const qId = currentQ?.id || currentQ?._id;
  const isLastQuestion = currentIdx === challenge.questions.length - 1;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isFinished ? onClose : undefined}
      title={isFinished ? 'Challenge Assessment Result' : `Proof-of-Skill: ${challenge.title || 'Micro-Challenge'}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6 text-left">
        {!isFinished ? (
          <>
            
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">
                  Question {currentIdx + 1} of {challenge.questions.length}
                </span>
                <span className="text-slate-400">• Pass requirement: {challenge.passPercentage || 60}%</span>
              </div>
              <div className={`flex items-center gap-1.5 font-mono font-bold px-3 py-1 rounded-xl border ${
                secondsRemaining < 180
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse'
                  : 'bg-amber-500/10 text-[#FFB020] border-amber-500/30'
              }`}>
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>
            </div>

            
            <div className="space-y-4">
              <h3 className="font-heading font-bold text-base text-white leading-snug">
                {currentQ.question}
              </h3>

              {currentQ.codeSnippet && (
                <div className="p-3 bg-black/60 border border-slate-800 rounded-xl font-mono text-xs text-amber-200/90 overflow-x-auto">
                  <pre>{currentQ.codeSnippet}</pre>
                </div>
              )}

              
              <div className="space-y-2.5 pt-2">
                {currentQ.options?.map((opt, oIdx) => {
                  const isSelected = selectedAnswers[qId] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleSelectOption(qId, oIdx)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left text-xs transition-all ${
                        isSelected
                          ? 'bg-[#FFB020]/15 border-[#FFB020] text-white shadow-glow-amber'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isSelected ? 'bg-[#FFB020] text-black font-extrabold' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="font-medium leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => prev - 1)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-30"
              >
                Previous
              </button>

              {isLastQuestion ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGradeAndFinish}
                  className="px-6 py-2.5 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Submit & Verify Score</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((prev) => prev + 1)}
                  className="px-5 py-2.5 rounded-xl font-heading text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 transition-all flex items-center gap-2"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </>
        ) : (

          <div className="text-center space-y-6 py-4">
            <div className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center border shadow-lg ${
              scoreResult.passed
                ? 'bg-teal-500/10 text-teal-400 border-teal-500/30 shadow-glow-teal'
                : 'bg-amber-500/10 text-[#FFB020] border-amber-500/30'
            }`}>
              {scoreResult.passed ? <CheckCircle2 className="w-10 h-10" /> : <Award className="w-10 h-10" />}
            </div>

            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-extrabold text-white">
                {scoreResult.passed ? 'Proof-of-Skill Verified!' : 'Challenge Completed'}
              </h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                {scoreResult.passed
                  ? 'Your challenge result has been verified and attached to this application. The verified skill badge will reflect on your public Pathlit profile.'
                  : 'You completed the challenge. Your answers and score have been submitted alongside your profile.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Score</p>
                <p className="font-heading text-xl font-extrabold text-[#FFB020] mt-1">
                  {scoreResult.percentage}%
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Points</p>
                <p className="font-heading text-xl font-extrabold text-white mt-1">
                  {scoreResult.score}/{scoreResult.maxScore}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Time Taken</p>
                <p className="font-heading text-xl font-extrabold text-teal-400 mt-1">
                  {scoreResult.timeTakenMinutes}m
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl font-heading text-xs font-bold text-black bg-[#FFB020] hover:bg-amber-400 shadow-glow-amber transition-all"
              >
                Proceed to Submit Application
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default SkillChallengeModal;
