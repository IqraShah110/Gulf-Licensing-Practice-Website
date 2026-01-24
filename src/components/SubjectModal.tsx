'use client';

import Link from 'next/link';
import { BookOpen, X } from 'lucide-react';

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: {
    subjects: Record<string, number>;
  } | null;
  progress: {
    subjectProgress: Record<string, { answered: number; total: number; completed: boolean }>;
  };
}

export default function SubjectModal({ isOpen, onClose, stats, progress }: SubjectModalProps) {
  if (!isOpen || !stats) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Select Your Subject</h2>
            <p className="text-xs text-gray-500 mt-0.5">Practice all questions from one subject</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 py-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-3">
            {Object.entries(stats.subjects).map(([subject, count], idx) => {
              const subjectKey = `subject_${subject}`;
              const subjectProgress = progress.subjectProgress[subjectKey];
              const hasProgress = subjectProgress?.answered > 0;
              const isCompleted = subjectProgress?.completed || false;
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
                          <span className={`text-white text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${
                            isCompleted ? 'bg-blue-600' : 'bg-green-600'
                          }`}>
                            {isCompleted ? 'Completed' : 'In Progress'}
                          </span>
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
  );
}
