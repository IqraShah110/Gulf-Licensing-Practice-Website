import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us | GulfMedExams',
  description: 'Learn about GulfMedExams - Your trusted platform for Gulf Medical License exam preparation using past papers and 5000+ practice questions',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="mb-6 sm:mb-8 md:mb-12">
          <div className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            Learn More
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 tracking-tight">About GulfMedExams</h1>
          
          <div className="space-y-6 text-gray-700 leading-relaxed">
            <p className="text-lg">
              GulfMedExams is a comprehensive exam preparation platform designed specifically for medical professionals preparing for Gulf Medical License examinations. We provide high-quality practice questions based on past papers, detailed explanations, and performance analytics to help you succeed.
            </p>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-8">Our Mission</h2>
              <p>
                Our mission is to empower medical professionals with the tools and resources they need to excel in their Gulf Medical License examinations. We believe in making quality exam preparation accessible, effective, and affordable.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-8">What We Offer</h2>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Over 5,000 high-quality MCQs across all major medical specialties</li>
                <li>Detailed explanations for each question to enhance understanding</li>
                <li>Subject-wise organization covering Medicine, Surgery, Obstetrics & Gynecology, and Pediatrics</li>
                <li>Performance tracking and analytics to monitor your progress</li>
                <li>Regular content updates to reflect the latest exam patterns</li>
                <li>Mobile-friendly platform for studying on the go</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-8">Why Choose GulfMedExams?</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Expert-Curated Content</h3>
                  <p>
                    Our questions are carefully crafted by experienced medical professionals who understand the Gulf licensing examination requirements.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Comprehensive Coverage</h3>
                  <p>
                    We cover all essential topics across major medical specialties, ensuring thorough preparation for your exams.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Performance Analytics</h3>
                  <p>
                    Track your progress with detailed analytics, identify weak areas, and focus your study efforts effectively.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Flexible Learning</h3>
                  <p>
                    Study at your own pace, anytime and anywhere, with our user-friendly platform accessible on all devices.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-8">Our Commitment</h2>
              <p>
                We are committed to continuous improvement and regularly update our content to ensure it remains relevant and aligned with current examination standards. Your success is our success, and we strive to provide the best possible learning experience.
              </p>
            </section>

            <section className="mt-12 p-6 bg-blue-50 rounded-2xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Get Started Today</h2>
              <p className="mb-4">
                Join thousands of medical professionals who trust GulfMedExams for their exam preparation. Start your journey to success today!
              </p>
              <a
                href="/signup"
                className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Free Account
              </a>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
