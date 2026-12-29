"use client";

import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

export function SiteHeader() {
  const { status } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Brand />
        <nav className="flex items-center gap-1" aria-label="Site">
          <ThemeToggle />
          {status === "authenticated" ? (
            <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
              Open dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "ghost", size: "lg" })}>
                Sign in
              </Link>
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
