'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, CheckCircle2, XCircle, Eye, EyeOff, AlertTriangle, Trophy, RotateCcw, Home, ChevronRight, Lightbulb, ArrowLeftIcon, ArrowRight, X } from 'lucide-react';
import Link from 'next/link';

interface MCQ {
  _id: string;
  number: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  subject: string;
}

const MOCK_TEST_STORAGE_KEY = 'gulfmedexams_mock_test';

export default function MockTestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showExplanationModal, setShowExplanationModal] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(14400); // 4 hours in seconds
  const [isTestActive, setIsTestActive] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchMockTest();
  }, []);

  useEffect(() => {
    if (isTestActive && timeRemaining > 0 && !testCompleted) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleEndTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTestActive, timeRemaining, testCompleted]);

  // Handle Enter key for next question
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only handle Enter key when test is active, not completed, and no modals are open
      if (
        e.key === 'Enter' &&
        isTestActive &&
        !testCompleted &&
        !showEndConfirm &&
        !showExplanationModal &&
        selectedOption !== null // Only if question is answered
      ) {
        e.preventDefault();
        if (currentIndex < mcqs.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setSelectedOption(answers[currentIndex + 1] ?? null);
          setShowExplanation(answers[currentIndex + 1] !== undefined);
        } else {
          // End test logic
          setIsTestActive(false);
          setTestCompleted(true);
          setShowEndConfirm(false);
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [isTestActive, testCompleted, showEndConfirm, showExplanationModal, selectedOption, currentIndex, mcqs.length, answers]);

  const fetchMockTest = async () => {
    try {
      setLoading(true);
      
      // Check for existing test in localStorage
      const storedTestStr = localStorage.getItem(MOCK_TEST_STORAGE_KEY);
      
      if (storedTestStr) {
        const storedTest = JSON.parse(storedTestStr);
        const elapsedTime = Math.floor((Date.now() - storedTest.startTime) / 1000);
        const remainingTime = Math.max(0, 14400 - elapsedTime);
        
        // If time is up, we need to fetch questions again to show results
        if (remainingTime === 0) {
          // Fetch questions for showing results
          const response = await fetch('/api/exams/mock');
          const data = await response.json();
          
          if (response.ok) {
            setMcqs(data.mcqs);
            setAnswers(storedTest.answers);
            setCurrentIndex(storedTest.currentIndex);
            setTimeRemaining(0);
            setTestCompleted(true);
            setIsTestActive(false);
          }
          setLoading(false);
          return;
        }
        
        // Restore test - need to fetch questions again (not stored for security)
        const response = await fetch('/api/exams/mock');
        const data = await response.json();
        
        if (response.ok) {
          setMcqs(data.mcqs);
          setAnswers(storedTest.answers);
          setCurrentIndex(storedTest.currentIndex);
          setTimeRemaining(remainingTime);
          setStartTime(storedTest.startTime);
          setSelectedOption(storedTest.answers[storedTest.currentIndex] ?? null);
          setShowExplanation(storedTest.answers[storedTest.currentIndex] !== undefined);
          setIsTestActive(true);
        }
        setLoading(false);
        return;
      }
      
      // Fetch new test
      const response = await fetch('/api/exams/mock');
      const data = await response.json();

      if (response.ok) {
        const newStartTime = Date.now();
        setMcqs(data.mcqs);
        setStartTime(newStartTime);
        setIsTestActive(true);
        
        // Save minimal data to localStorage (no questions/answers/explanations)
        localStorage.setItem(MOCK_TEST_STORAGE_KEY, JSON.stringify({
          answers: {},
          currentIndex: 0,
          startTime: newStartTime,
          totalQuestions: data.mcqs.length
        }));
      }
    } catch (error) {
      console.error('Error fetching mock test:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return; // Answer already selected (locked)
    
    const newAnswers = { ...answers, [currentIndex]: optionIndex };
    setSelectedOption(optionIndex);
    setAnswers(newAnswers);
    setShowExplanation(true);
    
    // Save to localStorage
    const storedTestStr = localStorage.getItem(MOCK_TEST_STORAGE_KEY);
    if (storedTestStr) {
      const storedTest = JSON.parse(storedTestStr);
      storedTest.answers = newAnswers;
      storedTest.currentIndex = currentIndex;
      localStorage.setItem(MOCK_TEST_STORAGE_KEY, JSON.stringify(storedTest));
    }
  };

  const handleNext = () => {
    if (currentIndex < mcqs.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(answers[currentIndex + 1] ?? null);
      setShowExplanation(answers[currentIndex + 1] !== undefined);
    } else {
      handleEndTest();
    }
  };

  const handleEndTest = () => {
    setIsTestActive(false);
    setTestCompleted(true);
    setShowEndConfirm(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // Clear localStorage
    localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
  };

  const calculateResults = () => {
    const attemptedQuestions = Object.keys(answers);
    let correct = 0;
    const subjectStats: Record<string, { correct: number; total: number; attempted: number }> = {};

    mcqs.forEach((mcq, index) => {
      if (!subjectStats[mcq.subject]) {
        subjectStats[mcq.subject] = { correct: 0, total: 0, attempted: 0 };
      }
      subjectStats[mcq.subject].total++;

      const userAnswer = answers[index];
      if (userAnswer !== undefined) {
        subjectStats[mcq.subject].attempted++;
        if (userAnswer === mcq.correctAnswer) {
          correct++;
          subjectStats[mcq.subject].correct++;
        }
      }
    });

    const attempted = attemptedQuestions.length;
    const wrong = attempted - correct;
    const percentage = attempted > 0 ? ((correct / attempted) * 100).toFixed(1) : '0.0';

    return { correct, wrong, attempted, percentage, subjectStats };
  };

  const handleRestart = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-green-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Loading Mock Test</h2>
          <p className="text-sm text-gray-500">210 questions</p>
        </div>
      </div>
    );
  }

  if (testCompleted) {
    const results = calculateResults();
    const passed = parseFloat(results.percentage) >= 60;

    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 py-8 sm:py-12 md:py-16">
          <Link href="/exams" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Exams
          </Link>

          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-6 sm:p-8 md:p-10 text-center mb-6">
            <div className={`w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${passed ? 'bg-green-100' : 'bg-orange-100'}`}>
              {passed ? (
                <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-green-600" />
              ) : (
                <AlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 text-orange-600" />
              )}
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Mock Test Completed!
            </h1>
            <p className="text-gray-600 mb-8">
              {passed ? 'Excellent performance!' : 'Keep practicing to improve!'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-8">
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="text-2xl sm:text-3xl font-bold text-green-600 mb-1">{results.correct}</div>
                <div className="text-xs sm:text-sm text-gray-600">Correct</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="text-2xl sm:text-3xl font-bold text-red-600 mb-1">{results.wrong}</div>
                <div className="text-xs sm:text-sm text-gray-600">Wrong</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{results.attempted}</div>
                <div className="text-xs sm:text-sm text-gray-600">Attempted</div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className={`text-2xl sm:text-3xl font-bold mb-1 ${passed ? 'text-green-600' : 'text-orange-600'}`}>{results.percentage}%</div>
                <div className="text-xs sm:text-sm text-gray-600">Score</div>
              </div>
            </div>

            {/* Subject-wise Results */}
            <div className="mb-4">
              <h3 className="text-sm font-bold text-gray-900 mb-2">Subject Performance</h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(results.subjectStats).map(([subject, stats]) => {
                  const subjectPercentage = stats.attempted > 0 ? ((stats.correct / stats.attempted) * 100).toFixed(1) : '0.0';
                  return (
                    <div key={subject} className="bg-gray-50 rounded-lg p-2 text-left border border-gray-200">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-gray-900 text-xs">{subject}</h4>
                        <span className={`text-sm font-bold ${parseFloat(subjectPercentage) >= 60 ? 'text-green-600' : 'text-orange-600'}`}>
                          {subjectPercentage}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-gray-600 mb-1.5">
                        <span>{stats.correct}/{stats.attempted} correct</span>
                        <span>{stats.attempted}/{stats.total} attempted</span>
                      </div>
                      <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${parseFloat(subjectPercentage) >= 60 ? 'bg-green-500' : 'bg-orange-500'}`}
                          style={{ width: `${subjectPercentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 mb-3">
              <button
                onClick={handleRestart}
                className="flex-1 inline-flex items-center justify-center gap-2 h-9 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Test
              </button>
              <Link
                href="/exams"
                className="flex-1 inline-flex items-center justify-center gap-2 h-9 bg-white text-gray-900 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors border border-gray-200"
              >
                <Home className="w-3.5 h-3.5" />
                Back
              </Link>
            </div>

            <button
              onClick={() => setShowResults(!showResults)}
              className="w-full inline-flex items-center justify-center gap-2 h-9 text-xs text-blue-600 hover:bg-blue-50 font-medium rounded-lg border border-blue-200 transition-colors"
            >
              {showResults ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showResults ? 'Hide' : 'Review'} All Questions
            </button>
          </div>

          {/* Review Questions */}
          {showResults && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-gray-900">Question Review</h2>
              {mcqs.map((mcq, index) => {
                const userAnswer = answers[index];
                const isCorrect = userAnswer === mcq.correctAnswer;
                const wasAnswered = userAnswer !== undefined;

                return (
                  <div key={mcq._id} className="bg-white border border-gray-200 rounded-lg p-3">
                    <div className="flex items-start gap-2 mb-2">
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        !wasAnswered ? 'bg-gray-300 text-gray-600' :
                        isCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="text-[10px] text-gray-500 mb-1">{mcq.subject}</div>
                        <h3 className="font-semibold text-gray-900 text-xs mb-2">{mcq.question}</h3>
                        <div className="space-y-1.5 mb-2">
                          {mcq.options.map((option, optIdx) => {
                            const isUserAnswer = userAnswer === optIdx;
                            const isCorrectOption = mcq.correctAnswer === optIdx;
                            
                            return (
                              <div
                                key={optIdx}
                                className={`p-2.5 rounded-lg border ${
                                  isCorrectOption ? 'bg-green-50 border-green-500' :
                                  isUserAnswer ? 'bg-red-50 border-red-500' :
                                  'bg-gray-50 border-gray-200'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-sm flex-1">{option}</span>
                                  {isCorrectOption && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                                  {isUserAnswer && !isCorrectOption && <XCircle className="w-4 h-4 text-red-600" />}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5">
                          <p className="text-xs text-gray-700"><strong className="text-blue-900">Explanation:</strong> {mcq.explanation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const currentMCQ = mcqs[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentMCQ.correctAnswer;
  const answeredCount = Object.keys(answers).length;

  const currentStats = calculateResults();

  return (
    <div className="min-h-screen bg-white">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setShowEndConfirm(true)}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            End Test
          </button>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
            timeRemaining < 600 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
          }`}>
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono">{formatTime(timeRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6 pb-28 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
          {/* Left Column - Question */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl sm:rounded-xl lg:rounded-2xl border border-gray-200 sm:border-0 lg:border p-3 sm:p-0 lg:p-6 shadow-sm sm:shadow-none lg:shadow-sm">
              {/* Question Number & Subject */}
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-sm sm:text-base font-bold text-gray-900">{currentIndex + 1}</span>
                  <span className="text-[10px] sm:text-xs text-gray-400">/ {mcqs.length}</span>
                  <div className="ml-0.5 sm:ml-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold">
                    {currentMCQ.subject}
                  </div>
                </div>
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
                <div className="space-y-2.5 sm:space-y-2 lg:min-h-[320px]">
                  {currentMCQ.options.map((option, index) => {
                    const isSelected = selectedOption === index;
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
                      <button
                        key={index}
                        onClick={() => !isAnswered && handleSelectOption(index)}
                        disabled={isAnswered}
                        className={`w-full text-left px-3 sm:px-3 md:px-4 py-2.5 sm:py-2.5 md:py-3 rounded-xl border transition-colors ${bgColor} ${borderColor} ${textColor} ${ringColor} ${!isAnswered ? 'cursor-pointer active:opacity-80' : 'cursor-default'}`}
                      >
                        <div className="flex items-start gap-2 sm:gap-2">
                          <span className="flex-1 text-sm sm:text-sm leading-relaxed">{option}</span>
                          {isAnswered && isCorrectOption && (
                            <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                          )}
                          {isAnswered && isSelected && !isCorrectOption && (
                            <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="hidden lg:block flex-1" />

                {/* View Explanation Button - Only show in review mode (after test completion) */}
                <div className="mt-4 sm:mt-2 h-11 sm:h-10">
                  {isAnswered && testCompleted && (
                    <button
                      onClick={() => setShowExplanationModal(true)}
                      className="w-full h-full inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-sm sm:text-sm font-semibold transition-colors bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700 text-white shadow-sm"
                    >
                      <Lightbulb className="w-4 h-4" />
                      View Explanation
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Floating Bottom Navigation */}
            <div className="fixed bottom-4 left-0 right-0 px-3 sm:px-4 z-30">
              <div className="max-w-3xl mx-auto lg:mx-0 bg-white/95 backdrop-blur-md border border-gray-200 shadow-2xl rounded-full p-2.5 lg:p-2.5">
                <div className="flex items-center justify-between gap-2 lg:gap-2 h-11 lg:h-10">
                  <button
                    onClick={() => {
                      const newIndex = Math.max(0, currentIndex - 1);
                      setCurrentIndex(newIndex);
                      setSelectedOption(answers[newIndex] ?? null);
                      setShowExplanation(answers[newIndex] !== undefined);
                      
                      // Save to localStorage
                      const storedTest = localStorage.getItem(MOCK_TEST_STORAGE_KEY);
                      if (storedTest) {
                        const parsed = JSON.parse(storedTest);
                        parsed.currentIndex = newIndex;
                        localStorage.setItem(MOCK_TEST_STORAGE_KEY, JSON.stringify(parsed));
                      }
                    }}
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
                    onClick={() => {
                      if (currentIndex === mcqs.length - 1) {
                        setShowEndConfirm(true);
                      } else {
                        const newIndex = currentIndex + 1;
                        setCurrentIndex(newIndex);
                        setSelectedOption(answers[newIndex] ?? null);
                        setShowExplanation(answers[newIndex] !== undefined);
                        
                        // Save to localStorage
                        const storedTest = localStorage.getItem(MOCK_TEST_STORAGE_KEY);
                        if (storedTest) {
                          const parsed = JSON.parse(storedTest);
                          parsed.currentIndex = newIndex;
                          localStorage.setItem(MOCK_TEST_STORAGE_KEY, JSON.stringify(parsed));
                        }
                      }
                    }}
                    disabled={!isAnswered}
                    className="h-full flex-1 lg:flex-none inline-flex items-center justify-center gap-1.5 px-4 lg:px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm lg:text-sm font-semibold rounded-full hover:from-blue-600 hover:to-blue-700 active:from-blue-700 active:to-blue-800 transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-500 disabled:hover:to-blue-600"
                  >
                    <span>{currentIndex === mcqs.length - 1 ? 'Finish' : 'Next'}</span>
                    <ArrowRight className="w-3.5 h-3.5 lg:w-3.5 lg:h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Stats & Timer */}
          <div className="hidden lg:block lg:col-span-4">
            <div className="sticky top-4 space-y-4">
              {/* Auto-save & End Test */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    <span>Auto-saved</span>
                  </div>
                  <button
                    onClick={() => setShowEndConfirm(true)}
                    className="text-xs text-red-600 hover:text-red-700 font-semibold transition-colors"
                  >
                    End Test
                  </button>
                </div>
              </div>

              {/* Timer */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-gray-700">Time Remaining</span>
                  <Clock className="w-4 h-4 text-gray-500" />
                </div>
                <div className={`text-2xl font-bold font-mono mb-3 ${
                  timeRemaining < 600 ? 'text-red-600' : 'text-gray-900'
                }`}>
                  {formatTime(timeRemaining)}
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all ${timeRemaining < 600 ? 'bg-red-500' : 'bg-blue-500'}`}
                    style={{ width: `${(timeRemaining / 14400) * 100}%` }}
                  />
                </div>
              </div>

              {/* Progress Stats */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Your Progress</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Answered</span>
                    <span className="text-lg font-bold text-gray-900">{answeredCount}/{mcqs.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Correct</span>
                    <span className="text-lg font-bold text-green-600">{currentStats.correct}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Wrong</span>
                    <span className="text-lg font-bold text-red-600">{currentStats.wrong}</span>
                  </div>
                </div>
              </div>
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
                    {currentMCQ.options[selectedOption ?? 0]}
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

      {/* End Test Confirmation Modal */}
      {showEndConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">End Mock Test?</h3>
                <p className="text-sm text-gray-600">
                  Are you sure you want to end this test? You have answered {answeredCount} out of {mcqs.length} questions.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEndConfirm(false)}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Continue Test
              </button>
              <button
                onClick={handleEndTest}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors"
              >
                End Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
