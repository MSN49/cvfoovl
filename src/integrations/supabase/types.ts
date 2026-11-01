export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          meta: Json
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          meta?: Json
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          meta?: Json
          user_id?: string | null
        }
        Relationships: []
      }
      ats_reports: {
        Row: {
          checks: Json
          created_at: string
          cv_id: string | null
          detail_scores: Json
          file_name: string | null
          id: string
          overall_score: number
          suggestions: Json
          user_id: string
        }
        Insert: {
          checks?: Json
          created_at?: string
          cv_id?: string | null
          detail_scores?: Json
          file_name?: string | null
          id?: string
          overall_score?: number
          suggestions?: Json
          user_id: string
        }
        Update: {
          checks?: Json
          created_at?: string
          cv_id?: string | null
          detail_scores?: Json
          file_name?: string | null
          id?: string
          overall_score?: number
          suggestions?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ats_reports_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      cvs: {
        Row: {
          created_at: string
          data: Json
          id: string
          template: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json
          id?: string
          template?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json
          id?: string
          template?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      export_history: {
        Row: {
          created_at: string
          cv_id: string | null
          format: string
          id: string
          template: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          cv_id?: string | null
          format: string
          id?: string
          template?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          cv_id?: string | null
          format?: string
          id?: string
          template?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "export_history_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          created_at: string
          id: string
          message: string
          rating: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          rating?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          rating?: number | null
          user_id?: string
        }
        Relationships: []
      }
      job_matches: {
        Row: {
          created_at: string
          cv_id: string | null
          id: string
          job_description: string | null
          job_title: string | null
          matched_keywords: Json
          missing_keywords: Json
          missing_skills: Json
          score: number
          suggestions: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          cv_id?: string | null
          id?: string
          job_description?: string | null
          job_title?: string | null
          matched_keywords?: Json
          missing_keywords?: Json
          missing_skills?: Json
          score?: number
          suggestions?: Json
          user_id: string
        }
        Update: {
          created_at?: string
          cv_id?: string | null
          id?: string
          job_description?: string | null
          job_title?: string | null
          matched_keywords?: Json
          missing_keywords?: Json
          missing_skills?: Json
          score?: number
          suggestions?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_matches_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      pauli_sessions: {
        Row: {
          accuracy: number | null
          answered_count: number | null
          answers: Json
          correct_count: number | null
          created_at: string
          difficulty: string
          duration_seconds: number
          expires_at: string
          finished_at: string | null
          id: string
          numbers: Json
          speed: number | null
          started_at: string
          status: string
          test_type: string
          total_questions: number
          unanswered_count: number | null
          user_id: string
          wrong_count: number | null
        }
        Insert: {
          accuracy?: number | null
          answered_count?: number | null
          answers?: Json
          correct_count?: number | null
          created_at?: string
          difficulty?: string
          duration_seconds?: number
          expires_at?: string
          finished_at?: string | null
          id?: string
          numbers?: Json
          speed?: number | null
          started_at?: string
          status?: string
          test_type?: string
          total_questions?: number
          unanswered_count?: number | null
          user_id: string
          wrong_count?: number | null
        }
        Update: {
          accuracy?: number | null
          answered_count?: number | null
          answers?: Json
          correct_count?: number | null
          created_at?: string
          difficulty?: string
          duration_seconds?: number
          expires_at?: string
          finished_at?: string | null
          id?: string
          numbers?: Json
          speed?: number | null
          started_at?: string
          status?: string
          test_type?: string
          total_questions?: number
          unanswered_count?: number | null
          user_id?: string
          wrong_count?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          status: Database["public"]["Enums"]["account_status"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
        }
        Relationships: []
      }
      psikotes_attempts: {
        Row: {
          answers: Json
          category: string
          correct_count: number | null
          created_at: string
          duration_seconds: number
          expires_at: string
          finished_at: string | null
          id: string
          score: number | null
          started_at: string
          status: string
          test_name: string
          time_used_seconds: number | null
          total_questions: number
          unanswered_count: number | null
          user_id: string
          wrong_count: number | null
        }
        Insert: {
          answers?: Json
          category?: string
          correct_count?: number | null
          created_at?: string
          duration_seconds?: number
          expires_at?: string
          finished_at?: string | null
          id?: string
          score?: number | null
          started_at?: string
          status?: string
          test_name?: string
          time_used_seconds?: number | null
          total_questions?: number
          unanswered_count?: number | null
          user_id: string
          wrong_count?: number | null
        }
        Update: {
          answers?: Json
          category?: string
          correct_count?: number | null
          created_at?: string
          duration_seconds?: number
          expires_at?: string
          finished_at?: string | null
          id?: string
          score?: number | null
          started_at?: string
          status?: string
          test_name?: string
          time_used_seconds?: number | null
          total_questions?: number
          unanswered_count?: number | null
          user_id?: string
          wrong_count?: number | null
        }
        Relationships: []
      }
      screening_reports: {
        Row: {
          created_at: string
          cv_id: string | null
          file_name: string | null
          hr_summary: string | null
          id: string
          interview_chance: string | null
          overall_score: number
          strengths: Json
          suggestions: Json
          target_role: string | null
          user_id: string
          weaknesses: Json
        }
        Insert: {
          created_at?: string
          cv_id?: string | null
          file_name?: string | null
          hr_summary?: string | null
          id?: string
          interview_chance?: string | null
          overall_score?: number
          strengths?: Json
          suggestions?: Json
          target_role?: string | null
          user_id: string
          weaknesses?: Json
        }
        Update: {
          created_at?: string
          cv_id?: string | null
          file_name?: string | null
          hr_summary?: string | null
          id?: string
          interview_chance?: string | null
          overall_score?: number
          strengths?: Json
          suggestions?: Json
          target_role?: string | null
          user_id?: string
          weaknesses?: Json
        }
        Relationships: [
          {
            foreignKeyName: "screening_reports_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      account_status: "pending" | "member" | "rejected" | "suspended"
      app_role: "pending" | "member" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_status: ["pending", "member", "rejected", "suspended"],
      app_role: ["pending", "member", "admin"],
    },
  },
} as const
