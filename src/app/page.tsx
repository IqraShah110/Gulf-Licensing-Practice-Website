import Link from 'next/link';
import { BookOpen, GraduationCap, Target, Clock, Trophy, CheckCircle2, ArrowRight, Stethoscope, Brain, Activity, Users } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #3b82f6 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full mb-6 border border-blue-200">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Gulf Medical License Preparation</span>
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight text-gray-900">
                Master Your
                <span className="block text-blue-600">Medical Exams</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed">
                Practice with 5000+ MCQs, track your progress, and ace your Gulf Medical License exams with confidence.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold text-lg hover:bg-blue-700 transition-colors shadow-xl hover:shadow-2xl"
                >
                  Start Free Today
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/exams"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent text-blue-600 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors border-2 border-blue-600"
                >
                  <Target className="w-5 h-5" />
                  Explore Exams
                </Link>
              </div>
            </div>
            
            {/* Right Stats Cards */}
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 hover:bg-blue-100 transition-colors">
                <BookOpen className="w-10 h-10 mb-3 text-blue-600" />
                <div className="text-4xl font-bold mb-1 text-gray-900">5000+</div>
                <div className="text-gray-600 text-sm">Practice Questions</div>
              </div>
              
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 hover:bg-blue-100 transition-colors">
                <Stethoscope className="w-10 h-10 mb-3 text-blue-600" />
                <div className="text-4xl font-bold mb-1 text-gray-900">4</div>
                <div className="text-gray-600 text-sm">Core Subjects</div>
              </div>
              
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 hover:bg-blue-100 transition-colors">
                <Trophy className="w-10 h-10 mb-3 text-blue-600" />
                <div className="text-4xl font-bold mb-1 text-gray-900">100%</div>
                <div className="text-gray-600 text-sm">Free Access</div>
              </div>
              
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 hover:bg-blue-100 transition-colors">
                <Users className="w-10 h-10 mb-3 text-blue-600" />
                <div className="text-4xl font-bold mb-1 text-gray-900">1000+</div>
                <div className="text-gray-600 text-sm">Active Users</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How GulfCertify Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Three simple steps to start your journey to success
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                1
              </div>
              <div className="mt-4">
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <Users className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Sign Up Free</h3>
                <p className="text-gray-600">
                  Create your free account in seconds. No credit card required, no hidden fees.
                </p>
              </div>
            </div>
            
            <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                2
              </div>
              <div className="mt-4">
                <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                  <Target className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Choose Your Path</h3>
                <p className="text-gray-600">
                  Select exam-wise practice, focus on specific subjects, or take comprehensive mock tests.
                </p>
              </div>
            </div>
            
            <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="absolute -top-6 left-8 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                3
              </div>
              <div className="mt-4">
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                  <Trophy className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Track & Excel</h3>
                <p className="text-gray-600">
                  Monitor your progress, identify weak areas, and ace your Gulf Medical License exam.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Comprehensive Study Resources
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to prepare for your Gulf Medical License exams
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="group p-6 rounded-2xl border-2 border-gray-200 hover:border-blue-600 hover:shadow-xl transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Exam-wise Practice</h3>
              <p className="text-gray-600 text-sm">
                Practice MCQs from previous Gulf exams with detailed explanations and references.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-6 rounded-2xl border-2 border-gray-200 hover:border-purple-600 hover:shadow-xl transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Subject-wise Study</h3>
              <p className="text-gray-600 text-sm">
                Focus on Medicine, Gynecology, Surgery, or Pediatrics with targeted practice.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-6 rounded-2xl border-2 border-gray-200 hover:border-green-600 hover:shadow-xl transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Timed Mock Tests</h3>
              <p className="text-gray-600 text-sm">
                Simulate real exam conditions with randomized comprehensive mock tests.
              </p>
            </div>
            
            {/* Feature 4 */}
            <div className="group p-6 rounded-2xl border-2 border-gray-200 hover:border-orange-600 hover:shadow-xl transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Activity className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Progress Tracking</h3>
              <p className="text-gray-600 text-sm">
                Monitor your performance, identify weak areas, and track improvement over time.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Benefits Section */}
      <section className="bg-gradient-to-br from-gray-50 to-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Why Choose GulfCertify?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                The most comprehensive and effective platform for Gulf Medical License exam preparation.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Updated Question Bank</h4>
                    <p className="text-gray-600">5000+ MCQs regularly updated with latest exam patterns</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Detailed Explanations</h4>
                    <p className="text-gray-600">Every question comes with comprehensive explanations and references</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Performance Analytics</h4>
                    <p className="text-gray-600">Track your progress with detailed analytics and insights</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">100% Free Forever</h4>
                    <p className="text-gray-600">No hidden charges, no premium plans, completely free access</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <Stethoscope className="w-10 h-10 text-blue-600 mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">Medicine</div>
                <p className="text-gray-600 text-sm">Internal Medicine MCQs</p>
              </div>
              
              <div className="bg-white p-6 rounded-2xl shadow-lg mt-8">
                <Activity className="w-10 h-10 text-purple-600 mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">Surgery</div>
                <p className="text-gray-600 text-sm">Surgical Practice</p>
              </div>
              
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <Brain className="w-10 h-10 text-green-600 mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">Pediatrics</div>
                <p className="text-gray-600 text-sm">Paeds MCQs</p>
              </div>
              
              <div className="bg-white p-6 rounded-2xl shadow-lg mt-8">
                <GraduationCap className="w-10 h-10 text-orange-600 mb-3" />
                <div className="text-3xl font-bold text-gray-900 mb-1">Gynae</div>
                <p className="text-gray-600 text-sm">OB/GYN Questions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-500/30 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-blue-400/30 text-white">
            <Trophy className="w-5 h-5" />
            <span className="text-sm font-medium">Join 1000+ Medical Professionals</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Ace Your Exams?
          </h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Start practicing today with our comprehensive question bank. No credit card required.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl hover:scale-105"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent text-white rounded-xl font-semibold text-lg hover:bg-white/10 transition-all border-2 border-white/30 backdrop-blur-sm"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

