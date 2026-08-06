import { createClient } from "@supabase/supabase-js";

const names = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "DEMO_CANDIDATE_EMAIL",
  "DEMO_CANDIDATE_PASSWORD",
  "DEMO_EMPLOYER_EMAIL",
  "DEMO_EMPLOYER_PASSWORD",
  "DEMO_ADMIN_EMAIL",
  "DEMO_ADMIN_PASSWORD",
];
for (const name of names) {
  if (!process.env[name])
    throw new Error(`Missing required environment variable: ${name}`);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function existingUser(email) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error) throw error;
    const found = data.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (found) return found;
    if (data.users.length < 100) break;
  }
  return null;
}

async function ensureUser(email, password, fullName, accountRole) {
  const existing = await existingUser(email);
  if (existing) {
    const { data, error } = await supabase.auth.admin.updateUserById(
      existing.id,
      {
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, account_role: accountRole },
      },
    );
    if (error) throw error;
    return data.user;
  }
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, account_role: accountRole },
  });
  if (error) throw error;
  return data.user;
}

const candidate = await ensureUser(
  process.env.DEMO_CANDIDATE_EMAIL,
  process.env.DEMO_CANDIDATE_PASSWORD,
  "Sofia Martin",
  "candidate",
);
const employer = await ensureUser(
  process.env.DEMO_EMPLOYER_EMAIL,
  process.env.DEMO_EMPLOYER_PASSWORD,
  "Lukas Weber",
  "employer",
);
const admin = await ensureUser(
  process.env.DEMO_ADMIN_EMAIL,
  process.env.DEMO_ADMIN_PASSWORD,
  "Admin Demonstration",
  "candidate",
);

const { error } = await supabase.rpc("provision_demo_accounts", {
  p_candidate_id: candidate.id,
  p_employer_id: employer.id,
  p_admin_id: admin.id,
});
if (error) throw error;

process.stdout.write("TalentBridge demo users are provisioned.\n");
