import { Logo } from "@/components/brand/Logo";
import { IllustratedLoginPanel } from "@/components/IllustratedLoginPanel";
import { LoginForm } from "@/components/LoginForm";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex">
      {/* ---------- Left: illustrated panel ---------- */}
      <IllustratedLoginPanel />

      {/* ---------- Right: form panel ---------- */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12 relative">
        <div
          className="lg:hidden absolute top-0 left-0 right-0 h-40 bg-[radial-gradient(circle_at_20%_0%,rgba(76,201,240,0.15),transparent_60%)]"
          aria-hidden="true"
        />

        <ThemeToggle className="absolute top-4 right-4 z-20" />

        <div className="w-full max-w-sm mx-auto relative z-10">
          <Logo className="mb-10" />

          <h1 className="text-2xl font-semibold text-foreground mb-1">
            Welcome back
          </h1>
          <p className="text-muted-foreground text-sm mb-8">
            Sign in to continue your order.
          </p>

          <LoginForm />
        </div>
      </div>
    </div>
  );
}
