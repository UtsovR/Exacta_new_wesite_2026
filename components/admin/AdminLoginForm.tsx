"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui";
import {
  loginAdmin
} from "@/features/authentication/actions";
import type { AdminLoginState } from "@/features/authentication/actions";

const initialAdminLoginState: AdminLoginState = { error: null };

export function AdminLoginForm({ nextPath }: { nextPath: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState(
    loginAdmin,
    initialAdminLoginState
  );

  return (
    <form action={formAction} className="admin-login-form">
      <input name="next" type="hidden" value={nextPath} />

      <div className="admin-login-field">
        <label htmlFor="admin-email">Email address</label>
        <span className="admin-login-control">
          <Mail aria-hidden="true" />
          <input
            autoComplete="email"
            disabled={pending}
            inputMode="email"
            id="admin-email"
            name="email"
            placeholder="admin@example.com"
            required
            type="email"
          />
        </span>
      </div>

      <div className="admin-login-field">
        <label htmlFor="admin-password">Password</label>
        <span className="admin-login-control">
          <LockKeyhole aria-hidden="true" />
          <input
            autoComplete="current-password"
            disabled={pending}
            id="admin-password"
            minLength={6}
            name="password"
            required
            type={showPassword ? "text" : "password"}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="admin-login-password-toggle"
            disabled={pending}
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </button>
        </span>
      </div>

      {state.error ? (
        <p aria-live="polite" className="admin-login-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button
        disabled={pending}
        fullWidth
        leadingIcon={pending ? <LoaderCircle className="admin-login-spinner" /> : undefined}
        type="submit"
      >
        {pending ? "Signing in…" : "Sign in securely"}
      </Button>
    </form>
  );
}
