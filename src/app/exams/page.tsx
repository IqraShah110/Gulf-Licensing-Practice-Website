'use client';

import { useState, useEffect } from 'react';
import { Calendar, BookOpen, ClipboardCheck, X, Clock, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface ExamStats {
  total: number;
  subjects: {
    Medicine: number;
    Surgery: number;
    Pediatrics: number;
    Gynae: number;
  };
  examsByYear: Record<number, Array<{ month: number; count: number }>>;
  progress?: ProgressStatus;
}

interface ProgressStatus {
  examProgress: Record<string, { answered: number; total: number }>;
  subjectProgress: Record<string, { answered: number; total: number }>;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MOCK_TEST_STORAGE_KEY = 'gulfmedexams_mock_test';

export default function ExamsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [progress, setProgress] = useState<ProgressStatus>({ examProgress: {}, subjectProgress: {} });
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [mockModalOpen, setMockModalOpen] = useState(false);
  const [mockTestInProgress, setMockTestInProgress] = useState(false);
  const [mockTestTimeRemaining, setMockTestTimeRemaining] = useState(0);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  useEffect(() => {
    fetchStats();
    checkMockTestProgress();
  }, []);

  useEffect(() => {
    if (mockModalOpen) {
      checkMockTestProgress();
    }
  }, [mockModalOpen]);

  useEffect(() => {
    if (examModalOpen && stats) {
      // Reset to most recent year when modal opens
      const availableYears = Object.keys(stats.examsByYear)
        .map(Number)
        .sort((a, b) => b - a);
      if (availableYears.length > 0) {
        setSelectedYear(availableYears[0]);
      }
    }
  }, [examModalOpen, stats]);

  const checkMockTestProgress = () => {
    const storedTestStr = localStorage.getItem(MOCK_TEST_STORAGE_KEY);
    if (storedTestStr) {
      try {
        const storedTest = JSON.parse(storedTestStr);
        const elapsedTime = Math.floor((Date.now() - storedTest.startTime) / 1000);
        const remainingTime = Math.max(0, 14400 - elapsedTime);
        
        if (remainingTime > 0) {
          setMockTestInProgress(true);
          setMockTestTimeRemaining(remainingTime);
        } else {
          // Time is up, clear localStorage
          localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
          setMockTestInProgress(false);
        }
      } catch (error) {
        console.error('Error parsing mock test data:', error);
        localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
      }
    }
  };

  const handleStartNewMockTest = () => {
    localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
    setMockTestInProgress(false);
    window.location.href = '/exams/mock';
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (examModalOpen || subjectModalOpen || mockModalOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [examModalOpen, subjectModalOpen, mockModalOpen]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/exams/stats');
      const data = await response.json();
      if (response.ok) {
        setStats(data);
        
        // Merge server progress with localStorage progress
        let combinedProgress: ProgressStatus = {
          examProgress: {},
          subjectProgress: {}
        };
        
        // Add server progress if available
        if (data.progress) {
          combinedProgress = data.progress as ProgressStatus;
        }
        
        // Add localStorage progress for logged-out users or as fallback
        const localStorageKeys = Object.keys(localStorage);
        localStorageKeys.forEach(key => {
          if (key.startsWith('gulfmedexams_exam_') || key.startsWith('gulfmedexams_subject_')) {
            try {
              const progressStr = localStorage.getItem(key);
              if (progressStr) {
                const progressData = JSON.parse(progressStr);
                if (progressData && progressData.answers) {
                  const answered = Object.keys(progressData.answers).length;
                  if (answered > 0) {
                    const sessionKey = key.replace('gulfmedexams_', '');
                    
                    if (sessionKey.startsWith('exam_')) {
                      combinedProgress.examProgress[sessionKey] = { answered, total: 0 };
                    } else if (sessionKey.startsWith('subject_')) {
                      combinedProgress.subjectProgress[sessionKey] = { answered, total: 0 };
                    }
                  }
                }
              }
            } catch (error) {
              console.error('Error reading localStorage progress:', error);
            }
          }
        });
        
        setProgress(combinedProgress);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-16 animate-pulse">
            <div className="h-10 bg-gray-200 rounded w-64 mx-auto mb-4"></div>
            <div className="h-6 bg-gray-200 rounded w-96 mx-auto"></div>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="h-48 bg-gray-100 rounded-2xl mb-4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <div className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            Choose Your Practice Mode
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 tracking-tight">
            Start Practicing Now
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto">
            Select how you want to study - by exam date, subject, or take a full mock test
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-3 sm:gap-5 md:gap-8">
          {/* Exam-wise */}
          <button onClick={() => setExamModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-blue-400 hover:shadow-xl transition-all text-left flex flex-col h-full">
            <div className="flex-grow">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Practice by Month</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Full exams by month. All subjects included.
              </p>
            </div>
            <div className="flex items-center text-blue-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
              <span>Select exam date</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>

          {/* Subject-wise */}
          <button onClick={() => setSubjectModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-purple-400 hover:shadow-xl transition-all text-left flex flex-col h-full">
            <div className="flex-grow">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Practice by Subject</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Filter questions by one subject only.
              </p>
            </div>
            <div className="flex items-center text-purple-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
              <span>Select subject</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>

          {/* Mock Test */}
          <button onClick={() => setMockModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-green-400 hover:shadow-xl transition-all text-left flex flex-col h-full">
            <div className="flex-grow">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-green-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Full Mock Test</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                210 questions, 4 hours. Complete exam simulation.
              </p>
            </div>
            <div className="flex items-center text-green-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
              <span>Take mock test</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>
        </div>
      </div>

      {/* Exam-wise Modal */}
      {examModalOpen && stats && (() => {
        // Get all available years sorted descending (newest first)
        const availableYears = Object.keys(stats.examsByYear)
          .map(Number)
          .sort((a, b) => b - a);
        
        // Initialize selected year to most recent if not set or if selected year doesn't exist
        let currentYear = selectedYear;
        if (!currentYear || !availableYears.includes(currentYear)) {
          currentYear = availableYears[0];
          // Update state if needed
          if (selectedYear !== currentYear) {
            setSelectedYear(currentYear);
          }
        }
        
        const currentYearIndex = availableYears.indexOf(currentYear);
        
        // Safety check: if year not found, use first available
        if (currentYearIndex === -1 && availableYears.length > 0) {
          currentYear = availableYears[0];
          setSelectedYear(currentYear);
        }
        
        // Navigation logic:
        // Left arrow (<<) = go to older year (higher index in descending array)
        // Right arrow (>>) = go to newer year (lower index in descending array)
        const hasOlderYear = currentYearIndex >= 0 && currentYearIndex < availableYears.length - 1; // Can go to index + 1
        const hasNewerYear = currentYearIndex > 0; // Can go to index - 1
        
        const handlePreviousYear = () => {
          // Go to older year (back in time)
          if (hasOlderYear) {
            const olderYearIndex = currentYearIndex + 1;
            setSelectedYear(availableYears[olderYearIndex]);
          }
        };
        
        const handleNextYear = () => {
          // Go to newer year (forward in time)
          if (hasNewerYear) {
            const newerYearIndex = currentYearIndex - 1;
            setSelectedYear(availableYears[newerYearIndex]);
          }
        };
        
        const currentYearData = stats.examsByYear[currentYear] || [];
        const sortedMonths = [...currentYearData].sort((a, b) => a.month - b.month);
        
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Select Exam by Date</h2>
                  <p className="text-sm text-gray-500 mt-1">Choose a month to practice questions from that exam</p>
                </div>
                <button onClick={() => {
                  setExamModalOpen(false);
                  setSelectedYear(null);
                }} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="space-y-8">
                  <div>
                    {/* Year Navigation */}
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <button
                        onClick={handlePreviousYear}
                        disabled={!hasOlderYear}
                        className={`p-2 rounded-lg transition-colors ${
                          hasOlderYear
                            ? 'hover:bg-gray-100 text-gray-700 cursor-pointer'
                            : 'text-gray-300 cursor-not-allowed opacity-50'
                        }`}
                        aria-label="Previous year"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                          <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-center">
                          <h3 className="text-lg font-bold text-gray-900">{currentYear}</h3>
                          <p className="text-sm text-gray-500">{sortedMonths.length} {sortedMonths.length === 1 ? 'exam' : 'exams'} available</p>
                          {availableYears.length > 1 && (
                            <p className="text-xs text-gray-400 mt-0.5">
                              {availableYears.length} {availableYears.length === 1 ? 'year' : 'years'} available
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={handleNextYear}
                        disabled={!hasNewerYear}
                        className={`p-2 rounded-lg transition-colors ${
                          hasNewerYear
                            ? 'hover:bg-gray-100 text-gray-700 cursor-pointer'
                            : 'text-gray-300 cursor-not-allowed opacity-50'
                        }`}
                        aria-label="Next year"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                    
                    {/* Months Grid */}
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {sortedMonths.map(({ month, count }) => {
                        const examKey = `exam_${currentYear}_${month}`;
                        const hasProgress = progress.examProgress[examKey]?.answered > 0;
                        return (
                          <Link
                            key={month}
                            href={`/exams/practice/exam/${currentYear}/${month}`}
                            className="group relative bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl hover:border-blue-400 hover:shadow-lg transition-all p-4 text-center"
                          >
                            <div className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
                              {MONTHS[month - 1]}
                            </div>
                            <div className="text-xs text-gray-500">
                              {count}
                            </div>
                            {hasProgress && (
                              <div className="mt-2">
                                <span className="bg-green-600 text-white text-[8px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide">In Progress</span>
                              </div>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Subject-wise Modal */}
      {subjectModalOpen && stats && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Select Your Subject</h2>
                <p className="text-xs text-gray-500 mt-0.5">Practice all questions from one subject</p>
              </div>
              <button onClick={() => setSubjectModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 py-5 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 gap-3">
                {Object.entries(stats.subjects).map(([subject, count], idx) => {
                  const subjectKey = `subject_${subject}`;
                  const hasProgress = progress.subjectProgress[subjectKey]?.answered > 0;
                  const colors = [
                    { gradient: 'from-purple-500 to-purple-600', border: 'border-gray-200', hover: 'hover:border-gray-300', badge: 'bg-purple-600' },
                    { gradient: 'from-green-500 to-green-600', border: 'border-gray-200', hover: 'hover:border-gray-300', badge: 'bg-green-600' },
                    { gradient: 'from-orange-500 to-orange-600', border: 'border-gray-200', hover: 'hover:border-gray-300', badge: 'bg-orange-600' },
                    { gradient: 'from-pink-500 to-pink-600', border: 'border-gray-200', hover: 'hover:border-gray-300', badge: 'bg-pink-600' }
                  ][idx % 4];
                  return (
                    <Link
                      key={subject}
                      href={`/exams/practice/subject/${subject}`}
                      className={`group relative bg-white border ${colors.border} ${colors.hover} rounded-lg hover:shadow-md transition-all p-3`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 bg-gradient-to-br ${colors.gradient} rounded-lg flex items-center justify-center shadow-sm flex-shrink-0`}>
                          <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="font-bold text-gray-900 text-base">{subject}</h3>
                            {hasProgress && (
                              <span className="bg-green-600 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide">In Progress</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600">{count} questions</p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mock Test Modal */}
      {mockModalOpen && stats && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-gray-900">Full Mock Test</h2>
                <p className="text-xs text-gray-500 mt-0.5">210 questions • 4 hours</p>
              </div>
              <button onClick={() => setMockModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="px-4 py-4">
              {mockTestInProgress && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-semibold text-blue-900 mb-0.5">Test In Progress</h4>
                      <p className="text-[11px] text-blue-700">{formatTime(mockTestTimeRemaining)} remaining</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Overview Stats */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                <div className="text-center flex-1">
                  <div className="text-2xl font-bold text-gray-900 mb-0.5">210</div>
                  <div className="text-xs text-gray-500">Questions</div>
                </div>
                <div className="w-px h-10 bg-gray-200"></div>
                <div className="text-center flex-1">
                  <div className="text-2xl font-bold text-gray-900 mb-0.5">4 hrs</div>
                  <div className="text-xs text-gray-500">Duration</div>
                </div>
              </div>

              {/* Subject Distribution */}
              <div className="mb-4">
                <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Subject Distribution</h3>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                      <span className="text-xs text-gray-700">Medicine</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-900">63</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-pink-500"></div>
                      <span className="text-xs text-gray-700">Obstetrics & Gynecology</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-900">53</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                      <span className="text-xs text-gray-700">Pediatrics</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-900">52</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                      <span className="text-xs text-gray-700">Surgery</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-900">42</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {mockTestInProgress ? (
                <div className="space-y-2">
                  <Link
                    href="/exams/mock"
                    className="block w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-all text-center"
                  >
                    Continue Test
                  </Link>
                  <button
                    onClick={handleStartNewMockTest}
                    className="block w-full py-2.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 text-sm font-semibold rounded-lg transition-all text-center"
                  >
                    Start New Test
                  </button>
                  <p className="text-[10px] text-center text-gray-500">Starting a new test will delete your current progress</p>
                </div>
              ) : (
                <Link
                  href="/exams/mock"
                  className="block w-full py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-all text-center"
                >
                  Start Mock Test
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

