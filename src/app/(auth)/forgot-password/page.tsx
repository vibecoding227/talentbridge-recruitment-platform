import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Recover password" };

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-md rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm sm:p-8">
      <h1 className="editorial-title text-3xl font-semibold">
        Reset your password
      </h1>
      <p className="mt-2 mb-7 text-sm leading-6 text-stone-600">
        We’ll send a secure recovery link if an account exists.
      </p>
      <AuthForm mode="forgot" />
    </div>
  );
}
