import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Choose new password" };

export default function ResetPasswordPage() {
  return (
    <div className="w-full max-w-md rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm sm:p-8">
      <h1 className="editorial-title text-3xl font-semibold">
        Choose a new password
      </h1>
      <p className="mt-2 mb-7 text-sm leading-6 text-stone-600">
        Use a strong password you do not use elsewhere.
      </p>
      <AuthForm mode="reset" />
    </div>
  );
}
