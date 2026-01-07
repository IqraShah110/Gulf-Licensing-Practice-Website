import Link from 'next/link';
import { Users, BookOpen, BarChart3, Settings } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">Admin Dashboard</h1>
          <p className="text-xl text-gray-600">Manage your platform from one central hub</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          {/* Manage Users */}
          <Link href="/admin/users">
            <div className="group bg-white rounded-xl shadow-md border border-gray-200 p-8 hover:shadow-xl transition-shadow cursor-pointer overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-full -mr-16 -mt-16"></div>
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Manage Users</h2>
                <p className="text-gray-600 text-sm">
                  Track user activity and manage roles & permissions
                </p>
              </div>
            </div>
          </Link>

          {/* MCQs Manager */}
          <Link href="/admin/mcqs">
            <div className="group bg-white rounded-xl shadow-md border border-gray-200 p-8 hover:shadow-xl transition-shadow cursor-pointer overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400/20 to-red-400/20 rounded-full -mr-16 -mt-16"></div>
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                  <BookOpen className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">MCQs Manager</h2>
                <p className="text-gray-600 text-sm">
                  Add, edit, and organize practice questions
                </p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
