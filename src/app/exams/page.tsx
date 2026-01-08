'use client';

import { useState, useEffect } from 'react';
import { Calendar, BookOpen, ClipboardCheck, X, Clock, FileText } from 'lucide-react';

interface ExamStats {
  total: number;
  subjects: {
    Medicine: number;
    Surgery: number;
    Pediatrics: number;
    Gynae: number;
  };
  examsByYear: Record<number, Array<{ month: number; count: number }>>;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function ExamsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [mockModalOpen, setMockModalOpen] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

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
            Gulf Medical Licensing
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 tracking-tight">
            Practice Exams
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto">
            Choose your study mode and start practicing
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-3 sm:gap-5 md:gap-8">
          {/* Exam-wise */}
          <button onClick={() => setExamModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-blue-400 hover:shadow-xl transition-all text-left">
            <div className="mb-3 sm:mb-4 md:mb-6">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3 md:mb-4">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Exam-wise</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Browse questions organized by exam date. Perfect for targeted practice.
              </p>
            </div>
            <div className="flex items-center text-blue-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all">
              <span>Browse exams</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>

          {/* Subject-wise */}
          <button onClick={() => setSubjectModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-purple-400 hover:shadow-xl transition-all text-left">
            <div className="mb-3 sm:mb-4 md:mb-6">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3 md:mb-4">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Subject-wise</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Focus on specific subjects. Build expertise one topic at a time.
              </p>
            </div>
            <div className="flex items-center text-purple-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all">
              <span>Choose subject</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>

          {/* Mock Test */}
          <button onClick={() => setMockModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-green-400 hover:shadow-xl transition-all text-left">
            <div className="mb-3 sm:mb-4 md:mb-6">
              <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-green-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3 md:mb-4">
                <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Mock Test</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Full-length exam simulation. Test yourself under real conditions.
              </p>
            </div>
            <div className="flex items-center text-green-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all">
              <span>View pattern</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>
        </div>
      </div>

      {/* Exam-wise Modal */}
      {examModalOpen && stats && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-3xl w-full h-[90vh] sm:h-[85vh] md:h-[80vh] flex flex-col">
            <div className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
              <div>
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">Choose Exam</h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Select an exam to start practicing</p>
              </div>
              <button onClick={() => setExamModalOpen(false)} className="p-1 sm:p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6">
              <div className="space-y-4 sm:space-y-5 md:space-y-6 lg:space-y-8">
                {Object.entries(stats.examsByYear)
                  .sort(([a], [b]) => parseInt(b) - parseInt(a))
                  .map(([year, months]) => {
                    // Sort months in chronological order (1-12)
                    const sortedMonths = [...months].sort((a, b) => a.month - b.month);
                    return (
                      <div key={year}>
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 md:mb-4">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900">{year}</h3>
                            <p className="text-xs text-gray-500">{sortedMonths.length} {sortedMonths.length === 1 ? 'exam' : 'exams'}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-2.5 md:gap-3">
                          {sortedMonths.map(({ month, count }) => (
                            <button
                              key={month}
                              className="group bg-white border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:shadow-lg transition-all p-3 sm:p-3.5 md:p-4"
                            >
                              <div className="flex flex-col items-center text-center space-y-1.5">
                                <span className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{MONTHS[month - 1]}</span>
                                <span className="text-[10px] sm:text-xs text-gray-500">
                                  {count} questions
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
            <div className="px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 lg:py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
              <p className="text-xs text-gray-500 text-center">Click on any exam to start practicing</p>
            </div>
          </div>
        </div>
      )}

      {/* Subject-wise Modal */}
      {subjectModalOpen && stats && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
              <div>
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900">Choose Subject</h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Practice questions by subject area</p>
              </div>
              <button onClick={() => setSubjectModalOpen(false)} className="p-1 sm:p-1.5 md:p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:gap-4">
                {Object.entries(stats.subjects).map(([subject, count], idx) => {
                  const colors = [
                    { bg: 'bg-purple-50', border: 'border-purple-200', icon: 'bg-purple-600', hover: 'hover:border-purple-500' },
                    { bg: 'bg-green-50', border: 'border-green-200', icon: 'bg-green-600', hover: 'hover:border-green-500' },
                    { bg: 'bg-orange-50', border: 'border-orange-200', icon: 'bg-orange-600', hover: 'hover:border-orange-500' },
                    { bg: 'bg-pink-50', border: 'border-pink-200', icon: 'bg-pink-600', hover: 'hover:border-pink-500' }
                  ][idx % 4];
                  return (
                    <button
                      key={subject}
                      className={`group px-3 sm:px-4 md:px-5 py-3 sm:py-4 md:py-5 ${colors.bg} border-2 ${colors.border} rounded-xl ${colors.hover} hover:shadow-lg transition-all text-left`}
                    >
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 ${colors.icon} rounded-xl flex items-center justify-center mb-2 sm:mb-3`}>
                        <BookOpen className="w-4.5 h-4.5 sm:w-5 sm:h-5 md:w-5.5 md:h-5.5 text-white" />
                      </div>
                      <div className="font-bold text-gray-900 text-sm sm:text-base md:text-lg mb-0.5 sm:mb-1">{subject}</div>
                      <div className="text-xs sm:text-sm text-gray-600">{count} questions</div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 lg:py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
              <p className="text-xs text-gray-500 text-center">Select a subject to focus your practice</p>
            </div>
          </div>
        </div>
      )}

      {/* Mock Test Modal */}
      {mockModalOpen && stats && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">Mock Test</h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Full exam simulation</p>
              </div>
              <button onClick={() => setMockModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="px-5 sm:px-6 py-5 sm:py-6">
              {/* Overview Stats */}
              <div className="flex items-center justify-between mb-5 sm:mb-6 pb-5 sm:pb-6 border-b border-gray-100">
                <div className="text-center flex-1">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">210</div>
                  <div className="text-xs sm:text-sm text-gray-500">Questions</div>
                </div>
                <div className="w-px h-12 bg-gray-200"></div>
                <div className="text-center flex-1">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">4 hrs</div>
                  <div className="text-xs sm:text-sm text-gray-500">Duration</div>
                </div>
              </div>

              {/* Subject Distribution */}
              <div className="mb-5 sm:mb-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 sm:mb-4">Subject Distribution</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                      <span className="text-sm sm:text-base text-gray-700">Medicine</span>
                    </div>
                    <span className="text-sm sm:text-base font-semibold text-gray-900">63</span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                      <span className="text-sm sm:text-base text-gray-700">Obstetrics & Gynecology</span>
                    </div>
                    <span className="text-sm sm:text-base font-semibold text-gray-900">53</span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                      <span className="text-sm sm:text-base text-gray-700">Pediatrics</span>
                    </div>
                    <span className="text-sm sm:text-base font-semibold text-gray-900">52</span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-sm sm:text-base text-gray-700">Surgery</span>
                    </div>
                    <span className="text-sm sm:text-base font-semibold text-gray-900">42</span>
                  </div>
                </div>
              </div>

              {/* Start Button */}
              <button className="w-full py-3 sm:py-3.5 bg-green-600 hover:bg-green-700 text-white text-sm sm:text-base font-semibold rounded-xl transition-all hover:shadow-lg">
                Start Mock Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
