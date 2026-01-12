import Link from 'next/link';
import { Users, BookOpen, Sparkles } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-10 md:py-12">
        <div className="mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4">Admin Dashboard</h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-600">Manage your platform from one central hub</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6 max-w-5xl">
          {/* Manage Users */}
          <Link href="/admin/users">
            <div className="group bg-white rounded-xl sm:rounded-2xl shadow-sm border-2 border-gray-200 p-5 sm:p-6 md:p-8 hover:border-cyan-300 hover:shadow-xl transition-all cursor-pointer">
              <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6 group-hover:scale-110 transition-transform shadow-md">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
              </div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Manage Users</h2>
              <p className="text-gray-600 text-xs sm:text-sm">
                Track user activity and manage roles & permissions
              </p>
            </div>
          </Link>

          {/* MCQs Manager */}
          <Link href="/admin/mcqs">
            <div className="group bg-white rounded-xl sm:rounded-2xl shadow-sm border-2 border-gray-200 p-5 sm:p-6 md:p-8 hover:border-orange-300 hover:shadow-xl transition-all cursor-pointer">
              <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6 group-hover:scale-110 transition-transform shadow-md">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
              </div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">MCQs Manager</h2>
              <p className="text-gray-600 text-xs sm:text-sm">
                Add, edit, and organize practice questions
              </p>
            </div>
          </Link>

          {/* AI Ops */}
          <Link href="/admin/aiops">
            <div className="group bg-white rounded-xl sm:rounded-2xl shadow-sm border-2 border-gray-200 p-5 sm:p-6 md:p-8 hover:border-purple-300 hover:shadow-xl transition-all cursor-pointer">
              <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6 group-hover:scale-110 transition-transform shadow-md">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
              </div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">AI Ops</h2>
              <p className="text-gray-600 text-xs sm:text-sm">
                AI-powered MCQ review and quality control
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
