import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Customer } from "@/lib/models";
import {
  hashPassword,
  isValidPassword,
  normalizeEmail,
} from "@/lib/customer-auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!email || !code || !newPassword) {
      return Response.json({ message: "All fields are required" }, { status: 400 });
    }
    if (!isValidPassword(newPassword)) {
      return Response.json(
        { message: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    await connectDB();
    const customer = await Customer.findOne({ email });

    if (!customer) {
      return Response.json({ message: "Account not found" }, { status: 404 });
    }
    if (!customer.resetTokenExpires || customer.resetTokenExpires.getTime() < Date.now()) {
      return Response.json(
        { message: "This code has expired. Please request a new one." },
        { status: 400 }
      );
    }
    if (customer.resetToken !== code) {
      return Response.json({ message: "Invalid reset code" }, { status: 400 });
    }

    customer.passwordHash = await hashPassword(newPassword);
    customer.resetToken = undefined;
    customer.resetTokenExpires = undefined;
    customer.emailVerified = true;
    await customer.save();

    return Response.json(
      { message: "Password updated. You can now sign in." },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { message: "Server error", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}