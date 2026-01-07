import Link from 'next/link';
import { BookOpen, Target, Clock, Trophy, CheckCircle2, ArrowRight, Brain, Activity, TrendingUp } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-8">
            Gulf Medical Licensing
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Master Your Medical
            <br />
            <span className="text-blue-600">License Exams</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Practice with comprehensive question banks. Track your progress. Ace your Gulf Medical License exams.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
            >
              Start Free Today
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/exams"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-900 rounded-xl font-semibold hover:bg-gray-50 transition-all border-2 border-gray-200"
            >
              Explore Practice Modes
            </Link>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">5000+</div>
            <div className="text-sm text-gray-600">Practice Questions</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">4</div>
            <div className="text-sm text-gray-600">Core Subjects</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">100%</div>
            <div className="text-sm text-gray-600">Free Forever</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">1000+</div>
            <div className="text-sm text-gray-600">Active Users</div>
          </div>
        </div>
      </section>

      {/* Practice Modes */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Practice Your Way
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Choose from multiple study modes designed for effective learning
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl border-2 border-gray-200 p-8">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Exam-wise</h3>
              <p className="text-gray-600 leading-relaxed">
                Practice questions organized by exam date. Perfect for targeted preparation.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl border-2 border-gray-200 p-8">
              <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center mb-6">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Subject-wise</h3>
              <p className="text-gray-600 leading-relaxed">
                Focus on specific subjects. Build expertise one topic at a time.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl border-2 border-gray-200 p-8">
              <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center mb-6">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Mock Tests</h3>
              <p className="text-gray-600 leading-relaxed">
                Full-length exam simulation to test yourself under real conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Everything You Need to Excel
              </h2>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Comprehensive Question Bank</h4>
                    <p className="text-gray-600 text-sm">5000+ MCQs from previous Gulf exams with detailed explanations</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Subject Coverage</h4>
                    <p className="text-gray-600 text-sm">Medicine, Surgery, Pediatrics, and Gynecology - all covered</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Performance Tracking</h4>
                    <p className="text-gray-600 text-sm">Monitor your progress and identify areas for improvement</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Always Free</h4>
                    <p className="text-gray-600 text-sm">No premium plans or hidden charges, completely free forever</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                <Target className="w-10 h-10 text-blue-600 mb-3" />
                <div className="text-2xl font-bold text-gray-900 mb-1">Medicine</div>
                <p className="text-gray-600 text-sm">Internal Medicine</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200 mt-8">
                <Activity className="w-10 h-10 text-purple-600 mb-3" />
                <div className="text-2xl font-bold text-gray-900 mb-1">Surgery</div>
                <p className="text-gray-600 text-sm">General Surgery</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                <Brain className="w-10 h-10 text-green-600 mb-3" />
                <div className="text-2xl font-bold text-gray-900 mb-1">Pediatrics</div>
                <p className="text-gray-600 text-sm">Child Health</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200 mt-8">
                <TrendingUp className="w-10 h-10 text-orange-600 mb-3" />
                <div className="text-2xl font-bold text-gray-900 mb-1">Gynae</div>
                <p className="text-gray-600 text-sm">OB/GYN</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 px-4 py-1.5 rounded-full mb-8 text-blue-400">
            <Trophy className="w-4 h-4" />
            <span className="text-sm font-medium">Join 1000+ Medical Professionals</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Preparing?
          </h2>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Create your free account and get instant access to our complete question bank.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 text-white rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

