'use client';

import { X, ExternalLink, Stethoscope, Clock, FileText, Award, Calendar, BookOpen } from 'lucide-react';
import { ExamInfo } from '@/lib/exam-data';
import { useRouter } from 'next/navigation';

interface ExamDetailsModalProps {
  exam: ExamInfo | null;
  isOpen: boolean;
  onClose: () => void;
}

// Helper function to parse bold text (**text** -> <strong>text</strong>)
function parseBoldText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index} className="font-bold text-blue-600">{part.slice(2, -2)}</strong>;
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

// Extract key numbers from exam structure
function extractKeyInfo(exam: ExamInfo) {
  const structure = exam.examStructure;
  const mcqsMatch = structure.match(/\*\*(\d+)\s*MCQs?\*\*/i) || structure.match(/(\d+)\s*MCQs?/i);
  const hoursMatch =
    structure.match(/\*\*~?(\d+)\s*(?:hours?|hrs?)\*\*/i) ||
    structure.match(/~?(\d+)\s*(?:hours?|hrs?)/i);
  // Extract minutes (e.g., "170-180 minutes" or "**170-180 minutes**")
  const minutesMatch = structure.match(/\*\*(\d+(?:-\d+)?)\s*minutes?\*\*/i) || 
                       structure.match(/(\d+(?:-\d+)?)\s*minutes?/i);
  const passMatch = exam.passingCriteria ? (exam.passingCriteria.match(/\*\*(\d+)%\*\*/i) || exam.passingCriteria.match(/(\d+)%/i)) : null;
  
  return {
    mcqs: mcqsMatch ? mcqsMatch[1] : null,
    hours: hoursMatch ? hoursMatch[1] : null,
    minutes: minutesMatch ? minutesMatch[1] : null,
    passRate: passMatch ? passMatch[1] : null,
    isComputerBased: structure.toLowerCase().includes('computer'),
    isPrometric: structure.toLowerCase().includes('prometric')
  };
}

export default function ExamDetailsModal({ exam, isOpen, onClose }: ExamDetailsModalProps) {
  const router = useRouter();
  if (!isOpen || !exam) return null;

  const keyInfo = extractKeyInfo(exam);

  const handleStartPractice = () => {
    onClose();
    router.push('/exams');
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-blue-50 px-6 py-6 border-b-2 border-gray-200 rounded-t-3xl relative">
          <button 
            onClick={onClose}
            className="absolute right-6 top-6 p-2.5 hover:bg-white/80 rounded-xl transition-all hover:scale-110 active:scale-95"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="flex items-start gap-4 mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center shadow-lg ring-2 ring-white/50 p-[15px] flex-shrink-0">
              <Stethoscope className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-extrabold text-gray-900 mb-1">{exam.acronym} Exam</h1>
              <p className="text-base text-gray-700 font-medium">{exam.fullName}</p>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 bg-white/80 backdrop-blur-sm text-gray-700 text-xs font-semibold rounded-full border border-gray-300">
              Healthcare
            </span>
            <span className="px-3 py-1 bg-white/80 backdrop-blur-sm text-gray-700 text-xs font-semibold rounded-full border border-gray-300">
              Licensing Exam
            </span>
            <span className="px-3 py-1 bg-white/80 backdrop-blur-sm text-gray-700 text-xs font-semibold rounded-full border border-gray-300">
              {exam.acronym === 'SMLE' ? 'Saudi Arabia' : 
               exam.acronym === 'DHA' ? 'Dubai' :
               exam.acronym === 'DOH' ? 'Abu Dhabi' :
               exam.acronym === 'MOH' ? 'UAE' :
               exam.acronym === 'QCHP' ? 'Qatar' :
               exam.acronym === 'OMSB' ? 'Oman' :
               exam.acronym === 'NHRA' ? 'Bahrain' : 'Kuwait'}
            </span>
          </div>

          {/* Summary */}
          <p className="text-sm text-gray-800 leading-relaxed font-medium">
            {parseBoldText(exam.summary)}
          </p>
        </div>

        {/* Content */}
        <div className="px-6 py-6 bg-gradient-to-b from-gray-50/50 to-white">
          {/* Key Info Highlight Cards */}
          {(keyInfo.mcqs || keyInfo.hours || keyInfo.minutes || keyInfo.passRate) && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {keyInfo.mcqs && (
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-gray-600 uppercase">MCQs</span>
                  </div>
                  <div className="text-2xl font-extrabold text-blue-600">{keyInfo.mcqs}</div>
                </div>
              )}
              {(keyInfo.hours || keyInfo.minutes) && (
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-gray-600 uppercase">Duration</span>
                  </div>
                  <div className="text-2xl font-extrabold text-blue-600">
                    {keyInfo.hours ? `${keyInfo.hours}h` : keyInfo.minutes ? `${keyInfo.minutes} min` : ''}
                  </div>
                </div>
              )}
              {keyInfo.passRate && (
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-gray-600 uppercase">Pass Rate</span>
                  </div>
                  <div className="text-2xl font-extrabold text-blue-600">{keyInfo.passRate}%</div>
                </div>
              )}
              {keyInfo.isComputerBased && (
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-semibold text-gray-600 uppercase">Format</span>
                  </div>
                  <div className="text-sm font-bold text-blue-600">Computer-based Exam</div>
                </div>
              )}
            </div>
          )}

          {/* Details Sections */}
          <div className="space-y-4">
            {/* Purpose */}
            <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-base font-bold text-gray-900 mb-2">Purpose</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{exam.purpose}</p>
            </div>

            {/* Eligibility */}
            <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-base font-bold text-gray-900 mb-2">Eligibility</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                {exam.eligibility.split('\n').map((item, index) => (
                  item.trim() && (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold mt-0.5">•</span>
                      <span>{item.replace(/^•\s*/, '')}</span>
                    </li>
                  )
                ))}
              </ul>
            </div>

            {/* Exam Structure */}
            <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-base font-bold text-gray-900 mb-3">Exam Structure</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                {keyInfo.isComputerBased && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                    <span>Computer-based examination</span>
                  </li>
                )}
                {keyInfo.mcqs && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                    <span><strong className="text-blue-600">{keyInfo.mcqs} MCQs</strong> covering all major medical specialties</span>
                  </li>
                )}
                {(keyInfo.hours || keyInfo.minutes) && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-blue-600">
                        {keyInfo.hours ? `${keyInfo.hours}-hour` : keyInfo.minutes ? `${keyInfo.minutes}-minute` : ''}
                      </strong> duration
                    </span>
                  </li>
                )}
                {keyInfo.isPrometric && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                    <span>Conducted via Prometric testing centers</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Validity */}
            <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-base font-bold text-gray-900 mb-2">Validity</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{parseBoldText(exam.validity)}</p>
            </div>

            {/* Preparation Tips */}
            <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-base font-bold text-gray-900 mb-3">Preparation Tips</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{exam.preparationTips}</p>
            </div>

            {/* Official Link */}
            <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
              <h3 className="text-base font-bold text-gray-900 mb-2">Official Link</h3>
              <a 
                href={exam.officialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-2 hover:underline inline-flex"
              >
                {exam.officialLink}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Other Notes */}
            {exam.otherNotes && (
              <div className="bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm hover:shadow-md transition-all">
                <h3 className="text-base font-bold text-gray-900 mb-2">Other Notes</h3>
                <p className="text-sm text-gray-700 leading-relaxed">{exam.otherNotes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gradient-to-b from-white to-gray-50 px-6 py-5 border-t-2 border-gray-200 rounded-b-3xl">
          <div className="flex gap-3">
            <button
              onClick={handleStartPractice}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white text-sm font-bold rounded-xl hover:from-blue-700 hover:via-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 hover:scale-[1.02] active:scale-[0.98] uppercase tracking-wide"
            >
              Start Practice
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3.5 bg-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-300 transition-all hover:scale-[1.02] active:scale-[0.98] uppercase tracking-wide"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

