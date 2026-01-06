import { sendOTP } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP in session or database (simplified version - in production use Redis or DB)
    // For now, we'll just send it
    const success = await sendOTP(email, otp);

    if (success) {
      return Response.json({ success: true, message: 'OTP sent successfully' });
    } else {
      return Response.json({ error: 'Failed to send OTP' }, { status: 500 });
    }
  } catch (error) {
    console.error('OTP error:', error);
    return Response.json({ error: 'Failed to send OTP' }, { status: 500 });
  }
}
