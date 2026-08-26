"use client";

import Image from "next/image";
import { useState } from "react";
import type { SessionUser } from "@/lib/auth";

export default function Avatar({
  user,
  textClassName = "text-sm",
}: {
  user: SessionUser;
  textClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!user.picture || failed) {
    return (
      <span
        className={`w-full h-full rounded-full bg-[var(--ocean-panel)] text-[var(--ocean-on-panel)] font-bold uppercase inline-flex items-center justify-center ${textClassName}`}
        aria-hidden="true"
      >
        {user.name.charAt(0)}
      </span>
    );
  }

  return (
    <Image
      src={user.picture}
      alt=""
      fill
      sizes="160px"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}