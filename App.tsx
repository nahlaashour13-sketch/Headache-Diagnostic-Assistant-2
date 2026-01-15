import React, { useState, useCallback, useMemo } from 'react';
import { Question, Answer, Section, DiagnosisResult, FollowUpResponse, FollowUpAnswers } from './types';
import { SECTIONS, INITIAL_ANSWERS } from './constants';
import { QuestionnaireStep } from './components/QuestionnaireStep';
import { ResultsDisplay } from './components/ResultsDisplay';
import { ProgressBar } from './components/ProgressBar';
import { Spinner } from './components/Spinner';
import { analyzeHeadacheData, generateFollowUpQuestions } from './services/geminiService';

const App: React.FC = () => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer>(INITIAL_ANSWERS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [followUpResponse, setFollowUpResponse] = useState<FollowUpResponse | null>(null);
  const [followUpAnswers, setFollowUpAnswers] = useState<FollowUpAnswers>({});

  const visibleSections = useMemo(() => {
    if (answers.gender_at_birth === 'male') {
      return SECTIONS.filter(section => section.id !== 'menstrual_history');
    }
    return SECTIONS;
  }, [answers.gender_at_birth]);

  const checkDependency = (question: Question, currentAnswers: Answer): boolean => {
      if (!question.dependsOn) return true;
      const dependentAnswer = currentAnswers[question.dependsOn.questionId];
      let dependencyMet = false;

      if (Array.isArray(dependentAnswer)) {
          if (dependentAnswer.includes(question.dependsOn.expectedValue as string)) dependencyMet = true;
      } else if (Array.isArray(question.dependsOn.expectedValue)) {
          if (question.dependsOn.expectedValue.includes(dependentAnswer as string)) dependencyMet = true;
      } else if (question.dependsOn.questionId === 'age' && typeof question.dependsOn.expectedValue === 'string' && question.dependsOn.expectedValue.startsWith('>')) {
          const age = Number(dependentAnswer);
          const ageLimit = parseInt(question.dependsOn.expectedValue.substring(1), 10);
          if (!isNaN(age) && age > ageLimit) dependencyMet = true;
      } else {
          if (dependentAnswer === question.dependsOn.expectedValue) dependencyMet = true;
      }
      return dependencyMet;
  };

  const answeredQuestionsInSection = useMemo(() => {
    return SECTIONS.reduce((acc, section) => {
      acc[section.id] = section.questions.filter(q => {
        if (q.type === 'info') return false; 
        if (!checkDependency(q, answers)) return false;
        const answer = answers[q.id];
        return answer !== undefined && answer !== null && 
               (q.type === 'multiple-choice' ? (Array.isArray(answer) && answer.length > 0) : String(answer).trim() !== '');
      }).length;
      return acc;
    }, {} as Record<string, number>);
  }, [answers]);

  const handleAnswerChange = useCallback((questionId: string, value: any) => {
    setAnswers(prevAnswers => ({ ...prevAnswers, [questionId]: value }));
  }, []);

  const currentSection: Section = visibleSections[currentSectionIndex];

  const isCurrentSectionCompleted = () => {
    if (!currentSection) return false;
    return currentSection.questions.every(q => {
      if (q.type === 'info' || !checkDependency(q, answers)) return true;
      const answer = answers[q.id];
      if (answer === undefined || answer === null) return false; 
      if (q.type === 'multiple-choice') return Array.isArray(answer) && answer.length > 0;
      if (typeof answer === 'string') return answer.trim() !== '';
      return true;
    });
  };
  
  const handleNext = () => {
    if (currentSectionIndex < visibleSections.length - 1) {
      setCurrentSectionIndex(prevIndex => prevIndex + 1);
    } else {
      handleInitialSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentSectionIndex > 0) setCurrentSectionIndex(prevIndex => prevIndex - 1);
  };

  const handleInitialSubmit = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateFollowUpQuestions(answers, visibleSections);
      if (result.questions && result.questions.length > 0) {
        setFollowUpResponse(result);
        const initialFollowUpAnswers: FollowUpAnswers = {};
        result.questions.forEach(q => initialFollowUpAnswers[q.id] = '');
        setFollowUpAnswers(initialFollowUpAnswers);
      } else {
        await handleFinalSubmit({ questions: [] }, {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error generating follow-up.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalSubmit = async (
    fuResponse: FollowUpResponse = followUpResponse!, 
    fuAnswers: FollowUpAnswers = followUpAnswers
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await analyzeHeadacheData(answers, visibleSections, fuResponse, fuAnswers);
      setDiagnosisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error during analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRestart = () => {
    setCurrentSectionIndex(0);
    setAnswers(INITIAL_ANSWERS);
    setDiagnosisResult(null);
    setError(null);
    setShowWelcome(true);
    setFollowUpResponse(null);
    setFollowUpAnswers({});
  };

  if (showWelcome) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-6 text-white">
        <div className="bg-slate-800 p-8 md:p-12 rounded-xl shadow-2xl max-w-2xl text-center">
          <h1 className="text-4xl font-bold mb-6 mt-4">
            Headache Diagnostic Assistant
            <span className="block text-3xl mt-2" dir="rtl">مساعد تشخيص الصداع</span>
          </h1>
          <p className="text-lg text-slate-300 mb-8">
            This tool will guide you through a series of questions to help understand your headache patterns. 
          </p>
          <button
            onClick={() => setShowWelcome(false)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105"
          >
            Start Questionnaire / ابدأ الاستبيان
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 p-4">
        <Spinner />
        <p className="text-white text-xl mt-4">Processing data, please wait...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 text-red-700 p-4">
        <h2 className="text-2xl font-bold mb-4">Error</h2>
        <p className="mb-4">{error}</p>
        <button onClick={handleRestart} className="bg-red-500 hover:bg-red-600 text-white py-2 px-6 rounded-lg">Try Again</button>
      </div>
    );
  }

  if (diagnosisResult) {
    return (
      <ResultsDisplay 
        result={diagnosisResult} 
        onPrint={handlePrint}
        onRestart={handleRestart}
        answers={answers}
        sections={visibleSections}
        followUpResponse={followUpResponse}
        followUpAnswers={followUpAnswers}
      />
    );
  }

  if (followUpResponse && followUpResponse.questions.length > 0) {
    const allAnswered = (Object.values(followUpAnswers) as string[]).every(a => a.trim() !== '');
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-6">
            <div className="bg-slate-800 p-8 rounded-xl shadow-2xl w-full max-w-3xl">
                <h1 className="text-3xl font-bold text-center text-white mb-6">Follow-up Questions</h1>
                <div className="space-y-6">
                    {followUpResponse.questions.map((q) => (
                        <div key={q.id}>
                            <label className="block text-slate-200 mb-2">{q.question.en}</label>
                            <textarea
                                value={followUpAnswers[q.id] || ''}
                                onChange={(e) => setFollowUpAnswers(prev => ({...prev, [q.id]: e.target.value}))}
                                rows={4}
                                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md text-white"
                            />
                        </div>
                    ))}
                </div>
                <button
                    onClick={() => handleFinalSubmit()}
                    disabled={!allAnswered}
                    className="mt-8 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50"
                >
                    Submit Final Answers
                </button>
            </div>
        </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 flex flex-col items-center justify-center p-6">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl w-full max-w-3xl">
        <h1 className="text-3xl font-bold text-center text-white mb-6">{currentSection.title.en}</h1>
        <ProgressBar 
          current={answeredQuestionsInSection[currentSection.id] || 0} 
          total={visibleSections.flatMap(s => s.questions).filter(q => q.sectionId === currentSection.id && q.type !== 'info' && checkDependency(q, answers)).length || 0}
          currentSection={currentSectionIndex + 1}
          totalSections={visibleSections.length}
        />
        <div className="mt-8">
          <QuestionnaireStep section={currentSection} answers={answers} onAnswerChange={handleAnswerChange} />
        </div>
        <div className="mt-10 flex justify-between">
          <button onClick={handlePrevious} disabled={currentSectionIndex === 0} className="bg-slate-600 px-6 py-2 rounded-lg text-white disabled:opacity-50">Previous</button>
          <button onClick={handleNext} disabled={!isCurrentSectionCompleted()} className="bg-blue-500 px-6 py-2 rounded-lg text-white disabled:opacity-50">
            {currentSectionIndex === visibleSections.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;