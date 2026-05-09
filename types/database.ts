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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ah_sussex_atm: {
        Row: {
          ah_date: string | null
          ah_title: string | null
          amherst_session_id: number | null
          id: number
          sussex_name: string
        }
        Insert: {
          ah_date?: string | null
          ah_title?: string | null
          amherst_session_id?: number | null
          id: number
          sussex_name: string
        }
        Update: {
          ah_date?: string | null
          ah_title?: string | null
          amherst_session_id?: number | null
          id?: number
          sussex_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "ah_sussex_atm_amherst_session_id_fkey"
            columns: ["amherst_session_id"]
            isOneToOne: false
            referencedRelation: "amherst_session"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ah_sussex_atm_sussex_name_fkey"
            columns: ["sussex_name"]
            isOneToOne: false
            referencedRelation: "sussex_lesson"
            referencedColumns: ["name"]
          },
        ]
      }
      amherst_session: {
        Row: {
          id: number
          key_content: string | null
          search_vector: unknown
          session_date: string | null
          session_part: string | null
          title: string
          type: string | null
          volume_id: number | null
          volume_title: string | null
        }
        Insert: {
          id: number
          key_content?: string | null
          search_vector?: unknown
          session_date?: string | null
          session_part?: string | null
          title: string
          type?: string | null
          volume_id?: number | null
          volume_title?: string | null
        }
        Update: {
          id?: number
          key_content?: string | null
          search_vector?: unknown
          session_date?: string | null
          session_part?: string | null
          title?: string
          type?: string | null
          volume_id?: number | null
          volume_title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "amherst_session_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "amherst_volume"
            referencedColumns: ["id"]
          },
        ]
      }
      amherst_transcript: {
        Row: {
          content: string
          content_search: unknown
          id: number
          imported_at: string | null
          page_end: number | null
          page_start: number | null
          session_id: number
          volume_id: number | null
        }
        Insert: {
          content: string
          content_search?: unknown
          id: number
          imported_at?: string | null
          page_end?: number | null
          page_start?: number | null
          session_id: number
          volume_id?: number | null
        }
        Update: {
          content?: string
          content_search?: unknown
          id?: number
          imported_at?: string | null
          page_end?: number | null
          page_start?: number | null
          session_id?: number
          volume_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "amherst_transcript_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "amherst_session"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "amherst_transcript_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "amherst_volume"
            referencedColumns: ["id"]
          },
        ]
      }
      amherst_volume: {
        Row: {
          id: number
          imported_at: string | null
          storage_path: string | null
          title: string
          total_pages: number | null
          volume_number: number
        }
        Insert: {
          id: number
          imported_at?: string | null
          storage_path?: string | null
          title: string
          total_pages?: number | null
          volume_number: number
        }
        Update: {
          id?: number
          imported_at?: string | null
          storage_path?: string | null
          title?: string
          total_pages?: number | null
          volume_number?: number
        }
        Relationships: []
      }
      atm_lesson: {
        Row: {
          atm_number: number | null
          id: number
          key_movements: string | null
          position: string | null
          search_vector: unknown
          session_id: number
          themes: string | null
          title: string
          volume_id: number | null
        }
        Insert: {
          atm_number?: number | null
          id: number
          key_movements?: string | null
          position?: string | null
          search_vector?: unknown
          session_id: number
          themes?: string | null
          title: string
          volume_id?: number | null
        }
        Update: {
          atm_number?: number | null
          id?: number
          key_movements?: string | null
          position?: string | null
          search_vector?: unknown
          session_id?: number
          themes?: string | null
          title?: string
          volume_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "atm_lesson_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "amherst_session"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atm_lesson_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "amherst_volume"
            referencedColumns: ["id"]
          },
        ]
      }
      ay_source: {
        Row: {
          atm_title: string
          id: string
          search_vector: unknown
          source: string
        }
        Insert: {
          atm_title: string
          id: string
          search_vector?: unknown
          source: string
        }
        Update: {
          atm_title?: string
          id?: string
          search_vector?: unknown
          source?: string
        }
        Relationships: []
      }
      ay_sussex_atm: {
        Row: {
          ay_source_id: string | null
          ay_title: string | null
          id: number
          segment: number | null
          sussex_name: string
          sussex_title: string | null
          year: number | null
        }
        Insert: {
          ay_source_id?: string | null
          ay_title?: string | null
          id: number
          segment?: number | null
          sussex_name: string
          sussex_title?: string | null
          year?: number | null
        }
        Update: {
          ay_source_id?: string | null
          ay_title?: string | null
          id?: number
          segment?: number | null
          sussex_name?: string
          sussex_title?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ay_sussex_atm_ay_source_id_fkey"
            columns: ["ay_source_id"]
            isOneToOne: false
            referencedRelation: "ay_source"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ay_sussex_atm_sussex_name_fkey"
            columns: ["sussex_name"]
            isOneToOne: false
            referencedRelation: "sussex_lesson"
            referencedColumns: ["name"]
          },
        ]
      }
      bookmark: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          label: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          label?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          label?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmark_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile"
            referencedColumns: ["id"]
          },
        ]
      }
      note: {
        Row: {
          content: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          is_public: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          is_public?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          is_public?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile"
            referencedColumns: ["id"]
          },
        ]
      }
      profile: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          is_active: boolean
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          is_active?: boolean
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_active?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      sussex_lesson: {
        Row: {
          amherst_session_id: number | null
          duration: string | null
          name: string
          search_vector: unknown
          segment: number | null
          storage_path: string | null
          tag: string | null
          teacher: string | null
          topic: string | null
          type: string | null
          year: number | null
        }
        Insert: {
          amherst_session_id?: number | null
          duration?: string | null
          name: string
          search_vector?: unknown
          segment?: number | null
          storage_path?: string | null
          tag?: string | null
          teacher?: string | null
          topic?: string | null
          type?: string | null
          year?: number | null
        }
        Update: {
          amherst_session_id?: number | null
          duration?: string | null
          name?: string
          search_vector?: unknown
          segment?: number | null
          storage_path?: string | null
          tag?: string | null
          teacher?: string | null
          topic?: string | null
          type?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sussex_lesson_amherst_session_id_fkey"
            columns: ["amherst_session_id"]
            isOneToOne: false
            referencedRelation: "amherst_session"
            referencedColumns: ["id"]
          },
        ]
      }
      sussex_transcript: {
        Row: {
          content: string
          created_at: string
          id: string
          is_public: boolean
          sussex_name: string
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_public?: boolean
          sussex_name: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_public?: boolean
          sussex_name?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sussex_transcript_sussex_name_fkey"
            columns: ["sussex_name"]
            isOneToOne: false
            referencedRelation: "sussex_lesson"
            referencedColumns: ["name"]
          },
          {
            foreignKeyName: "sussex_transcript_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile"
            referencedColumns: ["id"]
          },
        ]
      }
      talk: {
        Row: {
          core_idea: string | null
          id: number
          notable_quotes: string | null
          search_vector: unknown
          session_id: number
          talk_date: string | null
          title: string
          volume_id: number | null
        }
        Insert: {
          core_idea?: string | null
          id: number
          notable_quotes?: string | null
          search_vector?: unknown
          session_id: number
          talk_date?: string | null
          title: string
          volume_id?: number | null
        }
        Update: {
          core_idea?: string | null
          id?: number
          notable_quotes?: string | null
          search_vector?: unknown
          session_id?: number
          talk_date?: string | null
          title?: string
          volume_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "talk_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "amherst_session"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "talk_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "amherst_volume"
            referencedColumns: ["id"]
          },
        ]
      }
      toc_entry: {
        Row: {
          csv_topic_id: number | null
          id: number
          notes: string | null
          record_date: string | null
          session_id: number | null
          title: string | null
          volume: string | null
          volume_id: string | null
        }
        Insert: {
          csv_topic_id?: number | null
          id: number
          notes?: string | null
          record_date?: string | null
          session_id?: number | null
          title?: string | null
          volume?: string | null
          volume_id?: string | null
        }
        Update: {
          csv_topic_id?: number | null
          id?: number
          notes?: string | null
          record_date?: string | null
          session_id?: number | null
          title?: string | null
          volume?: string | null
          volume_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "toc_entry_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "amherst_session"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
