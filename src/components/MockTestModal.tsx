'use client';

import Link from 'next/link';
import { Clock, X } from 'lucide-react';

const MOCK_TEST_STORAGE_KEY = 'gulfmedexams_mock_test';

interface MockTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  mockTestInProgress: boolean;
  mockTestTimeRemaining: number;
  onStartNewTest: () => void;
}

export default function MockTestModal({ 
  isOpen, 
  onClose, 
  mockTestInProgress, 
  mockTestTimeRemaining,
  onStartNewTest 
}: MockTestModalProps) {
  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900">Full Mock Test</h2>
            <p className="text-xs text-gray-500 mt-0.5">210 questions • 4 hours</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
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
                onClick={onStartNewTest}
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
  );
}
