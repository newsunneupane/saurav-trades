import type { Metadata } from "next";
import RegisterForm from "@/app/component/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { next } = await searchParams;
  return <RegisterForm next={next || "/"} />;
}