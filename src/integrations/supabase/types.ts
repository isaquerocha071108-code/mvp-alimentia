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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      donations: {
        Row: {
          created_at: string
          expiry_date: string | null
          id: string
          institution: string
          notes: string
          quantity: number
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          institution: string
          notes?: string
          quantity?: number
          status?: string
          title: string
          user_id?: string
        }
        Update: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          institution?: string
          notes?: string
          quantity?: number
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      food_lots: {
        Row: {
          category: string
          code: string
          created_at: string
          expiry_date: string
          id: string
          location: string
          name: string
          quantity: number
          unit: string
          unit_cost: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          code?: string
          created_at?: string
          expiry_date: string
          id?: string
          location?: string
          name: string
          quantity?: number
          unit?: string
          unit_cost?: number
          user_id?: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          expiry_date?: string
          id?: string
          location?: string
          name?: string
          quantity?: number
          unit?: string
          unit_cost?: number
          user_id?: string
        }
        Relationships: []
      }
      generated_recipes: {
        Row: {
          created_at: string
          id: string
          recipes: NonNullable<Json>
          request_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          recipes?: NonNullable<Json>
          request_key?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          recipes?: NonNullable<Json>
          request_key?: string
          user_id?: string
        }
        Relationships: []
      }
      institution_contacts: {
        Row: {
          created_at: string
          id: string
          institution: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          institution: string
          message?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          institution?: string
          message?: string
          user_id?: string
        }
        Relationships: []
      }
      institutions: {
        Row: {
          accepts: string
          city: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          phone: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepts?: string
          city?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          user_id?: string
        }
        Update: {
          accepts?: string
          city?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          user_id?: string
        }
        Relationships: []
      }
      movements: {
        Row: {
          category: string
          created_at: string
          id: string
          kind: string
          lot_id: string | null
          lot_name: string
          note: string
          quantity: number
          reason: string
          unit: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          kind: string
          lot_id?: string | null
          lot_name?: string
          note?: string
          quantity?: number
          reason?: string
          unit?: string
          user_id?: string
          value?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          kind?: string
          lot_id?: string | null
          lot_name?: string
          note?: string
          quantity?: number
          reason?: string
          unit?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "movements_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "food_lots"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: string
          company_city: string
          company_cnpj: string
          company_complement: string
          company_email: string
          company_legal_name: string
          company_neighborhood: string
          company_number: string
          company_phone: string
          company_sector: string
          company_state: string
          company_street: string
          created_at: string
          critical_days: number
          display_name: string
          email_notifications: boolean
          id: string
          monthly_goal: number
          org_name: string
          postal_code: string
          postal_lat: number | null
          postal_lng: number | null
          postal_locality: string
          postal_located_at: string | null
          updated_at: string
          warning_days: number
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          company_city?: string
          company_cnpj?: string
          company_complement?: string
          company_email?: string
          company_legal_name?: string
          company_neighborhood?: string
          company_number?: string
          company_phone?: string
          company_sector?: string
          company_state?: string
          company_street?: string
          created_at?: string
          critical_days?: number
          display_name?: string
          email_notifications?: boolean
          id: string
          monthly_goal?: number
          org_name?: string
          postal_code?: string
          postal_lat?: number | null
          postal_lng?: number | null
          postal_locality?: string
          postal_located_at?: string | null
          updated_at?: string
          warning_days?: number
        }
        Update: {
          account_type?: string
          company_city?: string
          company_cnpj?: string
          company_complement?: string
          company_email?: string
          company_legal_name?: string
          company_neighborhood?: string
          company_number?: string
          company_phone?: string
          company_sector?: string
          company_state?: string
          company_street?: string
          created_at?: string
          critical_days?: number
          display_name?: string
          email_notifications?: boolean
          id?: string
          monthly_goal?: number
          org_name?: string
          postal_code?: string
          postal_lat?: number | null
          postal_lng?: number | null
          postal_locality?: string
          postal_located_at?: string | null
          updated_at?: string
          warning_days?: number
        }
        Relationships: []
      }
      saved_recipes: {
        Row: {
          created_at: string
          recipe_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          recipe_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          recipe_id?: string
          user_id?: string
        }
        Relationships: []
      }
      tax_settings: {
        Row: {
          checked_docs: NonNullable<Json>
          donation_value: number
          operating_profit: number
          recipient: string
          regime: string
          uf: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_docs?: NonNullable<Json>
          donation_value?: number
          operating_profit?: number
          recipient?: string
          regime?: string
          uf?: string
          user_id?: string
        }
        Update: {
          checked_docs?: NonNullable<Json>
          donation_value?: number
          operating_profit?: number
          recipient?: string
          regime?: string
          uf?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      record_food_movement: {
        Args: {
          p_kind: string
          p_lot_id: string
          p_note: string
          p_quantity: number
          p_reason: string
        }
        Returns: undefined
      }
      seed_demo_data: { Args: { p_user: string }; Returns: undefined }
      seed_presentation_data: { Args: { p_user: string }; Returns: undefined }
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
    Enums: {},
  },
} as const
