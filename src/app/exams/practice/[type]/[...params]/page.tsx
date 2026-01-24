'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, XCircle, ArrowRight, ArrowLeftIcon, RotateCcw, Home, RefreshCw, Repeat, X, Calendar, BookOpen, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { useExamStats } from '@/contexts/ExamStatsContext';

interface MCQ {
  _id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  subject: string;
  examYear?: number;
  examMonth?: number;
  appearances?: Array<{
    year: number;
    month: number;
    subject: string;
  }>;
}

interface Progress {
  currentIndex: number;
  answers: Record<string, number>;
  score: number;
  completed: boolean;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const { isSignedIn } = useUser();
  const { fetchStats } = useExamStats();
  const [loading, setLoading] = useState(true);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [showExplanationModal, setShowExplanationModal] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [sessionKey, setSessionKey] = useState('');
  const [showRepeatModal, setShowRepeatModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  const isPracticeExam = params.type === 'exam';
  const paramsArray = params.params as string[];
  const year = isPracticeExam ? paramsArray[0] : undefined;
  const month = isPracticeExam ? paramsArray[1] : undefined;
  const subject = !isPracticeExam ? paramsArray[0] : undefined;

  useEffect(() => {
    fetchMCQs();
  }, [year, month, subject]);

  const fetchMCQs = async () => {
    try {
      setLoading(true);
      const queryParams = isPracticeExam
        ? `?type=exam&year=${year}&month=${month}`
        : `?type=subject&subject=${subject}`;

      const response = await fetch(`/api/exams/practice${queryParams}`);
      
      // Handle rate limiting
      if (response.status === 429) {
        const errorData = await response.json();
        alert(errorData.error || 'Too many requests. Please wait a moment and try again.');
        setLoading(false);
        return;
      }

      // Handle other errors
      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to load questions. Please try again.');
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setMcqs(data.mcqs);
        const key = isPracticeExam ? `exam_${year}_${month}` : `subject_${subject}`;
        setSessionKey(key);

        // Try to load progress from server if logged in, otherwise from localStorage
        let progressData = null;
        
        if (isSignedIn && data.progress) {
          progressData = data.progress;
        } else {
          // Load from localStorage
          const localProgressStr = localStorage.getItem(`gulfmedexams_${key}`);
          if (localProgressStr) {
            progressData = JSON.parse(localProgressStr);
          }
        }

        if (progressData) {
          setAnswers(progressData.answers);
          setScore(progressData.score);
          setCompleted(progressData.completed);
          
          // If test is completed, don't set currentIndex (will show results screen)
          // Otherwise, restore the current index
          if (!progressData.completed) {
            setCurrentIndex(progressData.currentIndex);
            // Show continuation banner if there's progress
            if (Object.keys(progressData.answers).length > 0) {
              setIsContinuing(true);
              setTimeout(() => setIsContinuing(false), 5000);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching MCQs:', error);
      alert('Failed to load questions. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async () => {
    const progressData = {
      currentIndex,
      answers,
      score,
      completed
    };

    // Save to localStorage always
    localStorage.setItem(`gulfmedexams_${sessionKey}`, JSON.stringify(progressData));

    // Also save to server if logged in
    if (isSignedIn) {
      try {
        await fetch('/api/exams/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionKey,
            currentIndex,
            answers,
            score,
            completed
          })
        });
      } catch (error) {
        console.error('Error saving progress to server:', error);
      }
    }
  };

  useEffect(() => {
    if (mcqs.length > 0 && Object.keys(answers).length > 0) {
      saveProgress();
    }
  }, [answers, currentIndex, completed]);

  // Handle Enter key for next question
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only handle Enter key when test is active, not completed, and no modals are open
      if (
        e.key === 'Enter' &&
        !completed &&
        !showExplanationModal &&
        !showRepeatModal &&
        !showResetConfirm &&
        mcqs.length > 0 &&
        currentIndex < mcqs.length &&
        answers[mcqs[currentIndex]?._id] !== undefined // Only if question is answered
      ) {
        e.preventDefault();
        if (currentIndex < mcqs.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setShowExplanation(false);
        } else {
          setCompleted(true);
          // Save progress with completed status immediately
          const progressData = {
            currentIndex,
            answers,
            score,
            completed: true
          };
          localStorage.setItem(`gulfmedexams_${sessionKey}`, JSON.stringify(progressData));
          if (isSignedIn) {
            fetch('/api/exams/progress', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionKey,
                currentIndex,
                answers,
                score,
                completed: true
              })
            }).catch(error => {
              console.error('Error saving progress to server:', error);
            });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [completed, showExplanationModal, showRepeatModal, showResetConfirm, answers, currentIndex, mcqs, sessionKey, isSignedIn, score]);

  const handleAnswer = (optionIndex: number) => {
    const currentMCQ = mcqs[currentIndex];
    setAnswers(prev => ({ ...prev, [currentMCQ._id]: optionIndex }));
    setShowExplanation(true);

    // Calculate score
    if (optionIndex === currentMCQ.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowExplanation(false);
    } else {
      setCompleted(true);
      // Save progress with completed status immediately
      const progressData = {
        currentIndex,
        answers,
        score,
        completed: true
      };
      localStorage.setItem(`gulfmedexams_${sessionKey}`, JSON.stringify(progressData));
      if (isSignedIn) {
        fetch('/api/exams/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionKey,
            currentIndex,
            answers,
            score,
            completed: true
          })
        }).catch(error => {
          console.error('Error saving progress to server:', error);
        });
      }
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      const prevMCQ = mcqs[currentIndex - 1];
      setShowExplanation(answers[prevMCQ._id] !== undefined);
    }
  };

  const handleRestart = async () => {
    // Clear localStorage
    localStorage.removeItem(`gulfmedexams_${sessionKey}`);
    
    // Clear server progress if logged in
    if (isSignedIn) {
      try {
        await fetch(`/api/exams/progress?sessionKey=${sessionKey}`, {
          method: 'DELETE'
        });
      } catch (error) {
        console.error('Error clearing server progress:', error);
      }
    }
    
    // Reset all state
    setCurrentIndex(0);
    setAnswers({});
    setScore(0);
    setCompleted(false);
    setShowExplanation(false);
    setShowExplanationModal(false);
    
    // Refresh stats context to update main selector screen
    // This will remove "Completed" status and show "In Progress" when user starts answering
    try {
      await fetchStats(true); // Force refresh to update progress
    } catch (error) {
      console.error('Error refreshing stats:', error);
    }
  };

  const handleResetProgress = async () => {
    // Clear localStorage
    localStorage.removeItem(`gulfmedexams_${sessionKey}`);
    
    // Clear server progress if logged in
    if (isSignedIn) {
      try {
        await fetch(`/api/exams/progress?sessionKey=${sessionKey}`, {
          method: 'DELETE'
        });
      } catch (error) {
        console.error('Error resetting server progress:', error);
      }
    }
    
    setCurrentIndex(0);
    setAnswers({});
    setScore(0);
    setCompleted(false);
    setShowExplanation(false);
    setShowResetConfirm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">
            {isPracticeExam ? 'Loading Exam' : 'Loading Practice'}
          </h2>
          <p className="text-sm text-gray-500">
            {isPracticeExam 
              ? `${MONTHS[parseInt(month ?? '0') - 1]} ${year}` 
              : subject}
          </p>
        </div>
      </div>
    );
  }

  if (mcqs.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Questions Found</h1>
          <p className="text-gray-600 mb-6">There are no questions available for this selection.</p>
          <Link href="/exams" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Exams
          </Link>
        </div>
      </div>
    );
  }

  if (completed) {
    const percentage = ((score / mcqs.length) * 100).toFixed(1);
    const passed = parseFloat(percentage) >= 60;

    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 py-8 sm:py-12 md:py-16">
          {/* Header */}
          <Link href="/exams" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Exams
          </Link>

          {/* Results Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-6 sm:p-8 md:p-10 text-center mb-6">
            <div className={`w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${passed ? 'bg-green-100' : 'bg-orange-100'}`}>
              {passed ? (
                <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12 text-green-600" />
              ) : (
                <XCircle className="w-10 h-10 sm:w-12 sm:h-12 text-orange-600" />
              )}
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              {passed ? 'Great Job!' : 'Keep Practicing!'}
            </h1>
            <p className="text-gray-600 mb-8">
              {isPracticeExam 
                ? `${MONTHS[parseInt(month ?? '1') - 1]} ${year} Exam` 
                : `${subject} Practice`}
            </p>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-8">
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">{score}</div>
                <div className="text-xs sm:text-sm text-gray-600">Correct</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">{mcqs.length - score}</div>
                <div className="text-xs sm:text-sm text-gray-600">Wrong</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className={`text-3xl sm:text-4xl font-bold mb-1 ${passed ? 'text-green-600' : 'text-orange-600'}`}>{percentage}%</div>
                <div className="text-xs sm:text-sm text-gray-600">Score</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Practice Again
              </button>
              <Link
                href="/exams"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-50 transition-colors border-2 border-gray-200"
              >
                <Home className="w-4 h-4" />
                Back to Exams
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentMCQ = mcqs[currentIndex];
  const userAnswer = answers[currentMCQ._id];
  const isAnswered = userAnswer !== undefined;
  const isCorrect = userAnswer === currentMCQ.correctAnswer;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Mobile-First Header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm lg:static lg:bg-transparent lg:backdrop-blur-none lg:border-0 lg:shadow-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 lg:pt-4 lg:pb-2">
          <div className="flex items-center justify-between lg:justify-start">
            <div className="flex-1 lg:flex-initial">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {isPracticeExam ? 'Exam Practice' : 'Subject Practice'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-2xl font-bold text-gray-900">
                {isPracticeExam 
                  ? `${MONTHS[parseInt(month ?? '1') - 1]} ${year}` 
                  : subject}
              </h1>
            </div>
            <Link href="/exams" className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white rounded-xl transition-colors text-sm font-semibold shadow-sm">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Exit</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-24 lg:pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4">
          {/* Left Column - Question & Options */}
          <div className="lg:col-span-8 relative">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-4 md:p-4 lg:mb-24 flex flex-col lg:min-h-[calc(100vh-220px)]">
              {/* Question Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span className="text-xs md:text-sm font-bold text-gray-900">
                    Q{currentIndex + 1}
                  </span>
                  <span className="text-[10px] sm:text-xs text-gray-400">/ {mcqs.length}</span>
                  {isPracticeExam && (
                    <div className="ml-0.5 sm:ml-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold">
                      {currentMCQ.subject}
                    </div>
                  )}
                  {!isPracticeExam && currentMCQ.appearances && currentMCQ.appearances.length > 0 && (
                    <div className="ml-0.5 sm:ml-1 bg-blue-50 border border-blue-200 text-blue-700 px-2 py-0.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center">
                      <span className="font-bold">Appeared in:</span> <span className="ml-1 font-semibold">{currentMCQ.appearances.map((app, idx) => 
                        `${MONTHS[app.month - 1]} ${app.year}`
                      ).join(', ')}</span>
                    </div>
                  )}
                </div>
                {currentMCQ.appearances && currentMCQ.appearances.length > 1 && (
                  <button
                    onClick={() => setShowRepeatModal(true)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-[10px] font-semibold hover:bg-orange-200 transition-colors"
                  >
                    <Repeat className="w-3 h-3" />
                    <span className="hidden sm:inline">Repeat</span>
                  </button>
                )}
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="h-1.5 lg:h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                    style={{ width: `${((currentIndex + 1) / mcqs.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question */}
              <div className="mb-4">
                <h2 className="text-[15px] sm:text-base md:text-base font-semibold text-gray-900 leading-relaxed">
                  {currentMCQ.question}
                </h2>
              </div>

              {/* Options + Explanation */}
              <div className="flex flex-col flex-1">
                <div className="space-y-2.5 sm:space-y-2 sm:min-h-[280px] md:min-h-[240px]">
                  {currentMCQ.options.map((option, index) => {
                    const isSelected = userAnswer === index;
                    const isCorrectOption = index === currentMCQ.correctAnswer;

                    let bgColor = 'bg-gray-50 hover:bg-gray-100';
                    let borderColor = 'border-gray-200';
                    let textColor = 'text-gray-900';
                    let ringColor = '';

                    if (isAnswered) {
                      if (isCorrectOption) {
                        bgColor = 'bg-green-50';
                        borderColor = 'border-green-400';
                        textColor = 'text-green-900';
                        ringColor = 'ring-2 ring-green-400';
                      } else if (isSelected) {
                        bgColor = 'bg-red-50';
                        borderColor = 'border-red-400';
                        textColor = 'text-red-900';
                        ringColor = 'ring-2 ring-red-400';
                      }
                    } else if (isSelected) {
                      bgColor = 'bg-blue-50';
                      borderColor = 'border-blue-400';
                      ringColor = 'ring-2 ring-blue-400';
                    }

                    return (
                      <div
                        key={index}
                        className={`w-full text-left px-3 sm:px-3 md:px-4 py-2.5 sm:py-2.5 md:py-3 rounded-xl border transition-colors ${bgColor} ${borderColor} ${textColor} ${ringColor} ${!isAnswered ? 'cursor-pointer active:opacity-80' : 'cursor-default'}`}
                        onClick={() => !isAnswered && handleAnswer(index)}
                      >
                        <div className="flex items-start gap-2 sm:gap-2">
                          <span className="flex-1 text-sm sm:text-sm leading-relaxed">{option}</span>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {isAnswered && isCorrectOption && (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowExplanationModal(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white text-xs font-medium rounded-lg transition-colors"
                                >
                                  <Lightbulb className="w-3 h-3" />
                                  Explanation
                                </button>
                                <CheckCircle2 className="w-4 h-4 text-green-600" />
                              </>
                            )}
                            {isAnswered && isSelected && !isCorrectOption && (
                              <XCircle className="w-4 h-4 text-red-600" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Floating Bottom Navigation */}
            <div className="fixed bottom-4 left-0 right-0 px-3 sm:px-4 z-30">
              <div className="max-w-3xl mx-auto lg:mx-0 bg-white/95 backdrop-blur-md border border-gray-200 shadow-2xl rounded-full p-2.5 lg:p-2.5">
                <div className="flex items-center justify-between gap-2 lg:gap-2 h-11 lg:h-10">
                  <button
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                    className="h-full flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 lg:px-4 bg-gray-100 text-gray-700 text-sm lg:text-sm font-semibold rounded-full hover:bg-gray-200 active:bg-gray-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ArrowLeftIcon className="w-3.5 h-3.5 lg:w-3.5 lg:h-3.5" />
                    <span className="sm:inline">Previous</span>
                  </button>
                  
                  <div className="hidden lg:flex items-center gap-1.5 text-xs h-full">
                    <div className="px-2.5 py-1 bg-gray-100 rounded-md font-semibold text-gray-700">
                      {currentIndex + 1} / {mcqs.length}
                    </div>
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={!isAnswered}
                    className="h-full flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 lg:px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm lg:text-sm font-semibold rounded-full hover:from-blue-600 hover:to-blue-700 active:from-blue-700 active:to-blue-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
                  >
                    <span>{currentIndex === mcqs.length - 1 ? 'Finish' : 'Next'}</span>
                    <ArrowRight className="w-3.5 h-3.5 lg:w-3.5 lg:h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Stats */}
          <div className="hidden lg:block lg:col-span-4">
            <div className="sticky top-4 space-y-4">
              {/* Auto-save & Exit */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    <span>Auto-saved</span>
                  </div>
                  <Link href="/exams" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-xs font-semibold">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Exit
                  </Link>
                </div>
              </div>

              {/* Progress Stats */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                <h3 className="text-sm font-bold text-gray-900 mb-5 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
                  Progress
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Answered</span>
                    <span className="text-2xl font-bold text-gray-900">{Object.keys(answers).length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Remaining</span>
                    <span className="text-2xl font-bold text-gray-900">{mcqs.length - Object.keys(answers).length}</span>
                  </div>
                  <div className="h-px bg-gray-100"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Correct</span>
                    <span className="text-2xl font-bold text-green-600">{score}</span>
                  </div>

                </div>
              </div>

              {/* Start Over */}
              {Object.keys(answers).length > 0 && (
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full px-3 py-2 bg-white text-gray-600 font-medium rounded-lg hover:bg-gray-50 transition-colors border border-gray-200 flex items-center justify-center gap-1.5 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Start Over
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

        {/* Explanation Modal */}
        {showExplanationModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto">
              <div className="sticky top-0 bg-white px-4 py-3 border-b border-gray-100 flex justify-between items-center rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isCorrect ? 'bg-green-100' : 'bg-orange-100'
                  }`}>
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-orange-600" />
                    )}
                  </div>
                  <div>
                    <h3 className={`text-sm md:text-base font-bold ${
                      isCorrect ? 'text-green-900' : 'text-orange-900'
                    }`}>
                      {isCorrect ? 'Correct!' : 'Incorrect'}
                    </h3>
                    <p className="text-xs text-gray-500">Question {currentIndex + 1} of {mcqs.length}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowExplanationModal(false)} 
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="px-4 py-4">
                <div className="mb-3">
                  <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Your Answer</div>
                  <div className={`p-3 rounded-lg ${
                    isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                  }`}>
                    <div className={`text-sm font-medium ${
                      isCorrect ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {currentMCQ.options[userAnswer ?? 0]}
                    </div>
                  </div>
                </div>
                {!isCorrect && (
                  <div className="mb-3">
                    <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Correct Answer</div>
                    <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                      <div className="text-sm font-medium text-green-900">
                        {currentMCQ.options[currentMCQ.correctAnswer]}
                      </div>
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2">Explanation</div>
                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <p className="text-xs md:text-sm text-gray-800 leading-relaxed">{currentMCQ.explanation}</p>
                  </div>
                </div>
              </div>
              <div className="sticky bottom-0 bg-white px-4 py-3 border-t border-gray-100 rounded-b-2xl">
                <button
                  onClick={() => setShowExplanationModal(false)}
                  className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md shadow-blue-500/30"
                >
                  Got it!
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Repeat Modal */}
        {showRepeatModal && currentMCQ.appearances && currentMCQ.appearances.length > 0 && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
              <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                    <Repeat className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Repeated Question</h3>
                    <p className="text-xs text-gray-500 mt-0.5">This question has appeared before</p>
                  </div>
                </div>
                <button onClick={() => setShowRepeatModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-5 sm:px-6 py-5 sm:py-6">
                <p className="text-sm text-gray-600 mb-4">This question has appeared in the following exams:</p>
                <div className="space-y-2.5">
                  {currentMCQ.appearances.map((appearance, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">
                            {MONTHS[appearance.month - 1]} {appearance.year}
                          </div>
                          <div className="text-xs text-gray-600">{appearance.subject}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setShowRepeatModal(false)}
                  className="w-full mt-5 px-4 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Start Over Confirmation Modal */}
        {showResetConfirm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center flex-shrink-0">
                  <RefreshCw className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-1.5">Start Over?</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Your progress ({Object.keys(answers).length} answered) will be cleared. Start fresh from Q1.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetProgress}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-md shadow-orange-500/30"
                >
                  Start Over
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
}
