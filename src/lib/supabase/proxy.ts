import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { getSupabasePublicEnv, hasSupabasePublicEnv } from "@/lib/env";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";
import type { Database } from "@/lib/supabase/database.types";

const protectedPrefixes = ["/candidate", "/employer", "/admin"];
const authPaths = ["/sign-in", "/sign-up"];

export async function updateSession(request: NextRequest) {
  if (!hasSupabasePublicEnv()) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabasePublicEnv();
  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isProtected = protectedPrefixes.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix),
  );

  if (!data?.claims && isProtected) {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/sign-in";
    signIn.search = `?next=${encodeURIComponent(safeRedirectPath(request.nextUrl.pathname))}`;
    return NextResponse.redirect(signIn);
  }

  if (data?.claims && authPaths.includes(request.nextUrl.pathname)) {
    const destination = request.nextUrl.clone();
    destination.pathname = "/auth/continue";
    destination.search = "";
    return NextResponse.redirect(destination);
  }

  return response;
}
