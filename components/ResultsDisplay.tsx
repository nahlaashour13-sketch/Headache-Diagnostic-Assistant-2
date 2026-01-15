import { DiagnosisResult, Answer, Section, Question, MenstrualCycleTrackingAnswer, MenstrualCycleMonth, FollowUpResponse, FollowUpAnswers } from '../types';
import React from 'react';

interface ResultsDisplayProps {
  result: DiagnosisResult;
  answers: Answer;
  sections: Section[];
  onPrint: () => void;
  onRestart: () => void;
  followUpResponse: FollowUpResponse | null;
  followUpAnswers: FollowUpAnswers;
}

const getAnswerDisplayValue = (question: Question | undefined, answerValue: any, allAnswers: Answer): React.ReactNode => {
  if (answerValue === undefined || answerValue === null) return 'Not answered';
  if (!question) return String(answerValue);

  if (question.type === 'multiple-choice' && Array.isArray(answerValue)) {
      if (!question.options || answerValue.length === 0) return 'None selected';
      const selectedLabels = answerValue.map(val => {
          const foundOption = question.options?.find(o => o.value === val);
          return foundOption ? foundOption.label : { en: String(val), ar: String(val) };
      });
      let details = '';
      if(answerValue.includes('other')) {
          const other = allAnswers[`${question.id}_other`];
          if (other) details = ` (${other})`;
      }
      return (
          <div className="flex flex-col">
              <span className="text-slate-100">{selectedLabels.map(l => l.en).join(', ')}{details}</span>
              <span dir="rtl" className="text-slate-300 text-sm mt-1">{selectedLabels.map(l => l.ar).join('، ')}</span>
          </div>
      );
  }

  if (question.type === 'single-choice' || question.type === 'scale') {
    const opt = question.options?.find(o => o.value === answerValue);
    if (opt) {
        return (
            <div className="flex flex-col">
              <span className="text-slate-100">{opt.label.en}</span>
              <span dir="rtl" className="text-slate-300 text-sm mt-1">{opt.label.ar}</span>
            </div>
        );
    }
    return String(answerValue);
  }

  if (question.type === 'yes-no') {
      return answerValue === 'yes' ? <span>Yes / نعم</span> : <span>No / لا</span>;
  }
  
  if (question.type === 'menstrual-tracking') {
    const trackingData = answerValue as MenstrualCycleTrackingAnswer;
    if (!trackingData) return "No data."
    return <span className="text-slate-100 italic">Tracking data provided (Included in medical report)</span>;
  }

  return <span className="text-slate-100">{String(answerValue)}</span>;
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, answers, sections, onPrint, onRestart, followUpResponse, followUpAnswers }) => {
  return (
    <div className="min-h-screen bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
      <div className="max-w-4xl mx-auto bg-slate-800 shadow-2xl rounded-2xl overflow-hidden border border-slate-700">
        
        {/* Header Header */}
        <div className="bg-slate-900 p-8 text-center border-b border-slate-700">
          <h1 className="text-3xl font-extrabold text-white">Clinical Analysis Report</h1>
          <h2 dir="rtl" className="text-xl font-bold text-slate-300 mt-2">تقرير التحليل السريري</h2>
        </div>

        <div className="p-8 space-y-10">
          
          {/* Summary Card */}
          <div className="bg-slate-750/50 rounded-xl p-8 border border-blue-500/30">
            <h2 className="text-xl font-bold text-blue-300 mb-6 pb-2 border-b border-slate-700">1. Diagnostic Summary / ملخص التشخيص</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-widest">Diagnosis</span>
                <div className="text-2xl font-bold text-green-400">{result.potentialDiagnosis}</div>
              </div>
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-widest">Confidence</span>
                <div className="text-2xl font-bold">{result.confidence || 'Moderate'}</div>
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-slate-100 text-lg italic">"{result.interpretation}"</p>
              <div className="pt-4 border-t border-slate-700">
                <p className="text-slate-300">{result.recommendations}</p>
              </div>
            </div>
          </div>

          {/* Red Flags */}
          {result.redFlagsFound && result.redFlagsFound.length > 0 && (
            <div className="bg-red-900/20 rounded-xl p-6 border border-red-500/50">
              <h2 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
                <span>⚠️ Clinical Red Flags / علامات خطر</span>
              </h2>
              <ul className="list-disc list-inside space-y-2 text-red-100">
                {result.redFlagsFound.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          )}

          {/* Detailed Response Log Section - Printed on new page */}
          <div className="page-break pt-10 border-t border-slate-700">
            <h3 className="text-xl font-bold text-slate-300 mb-8">2. Detailed Response Log / سجل الإجابات</h3>
            <div className="space-y-8">
              {sections.map(section => {
                  const answered = section.questions.filter(q => q.type !== 'info' && answers[q.id]);
                  if (answered.length === 0) return null;
                  return (
                    <div key={section.id} className="bg-slate-900/30 rounded-lg overflow-hidden border border-slate-700">
                      <div className="bg-slate-700 px-6 py-2 border-b border-slate-700">
                        <h4 className="text-xs font-bold text-blue-300 uppercase tracking-widest">{section.title.en}</h4>
                      </div>
                      <div className="divide-y divide-slate-800">
                        {answered.map(q => (
                          <div key={q.id} className="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="text-sm font-medium text-slate-300">
                              {String(q.question_text.en).replace(/<[^>]*>?/gm, '')}
                              <div dir="rtl" className="text-xs text-slate-500 mt-1">{String(q.question_text.ar).replace(/<[^>]*>?/gm, '')}</div>
                            </div>
                            <div className="md:text-right">
                                {getAnswerDisplayValue(q, answers[q.id], answers)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
              })}
            </div>
          </div>

          {/* Action Footer */}
          <div className="action-buttons pt-12 border-t border-slate-700 flex flex-col sm:flex-row justify-center gap-6 no-print">
            <button
              onClick={onPrint}
              className="bg-green-600 hover:bg-green-500 text-white font-bold py-4 px-10 rounded-xl shadow-lg transition-all flex items-center gap-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Print Full Report / طباعة التقرير</span>
            </button>
            <button
              onClick={onRestart}
              className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-10 rounded-xl transition-all"
            >
              Start New Assessment
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};