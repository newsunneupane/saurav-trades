import type { Metadata } from "next";
import CartView from "./cart-view";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const user = await getSessionUser();
  return <CartView user={user} />;
}