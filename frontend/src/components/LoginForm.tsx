"use client";

import { useId, useRef, useState, type SubmitEvent } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginFormData {
  email: string;
  password: string;
  remember: boolean;
}

interface LoginFormProps {
  onSubmit?: (data: LoginFormData) => void | Promise<void>;
  // The "Forgot password?" link is only shown when this is provided.
  onForgotPassword?: () => void;
}

interface LoginFormError {
  message: string;
  invalidFields: Array<"email" | "password">;
}

// Field label style of the login screen: small monospace caps.
const FIELD_LABEL =
  "font-mono text-xs font-normal uppercase tracking-wider text-muted-foreground";

export function LoginForm({ onSubmit, onForgotPassword }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<LoginFormError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const errorId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const isInvalid = (field: "email" | "password") =>
    error?.invalidFields.includes(field) ?? false;

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const invalidFields: LoginFormError["invalidFields"] = [];
    if (!email) invalidFields.push("email");
    if (!password) invalidFields.push("password");

    if (invalidFields.length > 0) {
      setError({
        message: "Enter your email and password to continue.",
        invalidFields,
      });
      (invalidFields[0] === "email" ? emailRef : passwordRef).current?.focus();
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit?.({ email, password, remember });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="email" className={FIELD_LABEL}>
          Email address
        </Label>
        <Input
          ref={emailRef}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-10 px-4"
          aria-invalid={isInvalid("email") || undefined}
          aria-describedby={isInvalid("email") ? errorId : undefined}
        />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className={FIELD_LABEL}>
            Password
          </Label>
          {onForgotPassword && (
            <Button
              type="button"
              variant="link"
              size="xs"
              onClick={onForgotPassword}
              className="px-0"
            >
              Forgot password?
            </Button>
          )}
        </div>
        <div className="relative">
          <Input
            ref={passwordRef}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-10 px-4 pr-14"
            aria-invalid={isInvalid("password") || undefined}
            aria-describedby={isInvalid("password") ? errorId : undefined}
          />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </Button>
        </div>
      </div>

      {error && (
        <Alert
          variant="destructive"
          id={errorId}
          className="border-destructive/30 bg-destructive/10"
        >
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex items-center gap-2 pt-1">
        <Checkbox
          id="remember"
          checked={remember}
          onCheckedChange={(checked) => setRemember(checked === true)}
        />
        <Label htmlFor="remember" className="font-normal text-muted-foreground">
          Keep me signed in
        </Label>
      </div>

      <Button type="submit" disabled={submitting} className="mt-2 h-10 w-full">
        {submitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
