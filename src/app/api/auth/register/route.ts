import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Customer } from "@/lib/models";
import {
  generateOtp,
  hashPassword,
  isValidEmail,
  isValidPassword,
  normalizeEmail,
  OTP_EXPIRY_MS,
} from "@/lib/customer-auth";
import { sendOtpEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const businessName = typeof body.businessName === "string" ? body.businessName.trim() : "";
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || name.length < 2) {
      return Response.json({ message: "Please enter your full name" }, { status: 400 });
    }
    if (!businessName) {
      return Response.json({ message: "Please enter your business name" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return Response.json({ message: "Please enter a valid email address" }, { status: 400 });
    }
    if (!isValidPassword(password)) {
      return Response.json(
        { message: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Customer.findOne({ email });

    const otp = generateOtp();
    const expires = new Date(Date.now() + OTP_EXPIRY_MS);

    if (existing) {
      if (existing.emailVerified) {
        return Response.json(
          { message: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }
      existing.name = name;
      existing.businessName = businessName;
      existing.passwordHash = await hashPassword(password);
      existing.verifyToken = otp;
      existing.verifyTokenExpires = expires;
      await existing.save();
    } else {
      await Customer.create({
        name,
        businessName,
        email,
        passwordHash: await hashPassword(password),
        emailVerified: false,
        verifyToken: otp,
        verifyTokenExpires: expires,
      });
    }

    await sendOtpEmail({ to: email, code: otp, purpose: "signup" });

    return Response.json(
      { message: "Verification code sent to your email" },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { message: "Server error", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}