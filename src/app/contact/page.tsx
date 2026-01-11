import { Metadata } from 'next';
import { Mail, MessageSquare } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us | GulfMedExams',
  description: 'Get in touch with GulfMedExams for support, questions, or feedback about our medical exam preparation platform',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="mb-6 sm:mb-8 md:mb-12">
          <div className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            Get in Touch
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 tracking-tight">Contact Us</h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl">
            We're here to help! Whether you have questions about our platform, need technical support, or want to provide feedback, we'd love to hear from you.
          </p>
        </div>

        <div className="space-y-6 sm:space-y-8">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <div className="p-4 sm:p-6 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3 mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">Email Us</h2>
              </div>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 mb-2 sm:mb-3">
                For general inquiries, support, or feedback:
              </p>
              <a
                href="mailto:gulfcertify@gmail.com"
                className="text-blue-600 hover:text-blue-700 font-semibold text-sm sm:text-base md:text-lg"
              >
                gulfcertify@gmail.com
              </a>
            </div>

            <div className="p-4 sm:p-6 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3 mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-900 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">Response Time</h2>
              </div>
              <p className="text-xs sm:text-sm md:text-base text-gray-700">
                We typically respond within 24-48 hours during business days. For urgent matters, please mention "Urgent" in your email subject.
              </p>
            </div>
          </div>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4 sm:space-y-5">
              <div className="p-4 sm:p-5 bg-gray-50 rounded-xl">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-2">How do I access my exams?</h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-700">
                  After signing in, navigate to the Exams section from the main menu. You'll find all available practice exams organized by subject.
                </p>
              </div>
              <div className="p-4 sm:p-5 bg-gray-50 rounded-xl">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-2">How can I track my progress?</h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-700">
                  Your performance analytics are automatically tracked. Visit your dashboard to see detailed statistics and identify areas for improvement.
                </p>
              </div>
              <div className="p-4 sm:p-5 bg-gray-50 rounded-xl">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-2">Can I cancel my subscription?</h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-700">
                  Yes, you can cancel your subscription anytime from your account settings. Email us if you need assistance.
                </p>
              </div>
              <div className="p-4 sm:p-5 bg-gray-50 rounded-xl">
                <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-2">Do you offer refunds?</h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-700">
                  Please refer to our Terms of Service for our refund policy, or contact us directly to discuss your specific situation.
                </p>
              </div>
            </div>
          </section>

          <section className="p-4 sm:p-5 md:p-6 bg-gray-50 rounded-xl">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">What to Include in Your Message</h2>
            <ul className="list-disc list-inside space-y-1.5 sm:space-y-2 ml-2 sm:ml-4 text-xs sm:text-sm md:text-base text-gray-700">
              <li>Your registered email address (if applicable)</li>
              <li>A clear description of your question or issue</li>
              <li>Screenshots if reporting a technical problem</li>
              <li>Any error messages you encountered</li>
              <li>Your device and browser information (for technical issues)</li>
            </ul>
          </section>

          <div className="p-4 sm:p-5 md:p-6 bg-blue-50 border-l-4 border-blue-600 rounded-lg">
            <p className="text-xs sm:text-sm md:text-base text-gray-800">
              <strong>Note:</strong> We value your privacy and will never share your contact information with third parties. All communications are handled confidentially.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
