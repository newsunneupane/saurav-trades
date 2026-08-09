import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Customer } from "@/lib/models";
import { normalizeEmail } from "@/lib/customer-auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    const code = typeof body.code === "string" ? body.code.trim() : "";

    if (!email || !code) {
      return Response.json({ message: "Email and code are required" }, { status: 400 });
    }

    await connectDB();
    const customer = await Customer.findOne({ email });

    if (!customer) {
      return Response.json({ message: "Account not found" }, { status: 404 });
    }
    if (customer.emailVerified) {
      return Response.json({ message: "Email already verified. You can sign in." }, { status: 200 });
    }
    if (!customer.verifyTokenExpires || customer.verifyTokenExpires.getTime() < Date.now()) {
      return Response.json(
        { message: "This code has expired. Please request a new one." },
        { status: 400 }
      );
    }
    if (customer.verifyToken !== code) {
      return Response.json({ message: "Invalid verification code" }, { status: 400 });
    }

    customer.emailVerified = true;
    customer.verifyToken = undefined;
    customer.verifyTokenExpires = undefined;
    await customer.save();

    return Response.json({ message: "Email verified successfully" }, { status: 200 });
  } catch (error) {
    return Response.json(
      { message: "Server error", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}