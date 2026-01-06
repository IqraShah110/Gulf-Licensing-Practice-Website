import { Calendar, BookOpen, ClipboardCheck } from 'lucide-react';

export default function ExamsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Practice Exams</h1>
          <p className="text-xl text-gray-600">Choose your preferred practice mode</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Exam-wise MCQs */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Exam-wise MCQs</h2>
            <p className="text-gray-600 mb-6">
              Practice MCQs from previous Gulf Licensing exams with detailed explanations on GulfCertify.
            </p>
            <button className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
              Start Practice
              <span>→</span>
            </button>
          </div>

          {/* Subject-wise MCQs */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Subject-wise MCQs</h2>
            <p className="text-gray-600 mb-6">
              Focus on specific subjects: Medicine, Gynae, Surgery, or Paeds.
            </p>
            <button className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
              Choose Subject
              <span>→</span>
            </button>
          </div>

          {/* Mock Test */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
              <ClipboardCheck className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Mock Test</h2>
            <p className="text-gray-600 mb-6">
              Generate a random mixed test for comprehensive practice.
            </p>
            <button className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
              Start Mock Test
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
