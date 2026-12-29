import { Brand } from "@/components/layout/brand";
import { GuestOnly } from "@/components/auth/route-guards";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuestOnly>
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <Brand className="mb-8 text-lg" />
        <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </div>
    </GuestOnly>
  );
}
