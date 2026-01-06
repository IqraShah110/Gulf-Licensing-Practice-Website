import { betterAuth } from "better-auth";
import nodemailer from "nodemailer";

// Email transporter setup
export const transporter = nodemailer.createTransport({
  host: process.env.MAIL_SERVER,
  port: parseInt(process.env.MAIL_PORT || "587"),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD,
  },
});

export const auth = betterAuth({
  database: {
    provider: "mongodb",
    url: process.env.MONGODB_URI!,
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      await transporter.sendMail({
        from: process.env.MAIL_DEFAULT_SENDER,
        to: user.email,
        subject: "Reset Your GulfCertify Password",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Reset Your Password</h2>
            <p>Hi ${user.name || "there"},</p>
            <p>You requested to reset your password for your GulfCertify account.</p>
            <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">Reset Password</a>
            <p>If you didn't request this, please ignore this email.</p>
            <p style="color: #666; font-size: 12px;">This link will expire in 1 hour.</p>
          </div>
        `,
      });
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  secret: process.env.SECRET_KEY!,
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

// Generate and send OTP
export async function sendOTP(email: string, otp: string) {
  try {
    await transporter.sendMail({
      from: process.env.MAIL_DEFAULT_SENDER,
      to: email,
      subject: "Your GulfCertify Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Email Verification</h2>
          <p>Your verification code is:</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <h1 style="color: #2563eb; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
          </div>
          <p style="color: #666; font-size: 12px;">This code will expire in 10 minutes.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Failed to send OTP:", error);
    return false;
  }
}
