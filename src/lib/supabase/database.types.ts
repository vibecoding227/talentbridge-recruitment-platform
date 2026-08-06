export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      application_status_history: {
        Row: {
          application_id: string;
          changed_by: string | null;
          created_at: string;
          from_stage: Database["public"]["Enums"]["application_stage"] | null;
          id: string;
          note: string | null;
          to_stage: Database["public"]["Enums"]["application_stage"];
        };
        Insert: {
          application_id: string;
          changed_by?: string | null;
          created_at?: string;
          from_stage?: Database["public"]["Enums"]["application_stage"] | null;
          id?: string;
          note?: string | null;
          to_stage: Database["public"]["Enums"]["application_stage"];
        };
        Update: {
          application_id?: string;
          changed_by?: string | null;
          created_at?: string;
          from_stage?: Database["public"]["Enums"]["application_stage"] | null;
          id?: string;
          note?: string | null;
          to_stage?: Database["public"]["Enums"]["application_stage"];
        };
        Relationships: [
          {
            foreignKeyName: "application_status_history_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "application_status_history_changed_by_fkey";
            columns: ["changed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      applications: {
        Row: {
          candidate_id: string;
          cover_message: string;
          current_stage: Database["public"]["Enums"]["application_stage"];
          cv_document_id: string;
          id: string;
          job_id: string;
          privacy_acknowledged_at: string;
          privacy_notice_version: string;
          screening_answers: Json;
          shared_profile_snapshot: Json;
          snapshot_schema_version: number;
          submitted_at: string;
          updated_at: string;
          withdrawn_at: string | null;
        };
        Insert: {
          candidate_id: string;
          cover_message: string;
          current_stage?: Database["public"]["Enums"]["application_stage"];
          cv_document_id: string;
          id?: string;
          job_id: string;
          privacy_acknowledged_at: string;
          privacy_notice_version: string;
          screening_answers?: Json;
          shared_profile_snapshot: Json;
          snapshot_schema_version?: number;
          submitted_at?: string;
          updated_at?: string;
          withdrawn_at?: string | null;
        };
        Update: {
          candidate_id?: string;
          cover_message?: string;
          current_stage?: Database["public"]["Enums"]["application_stage"];
          cv_document_id?: string;
          id?: string;
          job_id?: string;
          privacy_acknowledged_at?: string;
          privacy_notice_version?: string;
          screening_answers?: Json;
          shared_profile_snapshot?: Json;
          snapshot_schema_version?: number;
          submitted_at?: string;
          updated_at?: string;
          withdrawn_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "applications_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "applications_cv_document_id_fkey";
            columns: ["cv_document_id"];
            isOneToOne: false;
            referencedRelation: "uploaded_documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      candidate_profiles: {
        Row: {
          created_at: string;
          employment_preferences: Database["public"]["Enums"]["employment_type"][];
          headline: string | null;
          languages: Json;
          preferred_locations: string[];
          preferred_roles: string[];
          professional_summary: string | null;
          salary_currency: string | null;
          salary_expectation_min: number | null;
          updated_at: string;
          user_id: string;
          work_mode_preferences: Database["public"]["Enums"]["work_mode"][];
        };
        Insert: {
          created_at?: string;
          employment_preferences?: Database["public"]["Enums"]["employment_type"][];
          headline?: string | null;
          languages?: Json;
          preferred_locations?: string[];
          preferred_roles?: string[];
          professional_summary?: string | null;
          salary_currency?: string | null;
          salary_expectation_min?: number | null;
          updated_at?: string;
          user_id: string;
          work_mode_preferences?: Database["public"]["Enums"]["work_mode"][];
        };
        Update: {
          created_at?: string;
          employment_preferences?: Database["public"]["Enums"]["employment_type"][];
          headline?: string | null;
          languages?: Json;
          preferred_locations?: string[];
          preferred_roles?: string[];
          professional_summary?: string | null;
          salary_currency?: string | null;
          salary_expectation_min?: number | null;
          updated_at?: string;
          user_id?: string;
          work_mode_preferences?: Database["public"]["Enums"]["work_mode"][];
        };
        Relationships: [
          {
            foreignKeyName: "candidate_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      candidate_skills: {
        Row: {
          candidate_id: string;
          created_at: string;
          proficiency: Database["public"]["Enums"]["proficiency_level"];
          skill_id: string;
          years_experience: number | null;
        };
        Insert: {
          candidate_id: string;
          created_at?: string;
          proficiency?: Database["public"]["Enums"]["proficiency_level"];
          skill_id: string;
          years_experience?: number | null;
        };
        Update: {
          candidate_id?: string;
          created_at?: string;
          proficiency?: Database["public"]["Enums"]["proficiency_level"];
          skill_id?: string;
          years_experience?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "candidate_skills_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "candidate_skills_skill_id_fkey";
            columns: ["skill_id"];
            isOneToOne: false;
            referencedRelation: "skills";
            referencedColumns: ["id"];
          },
        ];
      };
      companies: {
        Row: {
          city: string | null;
          company_size: string | null;
          country_code: string | null;
          created_at: string;
          created_by: string;
          description: string | null;
          id: string;
          industry: string;
          is_public: boolean;
          logo_path: string | null;
          name: string;
          slug: string;
          tagline: string | null;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          city?: string | null;
          company_size?: string | null;
          country_code?: string | null;
          created_at?: string;
          created_by: string;
          description?: string | null;
          id?: string;
          industry: string;
          is_public?: boolean;
          logo_path?: string | null;
          name: string;
          slug: string;
          tagline?: string | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          city?: string | null;
          company_size?: string | null;
          country_code?: string | null;
          created_at?: string;
          created_by?: string;
          description?: string | null;
          id?: string;
          industry?: string;
          is_public?: boolean;
          logo_path?: string | null;
          name?: string;
          slug?: string;
          tagline?: string | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "companies_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      company_members: {
        Row: {
          company_id: string;
          created_at: string;
          id: string;
          member_role: string;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          id?: string;
          member_role?: string;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          id?: string;
          member_role?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "company_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      conversation_participants: {
        Row: {
          conversation_id: string;
          joined_at: string;
          last_read_at: string | null;
          user_id: string;
        };
        Insert: {
          conversation_id: string;
          joined_at?: string;
          last_read_at?: string | null;
          user_id: string;
        };
        Update: {
          conversation_id?: string;
          joined_at?: string;
          last_read_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      conversations: {
        Row: {
          application_id: string;
          company_id: string;
          created_at: string;
          id: string;
          updated_at: string;
        };
        Insert: {
          application_id: string;
          company_id: string;
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Update: {
          application_id?: string;
          company_id?: string;
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "conversations_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: true;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      education_records: {
        Row: {
          candidate_id: string;
          created_at: string;
          description: string | null;
          ended_on: string | null;
          field_of_study: string | null;
          id: string;
          institution: string;
          qualification: string;
          started_on: string | null;
          updated_at: string;
        };
        Insert: {
          candidate_id: string;
          created_at?: string;
          description?: string | null;
          ended_on?: string | null;
          field_of_study?: string | null;
          id?: string;
          institution: string;
          qualification: string;
          started_on?: string | null;
          updated_at?: string;
        };
        Update: {
          candidate_id?: string;
          created_at?: string;
          description?: string | null;
          ended_on?: string | null;
          field_of_study?: string | null;
          id?: string;
          institution?: string;
          qualification?: string;
          started_on?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "education_records_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      employer_notes: {
        Row: {
          application_id: string;
          author_id: string;
          body: string;
          company_id: string;
          created_at: string;
          id: string;
          updated_at: string;
        };
        Insert: {
          application_id: string;
          author_id: string;
          body: string;
          company_id: string;
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Update: {
          application_id?: string;
          author_id?: string;
          body?: string;
          company_id?: string;
          created_at?: string;
          id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employer_notes_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employer_notes_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "employer_notes_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      employer_profiles: {
        Row: {
          created_at: string;
          job_title: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          job_title?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          job_title?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employer_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      job_skills: {
        Row: {
          created_at: string;
          job_id: string;
          minimum_proficiency:
            Database["public"]["Enums"]["proficiency_level"] | null;
          requirement_type: Database["public"]["Enums"]["skill_requirement"];
          skill_id: string;
        };
        Insert: {
          created_at?: string;
          job_id: string;
          minimum_proficiency?:
            Database["public"]["Enums"]["proficiency_level"] | null;
          requirement_type?: Database["public"]["Enums"]["skill_requirement"];
          skill_id: string;
        };
        Update: {
          created_at?: string;
          job_id?: string;
          minimum_proficiency?:
            Database["public"]["Enums"]["proficiency_level"] | null;
          requirement_type?: Database["public"]["Enums"]["skill_requirement"];
          skill_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_skills_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "job_skills_skill_id_fkey";
            columns: ["skill_id"];
            isOneToOne: false;
            referencedRelation: "skills";
            referencedColumns: ["id"];
          },
        ];
      };
      jobs: {
        Row: {
          city: string | null;
          closes_at: string | null;
          company_id: string;
          country_code: string | null;
          created_at: string;
          created_by: string;
          description: string;
          employment_type: Database["public"]["Enums"]["employment_type"];
          experience_level: Database["public"]["Enums"]["experience_level"];
          id: string;
          industry: string;
          moderation_status: Database["public"]["Enums"]["moderation_status"];
          published_at: string | null;
          requirements: string[];
          responsibilities: string[];
          salary_currency: string | null;
          salary_max: number | null;
          salary_min: number | null;
          salary_visible: boolean;
          screening_questions: Json;
          search_document: unknown;
          slug: string;
          status: Database["public"]["Enums"]["job_status"];
          summary: string;
          title: string;
          updated_at: string;
          work_mode: Database["public"]["Enums"]["work_mode"];
        };
        Insert: {
          city?: string | null;
          closes_at?: string | null;
          company_id: string;
          country_code?: string | null;
          created_at?: string;
          created_by: string;
          description: string;
          employment_type: Database["public"]["Enums"]["employment_type"];
          experience_level: Database["public"]["Enums"]["experience_level"];
          id?: string;
          industry: string;
          moderation_status?: Database["public"]["Enums"]["moderation_status"];
          published_at?: string | null;
          requirements?: string[];
          responsibilities?: string[];
          salary_currency?: string | null;
          salary_max?: number | null;
          salary_min?: number | null;
          salary_visible?: boolean;
          screening_questions?: Json;
          search_document?: unknown;
          slug: string;
          status?: Database["public"]["Enums"]["job_status"];
          summary: string;
          title: string;
          updated_at?: string;
          work_mode: Database["public"]["Enums"]["work_mode"];
        };
        Update: {
          city?: string | null;
          closes_at?: string | null;
          company_id?: string;
          country_code?: string | null;
          created_at?: string;
          created_by?: string;
          description?: string;
          employment_type?: Database["public"]["Enums"]["employment_type"];
          experience_level?: Database["public"]["Enums"]["experience_level"];
          id?: string;
          industry?: string;
          moderation_status?: Database["public"]["Enums"]["moderation_status"];
          published_at?: string | null;
          requirements?: string[];
          responsibilities?: string[];
          salary_currency?: string | null;
          salary_max?: number | null;
          salary_min?: number | null;
          salary_visible?: boolean;
          screening_questions?: Json;
          search_document?: unknown;
          slug?: string;
          status?: Database["public"]["Enums"]["job_status"];
          summary?: string;
          title?: string;
          updated_at?: string;
          work_mode?: Database["public"]["Enums"]["work_mode"];
        };
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      messages: {
        Row: {
          body: string;
          conversation_id: string;
          created_at: string;
          id: string;
          sender_id: string;
        };
        Insert: {
          body: string;
          conversation_id: string;
          created_at?: string;
          id?: string;
          sender_id: string;
        };
        Update: {
          body?: string;
          conversation_id?: string;
          created_at?: string;
          id?: string;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          notification_type: Database["public"]["Enums"]["notification_type"];
          read_at: string | null;
          resource_id: string;
          resource_type: string;
          title: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          notification_type: Database["public"]["Enums"]["notification_type"];
          read_at?: string | null;
          resource_id: string;
          resource_type: string;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          notification_type?: Database["public"]["Enums"]["notification_type"];
          read_at?: string | null;
          resource_id?: string;
          resource_type?: string;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      profiles: {
        Row: {
          account_role: Database["public"]["Enums"]["account_role"];
          city: string | null;
          country_code: string | null;
          created_at: string;
          full_name: string;
          is_demo: boolean;
          onboarding_completed: boolean;
          phone: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          account_role: Database["public"]["Enums"]["account_role"];
          city?: string | null;
          country_code?: string | null;
          created_at?: string;
          full_name: string;
          is_demo?: boolean;
          onboarding_completed?: boolean;
          phone?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          account_role?: Database["public"]["Enums"]["account_role"];
          city?: string | null;
          country_code?: string | null;
          created_at?: string;
          full_name?: string;
          is_demo?: boolean;
          onboarding_completed?: boolean;
          phone?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          details: string | null;
          id: string;
          reason: string;
          reporter_id: string;
          status: Database["public"]["Enums"]["report_status"];
          target_id: string;
          target_type: Database["public"]["Enums"]["report_target"];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason: string;
          reporter_id: string;
          status?: Database["public"]["Enums"]["report_status"];
          target_id: string;
          target_type: Database["public"]["Enums"]["report_target"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason?: string;
          reporter_id?: string;
          status?: Database["public"]["Enums"]["report_status"];
          target_id?: string;
          target_type?: Database["public"]["Enums"]["report_target"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      saved_jobs: {
        Row: {
          candidate_id: string;
          created_at: string;
          job_id: string;
        };
        Insert: {
          candidate_id: string;
          created_at?: string;
          job_id: string;
        };
        Update: {
          candidate_id?: string;
          created_at?: string;
          job_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "saved_jobs_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "saved_jobs_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      skills: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          slug: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      uploaded_documents: {
        Row: {
          byte_size: number;
          checksum_sha256: string | null;
          created_at: string;
          document_type: string;
          id: string;
          is_default: boolean;
          mime_type: string;
          original_name: string;
          owner_id: string;
          storage_path: string;
        };
        Insert: {
          byte_size: number;
          checksum_sha256?: string | null;
          created_at?: string;
          document_type?: string;
          id?: string;
          is_default?: boolean;
          mime_type: string;
          original_name: string;
          owner_id: string;
          storage_path: string;
        };
        Update: {
          byte_size?: number;
          checksum_sha256?: string | null;
          created_at?: string;
          document_type?: string;
          id?: string;
          is_default?: boolean;
          mime_type?: string;
          original_name?: string;
          owner_id?: string;
          storage_path?: string;
        };
        Relationships: [
          {
            foreignKeyName: "uploaded_documents_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      work_experiences: {
        Row: {
          candidate_id: string;
          city: string | null;
          country_code: string | null;
          created_at: string;
          description: string | null;
          employer_name: string;
          ended_on: string | null;
          id: string;
          is_current: boolean;
          job_title: string;
          started_on: string;
          updated_at: string;
        };
        Insert: {
          candidate_id: string;
          city?: string | null;
          country_code?: string | null;
          created_at?: string;
          description?: string | null;
          employer_name: string;
          ended_on?: string | null;
          id?: string;
          is_current?: boolean;
          job_title: string;
          started_on: string;
          updated_at?: string;
        };
        Update: {
          candidate_id?: string;
          city?: string | null;
          country_code?: string | null;
          created_at?: string;
          description?: string | null;
          employer_name?: string;
          ended_on?: string | null;
          id?: string;
          is_current?: boolean;
          job_title?: string;
          started_on?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "work_experiences_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      change_application_stage: {
        Args: {
          p_application_id: string;
          p_note?: string;
          p_stage: Database["public"]["Enums"]["application_stage"];
        };
        Returns: undefined;
      };
      change_job_status: {
        Args: {
          p_job_id: string;
          p_status: Database["public"]["Enums"]["job_status"];
        };
        Returns: undefined;
      };
      get_unread_message_count: { Args: never; Returns: number };
      is_current_user_admin: { Args: never; Returns: boolean };
      provision_demo_accounts: {
        Args: {
          p_admin_id: string;
          p_candidate_id: string;
          p_employer_id: string;
        };
        Returns: undefined;
      };
      reset_demo_data: { Args: { p_user_id: string }; Returns: undefined };
      save_candidate_profile: {
        Args: {
          education_payload?: Json;
          experience_payload?: Json;
          profile_payload: Json;
          skill_payload?: Json;
        };
        Returns: undefined;
      };
      save_employer_job: {
        Args: {
          p_company_id: string;
          p_job: Json;
          p_job_id: string;
          p_skills: Json;
        };
        Returns: string;
      };
      search_jobs: {
        Args: {
          p_company_slug?: string;
          p_currency?: string;
          p_employment_types?: Database["public"]["Enums"]["employment_type"][];
          p_experience_levels?: Database["public"]["Enums"]["experience_level"][];
          p_industries?: string[];
          p_location?: string;
          p_page?: number;
          p_page_size?: number;
          p_posted_within_days?: number;
          p_query?: string;
          p_salary_min?: number;
          p_skill_slugs?: string[];
          p_sort?: string;
          p_work_modes?: Database["public"]["Enums"]["work_mode"][];
        };
        Returns: {
          city: string;
          company_id: string;
          company_logo_path: string;
          company_name: string;
          company_slug: string;
          country_code: string;
          employment_type: Database["public"]["Enums"]["employment_type"];
          experience_level: Database["public"]["Enums"]["experience_level"];
          id: string;
          industry: string;
          published_at: string;
          rank: number;
          salary_currency: string;
          salary_max: number;
          salary_min: number;
          salary_visible: boolean;
          slug: string;
          summary: string;
          title: string;
          total_count: number;
          work_mode: Database["public"]["Enums"]["work_mode"];
        }[];
      };
      submit_application: {
        Args: {
          p_cover_message: string;
          p_cv_document_id: string;
          p_job_id: string;
          p_privacy_acknowledged_at: string;
          p_privacy_notice_version: string;
          p_screening_answers: Json;
          p_shared_profile_snapshot: Json;
          p_snapshot_schema_version: number;
        };
        Returns: string;
      };
      withdraw_application: {
        Args: { p_application_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      account_role: "candidate" | "employer";
      application_stage:
        | "submitted"
        | "reviewing"
        | "shortlisted"
        | "interview"
        | "offer"
        | "hired"
        | "rejected"
        | "withdrawn";
      employment_type:
        "full_time" | "part_time" | "contract" | "temporary" | "internship";
      experience_level: "entry" | "mid" | "senior" | "lead" | "executive";
      job_status: "draft" | "published" | "paused" | "closed";
      moderation_status: "pending_review" | "approved" | "rejected";
      notification_type:
        | "job_saved"
        | "application_submitted"
        | "application_status_changed"
        | "new_application"
        | "new_message";
      proficiency_level: "beginner" | "intermediate" | "advanced" | "expert";
      report_status: "open" | "reviewed" | "dismissed";
      report_target: "job" | "company" | "profile" | "message";
      skill_requirement: "required" | "preferred";
      work_mode: "remote" | "hybrid" | "on_site";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      account_role: ["candidate", "employer"],
      application_stage: [
        "submitted",
        "reviewing",
        "shortlisted",
        "interview",
        "offer",
        "hired",
        "rejected",
        "withdrawn",
      ],
      employment_type: [
        "full_time",
        "part_time",
        "contract",
        "temporary",
        "internship",
      ],
      experience_level: ["entry", "mid", "senior", "lead", "executive"],
      job_status: ["draft", "published", "paused", "closed"],
      moderation_status: ["pending_review", "approved", "rejected"],
      notification_type: [
        "job_saved",
        "application_submitted",
        "application_status_changed",
        "new_application",
        "new_message",
      ],
      proficiency_level: ["beginner", "intermediate", "advanced", "expert"],
      report_status: ["open", "reviewed", "dismissed"],
      report_target: ["job", "company", "profile", "message"],
      skill_requirement: ["required", "preferred"],
      work_mode: ["remote", "hybrid", "on_site"],
    },
  },
} as const;
