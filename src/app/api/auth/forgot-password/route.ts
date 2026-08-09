import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Customer } from "@/lib/models";
import { generateOtp, normalizeEmail, OTP_EXPIRY_MS } from "@/lib/customer-auth";
import { sendOtpEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");

    if (!email) {
      return Response.json({ message: "Email is required" }, { status: 400 });
    }

    await connectDB();
    const customer = await Customer.findOne({ email });

    if (!customer) {
      return Response.json(
        { message: "If an account exists with this email, a reset code has been sent." },
        { status: 200 }
      );
    }

    customer.resetToken = generateOtp();
    customer.resetTokenExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    await customer.save();

    await sendOtpEmail({ to: email, code: customer.resetToken, purpose: "reset" });

    return Response.json(
      { message: "If an account exists with this email, a reset code has been sent." },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { message: "Server error", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}