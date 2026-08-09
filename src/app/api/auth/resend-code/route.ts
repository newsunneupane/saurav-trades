import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Customer } from "@/lib/models";
import { generateOtp, normalizeEmail, OTP_EXPIRY_MS } from "@/lib/customer-auth";
import { sendOtpEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    const purpose = body.purpose === "reset" ? "reset" : "signup";

    if (!email) {
      return Response.json({ message: "Email is required" }, { status: 400 });
    }

    await connectDB();
    const customer = await Customer.findOne({ email });
    if (!customer) {
      return Response.json(
        { message: "No account found with this email" },
        { status: 404 }
      );
    }

    if (purpose === "signup") {
      if (customer.emailVerified) {
        return Response.json({ message: "Email already verified. You can sign in." }, { status: 400 });
      }
      customer.verifyToken = generateOtp();
      customer.verifyTokenExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    } else {
      customer.resetToken = generateOtp();
      customer.resetTokenExpires = new Date(Date.now() + OTP_EXPIRY_MS);
    }
    await customer.save();

    const code = purpose === "reset" ? customer.resetToken : customer.verifyToken;
    await sendOtpEmail({ to: email, code: code!, purpose });

    return Response.json({ message: "A new code has been sent to your email" }, { status: 200 });
  } catch (error) {
    return Response.json(
      { message: "Server error", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}