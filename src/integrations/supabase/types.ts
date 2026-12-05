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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      booking_notifications: {
        Row: {
          attempts: number
          booking_id: string | null
          business_id: string
          created_at: string
          due_at: string
          expires_at: string
          id: string
          kind: string
          last_error: string | null
          offer_id: string | null
          parameters: NonNullable<Json>
          provider_message_id: string | null
          recipient: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          booking_id?: string | null
          business_id: string
          created_at?: string
          due_at: string
          expires_at: string
          id?: string
          kind: string
          last_error?: string | null
          offer_id?: string | null
          parameters: NonNullable<Json>
          provider_message_id?: string | null
          recipient: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          booking_id?: string | null
          business_id?: string
          created_at?: string
          due_at?: string
          expires_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          offer_id?: string | null
          parameters?: NonNullable<Json>
          provider_message_id?: string | null
          recipient?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_notifications_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_notifications_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "waitlist_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          business_id: string
          created_at: string
          customer_name: string
          customer_notes: string | null
          customer_phone: string
          deposit_amount: number | null
          employee_id: string
          end_time: string
          id: string
          payment_method: string | null
          payment_proof_url: string | null
          price_snapshot: number | null
          qr_token: string
          service_id: string
          start_time: string
          status: Database["public"]["Enums"]["booking_status"]
          updated_at: string
          whatsapp_consent: boolean
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          customer_name: string
          customer_notes?: string | null
          customer_phone: string
          deposit_amount?: number | null
          employee_id: string
          end_time: string
          id?: string
          payment_method?: string | null
          payment_proof_url?: string | null
          price_snapshot?: number | null
          qr_token?: string
          service_id: string
          start_time: string
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string
          whatsapp_consent?: boolean
        }
        Update: {
          business_id?: string
          created_at?: string
          customer_name?: string
          customer_notes?: string | null
          customer_phone?: string
          deposit_amount?: number | null
          employee_id?: string
          end_time?: string
          id?: string
          payment_method?: string | null
          payment_proof_url?: string | null
          price_snapshot?: number | null
          qr_token?: string
          service_id?: string
          start_time?: string
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string
          whatsapp_consent?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "bookings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      business_verifications: {
        Row: {
          business_id: string
          verified_at: string
          verified_by: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          verified_at?: string
          verified_by: string
        }
        Update: {
          business_id?: string
          verified_at?: string
          verified_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_verifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address: string | null
          bank_info: string | null
          category: string | null
          city: string | null
          cover_url: string | null
          created_at: string
          deposit_enabled: boolean
          deposit_percent: number
          description: string | null
          discovery_enabled: boolean
          id: string
          instagram: string | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          onboarded: boolean
          owner_id: string
          phone: string | null
          slug: string
          status: Database["public"]["Enums"]["business_status"]
          trial_end_date: string
          updated_at: string
          whatsapp_notifications_enabled: boolean
          whatsapp_number: string | null
          working_hours: Json | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          bank_info?: string | null
          category?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string
          deposit_enabled?: boolean
          deposit_percent?: number
          description?: string | null
          discovery_enabled?: boolean
          id?: string
          instagram?: string | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          onboarded?: boolean
          owner_id: string
          phone?: string | null
          slug: string
          status?: Database["public"]["Enums"]["business_status"]
          trial_end_date?: string
          updated_at?: string
          whatsapp_notifications_enabled?: boolean
          whatsapp_number?: string | null
          working_hours?: Json | null
        }
        Update: {
          address?: string | null
          bank_info?: string | null
          category?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string
          deposit_enabled?: boolean
          deposit_percent?: number
          description?: string | null
          discovery_enabled?: boolean
          id?: string
          instagram?: string | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          onboarded?: boolean
          owner_id?: string
          phone?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["business_status"]
          trial_end_date?: string
          updated_at?: string
          whatsapp_notifications_enabled?: boolean
          whatsapp_number?: string | null
          working_hours?: Json | null
        }
        Relationships: []
      }
      employees: {
        Row: {
          business_id: string
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          phone: string | null
          service_ids: string[] | null
          updated_at: string
          user_id: string | null
          working_hours: Json | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          phone?: string | null
          service_ids?: string[] | null
          updated_at?: string
          user_id?: string | null
          working_hours?: Json | null
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          phone?: string | null
          service_ids?: string[] | null
          updated_at?: string
          user_id?: string | null
          working_hours?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_requests: {
        Row: {
          amount: number
          approved_at: string | null
          business_id: string
          created_at: string
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          plan: Database["public"]["Enums"]["subscription_plan"]
          reference: string | null
          status: Database["public"]["Enums"]["payment_status"]
        }
        ComputedFields: never
        Insert: {
          amount: number
          approved_at?: string | null
          business_id: string
          created_at?: string
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          plan: Database["public"]["Enums"]["subscription_plan"]
          reference?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount?: number
          approved_at?: string | null
          business_id?: string
          created_at?: string
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          plan?: Database["public"]["Enums"]["subscription_plan"]
          reference?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payment_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          business_id: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          business_id: string
          created_at: string
          description: string | null
          discount_percent: number
          ends_at: string
          id: string
          is_active: boolean
          service_id: string | null
          starts_at: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          description?: string | null
          discount_percent: number
          ends_at: string
          id?: string
          is_active?: boolean
          service_id?: string | null
          starts_at?: string
          title: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          description?: string | null
          discount_percent?: number
          ends_at?: string
          id?: string
          is_active?: boolean
          service_id?: string | null
          starts_at?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          business_id: string
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          price?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          business_id: string
          created_at: string
          end_date: string
          id: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          start_date: string
          status: Database["public"]["Enums"]["subscription_status"]
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          end_date?: string
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          start_date?: string
          status?: Database["public"]["Enums"]["subscription_status"]
        }
        Update: {
          business_id?: string
          created_at?: string
          end_date?: string
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          start_date?: string
          status?: Database["public"]["Enums"]["subscription_status"]
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          business_id: string | null
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist_entries: {
        Row: {
          business_id: string
          created_at: string
          customer_name: string
          customer_phone: string
          desired_date: string
          employee_id: string
          id: string
          service_id: string
          status: string
          whatsapp_consent: boolean
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          customer_name: string
          customer_phone: string
          desired_date: string
          employee_id: string
          id?: string
          service_id: string
          status?: string
          whatsapp_consent?: boolean
        }
        Update: {
          business_id?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string
          desired_date?: string
          employee_id?: string
          id?: string
          service_id?: string
          status?: string
          whatsapp_consent?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_entries_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_entries_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist_offers: {
        Row: {
          booking_id: string | null
          cancelled_booking_id: string
          created_at: string
          end_time: string
          entry_id: string
          expires_at: string
          id: string
          start_time: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          cancelled_booking_id: string
          created_at?: string
          end_time: string
          entry_id: string
          expires_at: string
          id?: string
          start_time: string
          status?: string
          token?: string
        }
        Update: {
          booking_id?: string | null
          cancelled_booking_id?: string
          created_at?: string
          end_time?: string
          entry_id?: string
          expires_at?: string
          id?: string
          start_time?: string
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_offers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_offers_cancelled_booking_id_fkey"
            columns: ["cancelled_booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_offers_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "waitlist_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          booking_id: string | null
          business_id: string
          created_at: string
          id: string
          reference: string | null
          type: Database["public"]["Enums"]["wallet_tx_type"]
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          booking_id?: string | null
          business_id: string
          created_at?: string
          id?: string
          reference?: string | null
          type: Database["public"]["Enums"]["wallet_tx_type"]
        }
        Update: {
          amount?: number
          balance_after?: number
          booking_id?: string | null
          business_id?: string
          created_at?: string
          id?: string
          reference?: string | null
          type?: Database["public"]["Enums"]["wallet_tx_type"]
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          business_id: string
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          business_id: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          balance?: number
          business_id?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_waitlist_offer: { Args: { _token: string }; Returns: string }
      approve_wallet_topup: { Args: { _request_id: string }; Returns: number }
      business_accepts_proofs: { Args: { _id: string }; Returns: boolean }
      claim_booking_notifications: {
        Args: Record<PropertyKey, never>
        Returns: {
          attempts: number
          booking_id: string | null
          business_id: string
          created_at: string
          due_at: string
          expires_at: string
          id: string
          kind: string
          last_error: string | null
          offer_id: string | null
          parameters: NonNullable<Json>
          provider_message_id: string | null
          recipient: string
          sent_at: string | null
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "booking_notifications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      expire_waitlist_offers: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      explore_businesses: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          city: string
          cover_url: string
          description: string
          id: string
          is_verified: boolean
          logo_url: string
          name: string
          slug: string
        }[]
      }
      get_booking_busy_times: {
        Args: {
          _business_id: string
          _employee_id: string
          _from: string
          _to: string
        }
        Returns: {
          employee_id: string
          end_time: string
          start_time: string
        }[]
      }
      get_employee_id_for_user: { Args: { _user_id: string }; Returns: string }
      get_public_business: {
        Args: { _slug: string }
        Returns: {
          address: string
          bank_info: string
          category: string
          cover_url: string
          deposit_enabled: boolean
          deposit_percent: number
          description: string
          id: string
          instagram: string
          latitude: number
          logo_url: string
          longitude: number
          name: string
          phone: string
          slug: string
          status: string
          whatsapp_number: string
          working_hours: Json
        }[]
      }
      get_user_business: { Args: { _user_id: string }; Returns: string }
      get_waitlist_offer: {
        Args: { _token: string }
        Returns: {
          business_name: string
          employee_name: string
          expires_at: string
          latitude: number
          longitude: number
          price: number
          qr_token: string
          service_name: string
          slug: string
          start_time: string
          status: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_employee_for_business: {
        Args: { _business_id: string; _user_id: string }
        Returns: boolean
      }
      is_platform_owner_email: { Args: { _user_id: string }; Returns: boolean }
      is_slug_available: { Args: { _slug: string }; Returns: boolean }
      join_booking_waitlist: {
        Args: {
          _business_id: string
          _consent: boolean
          _date: string
          _employee_id: string
          _name: string
          _phone: string
          _service_id: string
        }
        Returns: undefined
      }
      offer_next_waitlist: { Args: { _booking_id: string }; Returns: undefined }
      set_business_verified: {
        Args: { _business_id: string; _verified: boolean }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "owner" | "staff" | "admin" | "super_admin"
      booking_status:
        | "pending"
        | "confirmed"
        | "arrived"
        | "completed"
        | "cancelled"
        | "no_show"
      business_status: "trial" | "active" | "expired" | "suspended"
      payment_method: "cash" | "bank_transfer"
      payment_status: "pending" | "approved" | "rejected"
      subscription_plan: "basic" | "pro" | "premium"
      subscription_status: "trial" | "active" | "expired" | "pending"
      wallet_tx_type: "topup" | "commission" | "refund" | "adjustment"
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
      app_role: ["owner", "staff", "admin", "super_admin"],
      booking_status: [
        "pending",
        "confirmed",
        "arrived",
        "completed",
        "cancelled",
        "no_show",
      ],
      business_status: ["trial", "active", "expired", "suspended"],
      payment_method: ["cash", "bank_transfer"],
      payment_status: ["pending", "approved", "rejected"],
      subscription_plan: ["basic", "pro", "premium"],
      subscription_status: ["trial", "active", "expired", "pending"],
      wallet_tx_type: ["topup", "commission", "refund", "adjustment"],
    },
  },
} as const
