"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { initialAuthState } from "@/lib/auth/schemas";

type Mode = "sign-in" | "sign-up" | "forgot" | "reset";

const actions = {
  "sign-in": signInAction,
  "sign-up": signUpAction,
  forgot: forgotPasswordAction,
  reset: resetPasswordAction,
};

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const [state, action, pending] = useActionState(
    actions[mode],
    initialAuthState,
  );
  const isSignUp = mode === "sign-up";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";

  return (
    <form action={action} className="space-y-5">
      {next ? <input name="next" type="hidden" value={next} /> : null}

      {isSignUp ? (
        <Field
          error={state.errors?.fullName?.[0]}
          htmlFor="fullName"
          label="Full name"
        >
          <Input autoComplete="name" id="fullName" name="fullName" required />
        </Field>
      ) : null}

      {!isReset ? (
        <Field error={state.errors?.email?.[0]} htmlFor="email" label="Email">
          <Input
            autoComplete="email"
            id="email"
            name="email"
            required
            type="email"
          />
        </Field>
      ) : null}

      {!isForgot ? (
        <Field
          error={state.errors?.password?.[0]}
          hint={
            isSignUp || isReset
              ? "At least 10 characters, including a letter and number."
              : undefined
          }
          htmlFor="password"
          label={isReset ? "New password" : "Password"}
        >
          <Input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            id="password"
            name="password"
            required
            type="password"
          />
        </Field>
      ) : null}

      {isReset ? (
        <Field
          error={state.errors?.confirmPassword?.[0]}
          htmlFor="confirmPassword"
          label="Confirm new password"
        >
          <Input
            autoComplete="new-password"
            id="confirmPassword"
            name="confirmPassword"
            required
            type="password"
          />
        </Field>
      ) : null}

      {isSignUp ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-stone-800">
            I am joining as
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {(["candidate", "employer"] as const).map((role) => (
              <label
                className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-stone-300 bg-white p-3 text-sm font-medium has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50"
                key={role}
              >
                <input
                  defaultChecked={role === "candidate"}
                  name="accountRole"
                  type="radio"
                  value={role}
                />
                <span className="capitalize">{role}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {state.message ? (
        <p
          className={
            state.status === "success"
              ? "rounded-[10px] bg-teal-50 p-3 text-sm text-teal-900"
              : "rounded-[10px] bg-red-50 p-3 text-sm text-red-800"
          }
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      <Button className="w-full" disabled={pending} type="submit">
        {pending
          ? "Please wait…"
          : isSignUp
            ? "Create account"
            : isForgot
              ? "Send reset link"
              : isReset
                ? "Update password"
                : "Sign in"}
      </Button>

      {mode === "sign-in" ? (
        <div className="flex justify-between text-sm">
          <Link
            className="text-blue-700 hover:underline"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
          <Link className="text-blue-700 hover:underline" href="/sign-up">
            Create account
          </Link>
        </div>
      ) : null}
    </form>
  );
}
