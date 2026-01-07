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
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-1.5 sm:gap-2 md:gap-3">
                          {sortedMonths.map(({ month, count }) => (
                            <button
                              key={month}
                              className="group bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all shadow-sm hover:shadow-md p-2 sm:p-2.5 md:p-3 lg:p-4"
                            >
                              <div className="flex flex-col items-center text-center space-y-1 sm:space-y-1.5 md:space-y-2">
                                <span className="text-xs sm:text-sm font-semibold text-gray-900">{MONTHS[month - 1]}</span>
                                <div className="w-full h-px bg-blue-200"></div>
                                <span className="text-base sm:text-lg md:text-xl font-bold text-blue-600">
                                  {count}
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
          <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-2xl w-full h-[80vh] sm:h-[75vh] md:h-[70vh] flex flex-col">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                {Object.entries(stats.subjects).map(([subject, count], idx) => {
                  const colors = [
                    { bg: 'from-purple-50 to-purple-100', border: 'border-purple-200', icon: 'bg-purple-600', hover: 'hover:from-purple-100 hover:to-purple-200' },
                    { bg: 'from-green-50 to-green-100', border: 'border-green-200', icon: 'bg-green-600', hover: 'hover:from-green-100 hover:to-green-200' },
                    { bg: 'from-orange-50 to-orange-100', border: 'border-orange-200', icon: 'bg-orange-600', hover: 'hover:from-orange-100 hover:to-orange-200' },
                    { bg: 'from-pink-50 to-pink-100', border: 'border-pink-200', icon: 'bg-pink-600', hover: 'hover:from-pink-100 hover:to-pink-200' }
                  ][idx % 4];
                  return (
                    <button
                      key={subject}
                      className={`group px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-4 bg-gradient-to-br ${colors.bg} border ${colors.border} rounded-lg ${colors.hover} transition-all shadow-sm hover:shadow-md text-left`}
                    >
                      <div className="flex items-start justify-between mb-1.5 sm:mb-2 md:mb-3">
                        <div className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 ${colors.icon} rounded-lg flex items-center justify-center`}>
                          <BookOpen className="w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                        </div>
                        <span className={`px-1.5 sm:px-2 md:px-2.5 py-0.5 sm:py-0.5 md:py-1 ${colors.icon} text-white rounded-full text-xs font-bold`}>
                          {count}
                        </span>
                      </div>
                      <div className="font-bold text-gray-900 text-sm sm:text-base md:text-lg">{subject}</div>
                      <div className="text-xs text-gray-600 mt-0.5">{count} questions</div>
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
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 md:py-3 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Mock Test Pattern</h2>
              <button onClick={() => setMockModalOpen(false)} className="p-1 sm:p-1.5 hover:bg-gray-100 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 sm:p-4 md:p-5 space-y-3 sm:space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className="p-2 sm:p-2.5 md:p-3 bg-gray-50 border border-gray-200 rounded">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-gray-600 mb-0.5 sm:mb-1">
                    <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="text-xs font-medium">Questions</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-gray-900">{stats.total}</div>
                </div>
                <div className="p-2 sm:p-2.5 md:p-3 bg-gray-50 border border-gray-200 rounded">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-gray-600 mb-0.5 sm:mb-1">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="text-xs font-medium">Duration</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-gray-900">4 hrs</div>
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 sm:mb-2">Distribution</div>
                <div className="space-y-1 sm:space-y-1.5">
                  {Object.entries(stats.subjects).map(([subject, count]) => (
                    <div key={subject} className="flex justify-between items-center px-2 sm:px-3 py-1.5 sm:py-2 bg-gray-50 rounded text-xs sm:text-sm">
                      <span className="text-gray-900">{subject}</span>
                      <span className="text-gray-500 font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button className="w-full py-2 sm:py-2.5 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 transition-colors">
                Start Mock Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
