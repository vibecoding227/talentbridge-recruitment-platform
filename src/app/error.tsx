"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container-shell grid min-h-[70vh] place-items-center py-16">
      <div className="max-w-lg text-center">
        <p className="text-sm font-bold tracking-[0.16em] text-red-700 uppercase">
          Something went wrong
        </p>
        <h1 className="editorial-title mt-4 text-4xl font-semibold">
          We couldn’t complete that request.
        </h1>
        <p className="mt-4 text-stone-600">
          Your data is safe. Try the request again, or return later.
        </p>
        <Button className="mt-7" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
