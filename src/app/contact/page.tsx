import { Metadata } from 'next';
import { Mail, MessageSquare } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us | GulfCertify',
  description: 'Get in touch with GulfCertify for support, questions, or feedback',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">Contact Us</h1>
          
          <div className="space-y-8 text-gray-700">
            <p className="text-lg leading-relaxed">
              We're here to help! Whether you have questions about our platform, need technical support, or want to provide feedback, we'd love to hear from you.
            </p>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="p-6 bg-blue-50 rounded-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Email Us</h2>
                </div>
                <p className="text-gray-700 mb-3">
                  For general inquiries, support, or feedback:
                </p>
                <a
                  href="mailto:gulfcertify@gmail.com"
                  className="text-blue-600 hover:text-blue-700 font-semibold text-lg"
                >
                  gulfcertify@gmail.com
                </a>
              </div>

              <div className="p-6 bg-green-50 rounded-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Response Time</h2>
                </div>
                <p className="text-gray-700">
                  We typically respond within 24-48 hours during business days. For urgent matters, please mention "Urgent" in your email subject.
                </p>
              </div>
            </div>

            <section className="mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">How do I access my exams?</h3>
                  <p className="text-gray-700">
                    After signing in, navigate to the Exams section from the main menu. You'll find all available practice exams organized by subject.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">How can I track my progress?</h3>
                  <p className="text-gray-700">
                    Your performance analytics are automatically tracked. Visit your dashboard to see detailed statistics and identify areas for improvement.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Can I cancel my subscription?</h3>
                  <p className="text-gray-700">
                    Yes, you can cancel your subscription anytime from your account settings. Email us if you need assistance.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Do you offer refunds?</h3>
                  <p className="text-gray-700">
                    Please refer to our Terms of Service for our refund policy, or contact us directly to discuss your specific situation.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8 p-6 bg-gray-50 rounded-2xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What to Include in Your Message</h2>
              <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700">
                <li>Your registered email address (if applicable)</li>
                <li>A clear description of your question or issue</li>
                <li>Screenshots if reporting a technical problem</li>
                <li>Any error messages you encountered</li>
                <li>Your device and browser information (for technical issues)</li>
              </ul>
            </section>

            <div className="mt-8 p-6 bg-blue-100 border-l-4 border-blue-600 rounded">
              <p className="text-gray-800">
                <strong>Note:</strong> We value your privacy and will never share your contact information with third parties. All communications are handled confidentially.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
