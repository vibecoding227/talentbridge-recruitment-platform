import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="w-full max-w-md rounded-[12px] border border-stone-200 bg-[#fffdf9] p-6 shadow-sm sm:p-8">
      <h1 className="editorial-title text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 mb-7 text-sm leading-6 text-stone-600">
        Sign in to continue your TalentBridge journey.
      </p>
      <AuthForm mode="sign-in" next={next} />
    </div>
  );
}
