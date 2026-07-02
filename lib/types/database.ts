export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      student_profiles: {
        Row: {
          id: string;
          created_at: string;
          user_id: string | null;
          visitor_id: string;
          display_name: string;
          school: string;
          major: string;
          grade: string;
          target_city: string;
          job_goal: string;
          target_industry: string;
          job_type: string;
          skills: Json;
          projects: Json;
          internships: Json;
          resume_status: string;
          weekly_study_hours: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id?: string | null;
          visitor_id: string;
          display_name: string;
          school: string;
          major: string;
          grade: string;
          target_city: string;
          job_goal: string;
          target_industry: string;
          job_type: string;
          skills: Json;
          projects: Json;
          internships?: Json;
          resume_status: string;
          weekly_study_hours: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string | null;
          visitor_id?: string;
          display_name?: string;
          school?: string;
          major?: string;
          grade?: string;
          target_city?: string;
          job_goal?: string;
          target_industry?: string;
          job_type?: string;
          skills?: Json;
          projects?: Json;
          internships?: Json;
          resume_status?: string;
          weekly_study_hours?: number;
        };
        Relationships: [];
      };
      analysis_results: {
        Row: {
          id: string;
          created_at: string;
          user_id: string | null;
          visitor_id: string;
          profile_id: string;
          source: "mock" | "deepseek";
          summary: Json;
          job_matches: Json;
          gap_analysis: Json;
          resume_advice: Json;
          roadmap: Json;
          action_plan: Json;
          raw_ai_response: Json | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id?: string | null;
          visitor_id: string;
          profile_id: string;
          source: "mock" | "deepseek";
          summary: Json;
          job_matches: Json;
          gap_analysis: Json;
          resume_advice: Json;
          roadmap: Json;
          action_plan: Json;
          raw_ai_response?: Json | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string | null;
          visitor_id?: string;
          profile_id?: string;
          source?: "mock" | "deepseek";
          summary?: Json;
          job_matches?: Json;
          gap_analysis?: Json;
          resume_advice?: Json;
          roadmap?: Json;
          action_plan?: Json;
          raw_ai_response?: Json | null;
        };
        Relationships: [
          {
            foreignKeyName: "analysis_results_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "student_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
