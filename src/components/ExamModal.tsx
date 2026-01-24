'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: {
    examsByYear: Record<number, Array<{ month: number; count: number }>>;
  } | null;
  progress: {
    examProgress: Record<string, { answered: number; total: number; completed: boolean }>;
  };
}

export default function ExamModal({ isOpen, onClose, stats, progress }: ExamModalProps) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && stats) {
      // Reset to most recent year when modal opens
      const availableYears = Object.keys(stats.examsByYear)
        .map(Number)
        .sort((a, b) => b - a);
      if (availableYears.length > 0) {
        setSelectedYear(availableYears[0]);
      }
    }
  }, [isOpen, stats]);

  if (!isOpen || !stats) return null;

  // Get all available years sorted descending (newest first)
  const availableYears = Object.keys(stats.examsByYear)
    .map(Number)
    .sort((a, b) => b - a);
  
  if (availableYears.length === 0) return null;
  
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
  
  // Final null check - should never happen but TypeScript safety
  if (!currentYear) return null;
  
  // Navigation logic:
  // Left arrow (<<) = go to older year (higher index in descending array)
  // Right arrow (>>) = go to newer year (lower index in descending array)
  const hasOlderYear = currentYearIndex >= 0 && currentYearIndex < availableYears.length - 1;
  const hasNewerYear = currentYearIndex > 0;
  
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
            onClose();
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
                  const examProgress = progress.examProgress[examKey];
                  const hasProgress = examProgress?.answered > 0;
                  const isCompleted = examProgress?.completed || false;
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
                          <span className={`text-white text-[8px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${
                            isCompleted ? 'bg-blue-600' : 'bg-green-600'
                          }`}>
                            {isCompleted ? 'Completed' : 'In Progress'}
                          </span>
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
}
