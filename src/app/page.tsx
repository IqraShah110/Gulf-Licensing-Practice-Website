'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Target, Clock, Trophy, CheckCircle2, ArrowRight, Brain, Activity, TrendingUp, Calendar, ClipboardCheck } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { useExamStats } from '@/contexts/ExamStatsContext';
import ExamModal from '@/components/ExamModal';
import SubjectModal from '@/components/SubjectModal';
import MockTestModal from '@/components/MockTestModal';

const MOCK_TEST_STORAGE_KEY = 'gulfmedexams_mock_test';

const subjectHighlights = [
  {
    title: 'Medicine',
    subtitle: 'Master high-yield internal medicine questions and clinical scenarios.',
    image: '/images/medicine.webp',
  },
  {
    title: 'Surgery',
    subtitle: 'Practice surgical procedures and post-operative complication cases.',
    image: '/images/Surgery.webp',
  },
  {
    title: 'Pediatrics',
    subtitle: 'Prepare for growth milestones, emergencies, and vaccine questions.',
    image: '/images/Pediatrics.webp',
  },
  {
    title: 'Gynae',
    subtitle: 'Excel in obstetrics, gynecology, and high-yield OB/GYN topics.',
    image: '/images/Gynae.webp',
  },
];

export default function HomePage() {
  const { isSignedIn } = useUser();
  const { stats, progress } = useExamStats();
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [mockModalOpen, setMockModalOpen] = useState(false);
  const [mockTestInProgress, setMockTestInProgress] = useState(false);
  const [mockTestTimeRemaining, setMockTestTimeRemaining] = useState(0);

  useEffect(() => {
    if (examModalOpen || subjectModalOpen || mockModalOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [examModalOpen, subjectModalOpen, mockModalOpen]);

  useEffect(() => {
    if (mockModalOpen) {
      checkMockTestProgress();
    }
  }, [mockModalOpen]);

  const checkMockTestProgress = () => {
    const storedTestStr = localStorage.getItem(MOCK_TEST_STORAGE_KEY);
    if (storedTestStr) {
      try {
        const storedTest = JSON.parse(storedTestStr);
        const elapsedTime = Math.floor((Date.now() - storedTest.startTime) / 1000);
        const remainingTime = Math.max(0, 14400 - elapsedTime);
        
        if (remainingTime > 0) {
          setMockTestInProgress(true);
          setMockTestTimeRemaining(remainingTime);
        } else {
          localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
          setMockTestInProgress(false);
        }
      } catch (error) {
        console.error('Error parsing mock test data:', error);
        localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
      }
    }
  };

  const handleStartNewMockTest = () => {
    localStorage.removeItem(MOCK_TEST_STORAGE_KEY);
    setMockTestInProgress(false);
    window.location.href = '/exams/mock';
  };
  
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="h-screen flex items-center">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <div className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            Based on Real Past Papers • 100% Free Forever
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-3 sm:mb-4 md:mb-6 tracking-tight leading-tight">
            Prepare for Gulf Medical
            <br />
            <span className="text-blue-600">License Exams</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8 sm:mb-10 px-4">
            Practice with 5000+ questions from actual past papers. We help you prepare for:
          </p>
          
          {/* Exam Badges - Inline */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10 px-4 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">SMLE</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(SCFHS)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-purple-50 to-purple-100 border-2 border-purple-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">DHA</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(Dubai)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">DOH</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(Abu Dhabi)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-orange-50 to-orange-100 border-2 border-orange-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">MOH</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(UAE)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">QCHP</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(Qatar)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-teal-50 to-teal-100 border-2 border-teal-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">OMSB</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(Oman)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-indigo-50 to-indigo-100 border-2 border-indigo-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">NHRA</span>
              <span className="text-gray-600 text-xs hidden sm:inline">(Bahrain)</span>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-cyan-50 to-cyan-100 border-2 border-cyan-200 rounded-lg sm:rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-600 flex-shrink-0" />
              <span className="font-bold text-gray-900 text-xs sm:text-sm">Kuwait MOH</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            <Link
              href="/exams"
              className="group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base shadow-lg shadow-blue-600/30"
            >
              Start Practicing Now
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/signup"
              className={`inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white text-gray-900 rounded-lg sm:rounded-xl font-semibold hover:bg-gray-50 transition-all border-2 border-gray-200 text-sm sm:text-base ${isSignedIn ? 'invisible pointer-events-none' : ''}`}
              aria-hidden={isSignedIn}
            >
              Sign Up to Track Progress
            </Link>
          </div>
        </div>
      </div>
      </section>

      {/* Subject Visuals */}
      <section className="bg-gradient-to-b from-gray-50 to-white py-12 md:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight mb-2">
              Master the Core Subjects
            </h2>
            <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Practice with real exam questions from every major specialty
            </p>
          </div>

          <div className="grid gap-3 md:gap-4 md:grid-cols-2 max-w-4xl mx-auto">
            {subjectHighlights.map((subject) => (
              <button
                key={subject.title}
                type="button"
                onClick={() => setSubjectModalOpen(true)}
                className="group relative overflow-hidden rounded-lg border border-gray-200 shadow-sm hover:shadow-lg hover:border-gray-300 transition-all duration-300 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                <div className="relative aspect-[5/2] w-full">
                  <Image
                    src={subject.image}
                    alt={`${subject.title} exam preparation`}
                    fill
                    className="object-cover brightness-95 group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority={subject.title === 'Medicine'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                </div>

                <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-5 text-left">
                  <div className="space-y-1 text-white">
                    <h3 className="text-xl md:text-2xl font-bold tracking-tight" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>
                      {subject.title}
                    </h3>
                    <p className="text-xs md:text-sm leading-relaxed text-white/95" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
                      {subject.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Modes */}
      <section className="bg-white py-12 sm:py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12 md:mb-16">
            <div className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
              Choose Your Practice Mode
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 tracking-tight">
              Start Practicing Now
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto">
              Select how you want to study - by exam date, subject, or take a full mock test
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-3 sm:gap-5 md:gap-8">
            <button onClick={() => setExamModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-blue-400 hover:shadow-xl transition-all text-left flex flex-col h-full">
              <div className="flex-grow">
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Practice Exam-wise</h3>
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                  Practice questions organized by exam date. Perfect for targeted preparation.
                </p>
              </div>
              <div className="flex items-center text-blue-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
                <span>Select exam date</span>
                <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
            </button>
            
            <button onClick={() => setSubjectModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-purple-400 hover:shadow-xl transition-all text-left flex flex-col h-full">
              <div className="flex-grow">
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Practice Subject-wise</h3>
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                  Focus on specific subjects. Build expertise one topic at a time.
                </p>
              </div>
              <div className="flex items-center text-purple-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
                <span>Select subject</span>
                <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
            </button>
            
            <button onClick={() => setMockModalOpen(true)} className="group bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 hover:border-green-400 hover:shadow-xl transition-all text-left flex flex-col h-full">
              <div className="flex-grow">
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-green-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Full Mock Test</h3>
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                  Full-length exam simulation to test yourself under real conditions.
                </p>
              </div>
              <div className="flex items-center text-green-600 font-semibold text-xs sm:text-sm group-hover:gap-2 transition-all mt-4 sm:mt-6">
                <span>Take mock test</span>
                <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Exam Certifications */}
      <section className="py-12 sm:py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10 md:mb-12">
            <div className="inline-flex items-center gap-2 bg-green-50 px-4 py-1.5 rounded-full mb-4 sm:mb-6">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">Comprehensive Exam Preparation</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Gulf Medical License Exams We Cover
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-3xl mx-auto px-4">
              GulfMedExam helps you prepare for all major Gulf medical licensing examinations with questions from actual past papers
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">SMLE</h3>
              </div>
              <p className="text-sm text-gray-600">Saudi Medical Licensing Exam (SCFHS)</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">DHA</h3>
              </div>
              <p className="text-sm text-gray-600">Dubai Health Authority (Prometric)</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">DOH</h3>
              </div>
              <p className="text-sm text-gray-600">Department of Health (Prometric)</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">MOH</h3>
              </div>
              <p className="text-sm text-gray-600">Ministry of Health (Prometric)</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">QCHP</h3>
              </div>
              <p className="text-sm text-gray-600">Qatar Council for Healthcare Practitioners</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-teal-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">OMSB</h3>
              </div>
              <p className="text-sm text-gray-600">Oman Medical Specialty Board (Prometric)</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">NHRA</h3>
              </div>
              <p className="text-sm text-gray-600">National Health Regulatory Authority (Prometric)</p>
            </div>
            
            <div className="bg-white rounded-xl border-2 border-gray-200 p-5 sm:p-6 hover:border-blue-300 hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-cyan-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">Kuwait MOH</h3>
              </div>
              <p className="text-sm text-gray-600">Kuwait Ministry of Health</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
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
            Access our complete question bank instantly. No account required - just start practicing!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            <Link
              href="/exams"
              className="group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base"
            >
              Start Practicing Now
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/signup"
              className={`inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white/10 text-white rounded-lg sm:rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-sm sm:text-base ${isSignedIn ? 'invisible pointer-events-none' : ''}`}
              aria-hidden={isSignedIn}
            >
              Sign Up to Save Progress
            </Link>
          </div>
        </div>
      </section>

      <ExamModal 
        isOpen={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        stats={stats}
        progress={progress}
      />

      <SubjectModal 
        isOpen={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        stats={stats}
        progress={progress}
      />

      <MockTestModal 
        isOpen={mockModalOpen}
        onClose={() => setMockModalOpen(false)}
        mockTestInProgress={mockTestInProgress}
        mockTestTimeRemaining={mockTestTimeRemaining}
        onStartNewTest={handleStartNewMockTest}
      />
    </div>
  );
}

