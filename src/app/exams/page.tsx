'use client';

import { useState, useEffect } from 'react';
import { Calendar, BookOpen, ClipboardCheck } from 'lucide-react';
import { useExamStats } from '@/contexts/ExamStatsContext';
import ExamModal from '@/components/ExamModal';
import SubjectModal from '@/components/SubjectModal';
import MockTestModal from '@/components/MockTestModal';

const MOCK_TEST_STORAGE_KEY = 'gulfmedexams_mock_test';

export default function ExamsPage() {
  const { stats, loading, progress, fetchStats } = useExamStats();
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [mockModalOpen, setMockModalOpen] = useState(false);
  const [mockTestInProgress, setMockTestInProgress] = useState(false);
  const [mockTestTimeRemaining, setMockTestTimeRemaining] = useState(0);

  useEffect(() => {
    if (mockModalOpen) {
      checkMockTestProgress();
    }
  }, [mockModalOpen]);

  // Refresh stats when modals open to show latest progress
  useEffect(() => {
    if (examModalOpen || subjectModalOpen) {
      fetchStats(true); // Force refresh to get latest progress
    }
  }, [examModalOpen, subjectModalOpen]);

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
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Practice Exam-wise</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Practice questions organized by exam date. Perfect for targeted preparation.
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
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Practice Subject-wise</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Focus on specific subjects. Build expertise one topic at a time.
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
                Full-length exam simulation to test yourself under real conditions.
              </p>
            </div>
            <div className="flex items-center text-green-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
              <span>Take mock test</span>
              <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </button>
        </div>
      </div>

      <ExamModal 
        isOpen={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        stats={stats}
        progress={progress}
      />

      <SubjectModal 
        isOpen={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        stats={stats}
        progress={progress}
      />

      <MockTestModal 
        isOpen={mockModalOpen}
        onClose={() => setMockModalOpen(false)}
        mockTestInProgress={mockTestInProgress}
        mockTestTimeRemaining={mockTestTimeRemaining}
        onStartNewTest={handleStartNewMockTest}
      />
    </div>
  );
}

