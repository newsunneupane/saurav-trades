import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Customer } from "@/lib/models";
import { normalizeEmail, verifyPassword } from "@/lib/customer-auth";
import {
  COOKIE_NAME,
  cookieOpts,
  createSessionToken,
  sessionCookieMaxAge,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return Response.json({ message: "Email and password are required" }, { status: 400 });
    }

    await connectDB();
    const customer = await Customer.findOne({ email });

    if (!customer) {
      return Response.json(
        {
          message: "No account found with this email. Please create an account.",
          notFound: true,
        },
        { status: 404 }
      );
    }

    if (!(await verifyPassword(password, customer.passwordHash))) {
      return Response.json(
        { message: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    if (!customer.emailVerified) {
      return Response.json(
        {
          message: "Please verify your email before signing in. A code was sent to your inbox.",
          unverified: true,
        },
        { status: 403 }
      );
    }

    const token = await createSessionToken({
      name: customer.name,
      businessName: customer.businessName,
      email: customer.email,
    });

    const res = NextResponse.json(
      {
        user: {
          name: customer.name,
          businessName: customer.businessName,
          email: customer.email,
        },
      },
      { status: 200 }
    );
    res.cookies.set(COOKIE_NAME, token, {
      ...cookieOpts,
      maxAge: sessionCookieMaxAge(),
    });
    return res;
  } catch (error) {
    return Response.json(
      { message: "Server error", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}