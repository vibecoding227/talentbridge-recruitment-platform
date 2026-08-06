import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const configured = Boolean(url && publishableKey && secretKey);

describe.skipIf(!configured)("TalentBridge RLS integration", () => {
  let admin!: SupabaseClient;
  const password = `${crypto.randomUUID()}Aa1!`;
  const suffix = crypto.randomUUID().slice(0, 8);
  const ids: string[] = [];
  let candidateA!: SupabaseClient;
  let candidateB!: SupabaseClient;
  let employerA!: SupabaseClient;
  let employerB!: SupabaseClient;
  let adminUser!: SupabaseClient;
  let candidateAId = "";
  let candidateBId = "";
  let employerBId = "";
  let companyId = "";
  let jobId = "";
  let applicationId = "";
  let conversationId = "";
  let documentId = "";

  async function createUser(label: string, role: "candidate" | "employer") {
    const email = `rls-${label}-${suffix}@talentbridge.invalid`;
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: `RLS ${label}`, account_role: role },
    });
    if (error || !data.user)
      throw error ?? new Error("Test user creation failed");
    ids.push(data.user.id);
    const client = createClient(url!, publishableKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const signIn = await client.auth.signInWithPassword({ email, password });
    if (signIn.error) throw signIn.error;
    return { client, id: data.user.id };
  }

  beforeAll(async () => {
    admin = createClient(url!, secretKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const [ca, cb, ea, eb, administrator] = await Promise.all([
      createUser("candidate-a", "candidate"),
      createUser("candidate-b", "candidate"),
      createUser("employer-a", "employer"),
      createUser("employer-b", "employer"),
      createUser("administrator", "candidate"),
    ]);
    candidateAId = ca.id;
    candidateBId = cb.id;
    employerBId = eb.id;
    candidateA = ca.client;
    candidateB = cb.client;
    employerA = ea.client;
    employerB = eb.client;
    adminUser = administrator.client;

    const provision = await admin.rpc("provision_demo_accounts", {
      p_candidate_id: cb.id,
      p_employer_id: eb.id,
      p_admin_id: administrator.id,
    });
    if (provision.error) throw provision.error;

    const company = await employerA
      .from("companies")
      .insert({
        created_by: ea.id,
        name: `RLS Company ${suffix}`,
        slug: `rls-company-${suffix}`,
        description:
          "A private company created only for isolated Row Level Security integration testing.",
        industry: "Software",
        is_public: true,
      })
      .select("id")
      .single();
    if (company.error) throw company.error;
    companyId = company.data.id as string;

    const job = await admin
      .from("jobs")
      .insert({
        company_id: companyId,
        created_by: ea.id,
        slug: `rls-job-${suffix}`,
        title: "RLS Test Engineer",
        summary:
          "A sufficiently detailed summary for an isolated security test role.",
        description:
          "This fictional job exists only during the Row Level Security integration suite and contains enough text to satisfy the production schema constraints.",
        work_mode: "remote",
        employment_type: "full_time",
        experience_level: "mid",
        industry: "Software",
        status: "published",
        moderation_status: "approved",
        published_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (job.error) throw job.error;
    jobId = job.data.id as string;

    const document = await admin
      .from("uploaded_documents")
      .insert({
        owner_id: ca.id,
        storage_path: `${ca.id}/rls-test.pdf`,
        original_name: "rls-test.pdf",
        mime_type: "application/pdf",
        byte_size: 100,
        is_default: true,
      })
      .select("id")
      .single();
    if (document.error) throw document.error;
    documentId = document.data.id as string;

    const application = await candidateA.rpc("submit_application", {
      p_job_id: jobId,
      p_cv_document_id: documentId,
      p_cover_message: "This is a valid integration test cover message.",
      p_screening_answers: [],
      p_shared_profile_snapshot: {
        schema_version: 1,
        identity: { full_name: "RLS Candidate A" },
      },
      p_snapshot_schema_version: 1,
      p_privacy_notice_version: "test-1",
      p_privacy_acknowledged_at: new Date().toISOString(),
    });
    if (application.error) throw application.error;
    applicationId = application.data as string;
    const hideCompany = await employerA
      .from("companies")
      .update({ is_public: false })
      .eq("id", companyId);
    if (hideCompany.error) throw hideCompany.error;
    const conversation = await admin
      .from("conversations")
      .select("id")
      .eq("application_id", applicationId)
      .single();
    if (conversation.error) throw conversation.error;
    conversationId = conversation.data.id as string;

    const note = await employerA.from("employer_notes").insert({
      application_id: applicationId,
      company_id: companyId,
      author_id: ea.id,
      body: "Private RLS integration note",
    });
    if (note.error) throw note.error;
  }, 60_000);

  afterAll(async () => {
    if (!admin) return;
    if (ids.length) {
      await admin.from("applications").delete().in("candidate_id", ids);
      await admin.from("companies").delete().in("created_by", ids);
      await Promise.all(ids.map((id) => admin.auth.admin.deleteUser(id)));
    }
  }, 60_000);

  it("blocks cross-candidate profile access", async () => {
    const own = await candidateA
      .from("candidate_profiles")
      .select("user_id")
      .single();
    const other = await candidateB
      .from("candidate_profiles")
      .select("user_id")
      .eq("user_id", own.data?.user_id);
    expect(own.error).toBeNull();
    expect(other.data).toEqual([]);
  });

  it("isolates private companies and applications", async () => {
    const company = await employerB
      .from("companies")
      .select("id")
      .eq("id", companyId);
    const allowed = await employerA
      .from("applications")
      .select("id")
      .eq("id", applicationId);
    const denied = await employerB
      .from("applications")
      .select("id")
      .eq("id", applicationId);
    expect(company.data).toEqual([]);
    expect(allowed.data).toHaveLength(1);
    expect(denied.data).toEqual([]);
  });

  it("authorizes CV metadata only through the application relationship", async () => {
    const owner = await candidateA
      .from("uploaded_documents")
      .select("id")
      .eq("id", documentId);
    const employer = await employerA
      .from("uploaded_documents")
      .select("id")
      .eq("id", documentId);
    const unrelated = await employerB
      .from("uploaded_documents")
      .select("id")
      .eq("id", documentId);
    expect(owner.data).toHaveLength(1);
    expect(employer.data).toHaveLength(1);
    expect(unrelated.data).toEqual([]);
  });

  it("keeps employer notes private and conversations participant-only", async () => {
    const candidateNotes = await candidateA
      .from("employer_notes")
      .select("id")
      .eq("application_id", applicationId);
    const employerNotes = await employerA
      .from("employer_notes")
      .select("id")
      .eq("application_id", applicationId);
    const participant = await candidateA
      .from("conversations")
      .select("id")
      .eq("id", conversationId);
    const outsider = await employerB
      .from("conversations")
      .select("id")
      .eq("id", conversationId);
    expect(candidateNotes.data).toEqual([]);
    expect(employerNotes.data).toHaveLength(1);
    expect(participant.data).toHaveLength(1);
    expect(outsider.data).toEqual([]);
  });

  it("hides non-public and unapproved jobs from anonymous users", async () => {
    const anonymous = createClient(url!, publishableKey!, {
      auth: { persistSession: false },
    });
    const privateJob = await anonymous
      .from("jobs")
      .select("id")
      .eq("id", jobId);
    expect(privateJob.data).toEqual([]);
  });

  it("keeps administrator access read-only at the database boundary", async () => {
    const isAdmin = await adminUser.rpc("is_current_user_admin");
    const visible = await adminUser.from("jobs").select("id").eq("id", jobId);
    const attempted = await adminUser
      .from("jobs")
      .update({ title: "Unauthorized administrator mutation" })
      .eq("id", jobId)
      .select("id");
    const unchanged = await admin
      .from("jobs")
      .select("title")
      .eq("id", jobId)
      .single();

    expect(isAdmin.data).toBe(true);
    expect(visible.data).toHaveLength(1);
    expect(attempted.data ?? []).toEqual([]);
    expect(unchanged.data?.title).toBe("RLS Test Engineer");
  });

  it("rejects non-demo resets and scopes demo reset to its current user", async () => {
    const demoJob = await admin
      .from("jobs")
      .select("id")
      .eq("created_by", employerBId)
      .single();
    if (demoJob.error) throw demoJob.error;

    const candidateASave = await candidateA.from("saved_jobs").insert({
      candidate_id: candidateAId,
      job_id: demoJob.data.id,
    });
    const candidateBSave = await candidateB.from("saved_jobs").insert({
      candidate_id: candidateBId,
      job_id: demoJob.data.id,
    });
    if (candidateASave.error) throw candidateASave.error;
    if (candidateBSave.error) throw candidateBSave.error;

    const denied = await candidateA.rpc("reset_demo_data", {
      p_user_id: candidateAId,
    });
    const reset = await admin.rpc("reset_demo_data", {
      p_user_id: candidateBId,
    });
    const candidateARows = await candidateA
      .from("saved_jobs")
      .select("job_id")
      .eq("job_id", demoJob.data.id);
    const candidateBRows = await candidateB
      .from("saved_jobs")
      .select("job_id")
      .eq("job_id", demoJob.data.id);

    expect(denied.error).not.toBeNull();
    expect(reset.error).toBeNull();
    expect(candidateARows.data).toHaveLength(1);
    expect(candidateBRows.data).toEqual([]);

    const application = await candidateA.rpc("submit_application", {
      p_job_id: demoJob.data.id,
      p_cv_document_id: documentId,
      p_cover_message: "This application must survive an employer demo reset.",
      p_screening_answers: [],
      p_shared_profile_snapshot: {
        schema_version: 1,
        identity: { full_name: "RLS Candidate A" },
      },
      p_snapshot_schema_version: 1,
      p_privacy_notice_version: "test-1",
      p_privacy_acknowledged_at: new Date().toISOString(),
    });
    if (application.error) throw application.error;

    const employerReset = await admin.rpc("reset_demo_data", {
      p_user_id: employerBId,
    });
    const preservedApplication = await candidateA
      .from("applications")
      .select("id")
      .eq("id", application.data)
      .single();
    const preservedSave = await candidateA
      .from("saved_jobs")
      .select("job_id")
      .eq("job_id", demoJob.data.id);

    expect(employerReset.error).toBeNull();
    expect(preservedApplication.error).toBeNull();
    expect(preservedSave.data).toHaveLength(1);
  });
});
