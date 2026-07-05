"use client";

import { signOut } from "next-auth/react";

export function SignOutButton({
  className,
  label = "Sign out",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button onClick={() => signOut({ callbackUrl: "/login" })} className={className}>
      {label}
    </button>
  );
}
