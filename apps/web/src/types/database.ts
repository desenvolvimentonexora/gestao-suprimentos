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
    PostgrestVersion: "14.17"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          changed_at: string
          changed_by: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string
          table_name: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id: string
          table_name: string
          tenant_id: string
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string
          table_name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      comparison_lines: {
        Row: {
          ai_confidence: number | null
          comparison_id: string
          created_at: string
          extracted_by_ai: boolean
          id: string
          quotation_item_id: string
          request_item_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          ai_confidence?: number | null
          comparison_id: string
          created_at?: string
          extracted_by_ai?: boolean
          id?: string
          quotation_item_id: string
          request_item_id: string
          tenant_id: string
        }
        Update: {
          ai_confidence?: number | null
          comparison_id?: string
          created_at?: string
          extracted_by_ai?: boolean
          id?: string
          quotation_item_id?: string
          request_item_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparison_lines_comparison_id_fkey"
            columns: ["comparison_id"]
            isOneToOne: false
            referencedRelation: "comparisons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_lines_quotation_item_id_fkey"
            columns: ["quotation_item_id"]
            isOneToOne: false
            referencedRelation: "quotation_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_lines_request_item_id_fkey"
            columns: ["request_item_id"]
            isOneToOne: false
            referencedRelation: "request_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_lines_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      comparison_winners: {
        Row: {
          comparison_id: string
          created_at: string
          id: string
          quotation_item_id: string
          request_item_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          comparison_id: string
          created_at?: string
          id?: string
          quotation_item_id: string
          request_item_id: string
          tenant_id: string
        }
        Update: {
          comparison_id?: string
          created_at?: string
          id?: string
          quotation_item_id?: string
          request_item_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparison_winners_comparison_id_fkey"
            columns: ["comparison_id"]
            isOneToOne: false
            referencedRelation: "comparisons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_winners_quotation_item_id_fkey"
            columns: ["quotation_item_id"]
            isOneToOne: false
            referencedRelation: "quotation_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_winners_request_item_id_fkey"
            columns: ["request_item_id"]
            isOneToOne: false
            referencedRelation: "request_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_winners_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      comparisons: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          financial_charge_requested: boolean
          id: string
          notes: string | null
          payment_condition_note: string | null
          payment_proof_confirmed_at: string | null
          rejection_reason: string | null
          released_at: string | null
          released_by: string | null
          request_id: string
          status: Database["public"]["Enums"]["comparison_status"]
          tenant_id: string
          updated_at: string
          winning_quotation_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          financial_charge_requested?: boolean
          id?: string
          notes?: string | null
          payment_condition_note?: string | null
          payment_proof_confirmed_at?: string | null
          rejection_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          request_id: string
          status?: Database["public"]["Enums"]["comparison_status"]
          tenant_id: string
          updated_at?: string
          winning_quotation_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          financial_charge_requested?: boolean
          id?: string
          notes?: string | null
          payment_condition_note?: string | null
          payment_proof_confirmed_at?: string | null
          rejection_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          request_id?: string
          status?: Database["public"]["Enums"]["comparison_status"]
          tenant_id?: string
          updated_at?: string
          winning_quotation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comparisons_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparisons_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparisons_winning_quotation_id_fkey"
            columns: ["winning_quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_ingestions: {
        Row: {
          created_at: string
          detail: string | null
          from_email: string
          gmail_message_id: string
          id: string
          quotation_id: string | null
          request_id: string | null
          status: string
          subject: string | null
          supplier_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          from_email: string
          gmail_message_id: string
          id?: string
          quotation_id?: string | null
          request_id?: string | null
          status: string
          subject?: string | null
          supplier_id?: string | null
          tenant_id: string
        }
        Update: {
          created_at?: string
          detail?: string | null
          from_email?: string
          gmail_message_id?: string
          id?: string
          quotation_id?: string | null
          request_id?: string | null
          status?: string
          subject?: string | null
          supplier_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_ingestions_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_ingestions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_ingestions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_ingestions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          base_currency: string
          created_at: string
          fetched_at: string
          id: string
          previous_rate: number | null
          quote_currency: string
          rate: number
          rate_date: string
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_currency: string
          created_at?: string
          fetched_at?: string
          id?: string
          previous_rate?: number | null
          quote_currency: string
          rate: number
          rate_date: string
          source?: string
          updated_at?: string
        }
        Update: {
          base_currency?: string
          created_at?: string
          fetched_at?: string
          id?: string
          previous_rate?: number | null
          quote_currency?: string
          rate?: number
          rate_date?: string
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      import_mappings: {
        Row: {
          column_mapping: NonNullable<Json>
          created_at: string
          id: string
          import_type: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          column_mapping: NonNullable<Json>
          created_at?: string
          id?: string
          import_type: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          column_mapping?: NonNullable<Json>
          created_at?: string
          id?: string
          import_type?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_mappings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      material_variants: {
        Row: {
          area_m2: number | null
          code: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          description_i18n: Json | null
          description_i18n_source: string | null
          diameter_mm: number | null
          height_mm: number | null
          id: string
          length_mm: number | null
          material_id: string
          tenant_id: string
          translate_enabled: boolean
          unit_of_measure: string | null
          updated_at: string
          weight_kg: number | null
          width_mm: number | null
        }
        ComputedFields: never
        Insert: {
          area_m2?: number | null
          code?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          description_i18n?: Json | null
          description_i18n_source?: string | null
          diameter_mm?: number | null
          height_mm?: number | null
          id?: string
          length_mm?: number | null
          material_id: string
          tenant_id: string
          translate_enabled?: boolean
          unit_of_measure?: string | null
          updated_at?: string
          weight_kg?: number | null
          width_mm?: number | null
        }
        Update: {
          area_m2?: number | null
          code?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          description_i18n?: Json | null
          description_i18n_source?: string | null
          diameter_mm?: number | null
          height_mm?: number | null
          id?: string
          length_mm?: number | null
          material_id?: string
          tenant_id?: string
          translate_enabled?: boolean
          unit_of_measure?: string | null
          updated_at?: string
          weight_kg?: number | null
          width_mm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "material_variants_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_variants_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          category_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          icon: string
          id: string
          name: string
          name_i18n: Json | null
          name_i18n_source: string | null
          tenant_id: string
          translate_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          icon?: string
          id?: string
          name: string
          name_i18n?: Json | null
          name_i18n_source?: string | null
          tenant_id: string
          translate_enabled?: boolean
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          icon?: string
          id?: string
          name?: string
          name_i18n?: Json | null
          name_i18n_source?: string | null
          tenant_id?: string
          translate_enabled?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "materials_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "supply_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "materials_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_delivery_reschedules: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          new_date: string
          order_id: string
          previous_date: string
          reason: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          new_date: string
          order_id: string
          previous_date: string
          reason?: string | null
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          new_date?: string
          order_id?: string
          previous_date?: string
          reason?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_delivery_reschedules_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_reschedules_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          delivered_at: string | null
          id: string
          material_name_raw: string
          material_variant_id: string | null
          order_id: string
          quantity: number
          request_item_id: string | null
          supplier_id: string
          tenant_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string | null
          id?: string
          material_name_raw?: string
          material_variant_id?: string | null
          order_id: string
          quantity: number
          request_item_id?: string | null
          supplier_id: string
          tenant_id: string
          unit_price: number
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          id?: string
          material_name_raw?: string
          material_variant_id?: string | null
          order_id?: string
          quantity?: number
          request_item_id?: string | null
          supplier_id?: string
          tenant_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_material_variant_id_fkey"
            columns: ["material_variant_id"]
            isOneToOne: false
            referencedRelation: "material_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_request_item_id_fkey"
            columns: ["request_item_id"]
            isOneToOne: false
            referencedRelation: "request_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          comparison_id: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          delivered_at: string | null
          delivery_notes: string | null
          delivery_receipt_confirmed_at: string | null
          expected_delivery_date: string | null
          id: string
          imported_at: string
          order_number: string
          payment_condition_note: string | null
          request_id: string | null
          status: Database["public"]["Enums"]["order_status"]
          tenant_id: string
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comparison_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          delivered_at?: string | null
          delivery_notes?: string | null
          delivery_receipt_confirmed_at?: string | null
          expected_delivery_date?: string | null
          id?: string
          imported_at?: string
          order_number: string
          payment_condition_note?: string | null
          request_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          tenant_id: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          comparison_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          delivered_at?: string | null
          delivery_notes?: string | null
          delivery_receipt_confirmed_at?: string | null
          expected_delivery_date?: string | null
          id?: string
          imported_at?: string
          order_number?: string
          payment_condition_note?: string | null
          request_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          tenant_id?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_comparison_id_fkey"
            columns: ["comparison_id"]
            isOneToOne: false
            referencedRelation: "comparisons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          name: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      quotation_attachments: {
        Row: {
          file_name: string
          id: string
          quotation_id: string
          storage_path: string
          tenant_id: string
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name: string
          id?: string
          quotation_id: string
          storage_path: string
          tenant_id: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          id?: string
          quotation_id?: string
          storage_path?: string
          tenant_id?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotation_attachments_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotation_attachments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_items: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          lead_time_days: number | null
          quotation_id: string
          request_item_id: string
          tenant_id: string
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          lead_time_days?: number | null
          quotation_id: string
          request_item_id: string
          tenant_id: string
          unit_price?: number | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          lead_time_days?: number | null
          quotation_id?: string
          request_item_id?: string
          tenant_id?: string
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quotation_items_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotation_items_request_item_id_fkey"
            columns: ["request_item_id"]
            isOneToOne: false
            referencedRelation: "request_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotation_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_unmatched_items: {
        Row: {
          created_at: string
          description: string
          id: string
          lead_time_days: number | null
          quantity: number | null
          quotation_id: string
          resolved_at: string | null
          tenant_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          lead_time_days?: number | null
          quantity?: number | null
          quotation_id: string
          resolved_at?: string | null
          tenant_id: string
          unit_price: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          lead_time_days?: number | null
          quantity?: number | null
          quotation_id?: string
          resolved_at?: string | null
          tenant_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotation_unmatched_items_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotation_unmatched_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      quotations: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          delivery_days: number | null
          freight_amount: number | null
          id: string
          payment_terms: string | null
          request_id: string
          source: string
          status: Database["public"]["Enums"]["quotation_status"]
          submitted_at: string | null
          supplier_id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          delivery_days?: number | null
          freight_amount?: number | null
          id?: string
          payment_terms?: string | null
          request_id: string
          source?: string
          status?: Database["public"]["Enums"]["quotation_status"]
          submitted_at?: string | null
          supplier_id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          delivery_days?: number | null
          freight_amount?: number | null
          id?: string
          payment_terms?: string | null
          request_id?: string
          source?: string
          status?: Database["public"]["Enums"]["quotation_status"]
          submitted_at?: string | null
          supplier_id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotations_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      request_attachments: {
        Row: {
          file_name: string
          id: string
          request_id: string
          source: string
          storage_path: string
          tenant_id: string
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name: string
          id?: string
          request_id: string
          source: string
          storage_path: string
          tenant_id: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          id?: string
          request_id?: string
          source?: string
          storage_path?: string
          tenant_id?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "request_attachments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_attachments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      request_dispatch_recipients: {
        Row: {
          email: string
          id: string
          material_variant_id: string
          request_id: string
          sent_at: string
          supplier_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          material_variant_id: string
          request_id: string
          sent_at?: string
          supplier_id: string
          tenant_id: string
        }
        Update: {
          email?: string
          id?: string
          material_variant_id?: string
          request_id?: string
          sent_at?: string
          supplier_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_dispatch_recipients_material_variant_id_fkey"
            columns: ["material_variant_id"]
            isOneToOne: false
            referencedRelation: "material_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_dispatch_recipients_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_dispatch_recipients_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_dispatch_recipients_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      request_items: {
        Row: {
          authorized_at: string | null
          created_at: string
          deleted_at: string | null
          id: string
          material_variant_id: string
          motivo_pendencia: string | null
          pendente: boolean
          quantity: number
          request_id: string
          status_code: string | null
          tenant_id: string
          unit_of_measure: string | null
        }
        ComputedFields: never
        Insert: {
          authorized_at?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          material_variant_id: string
          motivo_pendencia?: string | null
          pendente?: boolean
          quantity: number
          request_id: string
          status_code?: string | null
          tenant_id: string
          unit_of_measure?: string | null
        }
        Update: {
          authorized_at?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          material_variant_id?: string
          motivo_pendencia?: string | null
          pendente?: boolean
          quantity?: number
          request_id?: string
          status_code?: string | null
          tenant_id?: string
          unit_of_measure?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "request_items_material_variant_id_fkey"
            columns: ["material_variant_id"]
            isOneToOne: false
            referencedRelation: "material_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      request_reviews: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          item_snapshots: Json | null
          message: string | null
          request_id: string
          requested_needed_by: string | null
          reviewer_id: string | null
          tenant_id: string
          type: Database["public"]["Enums"]["request_review_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_snapshots?: Json | null
          message?: string | null
          request_id: string
          requested_needed_by?: string | null
          reviewer_id?: string | null
          tenant_id: string
          type: Database["public"]["Enums"]["request_review_type"]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_snapshots?: Json | null
          message?: string | null
          request_id?: string
          requested_needed_by?: string | null
          reviewer_id?: string | null
          tenant_id?: string
          type?: Database["public"]["Enums"]["request_review_type"]
        }
        Relationships: [
          {
            foreignKeyName: "request_reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_reviews_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      requests: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          dispatch_blocked_reason: string | null
          external_ref: string | null
          id: string
          needed_by: string | null
          needed_by_changed: boolean
          negotiating_started_at: string | null
          negotiator_id: string | null
          notes: string | null
          requester_id: string | null
          sequence_number: number | null
          status: Database["public"]["Enums"]["request_status"]
          subject_category: string | null
          tenant_id: string
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          dispatch_blocked_reason?: string | null
          external_ref?: string | null
          id?: string
          needed_by?: string | null
          needed_by_changed?: boolean
          negotiating_started_at?: string | null
          negotiator_id?: string | null
          notes?: string | null
          requester_id?: string | null
          sequence_number?: number | null
          status?: Database["public"]["Enums"]["request_status"]
          subject_category?: string | null
          tenant_id: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          dispatch_blocked_reason?: string | null
          external_ref?: string | null
          id?: string
          needed_by?: string | null
          needed_by_changed?: boolean
          negotiating_started_at?: string | null
          negotiator_id?: string | null
          notes?: string | null
          requester_id?: string | null
          sequence_number?: number | null
          status?: Database["public"]["Enums"]["request_status"]
          subject_category?: string | null
          tenant_id?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_negotiator_id_fkey"
            columns: ["negotiator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requests_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          permission_id: string
          role_id: string
        }
        Update: {
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          name: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          brand: NonNullable<Json>
          created_at: string
          created_by: string | null
          currency: string
          default_locale: string
          deleted_at: string | null
          id: string
          modules: NonNullable<Json>
          tenant_id: string
          theme: NonNullable<Json>
          updated_at: string
          vocabulary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          brand?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          default_locale?: string
          deleted_at?: string | null
          id?: string
          modules?: NonNullable<Json>
          tenant_id: string
          theme?: NonNullable<Json>
          updated_at?: string
          vocabulary?: NonNullable<Json>
        }
        Update: {
          brand?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          default_locale?: string
          deleted_at?: string | null
          id?: string
          modules?: NonNullable<Json>
          tenant_id?: string
          theme?: NonNullable<Json>
          updated_at?: string
          vocabulary?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_certificates: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          file_name: string
          file_path: string
          id: string
          supplier_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          file_name: string
          file_path: string
          id?: string
          supplier_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          file_name?: string
          file_path?: string
          id?: string
          supplier_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_certificates_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_certificates_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_contacts: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          supplier_id: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          supplier_id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          supplier_id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_contacts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_contacts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_documents: {
        Row: {
          cnpj: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          supplier_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          cnpj: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          supplier_id: string
          tenant_id: string
        }
        Update: {
          cnpj?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          supplier_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_documents_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_documents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_favorites: {
        Row: {
          created_at: string
          supplier_id: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          supplier_id: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          supplier_id?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_favorites_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_favorites_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_materials: {
        Row: {
          created_at: string
          lead_time_days: number | null
          lead_time_delivery_days: number | null
          lead_time_picking_days: number | null
          lead_time_purchase_days: number | null
          material_variant_id: string
          supplier_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          lead_time_days?: number | null
          lead_time_delivery_days?: number | null
          lead_time_picking_days?: number | null
          lead_time_purchase_days?: number | null
          material_variant_id: string
          supplier_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          lead_time_days?: number | null
          lead_time_delivery_days?: number | null
          lead_time_picking_days?: number | null
          lead_time_purchase_days?: number | null
          material_variant_id?: string
          supplier_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_materials_material_variant_id_fkey"
            columns: ["material_variant_id"]
            isOneToOne: false
            referencedRelation: "material_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_materials_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_materials_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_reviews: {
        Row: {
          comment: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          rating: number
          supplier_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          rating: number
          supplier_id: string
          tenant_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          rating?: number
          supplier_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_reviews_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_reviews_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          city: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          name: string
          notes: string | null
          status: string
          tenant_id: string
          type: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name: string
          notes?: string | null
          status?: string
          tenant_id: string
          type?: string | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          status?: string
          tenant_id?: string
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_categories: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          icon: string
          id: string
          name: string
          name_i18n: NonNullable<Json>
          slug: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          icon?: string
          id?: string
          name: string
          name_i18n?: NonNullable<Json>
          slug: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          icon?: string
          id?: string
          name?: string
          name_i18n?: NonNullable<Json>
          slug?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supply_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      task_card_attachments: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          file_name: string
          file_path: string
          id: string
          task_card_id: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          file_name: string
          file_path: string
          id?: string
          task_card_id: string
          tenant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          file_name?: string
          file_path?: string
          id?: string
          task_card_id?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_card_attachments_task_card_id_fkey"
            columns: ["task_card_id"]
            isOneToOne: false
            referencedRelation: "task_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_card_attachments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      task_cards: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: string
          last_moved_at: string | null
          last_moved_by: string | null
          last_moved_event_type: string | null
          status: string
          tenant_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          last_moved_at?: string | null
          last_moved_by?: string | null
          last_moved_event_type?: string | null
          status?: string
          tenant_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: string
          last_moved_at?: string | null
          last_moved_by?: string | null
          last_moved_event_type?: string | null
          status?: string
          tenant_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_cards_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_sequences: {
        Row: {
          current_value: number
          sequence_name: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          current_value?: number
          sequence_name: string
          tenant_id: string
        }
        Update: {
          current_value?: number
          sequence_name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_sequences_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          licensed_modules: string[]
          name: string
          subdomain: string
          supabase_anon_key: string
          supabase_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          licensed_modules?: string[]
          name: string
          subdomain: string
          supabase_anon_key: string
          supabase_url: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          licensed_modules?: string[]
          name?: string
          subdomain?: string
          supabase_anon_key?: string
          supabase_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      units: {
        Row: {
          admin_email: string | null
          admin_name: string | null
          admin_phone: string | null
          city: string | null
          cnpj: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          end_date: string | null
          engineer_email: string | null
          engineer_name: string | null
          engineer_phone: string | null
          id: string
          name: string
          neighborhood: string | null
          number: string | null
          start_date: string | null
          state: string | null
          status: string
          street: string | null
          tenant_id: string
          type: string
          updated_at: string
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          admin_email?: string | null
          admin_name?: string | null
          admin_phone?: string | null
          city?: string | null
          cnpj?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          end_date?: string | null
          engineer_email?: string | null
          engineer_name?: string | null
          engineer_phone?: string | null
          id?: string
          name: string
          neighborhood?: string | null
          number?: string | null
          start_date?: string | null
          state?: string | null
          status?: string
          street?: string | null
          tenant_id: string
          type?: string
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          admin_email?: string | null
          admin_name?: string | null
          admin_phone?: string | null
          city?: string | null
          cnpj?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          end_date?: string | null
          engineer_email?: string | null
          engineer_name?: string | null
          engineer_phone?: string | null
          id?: string
          name?: string
          neighborhood?: string | null
          number?: string | null
          start_date?: string | null
          state?: string | null
          status?: string
          street?: string | null
          tenant_id?: string
          type?: string
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "units_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role_id: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role_id: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          role_id?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean
          locale: string
          organization_id: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email: string
          full_name: string
          id: string
          is_active?: boolean
          locale?: string
          organization_id?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          locale?: string
          organization_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_tenant_id: { Args: Record<PropertyKey, never>; Returns: string }
      fn_decide_comparison: {
        Args: {
          p_comparison_id: string
          p_decided_by: string
          p_decision: Database["public"]["Enums"]["comparison_status"]
          p_rejection_reason?: string
        }
        Returns: undefined
      }
      fn_next_tenant_sequence: {
        Args: { p_sequence_name: string; p_tenant_id: string }
        Returns: number
      }
      fn_release_comparison: {
        Args: {
          p_comparison_id: string
          p_decided_by: string
          p_decision: Database["public"]["Enums"]["comparison_status"]
          p_payment_condition_note?: string
          p_rejection_reason?: string
        }
        Returns: undefined
      }
      fn_release_request_to_dispatch: {
        Args: { p_request_id: string; p_reviewer_id: string }
        Returns: undefined
      }
      fn_request_clarification: {
        Args: { p_message: string; p_request_id: string; p_reviewer_id: string }
        Returns: undefined
      }
      fn_request_extension: {
        Args: {
          p_new_needed_by: string
          p_reason: string
          p_request_id: string
          p_reviewer_id: string
        }
        Returns: undefined
      }
      fn_send_request_to_negotiation: {
        Args: { p_request_id: string; p_reviewer_id: string }
        Returns: undefined
      }
      set_my_locale: { Args: { p_locale: string }; Returns: undefined }
    }
    Enums: {
      comparison_status:
        | "draft"
        | "pending_approval"
        | "approved"
        | "rejected"
        | "pending_release"
        | "released"
      order_status: "issued" | "cancelled"
      quotation_status: "pending" | "received" | "discarded"
      request_review_type:
        | "clarification_requested"
        | "extension_requested"
        | "released_to_dispatch"
        | "dispatched_to_suppliers"
        | "sent_to_negotiation"
      request_status:
        | "draft"
        | "open"
        | "negotiating"
        | "quoted"
        | "cancelled"
        | "pending_review"
        | "clarification_requested"
        | "extension_requested"
        | "released_to_dispatch"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      comparison_status: [
        "draft",
        "pending_approval",
        "approved",
        "rejected",
        "pending_release",
        "released",
      ],
      order_status: ["issued", "cancelled"],
      quotation_status: ["pending", "received", "discarded"],
      request_review_type: [
        "clarification_requested",
        "extension_requested",
        "released_to_dispatch",
        "dispatched_to_suppliers",
        "sent_to_negotiation",
      ],
      request_status: [
        "draft",
        "open",
        "negotiating",
        "quoted",
        "cancelled",
        "pending_review",
        "clarification_requested",
        "extension_requested",
        "released_to_dispatch",
      ],
    },
  },
} as const
