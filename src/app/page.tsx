'use client';

import Link from 'next/link';
import { BookOpen, Target, Clock, Trophy, CheckCircle2, ArrowRight, Brain, Activity, TrendingUp } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export default function HomePage() {
  const { isSignedIn } = useUser();
  
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-28">
        <div className="text-center mb-10 sm:mb-12 md:mb-16">
          <div className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6 md:mb-8">
            Gulf Medical Licensing
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-3 sm:mb-4 md:mb-6 tracking-tight leading-tight">
            Master Your Medical
            <br />
            <span className="text-blue-600">License Exams</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-6 sm:mb-8 md:mb-10 px-4">
            Practice with comprehensive question banks. Track your progress. Ace your Gulf Medical License exams.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            {isSignedIn ? (
              <>
                <Link
                  href="/exams"
                  className="group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base"
                >
                  Start Practicing
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/account"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white text-gray-900 rounded-lg sm:rounded-xl font-semibold hover:bg-gray-50 transition-all border-2 border-gray-200 text-sm sm:text-base"
                >
                  My Account
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base"
                >
                  Start Free Today
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/exams"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white text-gray-900 rounded-lg sm:rounded-xl font-semibold hover:bg-gray-50 transition-all border-2 border-gray-200 text-sm sm:text-base"
                >
                  Explore Practice Modes
                </Link>
              </>
            )}
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mt-8 sm:mt-12 md:mt-16 px-4">
          <div className="text-center bg-gray-50 rounded-xl p-3 sm:p-4">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">5000+</div>
            <div className="text-xs sm:text-sm text-gray-600">Practice Questions</div>
          </div>
          <div className="text-center bg-gray-50 rounded-xl p-3 sm:p-4">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">4</div>
            <div className="text-xs sm:text-sm text-gray-600">Core Subjects</div>
          </div>
          <div className="text-center bg-gray-50 rounded-xl p-3 sm:p-4">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">100%</div>
            <div className="text-xs sm:text-sm text-gray-600">Free</div>
          </div>
          <div className="text-center bg-gray-50 rounded-xl p-3 sm:p-4">
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">1000+</div>
            <div className="text-xs sm:text-sm text-gray-600">Active Users</div>
          </div>
        </div>
      </section>

      {/* Practice Modes */}
      <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4">
              Practice Your Way
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-4">
              Choose from multiple study modes designed for effective learning
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-5 sm:p-6 md:p-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">Exam-wise</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Practice questions organized by exam date. Perfect for targeted preparation.
              </p>
            </div>
            
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-5 sm:p-6 md:p-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">Subject-wise</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Focus on specific subjects. Build expertise one topic at a time.
              </p>
            </div>
            
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-5 sm:p-6 md:p-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">Mock Tests</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Full-length exam simulation to test yourself under real conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-5 md:mb-6">
                Everything You Need to Excel
              </h2>
              <div className="space-y-3 sm:space-y-4 md:space-y-5">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-1">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-0.5 sm:mb-1 text-sm sm:text-base">Comprehensive Question Bank</h4>
                    <p className="text-gray-600 text-xs sm:text-sm">5000+ MCQs from previous Gulf exams with detailed explanations</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-1">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-0.5 sm:mb-1 text-sm sm:text-base">Subject Coverage</h4>
                    <p className="text-gray-600 text-xs sm:text-sm">Medicine, Surgery, Pediatrics, and Gynecology - all covered</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-1">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-0.5 sm:mb-1 text-sm sm:text-base">Performance Tracking</h4>
                    <p className="text-gray-600 text-xs sm:text-sm">Monitor your progress and identify areas for improvement</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-1">
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-0.5 sm:mb-1 text-sm sm:text-base">Always Free</h4>
                    <p className="text-gray-600 text-sm">No premium plans or hidden charges, completely free forever</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 sm:p-5 md:p-6 rounded-lg sm:rounded-xl border border-blue-200">
                <Target className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 text-blue-600 mb-2 sm:mb-3" />
                <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-0.5 sm:mb-1">Medicine</div>
                <p className="text-gray-600 text-xs sm:text-sm">Internal Medicine</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 sm:p-5 md:p-6 rounded-lg sm:rounded-xl border border-purple-200 mt-4 sm:mt-6 md:mt-8">
                <Activity className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 text-purple-600 mb-2 sm:mb-3" />
                <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-0.5 sm:mb-1">Surgery</div>
                <p className="text-gray-600 text-xs sm:text-sm">General Surgery</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 sm:p-5 md:p-6 rounded-lg sm:rounded-xl border border-green-200">
                <Brain className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 text-green-600 mb-2 sm:mb-3" />
                <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-0.5 sm:mb-1">Pediatrics</div>
                <p className="text-gray-600 text-xs sm:text-sm">Child Health</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 sm:p-5 md:p-6 rounded-lg sm:rounded-xl border border-orange-200 mt-4 sm:mt-6 md:mt-8">
                <TrendingUp className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 text-orange-600 mb-2 sm:mb-3" />
                <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-0.5 sm:mb-1">Gynae</div>
                <p className="text-gray-600 text-xs sm:text-sm">OB/GYN</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 py-12 sm:py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-blue-600/20 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full mb-4 sm:mb-6 md:mb-8 text-blue-400">
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="text-xs sm:text-sm font-medium">Join 1000+ Medical Professionals</span>
          </div>
          
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 md:mb-6 px-4">
            Ready to Start Preparing?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-400 mb-6 sm:mb-8 md:mb-10 max-w-2xl mx-auto px-4">
            Create your free account and get instant access to our complete question bank.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            {isSignedIn ? (
              <>
                <Link
                  href="/exams"
                  className="group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base"
                >
                  Start Practicing Now
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white/10 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-sm sm:text-base"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

