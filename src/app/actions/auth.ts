"use server";

import { redirect } from "next/navigation";

import { getSiteUrl, supabaseConfigurationMessage } from "@/lib/env";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  type AuthActionState,
} from "@/lib/auth/schemas";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/server";

function formValues(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function configurationError(): AuthActionState {
  return { status: "error", message: supabaseConfigurationMessage };
}

export async function signUpAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Review the highlighted details.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const supabase = await createClient();
    const next = safeRedirectPath(
      parsed.data.next,
      parsed.data.accountRole === "candidate"
        ? "/candidate/onboarding"
        : "/employer/onboarding",
    );
    const callback = new URL("/auth/callback", getSiteUrl());
    callback.searchParams.set("next", next);

    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: callback.toString(),
        data: {
          full_name: parsed.data.fullName,
          account_role: parsed.data.accountRole,
        },
      },
    });

    if (error) {
      const duplicate = /already|registered|exists/i.test(error.message);
      return {
        status: "error",
        message: duplicate
          ? "An account may already exist for this email. Try signing in or resetting your password."
          : "We could not create your account. Please try again.",
      };
    }

    return {
      status: "success",
      message:
        "Check your email to verify your account, then return to sign in.",
    };
  } catch {
    return configurationError();
  }
}

export async function signInAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter your email and password.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const destination = safeRedirectPath(parsed.data.next, "/auth/continue");
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      return {
        status: "error",
        message:
          "The email or password is incorrect, or the account is not verified.",
      };
    }
  } catch {
    return configurationError();
  }

  redirect(destination);
}

export async function signOutAction() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // A missing session is already signed out.
  }
  redirect("/");
}

export async function forgotPasswordAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return {
      status: "error",
      errors: parsed.error.flatten().fieldErrors,
      message: "Enter a valid email address.",
    };
  }

  try {
    const supabase = await createClient();
    const callback = new URL("/auth/callback", getSiteUrl());
    callback.searchParams.set("next", "/reset-password");
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: callback.toString(),
    });
    return {
      status: "success",
      message:
        "If an account exists for that email, a password reset link is on its way.",
    };
  } catch {
    return configurationError();
  }
}

export async function resetPasswordAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return {
      status: "error",
      errors: parsed.error.flatten().fieldErrors,
      message: "Choose a valid matching password.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });
    if (error) {
      return {
        status: "error",
        message:
          "This reset link has expired or is invalid. Request a new one.",
      };
    }
  } catch {
    return configurationError();
  }

  redirect("/auth/continue?passwordUpdated=1");
}
