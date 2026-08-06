import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <div className="w-full max-w-md rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm sm:p-8">
      <h1 className="editorial-title text-3xl font-semibold">
        Join TalentBridge
      </h1>
      <p className="mt-2 mb-7 text-sm leading-6 text-stone-600">
        Choose your path once. Administrator access is never available during
        registration.
      </p>
      <AuthForm mode="sign-up" />
      <p className="mt-5 text-center text-sm text-stone-600">
        Already registered?{" "}
        <Link className="text-blue-700 hover:underline" href="/sign-in">
          Sign in
        </Link>
      </p>
    </div>
  );
}
