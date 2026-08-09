import type { Metadata } from "next";
import ForgotPasswordForm from "@/app/component/forgot-password";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ email?: string }> };

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const { email } = await searchParams;
  return <ForgotPasswordForm initialEmail={email || ""} />;
}