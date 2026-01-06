import Link from 'next/link';
import { Users, BookOpen } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Admin Dashboard</h1>
          <p className="text-xl text-gray-600">Manage your business from one central dashboard</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          {/* Manage Users */}
          <Link href="/admin/users">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-all hover:scale-[1.02] cursor-pointer">
              <div className="w-16 h-16 bg-cyan-500 rounded-2xl flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Manage Users</h2>
              <p className="text-gray-600">
                Track users and manage roles
              </p>
            </div>
          </Link>

          {/* MCQs Manager */}
          <Link href="/admin/mcqs">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-all hover:scale-[1.02] cursor-pointer">
              <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-6">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">MCQs Manager</h2>
              <p className="text-gray-600">
                Add and manage MCQ questions
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
