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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ab_test_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          test_id: string
          variant: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type?: string
          id?: string
          test_id: string
          variant: string
          visitor_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          test_id?: string
          variant?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ab_test_events_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "ab_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      ab_tests: {
        Row: {
          created_at: string
          element: string
          ended_at: string | null
          id: string
          is_active: boolean
          name: string
          page_path: string
          variant_a: string
          variant_b: string
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          element?: string
          ended_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          page_path: string
          variant_a: string
          variant_b: string
          winner?: string | null
        }
        Update: {
          created_at?: string
          element?: string
          ended_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          page_path?: string
          variant_a?: string
          variant_b?: string
          winner?: string | null
        }
        Relationships: []
      }
      ad_compliance_reviews: {
        Row: {
          ad_copy: string | null
          ai_recommendations: string | null
          campaign_id: string
          created_at: string
          cta_text: string | null
          flags: NonNullable<Json>
          id: string
          landing_page_url: string | null
          platform: string
          reviewed_at: string
          risk_level: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ad_copy?: string | null
          ai_recommendations?: string | null
          campaign_id: string
          created_at?: string
          cta_text?: string | null
          flags?: NonNullable<Json>
          id?: string
          landing_page_url?: string | null
          platform?: string
          reviewed_at?: string
          risk_level?: string
          user_id: string
        }
        Update: {
          ad_copy?: string | null
          ai_recommendations?: string | null
          campaign_id?: string
          created_at?: string
          cta_text?: string | null
          flags?: NonNullable<Json>
          id?: string
          landing_page_url?: string | null
          platform?: string
          reviewed_at?: string
          risk_level?: string
          user_id?: string
        }
        Relationships: []
      }
      affiliate_applications: {
        Row: {
          admin_notes: string | null
          admin_score: number | null
          admin_tags: string[] | null
          affiliate_id: string | null
          agreed_to_claims_policy: boolean | null
          agreed_to_disclosure: boolean | null
          agreed_to_prohibited_methods: boolean | null
          agreed_to_terms: boolean | null
          approved_at: string | null
          audience_description: string | null
          audience_fit_score: number | null
          brand_fit_score: number | null
          business_name: string | null
          communities_managed: string | null
          compliance_risk_score: number | null
          country: string | null
          created_at: string
          email: string
          estimated_email_list_size: string | null
          estimated_social_reach: string | null
          estimated_website_traffic: string | null
          first_name: string
          has_affiliate_experience: boolean | null
          id: string
          last_name: string
          main_channels_used: string[] | null
          niche_or_market: string | null
          offers_to_promote: string[] | null
          past_campaign_examples: string | null
          payment_method_preference: string | null
          phone: string | null
          preferred_lane: Database["public"]["Enums"]["partner_lane"] | null
          promo_experience_score: number | null
          promotion_plan: string | null
          rejected_at: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          social_profiles: Json | null
          status:
            | Database["public"]["Enums"]["affiliate_application_status"]
            | null
          tax_status: string | null
          timezone: string | null
          traffic_quality_score: number | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          admin_score?: number | null
          admin_tags?: string[] | null
          affiliate_id?: string | null
          agreed_to_claims_policy?: boolean | null
          agreed_to_disclosure?: boolean | null
          agreed_to_prohibited_methods?: boolean | null
          agreed_to_terms?: boolean | null
          approved_at?: string | null
          audience_description?: string | null
          audience_fit_score?: number | null
          brand_fit_score?: number | null
          business_name?: string | null
          communities_managed?: string | null
          compliance_risk_score?: number | null
          country?: string | null
          created_at?: string
          email: string
          estimated_email_list_size?: string | null
          estimated_social_reach?: string | null
          estimated_website_traffic?: string | null
          first_name: string
          has_affiliate_experience?: boolean | null
          id?: string
          last_name: string
          main_channels_used?: string[] | null
          niche_or_market?: string | null
          offers_to_promote?: string[] | null
          past_campaign_examples?: string | null
          payment_method_preference?: string | null
          phone?: string | null
          preferred_lane?: Database["public"]["Enums"]["partner_lane"] | null
          promo_experience_score?: number | null
          promotion_plan?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_profiles?: Json | null
          status?:
            | Database["public"]["Enums"]["affiliate_application_status"]
            | null
          tax_status?: string | null
          timezone?: string | null
          traffic_quality_score?: number | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          admin_notes?: string | null
          admin_score?: number | null
          admin_tags?: string[] | null
          affiliate_id?: string | null
          agreed_to_claims_policy?: boolean | null
          agreed_to_disclosure?: boolean | null
          agreed_to_prohibited_methods?: boolean | null
          agreed_to_terms?: boolean | null
          approved_at?: string | null
          audience_description?: string | null
          audience_fit_score?: number | null
          brand_fit_score?: number | null
          business_name?: string | null
          communities_managed?: string | null
          compliance_risk_score?: number | null
          country?: string | null
          created_at?: string
          email?: string
          estimated_email_list_size?: string | null
          estimated_social_reach?: string | null
          estimated_website_traffic?: string | null
          first_name?: string
          has_affiliate_experience?: boolean | null
          id?: string
          last_name?: string
          main_channels_used?: string[] | null
          niche_or_market?: string | null
          offers_to_promote?: string[] | null
          past_campaign_examples?: string | null
          payment_method_preference?: string | null
          phone?: string | null
          preferred_lane?: Database["public"]["Enums"]["partner_lane"] | null
          promo_experience_score?: number | null
          promotion_plan?: string | null
          rejected_at?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_profiles?: Json | null
          status?:
            | Database["public"]["Enums"]["affiliate_application_status"]
            | null
          tax_status?: string | null
          timezone?: string | null
          traffic_quality_score?: number | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_applications_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_asset_downloads: {
        Row: {
          affiliate_id: string
          asset_id: string
          downloaded_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          asset_id: string
          downloaded_at?: string
          id?: string
        }
        Update: {
          affiliate_id?: string
          asset_id?: string
          downloaded_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_asset_downloads_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_asset_downloads_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "affiliate_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_assets: {
        Row: {
          asset_type: string
          created_at: string
          description: string | null
          dimensions: string | null
          download_count: number | null
          file_url: string | null
          funnel_id: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          asset_type?: string
          created_at?: string
          description?: string | null
          dimensions?: string | null
          download_count?: number | null
          file_url?: string | null
          funnel_id?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          asset_type?: string
          created_at?: string
          description?: string | null
          dimensions?: string | null
          download_count?: number | null
          file_url?: string | null
          funnel_id?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_assets_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_clawbacks: {
        Row: {
          affiliate_id: string
          amount_cents: number
          conversion_id: string | null
          created_at: string
          id: string
          notes: string | null
          original_commission_cents: number | null
          processed_at: string | null
          processed_by: string | null
          reason: string
          status: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount_cents?: number
          conversion_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          original_commission_cents?: number | null
          processed_at?: string | null
          processed_by?: string | null
          reason: string
          status?: string | null
          type?: string
        }
        Update: {
          affiliate_id?: string
          amount_cents?: number
          conversion_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          original_commission_cents?: number | null
          processed_at?: string | null
          processed_by?: string | null
          reason?: string
          status?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clawbacks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_clawbacks_conversion_id_fkey"
            columns: ["conversion_id"]
            isOneToOne: false
            referencedRelation: "affiliate_conversions"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_clicks: {
        Row: {
          affiliate_id: string
          clicked_at: string
          device_fingerprint: string | null
          funnel_id: string | null
          id: string
          ip_address: string | null
          landing_page: string | null
          referrer_url: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          clicked_at?: string
          device_fingerprint?: string | null
          funnel_id?: string | null
          id?: string
          ip_address?: string | null
          landing_page?: string | null
          referrer_url?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          affiliate_id?: string
          clicked_at?: string
          device_fingerprint?: string | null
          funnel_id?: string | null
          id?: string
          ip_address?: string | null
          landing_page?: string | null
          referrer_url?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_clicks_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_commission_rates: {
        Row: {
          commission_pct: number
          created_at: string
          id: string
          is_active: boolean | null
          is_recurring: boolean | null
          product_name: string
          product_type: string
        }
        ComputedFields: never
        Insert: {
          commission_pct: number
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_recurring?: boolean | null
          product_name: string
          product_type: string
        }
        Update: {
          commission_pct?: number
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_recurring?: boolean | null
          product_name?: string
          product_type?: string
        }
        Relationships: []
      }
      affiliate_commission_rules: {
        Row: {
          attribution: Database["public"]["Enums"]["attribution_model"] | null
          clawback_on_chargeback: boolean | null
          clawback_on_refund: boolean | null
          commission_type: Database["public"]["Enums"]["commission_type"]
          commission_value: number
          cookie_duration_days: number | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          lane: Database["public"]["Enums"]["partner_lane"] | null
          max_commission_cents: number | null
          min_order_cents: number | null
          min_subscription_months: number | null
          name: string
          offer_type: string
          priority: number | null
          qualifying_action:
            | Database["public"]["Enums"]["qualifying_action"]
            | null
          recurring_duration_months: number | null
          refund_hold_days: number | null
          tier: Database["public"]["Enums"]["partner_tier"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attribution?: Database["public"]["Enums"]["attribution_model"] | null
          clawback_on_chargeback?: boolean | null
          clawback_on_refund?: boolean | null
          commission_type?: Database["public"]["Enums"]["commission_type"]
          commission_value?: number
          cookie_duration_days?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          lane?: Database["public"]["Enums"]["partner_lane"] | null
          max_commission_cents?: number | null
          min_order_cents?: number | null
          min_subscription_months?: number | null
          name: string
          offer_type?: string
          priority?: number | null
          qualifying_action?:
            | Database["public"]["Enums"]["qualifying_action"]
            | null
          recurring_duration_months?: number | null
          refund_hold_days?: number | null
          tier?: Database["public"]["Enums"]["partner_tier"] | null
          updated_at?: string
        }
        Update: {
          attribution?: Database["public"]["Enums"]["attribution_model"] | null
          clawback_on_chargeback?: boolean | null
          clawback_on_refund?: boolean | null
          commission_type?: Database["public"]["Enums"]["commission_type"]
          commission_value?: number
          cookie_duration_days?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          lane?: Database["public"]["Enums"]["partner_lane"] | null
          max_commission_cents?: number | null
          min_order_cents?: number | null
          min_subscription_months?: number | null
          name?: string
          offer_type?: string
          priority?: number | null
          qualifying_action?:
            | Database["public"]["Enums"]["qualifying_action"]
            | null
          recurring_duration_months?: number | null
          refund_hold_days?: number | null
          tier?: Database["public"]["Enums"]["partner_tier"] | null
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_conversions: {
        Row: {
          affiliate_id: string
          approved_at: string | null
          approved_by: string | null
          attribution_model:
            | Database["public"]["Enums"]["attribution_model"]
            | null
          clawback_reason: string | null
          click_id: string | null
          commission_cents: number
          commission_pct: number
          commission_rule_id: string | null
          converted_at: string
          coupon_code: string | null
          customer_email: string
          customer_retained: boolean | null
          fraud_flagged: boolean | null
          fraud_review_notes: string | null
          funnel_id: string | null
          id: string
          is_clawed_back: boolean | null
          is_recurring: boolean | null
          partner_code: string | null
          product_name: string
          product_type: string
          qualifying_action:
            | Database["public"]["Enums"]["qualifying_action"]
            | null
          recurring_month: number | null
          refund_hold_until: string | null
          sale_amount_cents: number
          status: string
          stripe_payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          approved_at?: string | null
          approved_by?: string | null
          attribution_model?:
            | Database["public"]["Enums"]["attribution_model"]
            | null
          clawback_reason?: string | null
          click_id?: string | null
          commission_cents?: number
          commission_pct: number
          commission_rule_id?: string | null
          converted_at?: string
          coupon_code?: string | null
          customer_email: string
          customer_retained?: boolean | null
          fraud_flagged?: boolean | null
          fraud_review_notes?: string | null
          funnel_id?: string | null
          id?: string
          is_clawed_back?: boolean | null
          is_recurring?: boolean | null
          partner_code?: string | null
          product_name: string
          product_type?: string
          qualifying_action?:
            | Database["public"]["Enums"]["qualifying_action"]
            | null
          recurring_month?: number | null
          refund_hold_until?: string | null
          sale_amount_cents?: number
          status?: string
          stripe_payment_id?: string | null
        }
        Update: {
          affiliate_id?: string
          approved_at?: string | null
          approved_by?: string | null
          attribution_model?:
            | Database["public"]["Enums"]["attribution_model"]
            | null
          clawback_reason?: string | null
          click_id?: string | null
          commission_cents?: number
          commission_pct?: number
          commission_rule_id?: string | null
          converted_at?: string
          coupon_code?: string | null
          customer_email?: string
          customer_retained?: boolean | null
          fraud_flagged?: boolean | null
          fraud_review_notes?: string | null
          funnel_id?: string | null
          id?: string
          is_clawed_back?: boolean | null
          is_recurring?: boolean | null
          partner_code?: string | null
          product_name?: string
          product_type?: string
          qualifying_action?:
            | Database["public"]["Enums"]["qualifying_action"]
            | null
          recurring_month?: number | null
          refund_hold_until?: string | null
          sale_amount_cents?: number
          status?: string
          stripe_payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_conversions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_conversions_click_id_fkey"
            columns: ["click_id"]
            isOneToOne: false
            referencedRelation: "affiliate_clicks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_conversions_commission_rule_id_fkey"
            columns: ["commission_rule_id"]
            isOneToOne: false
            referencedRelation: "affiliate_commission_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_conversions_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_payout_config: {
        Row: {
          auto_dormancy_enabled: boolean | null
          chargeback_clawback_enabled: boolean | null
          created_at: string
          default_attribution:
            | Database["public"]["Enums"]["attribution_model"]
            | null
          default_cookie_duration_days: number | null
          default_payout_frequency:
            | Database["public"]["Enums"]["payout_frequency"]
            | null
          default_refund_hold_days: number | null
          dormancy_threshold_days: number | null
          fraud_auto_hold_enabled: boolean | null
          id: string
          max_clawback_window_days: number | null
          min_payout_threshold_cents: number | null
          payout_currency: string | null
          require_payout_approval: boolean | null
          require_w9_before_payout: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_dormancy_enabled?: boolean | null
          chargeback_clawback_enabled?: boolean | null
          created_at?: string
          default_attribution?:
            | Database["public"]["Enums"]["attribution_model"]
            | null
          default_cookie_duration_days?: number | null
          default_payout_frequency?:
            | Database["public"]["Enums"]["payout_frequency"]
            | null
          default_refund_hold_days?: number | null
          dormancy_threshold_days?: number | null
          fraud_auto_hold_enabled?: boolean | null
          id?: string
          max_clawback_window_days?: number | null
          min_payout_threshold_cents?: number | null
          payout_currency?: string | null
          require_payout_approval?: boolean | null
          require_w9_before_payout?: boolean | null
          updated_at?: string
        }
        Update: {
          auto_dormancy_enabled?: boolean | null
          chargeback_clawback_enabled?: boolean | null
          created_at?: string
          default_attribution?:
            | Database["public"]["Enums"]["attribution_model"]
            | null
          default_cookie_duration_days?: number | null
          default_payout_frequency?:
            | Database["public"]["Enums"]["payout_frequency"]
            | null
          default_refund_hold_days?: number | null
          dormancy_threshold_days?: number | null
          fraud_auto_hold_enabled?: boolean | null
          id?: string
          max_clawback_window_days?: number | null
          min_payout_threshold_cents?: number | null
          payout_currency?: string | null
          require_payout_approval?: boolean | null
          require_w9_before_payout?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_payouts: {
        Row: {
          affiliate_id: string
          amount_cents: number
          created_at: string
          id: string
          notes: string | null
          paid_at: string | null
          period_end: string | null
          period_start: string | null
          status: string
          stripe_transfer_id: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount_cents: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          period_end?: string | null
          period_start?: string | null
          status?: string
          stripe_transfer_id?: string | null
        }
        Update: {
          affiliate_id?: string
          amount_cents?: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          period_end?: string | null
          period_start?: string | null
          status?: string
          stripe_transfer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_performance_snapshots: {
        Row: {
          affiliate_id: string
          conversion_rate: number | null
          created_at: string
          current_tier: Database["public"]["Enums"]["partner_tier"] | null
          id: string
          snapshot_date: string
          total_clicks: number | null
          total_qualified_appointments: number | null
          total_revenue_cents: number | null
          total_sales: number | null
          trailing_30d_revenue_cents: number | null
          trailing_30d_sales: number | null
          trailing_60d_revenue_cents: number | null
          trailing_60d_sales: number | null
          trailing_90d_revenue_cents: number | null
          trailing_90d_sales: number | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          conversion_rate?: number | null
          created_at?: string
          current_tier?: Database["public"]["Enums"]["partner_tier"] | null
          id?: string
          snapshot_date?: string
          total_clicks?: number | null
          total_qualified_appointments?: number | null
          total_revenue_cents?: number | null
          total_sales?: number | null
          trailing_30d_revenue_cents?: number | null
          trailing_30d_sales?: number | null
          trailing_60d_revenue_cents?: number | null
          trailing_60d_sales?: number | null
          trailing_90d_revenue_cents?: number | null
          trailing_90d_sales?: number | null
        }
        Update: {
          affiliate_id?: string
          conversion_rate?: number | null
          created_at?: string
          current_tier?: Database["public"]["Enums"]["partner_tier"] | null
          id?: string
          snapshot_date?: string
          total_clicks?: number | null
          total_qualified_appointments?: number | null
          total_revenue_cents?: number | null
          total_sales?: number | null
          trailing_30d_revenue_cents?: number | null
          trailing_30d_sales?: number | null
          trailing_60d_revenue_cents?: number | null
          trailing_60d_sales?: number | null
          trailing_90d_revenue_cents?: number | null
          trailing_90d_sales?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_performance_snapshots_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_tier_rules: {
        Row: {
          bonus_eligible: boolean | null
          commission_bonus_pct: number | null
          created_at: string
          description: string | null
          exclusive_campaigns: boolean | null
          id: string
          is_active: boolean | null
          is_manual_only: boolean | null
          lane: Database["public"]["Enums"]["partner_lane"] | null
          min_qualified_appointments: number | null
          min_recurring_retention_months: number | null
          min_revenue_cents: number | null
          min_sales: number | null
          payout_frequency:
            | Database["public"]["Enums"]["payout_frequency"]
            | null
          performance_window_days: number | null
          support_priority: string | null
          tier: Database["public"]["Enums"]["partner_tier"]
          training_access_level: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bonus_eligible?: boolean | null
          commission_bonus_pct?: number | null
          created_at?: string
          description?: string | null
          exclusive_campaigns?: boolean | null
          id?: string
          is_active?: boolean | null
          is_manual_only?: boolean | null
          lane?: Database["public"]["Enums"]["partner_lane"] | null
          min_qualified_appointments?: number | null
          min_recurring_retention_months?: number | null
          min_revenue_cents?: number | null
          min_sales?: number | null
          payout_frequency?:
            | Database["public"]["Enums"]["payout_frequency"]
            | null
          performance_window_days?: number | null
          support_priority?: string | null
          tier: Database["public"]["Enums"]["partner_tier"]
          training_access_level?: string | null
          updated_at?: string
        }
        Update: {
          bonus_eligible?: boolean | null
          commission_bonus_pct?: number | null
          created_at?: string
          description?: string | null
          exclusive_campaigns?: boolean | null
          id?: string
          is_active?: boolean | null
          is_manual_only?: boolean | null
          lane?: Database["public"]["Enums"]["partner_lane"] | null
          min_qualified_appointments?: number | null
          min_recurring_retention_months?: number | null
          min_revenue_cents?: number | null
          min_sales?: number | null
          payout_frequency?:
            | Database["public"]["Enums"]["payout_frequency"]
            | null
          performance_window_days?: number | null
          support_priority?: string | null
          tier?: Database["public"]["Enums"]["partner_tier"]
          training_access_level?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          admin_score: number | null
          affiliate_code: string
          agreed_to_claims_policy: boolean | null
          agreed_to_disclosure: boolean | null
          agreed_to_prohibited_methods: boolean | null
          agreed_to_terms: boolean | null
          application_id: string | null
          bio: string | null
          commission_tier: string | null
          company_name: string | null
          country: string | null
          created_at: string
          custom_commission_pct: number | null
          dormant_since: string | null
          email: string
          first_name: string | null
          fraud_flag: boolean | null
          fraud_notes: string | null
          id: string
          internal_notes: string | null
          internal_tags: string[] | null
          is_dormant: boolean | null
          lane: Database["public"]["Enums"]["partner_lane"] | null
          last_active_at: string | null
          last_name: string | null
          name: string
          notify_in_app: boolean | null
          notify_via_email: boolean | null
          payment_method_preference: string | null
          payout_hold: boolean | null
          payout_hold_reason: string | null
          phone: string | null
          social_links: Json | null
          status: string
          stripe_connect_id: string | null
          stripe_onboarding_complete: boolean | null
          tax_status: string | null
          terms_agreed_at: string | null
          tier: Database["public"]["Enums"]["partner_tier"] | null
          tier_promoted_at: string | null
          timezone: string | null
          total_clicks: number | null
          total_conversions: number | null
          total_earned_cents: number | null
          total_paid_cents: number | null
          total_qualified_appointments: number | null
          trailing_30d_revenue_cents: number | null
          trailing_60d_revenue_cents: number | null
          trailing_90d_revenue_cents: number | null
          updated_at: string
          user_id: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          admin_score?: number | null
          affiliate_code?: string
          agreed_to_claims_policy?: boolean | null
          agreed_to_disclosure?: boolean | null
          agreed_to_prohibited_methods?: boolean | null
          agreed_to_terms?: boolean | null
          application_id?: string | null
          bio?: string | null
          commission_tier?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          custom_commission_pct?: number | null
          dormant_since?: string | null
          email: string
          first_name?: string | null
          fraud_flag?: boolean | null
          fraud_notes?: string | null
          id?: string
          internal_notes?: string | null
          internal_tags?: string[] | null
          is_dormant?: boolean | null
          lane?: Database["public"]["Enums"]["partner_lane"] | null
          last_active_at?: string | null
          last_name?: string | null
          name: string
          notify_in_app?: boolean | null
          notify_via_email?: boolean | null
          payment_method_preference?: string | null
          payout_hold?: boolean | null
          payout_hold_reason?: string | null
          phone?: string | null
          social_links?: Json | null
          status?: string
          stripe_connect_id?: string | null
          stripe_onboarding_complete?: boolean | null
          tax_status?: string | null
          terms_agreed_at?: string | null
          tier?: Database["public"]["Enums"]["partner_tier"] | null
          tier_promoted_at?: string | null
          timezone?: string | null
          total_clicks?: number | null
          total_conversions?: number | null
          total_earned_cents?: number | null
          total_paid_cents?: number | null
          total_qualified_appointments?: number | null
          trailing_30d_revenue_cents?: number | null
          trailing_60d_revenue_cents?: number | null
          trailing_90d_revenue_cents?: number | null
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Update: {
          admin_score?: number | null
          affiliate_code?: string
          agreed_to_claims_policy?: boolean | null
          agreed_to_disclosure?: boolean | null
          agreed_to_prohibited_methods?: boolean | null
          agreed_to_terms?: boolean | null
          application_id?: string | null
          bio?: string | null
          commission_tier?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string
          custom_commission_pct?: number | null
          dormant_since?: string | null
          email?: string
          first_name?: string | null
          fraud_flag?: boolean | null
          fraud_notes?: string | null
          id?: string
          internal_notes?: string | null
          internal_tags?: string[] | null
          is_dormant?: boolean | null
          lane?: Database["public"]["Enums"]["partner_lane"] | null
          last_active_at?: string | null
          last_name?: string | null
          name?: string
          notify_in_app?: boolean | null
          notify_via_email?: boolean | null
          payment_method_preference?: string | null
          payout_hold?: boolean | null
          payout_hold_reason?: string | null
          phone?: string | null
          social_links?: Json | null
          status?: string
          stripe_connect_id?: string | null
          stripe_onboarding_complete?: boolean | null
          tax_status?: string | null
          terms_agreed_at?: string | null
          tier?: Database["public"]["Enums"]["partner_tier"] | null
          tier_promoted_at?: string | null
          timezone?: string | null
          total_clicks?: number | null
          total_conversions?: number | null
          total_earned_cents?: number | null
          total_paid_cents?: number | null
          total_qualified_appointments?: number | null
          trailing_30d_revenue_cents?: number | null
          trailing_60d_revenue_cents?: number | null
          trailing_90d_revenue_cents?: number | null
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      agreement_templates: {
        Row: {
          category: string
          content: string
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      agreements: {
        Row: {
          client_id: string | null
          content: string
          created_at: string
          demo_audio_url: string | null
          demo_date: string | null
          id: string
          notes: string | null
          sent_at: string | null
          share_token: string
          signature_data_url: string | null
          signed_at: string | null
          signer_ip: string | null
          signer_name: string | null
          status: string
          template_id: string | null
          title: string
          tts_overview: string | null
          updated_at: string
          user_id: string
          valid_until: string | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          content?: string
          created_at?: string
          demo_audio_url?: string | null
          demo_date?: string | null
          id?: string
          notes?: string | null
          sent_at?: string | null
          share_token?: string
          signature_data_url?: string | null
          signed_at?: string | null
          signer_ip?: string | null
          signer_name?: string | null
          status?: string
          template_id?: string | null
          title: string
          tts_overview?: string | null
          updated_at?: string
          user_id: string
          valid_until?: string | null
          viewed_at?: string | null
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string
          demo_audio_url?: string | null
          demo_date?: string | null
          id?: string
          notes?: string | null
          sent_at?: string | null
          share_token?: string
          signature_data_url?: string | null
          signed_at?: string | null
          signer_ip?: string | null
          signer_name?: string | null
          status?: string
          template_id?: string | null
          title?: string
          tts_overview?: string | null
          updated_at?: string
          user_id?: string
          valid_until?: string | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agreements_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agreements_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "agreement_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          accent_color: string
          agent_name: string
          approval_notes: string
          avoid_tasks: string[]
          best_tasks: string[]
          created_at: string
          default_prompt: string
          icon: string
          id: string
          role: string
          slug: string
          sort_order: number
          tool_name: string
          updated_at: string
          workspace_tags: string[]
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          agent_name: string
          approval_notes?: string
          avoid_tasks?: string[]
          best_tasks?: string[]
          created_at?: string
          default_prompt?: string
          icon?: string
          id?: string
          role: string
          slug: string
          sort_order?: number
          tool_name: string
          updated_at?: string
          workspace_tags?: string[]
        }
        Update: {
          accent_color?: string
          agent_name?: string
          approval_notes?: string
          avoid_tasks?: string[]
          best_tasks?: string[]
          created_at?: string
          default_prompt?: string
          icon?: string
          id?: string
          role?: string
          slug?: string
          sort_order?: number
          tool_name?: string
          updated_at?: string
          workspace_tags?: string[]
        }
        Relationships: []
      }
      ai_content_tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          input_data: Json | null
          output_data: Json | null
          related_post_id: string | null
          status: string
          task_type: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_data?: Json | null
          output_data?: Json | null
          related_post_id?: string | null
          status?: string
          task_type: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_data?: Json | null
          output_data?: Json | null
          related_post_id?: string | null
          status?: string
          task_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_content_tasks_related_post_id_fkey"
            columns: ["related_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_prompts: {
        Row: {
          approval_level: Database["public"]["Enums"]["ai_approval_level"]
          created_at: string
          id: string
          notes: string | null
          output_format: string | null
          prompt_text: string
          title: string
          tool: string
          updated_at: string
          workspace: string | null
        }
        ComputedFields: never
        Insert: {
          approval_level?: Database["public"]["Enums"]["ai_approval_level"]
          created_at?: string
          id?: string
          notes?: string | null
          output_format?: string | null
          prompt_text: string
          title: string
          tool: string
          updated_at?: string
          workspace?: string | null
        }
        Update: {
          approval_level?: Database["public"]["Enums"]["ai_approval_level"]
          created_at?: string
          id?: string
          notes?: string | null
          output_format?: string | null
          prompt_text?: string
          title?: string
          tool?: string
          updated_at?: string
          workspace?: string | null
        }
        Relationships: []
      }
      ai_provider_settings: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          last_error: string | null
          last_status: string
          last_tested_at: string | null
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          last_error?: string | null
          last_status?: string
          last_tested_at?: string | null
          provider: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          last_error?: string | null
          last_status?: string
          last_tested_at?: string | null
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_response_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          function_name: string
          hit_count: number
          id: string
          model: string | null
          response: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          expires_at?: string
          function_name: string
          hit_count?: number
          id?: string
          model?: string | null
          response: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          function_name?: string
          hit_count?: number
          id?: string
          model?: string | null
          response?: NonNullable<Json>
        }
        Relationships: []
      }
      ai_review_checklists: {
        Row: {
          approval_level: Database["public"]["Enums"]["ai_approval_level"]
          asset_name: string
          checklist_items: NonNullable<Json>
          created_at: string
          final_status: string
          id: string
          review_date: string | null
          reviewed_by: string | null
          updated_at: string
          user_id: string
          workspace: string | null
        }
        ComputedFields: never
        Insert: {
          approval_level?: Database["public"]["Enums"]["ai_approval_level"]
          asset_name: string
          checklist_items?: NonNullable<Json>
          created_at?: string
          final_status?: string
          id?: string
          review_date?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id: string
          workspace?: string | null
        }
        Update: {
          approval_level?: Database["public"]["Enums"]["ai_approval_level"]
          asset_name?: string
          checklist_items?: NonNullable<Json>
          created_at?: string
          final_status?: string
          id?: string
          review_date?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id?: string
          workspace?: string | null
        }
        Relationships: []
      }
      ai_tasks: {
        Row: {
          approval_level: Database["public"]["Enums"]["ai_approval_level"]
          created_at: string
          description: string | null
          due_date: string | null
          final_review_completed: boolean
          id: string
          notes: string | null
          recommended_agent: string | null
          secondary_agent: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
          workspace: string | null
        }
        ComputedFields: never
        Insert: {
          approval_level?: Database["public"]["Enums"]["ai_approval_level"]
          created_at?: string
          description?: string | null
          due_date?: string | null
          final_review_completed?: boolean
          id?: string
          notes?: string | null
          recommended_agent?: string | null
          secondary_agent?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
          workspace?: string | null
        }
        Update: {
          approval_level?: Database["public"]["Enums"]["ai_approval_level"]
          created_at?: string
          description?: string | null
          due_date?: string | null
          final_review_completed?: boolean
          id?: string
          notes?: string | null
          recommended_agent?: string | null
          secondary_agent?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
          workspace?: string | null
        }
        Relationships: []
      }
      ai_toolbox_links: {
        Row: {
          created_at: string | null
          description: string | null
          icon_emoji: string | null
          id: string
          name: string
          sort_order: number | null
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          icon_emoji?: string | null
          id?: string
          name: string
          sort_order?: number | null
          url: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon_emoji?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage_log: {
        Row: {
          cache_hit: boolean
          call_count: number
          created_at: string
          function_name: string
          id: string
          model: string | null
          usage_date: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cache_hit?: boolean
          call_count?: number
          created_at?: string
          function_name: string
          id?: string
          model?: string | null
          usage_date?: string
          user_id?: string | null
        }
        Update: {
          cache_hit?: boolean
          call_count?: number
          created_at?: string
          function_name?: string
          id?: string
          model?: string | null
          usage_date?: string
          user_id?: string | null
        }
        Relationships: []
      }
      ai_workflows: {
        Row: {
          approval_points: string[]
          created_at: string
          description: string | null
          id: string
          is_template: boolean
          name: string
          output_assets: string[]
          recommended_agents: string[]
          steps: NonNullable<Json>
          updated_at: string
          user_id: string | null
          workspace: string | null
        }
        ComputedFields: never
        Insert: {
          approval_points?: string[]
          created_at?: string
          description?: string | null
          id?: string
          is_template?: boolean
          name: string
          output_assets?: string[]
          recommended_agents?: string[]
          steps?: NonNullable<Json>
          updated_at?: string
          user_id?: string | null
          workspace?: string | null
        }
        Update: {
          approval_points?: string[]
          created_at?: string
          description?: string | null
          id?: string
          is_template?: boolean
          name?: string
          output_assets?: string[]
          recommended_agents?: string[]
          steps?: NonNullable<Json>
          updated_at?: string
          user_id?: string | null
          workspace?: string | null
        }
        Relationships: []
      }
      ai_workspaces: {
        Row: {
          accent_color: string
          created_at: string
          id: string
          name: string
          purpose: string
          recommended_workflow: NonNullable<Json>
          slug: string
          sort_order: number
          updated_at: string
          warning_text: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          created_at?: string
          id?: string
          name: string
          purpose: string
          recommended_workflow?: NonNullable<Json>
          slug: string
          sort_order?: number
          updated_at?: string
          warning_text?: string | null
        }
        Update: {
          accent_color?: string
          created_at?: string
          id?: string
          name?: string
          purpose?: string
          recommended_workflow?: NonNullable<Json>
          slug?: string
          sort_order?: number
          updated_at?: string
          warning_text?: string | null
        }
        Relationships: []
      }
      app_dev_pool_outbox: {
        Row: {
          amount_usd: number
          created_at: string
          credits_used: number
          id: string
          note: string | null
          posted: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_usd?: number
          created_at?: string
          credits_used?: number
          id?: string
          note?: string | null
          posted?: boolean
          user_id: string
        }
        Update: {
          amount_usd?: number
          created_at?: string
          credits_used?: number
          id?: string
          note?: string | null
          posted?: boolean
          user_id?: string
        }
        Relationships: []
      }
      auction_campaigns: {
        Row: {
          created_at: string
          end_at: string | null
          generated_assets: Json | null
          id: string
          list_size: number | null
          name: string
          notes: string | null
          offer: string | null
          revenue_actual: number | null
          start_at: string | null
          status: string
          target_revenue: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_at?: string | null
          generated_assets?: Json | null
          id?: string
          list_size?: number | null
          name: string
          notes?: string | null
          offer?: string | null
          revenue_actual?: number | null
          start_at?: string | null
          status?: string
          target_revenue?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          end_at?: string | null
          generated_assets?: Json | null
          id?: string
          list_size?: number | null
          name?: string
          notes?: string | null
          offer?: string | null
          revenue_actual?: number | null
          start_at?: string | null
          status?: string
          target_revenue?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      audience_personas: {
        Row: {
          ai_summary: string | null
          aspirations: NonNullable<Json>
          buying_triggers: NonNullable<Json>
          content_consumption: NonNullable<Json>
          created_at: string
          demographics: NonNullable<Json>
          fears: NonNullable<Json>
          id: string
          name: string
          niche: string | null
          offer_type: string | null
          pain_points: NonNullable<Json>
          psychographics: NonNullable<Json>
          search_behavior: NonNullable<Json>
          socialgraphics: NonNullable<Json>
          source_url: string | null
          trusted_sources: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_summary?: string | null
          aspirations?: NonNullable<Json>
          buying_triggers?: NonNullable<Json>
          content_consumption?: NonNullable<Json>
          created_at?: string
          demographics?: NonNullable<Json>
          fears?: NonNullable<Json>
          id?: string
          name: string
          niche?: string | null
          offer_type?: string | null
          pain_points?: NonNullable<Json>
          psychographics?: NonNullable<Json>
          search_behavior?: NonNullable<Json>
          socialgraphics?: NonNullable<Json>
          source_url?: string | null
          trusted_sources?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          aspirations?: NonNullable<Json>
          buying_triggers?: NonNullable<Json>
          content_consumption?: NonNullable<Json>
          created_at?: string
          demographics?: NonNullable<Json>
          fears?: NonNullable<Json>
          id?: string
          name?: string
          niche?: string | null
          offer_type?: string | null
          pain_points?: NonNullable<Json>
          psychographics?: NonNullable<Json>
          search_behavior?: NonNullable<Json>
          socialgraphics?: NonNullable<Json>
          source_url?: string | null
          trusted_sources?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      audio_bookmarks: {
        Row: {
          created_at: string | null
          id: string
          note: string | null
          position_seconds: number | null
          track_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          note?: string | null
          position_seconds?: number | null
          track_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          note?: string | null
          position_seconds?: number | null
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audio_bookmarks_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "audio_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      audio_categories: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      audio_listen_history: {
        Row: {
          completed: boolean | null
          id: string
          last_played_at: string | null
          progress_seconds: number | null
          track_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          id?: string
          last_played_at?: string | null
          progress_seconds?: number | null
          track_id: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          id?: string
          last_played_at?: string | null
          progress_seconds?: number | null
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audio_listen_history_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "audio_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      audio_series: {
        Row: {
          access_tier: string | null
          category_id: string | null
          cover_image_url: string | null
          created_at: string | null
          description: string | null
          id: string
          is_published: boolean | null
          slug: string
          sort_order: number | null
          title: string
          total_duration_seconds: number | null
          track_count: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_tier?: string | null
          category_id?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_published?: boolean | null
          slug: string
          sort_order?: number | null
          title: string
          total_duration_seconds?: number | null
          track_count?: number | null
          updated_at?: string | null
        }
        Update: {
          access_tier?: string | null
          category_id?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_published?: boolean | null
          slug?: string
          sort_order?: number | null
          title?: string
          total_duration_seconds?: number | null
          track_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audio_series_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "audio_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      audio_subscriptions: {
        Row: {
          created_at: string | null
          current_period_end: string | null
          id: string
          status: string | null
          stripe_subscription_id: string | null
          tier: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_period_end?: string | null
          id?: string
          status?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_period_end?: string | null
          id?: string
          status?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      audio_tracks: {
        Row: {
          access_tier: string | null
          audio_url: string | null
          category_id: string | null
          content_type: string | null
          cover_image_url: string | null
          created_at: string | null
          daily_wisdom_date: string | null
          description: string | null
          duration_seconds: number | null
          id: string
          is_daily_wisdom: boolean | null
          is_published: boolean | null
          play_count: number | null
          series_id: string | null
          slug: string
          source_content_id: string | null
          source_content_type: string | null
          title: string
          track_number: number | null
          transcript: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_tier?: string | null
          audio_url?: string | null
          category_id?: string | null
          content_type?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          daily_wisdom_date?: string | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_daily_wisdom?: boolean | null
          is_published?: boolean | null
          play_count?: number | null
          series_id?: string | null
          slug: string
          source_content_id?: string | null
          source_content_type?: string | null
          title: string
          track_number?: number | null
          transcript?: string | null
          updated_at?: string | null
        }
        Update: {
          access_tier?: string | null
          audio_url?: string | null
          category_id?: string | null
          content_type?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          daily_wisdom_date?: string | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_daily_wisdom?: boolean | null
          is_published?: boolean | null
          play_count?: number | null
          series_id?: string | null
          slug?: string
          source_content_id?: string | null
          source_content_type?: string | null
          title?: string
          track_number?: number | null
          transcript?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audio_tracks_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "audio_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audio_tracks_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "audio_series"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          actor_id: string | null
          created_at: string
          event_type: string
          id: string
          metadata_json: Json | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          metadata_json?: Json | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          metadata_json?: Json | null
        }
        Relationships: []
      }
      automation_states: {
        Row: {
          activated_at: string | null
          automation_id: string
          config: Json | null
          created_at: string
          id: string
          is_active: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          automation_id: string
          config?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          activated_at?: string | null
          automation_id?: string
          config?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      automation_workflow_runs: {
        Row: {
          completed_at: string | null
          contact_id: string
          current_node_id: string | null
          history: Json | null
          id: string
          next_action_at: string | null
          started_at: string | null
          status: string | null
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          contact_id: string
          current_node_id?: string | null
          history?: Json | null
          id?: string
          next_action_at?: string | null
          started_at?: string | null
          status?: string | null
          workflow_id: string
        }
        Update: {
          completed_at?: string | null
          contact_id?: string
          current_node_id?: string | null
          history?: Json | null
          id?: string
          next_action_at?: string | null
          started_at?: string | null
          status?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_workflow_runs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "broadcast_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_workflow_runs_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "automation_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_workflows: {
        Row: {
          created_at: string | null
          description: string | null
          edges: Json | null
          id: string
          is_active: boolean | null
          name: string
          nodes: Json | null
          stats: Json | null
          trigger_config: Json | null
          trigger_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          edges?: Json | null
          id?: string
          is_active?: boolean | null
          name: string
          nodes?: Json | null
          stats?: Json | null
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          edges?: Json | null
          id?: string
          is_active?: boolean | null
          name?: string
          nodes?: Json | null
          stats?: Json | null
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      availability_overrides: {
        Row: {
          created_at: string
          end_time: string | null
          host_id: string
          id: string
          is_blocked: boolean
          override_date: string
          start_time: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time?: string | null
          host_id: string
          id?: string
          is_blocked?: boolean
          override_date: string
          start_time?: string | null
        }
        Update: {
          created_at?: string
          end_time?: string | null
          host_id?: string
          id?: string
          is_blocked?: boolean
          override_date?: string
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "availability_overrides_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_overrides_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_rules: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          host_id: string
          id: string
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          host_id: string
          id?: string
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          host_id?: string
          id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_rules_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_rules_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      baby_podcast_episodes: {
        Row: {
          aspect_ratio: string | null
          audio_track_id: string | null
          audio_url: string | null
          baby_image_url: string | null
          created_at: string
          distribution_status: Json | null
          duration_seconds: number | null
          hedra_generation_id: string | null
          hedra_status: string | null
          hook_text: string | null
          id: string
          likes_count: number | null
          notes: string | null
          published_platforms: string[] | null
          script: string | null
          shares_count: number | null
          status: string
          thumbnail_url: string | null
          title: string
          topic: string | null
          updated_at: string
          video_url: string | null
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: string | null
          audio_track_id?: string | null
          audio_url?: string | null
          baby_image_url?: string | null
          created_at?: string
          distribution_status?: Json | null
          duration_seconds?: number | null
          hedra_generation_id?: string | null
          hedra_status?: string | null
          hook_text?: string | null
          id?: string
          likes_count?: number | null
          notes?: string | null
          published_platforms?: string[] | null
          script?: string | null
          shares_count?: number | null
          status?: string
          thumbnail_url?: string | null
          title: string
          topic?: string | null
          updated_at?: string
          video_url?: string | null
          views_count?: number | null
        }
        Update: {
          aspect_ratio?: string | null
          audio_track_id?: string | null
          audio_url?: string | null
          baby_image_url?: string | null
          created_at?: string
          distribution_status?: Json | null
          duration_seconds?: number | null
          hedra_generation_id?: string | null
          hedra_status?: string | null
          hook_text?: string | null
          id?: string
          likes_count?: number | null
          notes?: string | null
          published_platforms?: string[] | null
          script?: string | null
          shares_count?: number | null
          status?: string
          thumbnail_url?: string | null
          title?: string
          topic?: string | null
          updated_at?: string
          video_url?: string | null
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "baby_podcast_episodes_audio_track_id_fkey"
            columns: ["audio_track_id"]
            isOneToOne: false
            referencedRelation: "audio_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      backlink_submissions: {
        Row: {
          assigned_to: string | null
          created_at: string
          follow_up_date: string | null
          id: string
          live_url: string | null
          notes: string | null
          outreach_date: string | null
          pitch_body: string | null
          response_received: boolean | null
          status: string
          submitted_at: string | null
          target_id: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          created_at?: string
          follow_up_date?: string | null
          id?: string
          live_url?: string | null
          notes?: string | null
          outreach_date?: string | null
          pitch_body?: string | null
          response_received?: boolean | null
          status?: string
          submitted_at?: string | null
          target_id: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          follow_up_date?: string | null
          id?: string
          live_url?: string | null
          notes?: string | null
          outreach_date?: string | null
          pitch_body?: string | null
          response_received?: boolean | null
          status?: string
          submitted_at?: string | null
          target_id?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "backlink_submissions_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "backlink_targets"
            referencedColumns: ["id"]
          },
        ]
      }
      backlink_targets: {
        Row: {
          active: boolean | null
          category: string
          contact_email: string | null
          created_at: string
          domain_authority: number | null
          id: string
          name: string
          notes: string | null
          outreach_type: string
          requires_approval: boolean | null
          submission_url: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          category?: string
          contact_email?: string | null
          created_at?: string
          domain_authority?: number | null
          id?: string
          name: string
          notes?: string | null
          outreach_type?: string
          requires_approval?: boolean | null
          submission_url?: string | null
          url: string
        }
        Update: {
          active?: boolean | null
          category?: string
          contact_email?: string | null
          created_at?: string
          domain_authority?: number | null
          id?: string
          name?: string
          notes?: string | null
          outreach_type?: string
          requires_approval?: boolean | null
          submission_url?: string | null
          url?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          auto_publish: boolean
          category: string
          content: string
          content_plan_id: string | null
          created_at: string
          eeat_score: number | null
          email_summary: string | null
          engagement_score: number | null
          excerpt: string | null
          id: string
          image_url: string | null
          published_at: string | null
          readability_score: number | null
          scheduled_for: string | null
          seo_description: string | null
          seo_score: number | null
          seo_title: string | null
          slug: string
          social_caption: string | null
          status: string
          syndicated_to: string[] | null
          target_keyword: string | null
          title: string
          updated_at: string
          virality_score: number | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          auto_publish?: boolean
          category?: string
          content: string
          content_plan_id?: string | null
          created_at?: string
          eeat_score?: number | null
          email_summary?: string | null
          engagement_score?: number | null
          excerpt?: string | null
          id?: string
          image_url?: string | null
          published_at?: string | null
          readability_score?: number | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_score?: number | null
          seo_title?: string | null
          slug: string
          social_caption?: string | null
          status?: string
          syndicated_to?: string[] | null
          target_keyword?: string | null
          title: string
          updated_at?: string
          virality_score?: number | null
          word_count?: number | null
        }
        Update: {
          auto_publish?: boolean
          category?: string
          content?: string
          content_plan_id?: string | null
          created_at?: string
          eeat_score?: number | null
          email_summary?: string | null
          engagement_score?: number | null
          excerpt?: string | null
          id?: string
          image_url?: string | null
          published_at?: string | null
          readability_score?: number | null
          scheduled_for?: string | null
          seo_description?: string | null
          seo_score?: number | null
          seo_title?: string | null
          slug?: string
          social_caption?: string | null
          status?: string
          syndicated_to?: string[] | null
          target_keyword?: string | null
          title?: string
          updated_at?: string
          virality_score?: number | null
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_content_plan_id_fkey"
            columns: ["content_plan_id"]
            isOneToOne: false
            referencedRelation: "content_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      book_preorders: {
        Row: {
          created_at: string
          email: string
          format: string
          full_name: string
          id: string
          note: string | null
          quantity: number
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          format?: string
          full_name: string
          id?: string
          note?: string | null
          quantity?: number
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          format?: string
          full_name?: string
          id?: string
          note?: string | null
          quantity?: number
          source?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          cancel_token: string
          created_at: string
          custom_answers: NonNullable<Json>
          end_at: string
          event_type_id: string
          google_event_id: string | null
          guest_email: string
          guest_name: string
          guest_phone: string | null
          guest_timezone: string
          host_id: string
          id: string
          meet_url: string | null
          notes: string | null
          outlook_event_id: string | null
          reminder_1h_sent: boolean
          reminder_24h_sent: boolean
          reschedule_token: string
          start_at: string
          status: string
          stripe_session_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_token?: string
          created_at?: string
          custom_answers?: NonNullable<Json>
          end_at: string
          event_type_id: string
          google_event_id?: string | null
          guest_email: string
          guest_name: string
          guest_phone?: string | null
          guest_timezone?: string
          host_id: string
          id?: string
          meet_url?: string | null
          notes?: string | null
          outlook_event_id?: string | null
          reminder_1h_sent?: boolean
          reminder_24h_sent?: boolean
          reschedule_token?: string
          start_at: string
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
        }
        Update: {
          cancel_token?: string
          created_at?: string
          custom_answers?: NonNullable<Json>
          end_at?: string
          event_type_id?: string
          google_event_id?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string | null
          guest_timezone?: string
          host_id?: string
          id?: string
          meet_url?: string | null
          notes?: string | null
          outlook_event_id?: string | null
          reminder_1h_sent?: boolean
          reminder_24h_sent?: boolean
          reschedule_token?: string
          start_at?: string
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_event_type_id_fkey"
            columns: ["event_type_id"]
            isOneToOne: false
            referencedRelation: "event_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_activity_log: {
        Row: {
          activity_type: string
          actor_id: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          opportunity_id: string
          summary: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          opportunity_id: string
          summary: string
          user_id: string
        }
        Update: {
          activity_type?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          opportunity_id?: string
          summary?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bopa_activity_log_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "bopa_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_brand_lanes: {
        Row: {
          color: string
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
          user_id?: string
        }
        Relationships: []
      }
      bopa_offers: {
        Row: {
          brand_lane_id: string | null
          created_at: string
          description: string | null
          id: string
          link: string | null
          name: string
          offer_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand_lane_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          link?: string | null
          name: string
          offer_type?: string
          user_id: string
        }
        Update: {
          brand_lane_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          link?: string | null
          name?: string
          offer_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bopa_offers_brand_lane_id_fkey"
            columns: ["brand_lane_id"]
            isOneToOne: false
            referencedRelation: "bopa_brand_lanes"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_opportunities: {
        Row: {
          audience_description: string | null
          audience_size: number | null
          auto_sync_on_convert: boolean
          booked_date: string | null
          brand_lane_ids: string[] | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          date_contacted: string | null
          external_ids: Json | null
          follow_up_date: string | null
          id: string
          is_warm: boolean | null
          location: string | null
          name: string
          niche: string | null
          notes: string | null
          outcome: string | null
          platform_type: string
          stage: string
          synced_at: string | null
          synced_client_id: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          audience_description?: string | null
          audience_size?: number | null
          auto_sync_on_convert?: boolean
          booked_date?: string | null
          brand_lane_ids?: string[] | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          date_contacted?: string | null
          external_ids?: Json | null
          follow_up_date?: string | null
          id?: string
          is_warm?: boolean | null
          location?: string | null
          name: string
          niche?: string | null
          notes?: string | null
          outcome?: string | null
          platform_type?: string
          stage?: string
          synced_at?: string | null
          synced_client_id?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          audience_description?: string | null
          audience_size?: number | null
          auto_sync_on_convert?: boolean
          booked_date?: string | null
          brand_lane_ids?: string[] | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          date_contacted?: string | null
          external_ids?: Json | null
          follow_up_date?: string | null
          id?: string
          is_warm?: boolean | null
          location?: string | null
          name?: string
          niche?: string | null
          notes?: string | null
          outcome?: string | null
          platform_type?: string
          stage?: string
          synced_at?: string | null
          synced_client_id?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bopa_opportunities_synced_client_id_fkey"
            columns: ["synced_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_outreach_drafts: {
        Row: {
          brand_lane_id: string | null
          content: string
          created_at: string
          draft_type: string
          id: string
          opportunity_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand_lane_id?: string | null
          content: string
          created_at?: string
          draft_type: string
          id?: string
          opportunity_id?: string | null
          user_id: string
        }
        Update: {
          brand_lane_id?: string | null
          content?: string
          created_at?: string
          draft_type?: string
          id?: string
          opportunity_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bopa_outreach_drafts_brand_lane_id_fkey"
            columns: ["brand_lane_id"]
            isOneToOne: false
            referencedRelation: "bopa_brand_lanes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bopa_outreach_drafts_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "bopa_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_pitches: {
        Row: {
          channel: string
          created_at: string
          id: string
          message: string | null
          opportunity_id: string
          outcome: string | null
          responded_at: string | null
          response: string | null
          sent_at: string | null
          subject: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          id?: string
          message?: string | null
          opportunity_id: string
          outcome?: string | null
          responded_at?: string | null
          response?: string | null
          sent_at?: string | null
          subject?: string | null
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          message?: string | null
          opportunity_id?: string
          outcome?: string | null
          responded_at?: string | null
          response?: string | null
          sent_at?: string | null
          subject?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bopa_pitches_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "bopa_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_results: {
        Row: {
          appearance_date: string | null
          appearance_url: string | null
          clients_generated: number | null
          created_at: string
          id: string
          leads_generated: number | null
          notes: string | null
          opportunity_id: string
          revenue_cents: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          appearance_date?: string | null
          appearance_url?: string | null
          clients_generated?: number | null
          created_at?: string
          id?: string
          leads_generated?: number | null
          notes?: string | null
          opportunity_id: string
          revenue_cents?: number | null
          user_id: string
        }
        Update: {
          appearance_date?: string | null
          appearance_url?: string | null
          clients_generated?: number | null
          created_at?: string
          id?: string
          leads_generated?: number | null
          notes?: string | null
          opportunity_id?: string
          revenue_cents?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bopa_results_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "bopa_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      bopa_saved_views: {
        Row: {
          created_at: string
          filters: NonNullable<Json>
          id: string
          is_seeded: boolean | null
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          is_seeded?: boolean | null
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          is_seeded?: boolean | null
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      bopa_scores: {
        Row: {
          accessibility: number
          id: string
          monetization: number
          opportunity_id: string
          relevance: number
          total: number | null
          trust_transfer: number
          updated_at: string
          user_id: string
          visibility: number
        }
        ComputedFields: never
        Insert: {
          accessibility?: number
          id?: string
          monetization?: number
          opportunity_id: string
          relevance?: number
          total?: never
          trust_transfer?: number
          updated_at?: string
          user_id: string
          visibility?: number
        }
        Update: {
          accessibility?: number
          id?: string
          monetization?: number
          opportunity_id?: string
          relevance?: number
          total?: never
          trust_transfer?: number
          updated_at?: string
          user_id?: string
          visibility?: number
        }
        Relationships: [
          {
            foreignKeyName: "bopa_scores_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: true
            referencedRelation: "bopa_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_voice_profiles: {
        Row: {
          audience_description: string | null
          created_at: string
          example_phrases: string[] | null
          id: string
          is_default: boolean
          name: string
          source_samples: NonNullable<Json>
          style_notes: string | null
          tone: string
          updated_at: string
          user_id: string
          vocabulary_preferences: string | null
          voice_card: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          audience_description?: string | null
          created_at?: string
          example_phrases?: string[] | null
          id?: string
          is_default?: boolean
          name: string
          source_samples?: NonNullable<Json>
          style_notes?: string | null
          tone?: string
          updated_at?: string
          user_id: string
          vocabulary_preferences?: string | null
          voice_card?: NonNullable<Json>
        }
        Update: {
          audience_description?: string | null
          created_at?: string
          example_phrases?: string[] | null
          id?: string
          is_default?: boolean
          name?: string
          source_samples?: NonNullable<Json>
          style_notes?: string | null
          tone?: string
          updated_at?: string
          user_id?: string
          vocabulary_preferences?: string | null
          voice_card?: NonNullable<Json>
        }
        Relationships: []
      }
      broadcast_campaigns: {
        Row: {
          brand: string | null
          campaign_type: string
          channels: string[] | null
          created_at: string
          created_by: string | null
          html_body: string
          id: string
          name: string
          scheduled_at: string | null
          segment_filter: Json | null
          sent_at: string | null
          sms_body: string | null
          status: string
          subject: string
          total_clicks: number | null
          total_failed: number | null
          total_opens: number | null
          total_sent: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          campaign_type?: string
          channels?: string[] | null
          created_at?: string
          created_by?: string | null
          html_body: string
          id?: string
          name: string
          scheduled_at?: string | null
          segment_filter?: Json | null
          sent_at?: string | null
          sms_body?: string | null
          status?: string
          subject: string
          total_clicks?: number | null
          total_failed?: number | null
          total_opens?: number | null
          total_sent?: number | null
          updated_at?: string
        }
        Update: {
          brand?: string | null
          campaign_type?: string
          channels?: string[] | null
          created_at?: string
          created_by?: string | null
          html_body?: string
          id?: string
          name?: string
          scheduled_at?: string | null
          segment_filter?: Json | null
          sent_at?: string | null
          sms_body?: string | null
          status?: string
          subject?: string
          total_clicks?: number | null
          total_failed?: number | null
          total_opens?: number | null
          total_sent?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      broadcast_contacts: {
        Row: {
          agency_name: string | null
          created_at: string
          email: string | null
          email_verification_result: Json | null
          email_verification_status: string | null
          email_verified_at: string | null
          engagement_score: number | null
          id: string
          is_unsubscribed: boolean | null
          last_clicked_at: string | null
          last_opened_at: string | null
          metadata_json: Json | null
          name: string | null
          source: string | null
          status: string
          tags: string[] | null
          total_clicks: number | null
          total_opens: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_name?: string | null
          created_at?: string
          email?: string | null
          email_verification_result?: Json | null
          email_verification_status?: string | null
          email_verified_at?: string | null
          engagement_score?: number | null
          id?: string
          is_unsubscribed?: boolean | null
          last_clicked_at?: string | null
          last_opened_at?: string | null
          metadata_json?: Json | null
          name?: string | null
          source?: string | null
          status?: string
          tags?: string[] | null
          total_clicks?: number | null
          total_opens?: number | null
          updated_at?: string
        }
        Update: {
          agency_name?: string | null
          created_at?: string
          email?: string | null
          email_verification_result?: Json | null
          email_verification_status?: string | null
          email_verified_at?: string | null
          engagement_score?: number | null
          id?: string
          is_unsubscribed?: boolean | null
          last_clicked_at?: string | null
          last_opened_at?: string | null
          metadata_json?: Json | null
          name?: string | null
          source?: string | null
          status?: string
          tags?: string[] | null
          total_clicks?: number | null
          total_opens?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      broadcast_enrollments: {
        Row: {
          completed_at: string | null
          contact_id: string
          current_step: number
          enrolled_at: string
          id: string
          next_send_at: string | null
          sequence_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          contact_id: string
          current_step?: number
          enrolled_at?: string
          id?: string
          next_send_at?: string | null
          sequence_id: string
          status?: string
        }
        Update: {
          completed_at?: string | null
          contact_id?: string
          current_step?: number
          enrolled_at?: string
          id?: string
          next_send_at?: string | null
          sequence_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "broadcast_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_preflight_alerts: {
        Row: {
          campaign_id: string | null
          created_at: string
          detail: Json | null
          id: string
          issue: string
          resolved: boolean
          severity: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          detail?: Json | null
          id?: string
          issue: string
          resolved?: boolean
          severity: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          detail?: Json | null
          id?: string
          issue?: string
          resolved?: boolean
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_preflight_alerts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "broadcast_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_sends: {
        Row: {
          attempt_count: number
          campaign_id: string | null
          channel: string | null
          clicks_count: number | null
          contact_id: string | null
          created_at: string
          email: string
          error_message: string | null
          id: string
          next_retry_at: string | null
          opens_count: number | null
          resend_id: string | null
          sent_at: string | null
          sequence_id: string | null
          sms_sid: string | null
          status: string
          step_id: string | null
          subject: string
          tracking_id: string | null
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          campaign_id?: string | null
          channel?: string | null
          clicks_count?: number | null
          contact_id?: string | null
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          next_retry_at?: string | null
          opens_count?: number | null
          resend_id?: string | null
          sent_at?: string | null
          sequence_id?: string | null
          sms_sid?: string | null
          status?: string
          step_id?: string | null
          subject: string
          tracking_id?: string | null
          variant?: string | null
        }
        Update: {
          attempt_count?: number
          campaign_id?: string | null
          channel?: string | null
          clicks_count?: number | null
          contact_id?: string | null
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          next_retry_at?: string | null
          opens_count?: number | null
          resend_id?: string | null
          sent_at?: string | null
          sequence_id?: string | null
          sms_sid?: string | null
          status?: string
          step_id?: string | null
          subject?: string
          tracking_id?: string | null
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "broadcast_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_sends_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "broadcast_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_sends_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sequences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_sends_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sequence_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_sequence_steps: {
        Row: {
          created_at: string
          delay_hours: number
          html_body: string
          id: string
          sequence_id: string
          step_order: number
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_hours?: number
          html_body: string
          id?: string
          sequence_id: string
          step_order?: number
          subject: string
        }
        Update: {
          created_at?: string
          delay_hours?: number
          html_body?: string
          id?: string
          sequence_id?: string
          step_order?: number
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_sequence_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_sequences: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          trigger_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_alerts: {
        Row: {
          alert_type: string
          campaign_id: string | null
          created_at: string
          current_value: number | null
          id: string
          is_dismissed: boolean
          is_read: boolean
          message: string
          threshold_metric: string | null
          threshold_value: number | null
          title: string
          triggered_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_type?: string
          campaign_id?: string | null
          created_at?: string
          current_value?: number | null
          id?: string
          is_dismissed?: boolean
          is_read?: boolean
          message: string
          threshold_metric?: string | null
          threshold_value?: number | null
          title: string
          triggered_at?: string
          user_id: string
        }
        Update: {
          alert_type?: string
          campaign_id?: string | null
          created_at?: string
          current_value?: number | null
          id?: string
          is_dismissed?: boolean
          is_read?: boolean
          message?: string
          threshold_metric?: string | null
          threshold_value?: number | null
          title?: string
          triggered_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campaign_approvals: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          campaign_id: string
          checkpoint: string
          created_at: string
          id: string
          notes: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          campaign_id: string
          checkpoint: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          campaign_id?: string
          checkpoint?: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campaign_hypotheses: {
        Row: {
          campaign_id: string
          challenger_version: string
          completed_at: string | null
          control_version: string
          created_at: string
          hypothesis: string
          id: string
          next_test_recommendation: string | null
          result: string | null
          started_at: string | null
          status: string
          success_metric: string
          success_threshold: string
          test_duration_days: number
          updated_at: string
          user_id: string
          variable_tested: string
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          challenger_version?: string
          completed_at?: string | null
          control_version?: string
          created_at?: string
          hypothesis: string
          id?: string
          next_test_recommendation?: string | null
          result?: string | null
          started_at?: string | null
          status?: string
          success_metric?: string
          success_threshold?: string
          test_duration_days?: number
          updated_at?: string
          user_id: string
          variable_tested: string
          winner?: string | null
        }
        Update: {
          campaign_id?: string
          challenger_version?: string
          completed_at?: string | null
          control_version?: string
          created_at?: string
          hypothesis?: string
          id?: string
          next_test_recommendation?: string | null
          result?: string | null
          started_at?: string | null
          status?: string
          success_metric?: string
          success_threshold?: string
          test_duration_days?: number
          updated_at?: string
          user_id?: string
          variable_tested?: string
          winner?: string | null
        }
        Relationships: []
      }
      campaign_naming_templates: {
        Row: {
          audience: string
          brand: string
          created_at: string
          date_format: string
          generated_name: string | null
          id: string
          objective: string
          offer: string
          platform: string
          separator: string
          template_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          brand?: string
          created_at?: string
          date_format?: string
          generated_name?: string | null
          id?: string
          objective?: string
          offer?: string
          platform?: string
          separator?: string
          template_name: string
          user_id: string
        }
        Update: {
          audience?: string
          brand?: string
          created_at?: string
          date_format?: string
          generated_name?: string | null
          id?: string
          objective?: string
          offer?: string
          platform?: string
          separator?: string
          template_name?: string
          user_id?: string
        }
        Relationships: []
      }
      campaign_simulations: {
        Row: {
          created_at: string
          draft_data: NonNullable<Json>
          grade: string | null
          id: string
          is_completed: boolean
          mode: string
          platform: string
          scenario_id: string | null
          score: number | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft_data?: NonNullable<Json>
          grade?: string | null
          id?: string
          is_completed?: boolean
          mode?: string
          platform?: string
          scenario_id?: string | null
          score?: number | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          draft_data?: NonNullable<Json>
          grade?: string | null
          id?: string
          is_completed?: boolean
          mode?: string
          platform?: string
          scenario_id?: string | null
          score?: number | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          certificate_number: string
          course_id: string
          id: string
          issued_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_number?: string
          course_id: string
          id?: string
          issued_at?: string
          user_id: string
        }
        Update: {
          certificate_number?: string
          course_id?: string
          id?: string
          issued_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      clarity_scores: {
        Row: {
          ai_feedback: string | null
          answers: NonNullable<Json>
          created_at: string
          dimension_scores: NonNullable<Json>
          email: string
          id: string
          name: string | null
          pillar: string | null
          recommendations: NonNullable<Json>
          share_token: string
          tier: string
          total_score: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string | null
          answers?: NonNullable<Json>
          created_at?: string
          dimension_scores?: NonNullable<Json>
          email: string
          id?: string
          name?: string | null
          pillar?: string | null
          recommendations?: NonNullable<Json>
          share_token?: string
          tier?: string
          total_score?: number
          user_id?: string | null
        }
        Update: {
          ai_feedback?: string | null
          answers?: NonNullable<Json>
          created_at?: string
          dimension_scores?: NonNullable<Json>
          email?: string
          id?: string
          name?: string | null
          pillar?: string | null
          recommendations?: NonNullable<Json>
          share_token?: string
          tier?: string
          total_score?: number
          user_id?: string | null
        }
        Relationships: []
      }
      client_activities: {
        Row: {
          activity_type: string
          client_id: string
          created_at: string
          details: string | null
          id: string
          summary: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type?: string
          client_id: string
          created_at?: string
          details?: string | null
          id?: string
          summary: string
          user_id: string
        }
        Update: {
          activity_type?: string
          client_id?: string
          created_at?: string
          details?: string | null
          id?: string
          summary?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_activities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: string | null
          company: string | null
          created_at: string
          default_rate_cents: number | null
          email: string
          id: string
          job_title: string | null
          last_contact_at: string | null
          lead_source: string | null
          lifetime_revenue_cents: number | null
          name: string
          next_followup_at: string | null
          notes: string | null
          onboarding_status: string | null
          phone: string | null
          pipeline_stage: string
          service_type: string | null
          state: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          company?: string | null
          created_at?: string
          default_rate_cents?: number | null
          email: string
          id?: string
          job_title?: string | null
          last_contact_at?: string | null
          lead_source?: string | null
          lifetime_revenue_cents?: number | null
          name: string
          next_followup_at?: string | null
          notes?: string | null
          onboarding_status?: string | null
          phone?: string | null
          pipeline_stage?: string
          service_type?: string | null
          state?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company?: string | null
          created_at?: string
          default_rate_cents?: number | null
          email?: string
          id?: string
          job_title?: string | null
          last_contact_at?: string | null
          lead_source?: string | null
          lifetime_revenue_cents?: number | null
          name?: string
          next_followup_at?: string | null
          notes?: string | null
          onboarding_status?: string | null
          phone?: string | null
          pipeline_stage?: string
          service_type?: string | null
          state?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      communities: {
        Row: {
          color: string | null
          created_at: string
          created_by: string | null
          description: string | null
          icon: string | null
          id: string
          member_count_offset: number
          name: string
          pathway: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          member_count_offset?: number
          name: string
          pathway?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          member_count_offset?: number
          name?: string
          pathway?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      community_members: {
        Row: {
          community_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          community_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          author_id: string
          community_id: string
          content: string
          created_at: string
          id: string
          image_url: string | null
          is_pinned: boolean
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          community_id: string
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_pinned?: boolean
          title?: string | null
          updated_at?: string
        }
        Update: {
          author_id?: string
          community_id?: string
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_pinned?: boolean
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "member_directory"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "community_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "community_posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_documents: {
        Row: {
          created_at: string
          document_type: string
          expiration_date: string | null
          file_url: string | null
          id: string
          issued_date: string | null
          notes: string | null
          renewal_reminder_days: number | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_type?: string
          expiration_date?: string | null
          file_url?: string | null
          id?: string
          issued_date?: string | null
          notes?: string | null
          renewal_reminder_days?: number | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_type?: string
          expiration_date?: string | null
          file_url?: string | null
          id?: string
          issued_date?: string | null
          notes?: string | null
          renewal_reminder_days?: number | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      compliance_scorecard_results: {
        Row: {
          agency_name: string | null
          answers: NonNullable<Json>
          category_scores: NonNullable<Json>
          created_at: string
          email: string
          id: string
          max_score: number
          name: string
          risk_level: string
          role_title: string | null
          total_score: number
        }
        ComputedFields: never
        Insert: {
          agency_name?: string | null
          answers?: NonNullable<Json>
          category_scores?: NonNullable<Json>
          created_at?: string
          email: string
          id?: string
          max_score?: number
          name: string
          risk_level?: string
          role_title?: string | null
          total_score?: number
        }
        Update: {
          agency_name?: string | null
          answers?: NonNullable<Json>
          category_scores?: NonNullable<Json>
          created_at?: string
          email?: string
          id?: string
          max_score?: number
          name?: string
          risk_level?: string
          role_title?: string | null
          total_score?: number
        }
        Relationships: []
      }
      consulting_applications: {
        Row: {
          agency_name: string
          created_at: string
          current_challenges: string | null
          email: string
          employee_count: string | null
          id: string
          investment_readiness: string | null
          monthly_revenue_range: string | null
          name: string
          notes: string | null
          phone: string | null
          scorecard_result_id: string | null
          service_types: string[] | null
          status: string
          updated_at: string
          years_operating: string | null
        }
        ComputedFields: never
        Insert: {
          agency_name: string
          created_at?: string
          current_challenges?: string | null
          email: string
          employee_count?: string | null
          id?: string
          investment_readiness?: string | null
          monthly_revenue_range?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          scorecard_result_id?: string | null
          service_types?: string[] | null
          status?: string
          updated_at?: string
          years_operating?: string | null
        }
        Update: {
          agency_name?: string
          created_at?: string
          current_challenges?: string | null
          email?: string
          employee_count?: string | null
          id?: string
          investment_readiness?: string | null
          monthly_revenue_range?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          scorecard_result_id?: string | null
          service_types?: string[] | null
          status?: string
          updated_at?: string
          years_operating?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulting_applications_scorecard_result_id_fkey"
            columns: ["scorecard_result_id"]
            isOneToOne: false
            referencedRelation: "compliance_scorecard_results"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_address: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_address: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string
        }
        Relationships: []
      }
      content_cadence_tasks: {
        Row: {
          complete_token: string
          completed: boolean
          completed_at: string | null
          created_at: string
          day_of_week: string
          day_order: number
          description: string | null
          feature_key: string
          id: string
          link: string | null
          notes: string | null
          tier: number
          title: string
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          complete_token?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          day_of_week: string
          day_order?: number
          description?: string | null
          feature_key: string
          id?: string
          link?: string | null
          notes?: string | null
          tier?: number
          title: string
          updated_at?: string
          week_start: string
        }
        Update: {
          complete_token?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          day_of_week?: string
          day_order?: number
          description?: string | null
          feature_key?: string
          id?: string
          link?: string | null
          notes?: string | null
          tier?: number
          title?: string
          updated_at?: string
          week_start?: string
        }
        Relationships: []
      }
      content_engagements: {
        Row: {
          content_category: string | null
          content_id: string
          content_title: string | null
          content_type: string
          created_at: string
          duration_seconds: number | null
          email: string | null
          engagement_type: string
          id: string
          metadata_json: Json | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          content_category?: string | null
          content_id: string
          content_title?: string | null
          content_type?: string
          created_at?: string
          duration_seconds?: number | null
          email?: string | null
          engagement_type?: string
          id?: string
          metadata_json?: Json | null
          visitor_id: string
        }
        Update: {
          content_category?: string | null
          content_id?: string
          content_title?: string | null
          content_type?: string
          created_at?: string
          duration_seconds?: number | null
          email?: string | null
          engagement_type?: string
          id?: string
          metadata_json?: Json | null
          visitor_id?: string
        }
        Relationships: []
      }
      content_items: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          tags: string[] | null
          tier: number
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          tags?: string[] | null
          tier?: number
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          tags?: string[] | null
          tier?: number
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_performance: {
        Row: {
          app_downloads: number | null
          avg_position: number | null
          avg_time_on_page_seconds: number | null
          bounce_rate: number | null
          click_through_rate: number | null
          comments: number | null
          content_id: string
          content_type: string
          created_at: string
          date: string
          email_signups: number | null
          funnel_entries: number | null
          id: string
          keyword_position: number | null
          likes: number | null
          pillar: string | null
          platform: string | null
          revenue_cents: number | null
          search_clicks: number | null
          search_impressions: number | null
          shares: number | null
          target_keyword: string | null
          title: string | null
          traffic_source: string | null
          unique_visitors: number | null
          updated_at: string
          views: number | null
        }
        ComputedFields: never
        Insert: {
          app_downloads?: number | null
          avg_position?: number | null
          avg_time_on_page_seconds?: number | null
          bounce_rate?: number | null
          click_through_rate?: number | null
          comments?: number | null
          content_id: string
          content_type?: string
          created_at?: string
          date?: string
          email_signups?: number | null
          funnel_entries?: number | null
          id?: string
          keyword_position?: number | null
          likes?: number | null
          pillar?: string | null
          platform?: string | null
          revenue_cents?: number | null
          search_clicks?: number | null
          search_impressions?: number | null
          shares?: number | null
          target_keyword?: string | null
          title?: string | null
          traffic_source?: string | null
          unique_visitors?: number | null
          updated_at?: string
          views?: number | null
        }
        Update: {
          app_downloads?: number | null
          avg_position?: number | null
          avg_time_on_page_seconds?: number | null
          bounce_rate?: number | null
          click_through_rate?: number | null
          comments?: number | null
          content_id?: string
          content_type?: string
          created_at?: string
          date?: string
          email_signups?: number | null
          funnel_entries?: number | null
          id?: string
          keyword_position?: number | null
          likes?: number | null
          pillar?: string | null
          platform?: string | null
          revenue_cents?: number | null
          search_clicks?: number | null
          search_impressions?: number | null
          shares?: number | null
          target_keyword?: string | null
          title?: string | null
          traffic_source?: string | null
          unique_visitors?: number | null
          updated_at?: string
          views?: number | null
        }
        Relationships: []
      }
      content_plans: {
        Row: {
          created_at: string
          id: string
          plan_items: NonNullable<Json>
          site_analysis: Json | null
          site_url: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          plan_items?: NonNullable<Json>
          site_analysis?: Json | null
          site_url: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          plan_items?: NonNullable<Json>
          site_analysis?: Json | null
          site_url?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_versions: {
        Row: {
          approved_by: string | null
          body: NonNullable<Json>
          content_item_id: string
          created_at: string
          effective_date: string | null
          id: string
          status: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          body?: NonNullable<Json>
          content_item_id: string
          created_at?: string
          effective_date?: string | null
          id?: string
          status?: string
          updated_at?: string
          version?: number
        }
        Update: {
          approved_by?: string | null
          body?: NonNullable<Json>
          content_item_id?: string
          created_at?: string
          effective_date?: string | null
          id?: string
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_content_item_id_fkey"
            columns: ["content_item_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      courage_mission_completions: {
        Row: {
          completed_at: string
          courage_points: number
          id: string
          mission_id: string
          reflection: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          courage_points?: number
          id?: string
          mission_id: string
          reflection?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string
          courage_points?: number
          id?: string
          mission_id?: string
          reflection?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "courage_mission_completions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "courage_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      courage_missions: {
        Row: {
          courage_points: number
          created_at: string
          description: string | null
          difficulty_level: number
          domain: string
          id: string
          is_active: boolean
          reflection_prompt: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          courage_points?: number
          created_at?: string
          description?: string | null
          difficulty_level?: number
          domain?: string
          id?: string
          is_active?: boolean
          reflection_prompt?: string | null
          title: string
        }
        Update: {
          courage_points?: number
          created_at?: string
          description?: string | null
          difficulty_level?: number
          domain?: string
          id?: string
          is_active?: boolean
          reflection_prompt?: string | null
          title?: string
        }
        Relationships: []
      }
      courage_profiles: {
        Row: {
          challenge_completed_at: string | null
          challenge_rejections: number
          challenge_started_at: string | null
          courage_index: number
          created_at: string
          current_streak: number
          id: string
          last_activity_date: string | null
          longest_streak: number
          masks_identified: Json | null
          masks_removed: number | null
          total_journal_entries: number
          total_missions_completed: number
          total_rejections_logged: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_completed_at?: string | null
          challenge_rejections?: number
          challenge_started_at?: string | null
          courage_index?: number
          created_at?: string
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          longest_streak?: number
          masks_identified?: Json | null
          masks_removed?: number | null
          total_journal_entries?: number
          total_missions_completed?: number
          total_rejections_logged?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_completed_at?: string | null
          challenge_rejections?: number
          challenge_started_at?: string | null
          courage_index?: number
          created_at?: string
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          longest_streak?: number
          masks_identified?: Json | null
          masks_removed?: number | null
          total_journal_entries?: number
          total_missions_completed?: number
          total_rejections_logged?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_preview: boolean
          sort_order: number
          title: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          sort_order?: number
          title: string
          video_url?: string | null
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_preview?: boolean
          sort_order?: number
          title?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          module_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          module_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          module_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          pathway: string | null
          slug: string
          sort_order: number
          thumbnail_url: string | null
          tier: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          pathway?: string | null
          slug: string
          sort_order?: number
          thumbnail_url?: string | null
          tier?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          pathway?: string | null
          slug?: string
          sort_order?: number
          thumbnail_url?: string | null
          tier?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      creatify_handoffs: {
        Row: {
          created_at: string
          id: string
          image_urls: string[]
          mode: string
          notes: string | null
          output_url: string | null
          reference_url: string | null
          script: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_urls?: string[]
          mode: string
          notes?: string | null
          output_url?: string | null
          reference_url?: string | null
          script?: string
          status?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_urls?: string[]
          mode?: string
          notes?: string | null
          output_url?: string | null
          reference_url?: string | null
          script?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_disputes: {
        Row: {
          account_name: string
          bureau: string
          created_at: string
          credit_report_id: string | null
          dispute_reason: string
          dispute_type: string
          id: string
          letter_content: string | null
          notes: string | null
          outcome: string | null
          resolved_at: string | null
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          bureau: string
          created_at?: string
          credit_report_id?: string | null
          dispute_reason: string
          dispute_type?: string
          id?: string
          letter_content?: string | null
          notes?: string | null
          outcome?: string | null
          resolved_at?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_name?: string
          bureau?: string
          created_at?: string
          credit_report_id?: string | null
          dispute_reason?: string
          dispute_type?: string
          id?: string
          letter_content?: string | null
          notes?: string | null
          outcome?: string | null
          resolved_at?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_disputes_credit_report_id_fkey"
            columns: ["credit_report_id"]
            isOneToOne: false
            referencedRelation: "credit_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_reports: {
        Row: {
          bureau: string
          created_at: string
          file_url: string | null
          id: string
          negative_items: Json | null
          parsed_data: Json | null
          report_date: string | null
          score: number | null
          status: string
          tradelines: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bureau: string
          created_at?: string
          file_url?: string | null
          id?: string
          negative_items?: Json | null
          parsed_data?: Json | null
          report_date?: string | null
          score?: number | null
          status?: string
          tradelines?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bureau?: string
          created_at?: string
          file_url?: string | null
          id?: string
          negative_items?: Json | null
          parsed_data?: Json | null
          report_date?: string | null
          score?: number | null
          status?: string
          tradelines?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dashboard_cta_settings: {
        Row: {
          assigned_user_ids: string[]
          button_text: string
          description: string
          id: string
          key: string
          title: string
          updated_at: string
          updated_by: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          assigned_user_ids?: string[]
          button_text?: string
          description?: string
          id?: string
          key: string
          title?: string
          updated_at?: string
          updated_by?: string | null
          url?: string
        }
        Update: {
          assigned_user_ids?: string[]
          button_text?: string
          description?: string
          id?: string
          key?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
          url?: string
        }
        Relationships: []
      }
      deck_views: {
        Row: {
          created_at: string
          deck_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deck_id: string
          session_id: string
        }
        Update: {
          created_at?: string
          deck_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deck_views_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "generated_decks"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          brand: string
          category: string
          created_at: string
          description: string | null
          doc_type: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          template_data: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string
          category?: string
          created_at?: string
          description?: string | null
          doc_type?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          template_data?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          brand?: string
          category?: string
          created_at?: string
          description?: string | null
          doc_type?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          template_data?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      ebn_agenda_opens: {
        Row: {
          created_at: string
          email: string
          first_opened_at: string | null
          id: string
          last_opened_at: string | null
          open_count: number
          stage: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_opened_at?: string | null
          id?: string
          last_opened_at?: string | null
          open_count?: number
          stage: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_opened_at?: string | null
          id?: string
          last_opened_at?: string | null
          open_count?: number
          stage?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      ebn_agenda_sends: {
        Row: {
          created_at: string
          detail: Json | null
          failed: number
          id: string
          recipients: number
          sent: number
          stage: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: Json | null
          failed?: number
          id?: string
          recipients?: number
          sent?: number
          stage: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          detail?: Json | null
          failed?: number
          id?: string
          recipients?: number
          sent?: number
          stage?: string
          subject?: string | null
        }
        Relationships: []
      }
      ebn_agendas: {
        Row: {
          created_at: string
          end_time: string
          id: string
          items: NonNullable<Json>
          meeting_date: string
          notes: string | null
          published: boolean
          recording_passcode: string | null
          recording_title: string | null
          recording_url: string | null
          start_time: string
          theme: string | null
          title: string
          updated_at: string
          zoom_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time?: string
          id?: string
          items?: NonNullable<Json>
          meeting_date: string
          notes?: string | null
          published?: boolean
          recording_passcode?: string | null
          recording_title?: string | null
          recording_url?: string | null
          start_time?: string
          theme?: string | null
          title: string
          updated_at?: string
          zoom_url?: string | null
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          items?: NonNullable<Json>
          meeting_date?: string
          notes?: string | null
          published?: boolean
          recording_passcode?: string | null
          recording_title?: string | null
          recording_url?: string | null
          start_time?: string
          theme?: string | null
          title?: string
          updated_at?: string
          zoom_url?: string | null
        }
        Relationships: []
      }
      ebn_albums: {
        Row: {
          cover_path: string | null
          created_at: string
          description: string | null
          event_date: string | null
          id: string
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          cover_path?: string | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          id?: string
          published?: boolean
          title: string
        }
        Update: {
          cover_path?: string | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          id?: string
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      ebn_directory_profiles: {
        Row: {
          bio: string | null
          city: string | null
          contact_email: string | null
          created_at: string
          display_name: string
          employer: string | null
          grad_year: number | null
          id: string
          industry: string | null
          job_title: string | null
          linkedin_url: string | null
          major: string | null
          open_to_mentor: boolean
          seeking_mentor: boolean
          updated_at: string
          user_id: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          city?: string | null
          contact_email?: string | null
          created_at?: string
          display_name?: string
          employer?: string | null
          grad_year?: number | null
          id?: string
          industry?: string | null
          job_title?: string | null
          linkedin_url?: string | null
          major?: string | null
          open_to_mentor?: boolean
          seeking_mentor?: boolean
          updated_at?: string
          user_id: string
          visible?: boolean
        }
        Update: {
          bio?: string | null
          city?: string | null
          contact_email?: string | null
          created_at?: string
          display_name?: string
          employer?: string | null
          grad_year?: number | null
          id?: string
          industry?: string | null
          job_title?: string | null
          linkedin_url?: string | null
          major?: string | null
          open_to_mentor?: boolean
          seeking_mentor?: boolean
          updated_at?: string
          user_id?: string
          visible?: boolean
        }
        Relationships: []
      }
      ebn_events: {
        Row: {
          album_id: string | null
          cover_path: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          host: string
          id: string
          location: string | null
          online_url: string | null
          published: boolean
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          album_id?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          host?: string
          id?: string
          location?: string | null
          online_url?: string | null
          published?: boolean
          starts_at: string
          title: string
        }
        Update: {
          album_id?: string | null
          cover_path?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          host?: string
          id?: string
          location?: string | null
          online_url?: string | null
          published?: boolean
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "ebn_events_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "ebn_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      ebn_invitations: {
        Row: {
          created_at: string
          email: string
          id: string
          invite_type: string
          invited_by: string | null
          invited_by_name: string | null
          name: string | null
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          invite_type: string
          invited_by?: string | null
          invited_by_name?: string | null
          name?: string | null
          note?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invite_type?: string
          invited_by?: string | null
          invited_by_name?: string | null
          name?: string | null
          note?: string | null
        }
        Relationships: []
      }
      ebn_join_requests: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      ebn_meeting_rsvps: {
        Row: {
          attending: string | null
          created_at: string
          email: string
          id: string
          meeting_key: string
          name: string | null
          questions: string | null
          responded_at: string | null
          sent_steps: string[]
          token: string
        }
        ComputedFields: never
        Insert: {
          attending?: string | null
          created_at?: string
          email: string
          id?: string
          meeting_key: string
          name?: string | null
          questions?: string | null
          responded_at?: string | null
          sent_steps?: string[]
          token?: string
        }
        Update: {
          attending?: string | null
          created_at?: string
          email?: string
          id?: string
          meeting_key?: string
          name?: string | null
          questions?: string | null
          responded_at?: string | null
          sent_steps?: string[]
          token?: string
        }
        Relationships: []
      }
      ebn_member_contacts: {
        Row: {
          cell_phone: string | null
          city: string | null
          created_at: string
          email: string
          first_name: string
          grad_year: string | null
          id: string
          last_name: string
          location_segment: string
          notes: string | null
          sms_opt_in: boolean
          t_bar_committee: boolean
        }
        ComputedFields: never
        Insert: {
          cell_phone?: string | null
          city?: string | null
          created_at?: string
          email: string
          first_name: string
          grad_year?: string | null
          id?: string
          last_name: string
          location_segment?: string
          notes?: string | null
          sms_opt_in?: boolean
          t_bar_committee?: boolean
        }
        Update: {
          cell_phone?: string | null
          city?: string | null
          created_at?: string
          email?: string
          first_name?: string
          grad_year?: string | null
          id?: string
          last_name?: string
          location_segment?: string
          notes?: string | null
          sms_opt_in?: boolean
          t_bar_committee?: boolean
        }
        Relationships: []
      }
      ebn_member_roles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          invited_by: string | null
          level: Database["public"]["Enums"]["ebn_level"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          invited_by?: string | null
          level?: Database["public"]["Enums"]["ebn_level"]
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          invited_by?: string | null
          level?: Database["public"]["Enums"]["ebn_level"]
          user_id?: string
        }
        Relationships: []
      }
      ebn_photos: {
        Row: {
          album_id: string
          caption: string | null
          created_at: string
          id: string
          path: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          album_id: string
          caption?: string | null
          created_at?: string
          id?: string
          path: string
          sort?: number
        }
        Update: {
          album_id?: string
          caption?: string | null
          created_at?: string
          id?: string
          path?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "ebn_photos_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "ebn_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      ebn_submissions: {
        Row: {
          created_at: string
          file_paths: string[]
          id: string
          kind: string
          payload: NonNullable<Json>
          review_note: string | null
          reviewed_at: string | null
          reviewer_id: string | null
          share_with_members: boolean
          status: string
          submitter_email: string | null
          submitter_name: string | null
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_paths?: string[]
          id?: string
          kind: string
          payload?: NonNullable<Json>
          review_note?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          share_with_members?: boolean
          status?: string
          submitter_email?: string | null
          submitter_name?: string | null
          title: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          file_paths?: string[]
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          review_note?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          share_with_members?: boolean
          status?: string
          submitter_email?: string | null
          submitter_name?: string | null
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      ebn_tbar_commitments: {
        Row: {
          balance_due: string | null
          cancellation_deadline: string | null
          created_at: string
          created_by: string | null
          deposit_amount: number
          deposit_due: string | null
          id: string
          item: string
          notes: string | null
          paid_amount: number
          smaller_plan_amount: number | null
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance_due?: string | null
          cancellation_deadline?: string | null
          created_at?: string
          created_by?: string | null
          deposit_amount?: number
          deposit_due?: string | null
          id?: string
          item: string
          notes?: string | null
          paid_amount?: number
          smaller_plan_amount?: number | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          balance_due?: string | null
          cancellation_deadline?: string | null
          created_at?: string
          created_by?: string | null
          deposit_amount?: number
          deposit_due?: string | null
          id?: string
          item?: string
          notes?: string | null
          paid_amount?: number
          smaller_plan_amount?: number | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      ebn_tbar_filled_chairs: {
        Row: {
          committee: string
          filled_at: string
          filled_by: string | null
        }
        ComputedFields: never
        Insert: {
          committee: string
          filled_at?: string
          filled_by?: string | null
        }
        Update: {
          committee?: string
          filled_at?: string
          filled_by?: string | null
        }
        Relationships: []
      }
      ebn_tbar_funding: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          expected_date: string | null
          id: string
          kind: string
          notes: string | null
          received_date: string | null
          restricted: boolean
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          expected_date?: string | null
          id?: string
          kind?: string
          notes?: string | null
          received_date?: string | null
          restricted?: boolean
          source: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          expected_date?: string | null
          id?: string
          kind?: string
          notes?: string | null
          received_date?: string | null
          restricted?: boolean
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ebn_tbar_headshots: {
        Row: {
          approved: boolean
          approved_at: string | null
          created_at: string
          email: string
          id: string
          last_sent_at: string | null
          name: string
          photo_path: string | null
          received_at: string | null
          sent_stage: number
          token: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          approved_at?: string | null
          created_at?: string
          email: string
          id?: string
          last_sent_at?: string | null
          name: string
          photo_path?: string | null
          received_at?: string | null
          sent_stage?: number
          token?: string
        }
        Update: {
          approved?: boolean
          approved_at?: string | null
          created_at?: string
          email?: string
          id?: string
          last_sent_at?: string | null
          name?: string
          photo_path?: string | null
          received_at?: string | null
          sent_stage?: number
          token?: string
        }
        Relationships: []
      }
      ebn_tbar_level2_application: {
        Row: {
          answers: NonNullable<Json>
          id: number
          updated_at: string
          updated_by: string | null
          updated_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Relationships: []
      }
      ebn_tbar_past_reunions: {
        Row: {
          attendance: number | null
          created_at: string
          expenses: number
          funding_transfer: number | null
          id: string
          kind: string
          label: string
          notes: string | null
          reported_total: number | null
          revenue: number
          sort_order: number
          source: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendance?: number | null
          created_at?: string
          expenses: number
          funding_transfer?: number | null
          id?: string
          kind: string
          label: string
          notes?: string | null
          reported_total?: number | null
          revenue: number
          sort_order?: number
          source?: string | null
          updated_at?: string
        }
        Update: {
          attendance?: number | null
          created_at?: string
          expenses?: number
          funding_transfer?: number | null
          id?: string
          kind?: string
          label?: string
          notes?: string | null
          reported_total?: number | null
          revenue?: number
          sort_order?: number
          source?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ebn_tbar_public_comments: {
        Row: {
          comment: string
          created_at: string | null
          survey_id: string
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string | null
          survey_id: string
        }
        Update: {
          comment?: string
          created_at?: string | null
          survey_id?: string
        }
        Relationships: []
      }
      ebn_tbar_public_members: {
        Row: {
          committee: string | null
          created_at: string | null
          name: string | null
          reviewed_at: string | null
          role: string
          signup_id: string
        }
        ComputedFields: never
        Insert: {
          committee?: string | null
          created_at?: string | null
          name?: string | null
          reviewed_at?: string | null
          role?: string
          signup_id: string
        }
        Update: {
          committee?: string | null
          created_at?: string | null
          name?: string | null
          reviewed_at?: string | null
          role?: string
          signup_id?: string
        }
        Relationships: []
      }
      ebn_tbar_settings: {
        Row: {
          count_signed_in_projection: boolean
          history_average_loss: number
          history_basis: string | null
          history_source: string | null
          history_verified: boolean
          history_years: string | null
          hold_days: number
          id: number
          late_payment_days: number
          refund_exposure: number
          reserve_required: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          count_signed_in_projection?: boolean
          history_average_loss?: number
          history_basis?: string | null
          history_source?: string | null
          history_verified?: boolean
          history_years?: string | null
          hold_days?: number
          id?: number
          late_payment_days?: number
          refund_exposure?: number
          reserve_required?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          count_signed_in_projection?: boolean
          history_average_loss?: number
          history_basis?: string | null
          history_source?: string | null
          history_verified?: boolean
          history_years?: string | null
          hold_days?: number
          id?: number
          late_payment_days?: number
          refund_exposure?: number
          reserve_required?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ebn_tbar_sponsor_inquiries: {
        Row: {
          agreement_ack: boolean
          agreement_signed_at: string | null
          amount_collected: number
          amount_committed: number | null
          artwork_due: string | null
          artwork_received: boolean
          booth_interest: string
          contact_name: string
          created_at: string
          email: string
          fulfillment_notes: string | null
          guest_names: string | null
          guests_assigned: number
          guests_later: boolean
          id: string
          level: string
          notes: string | null
          organization: string
          phone: string | null
          private_needs_followup: boolean
          program_placement: string | null
          recognition_items: string | null
          stage: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          agreement_ack: boolean
          agreement_signed_at?: string | null
          amount_collected?: number
          amount_committed?: number | null
          artwork_due?: string | null
          artwork_received?: boolean
          booth_interest?: string
          contact_name: string
          created_at?: string
          email: string
          fulfillment_notes?: string | null
          guest_names?: string | null
          guests_assigned?: number
          guests_later?: boolean
          id?: string
          level: string
          notes?: string | null
          organization: string
          phone?: string | null
          private_needs_followup?: boolean
          program_placement?: string | null
          recognition_items?: string | null
          stage?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          agreement_ack?: boolean
          agreement_signed_at?: string | null
          amount_collected?: number
          amount_committed?: number | null
          artwork_due?: string | null
          artwork_received?: boolean
          booth_interest?: string
          contact_name?: string
          created_at?: string
          email?: string
          fulfillment_notes?: string | null
          guest_names?: string | null
          guests_assigned?: number
          guests_later?: boolean
          id?: string
          level?: string
          notes?: string | null
          organization?: string
          phone?: string | null
          private_needs_followup?: boolean
          program_placement?: string | null
          recognition_items?: string | null
          stage?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      ebn_tbar_surveys: {
        Row: {
          all_access_view: string
          attended: string
          basic_view: string
          change_note: string | null
          committee_invited_at: string | null
          committees: string[]
          connection: string
          created_at: string
          daytime: string
          email: string | null
          greek: string
          id: string
          lodging: string
          memorable: string[]
          name: string | null
          party: string
          payment_plan: string
          phone: string | null
          recognition: string | null
          sponsor: boolean
          text_opt_in: boolean
          vip_view: string
          volunteer: boolean
        }
        ComputedFields: never
        Insert: {
          all_access_view: string
          attended: string
          basic_view: string
          change_note?: string | null
          committee_invited_at?: string | null
          committees?: string[]
          connection: string
          created_at?: string
          daytime: string
          email?: string | null
          greek: string
          id?: string
          lodging: string
          memorable?: string[]
          name?: string | null
          party: string
          payment_plan: string
          phone?: string | null
          recognition?: string | null
          sponsor?: boolean
          text_opt_in?: boolean
          vip_view: string
          volunteer?: boolean
        }
        Update: {
          all_access_view?: string
          attended?: string
          basic_view?: string
          change_note?: string | null
          committee_invited_at?: string | null
          committees?: string[]
          connection?: string
          created_at?: string
          daytime?: string
          email?: string | null
          greek?: string
          id?: string
          lodging?: string
          memorable?: string[]
          name?: string | null
          party?: string
          payment_plan?: string
          phone?: string | null
          recognition?: string | null
          sponsor?: boolean
          text_opt_in?: boolean
          vip_view?: string
          volunteer?: boolean
        }
        Relationships: []
      }
      ebn_tbar_updates: {
        Row: {
          body: string | null
          id: string
          posted_at: string
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          id?: string
          posted_at?: string
          published?: boolean
          title: string
        }
        Update: {
          body?: string | null
          id?: string
          posted_at?: string
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      ebn_tbar_vendor_requests: {
        Row: {
          ack: boolean
          alumni_owned: boolean
          business_name: string
          committee_notes: string | null
          contact_name: string
          created_at: string
          email: string
          id: string
          invited_on: string | null
          offering: string
          ou_connection: string | null
          ou_supplier: string
          phone: string | null
          stage: string
          updated_at: string
          us_based: boolean
          vendor_type: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          ack: boolean
          alumni_owned?: boolean
          business_name: string
          committee_notes?: string | null
          contact_name: string
          created_at?: string
          email: string
          id?: string
          invited_on?: string | null
          offering: string
          ou_connection?: string | null
          ou_supplier?: string
          phone?: string | null
          stage?: string
          updated_at?: string
          us_based?: boolean
          vendor_type?: string
          website?: string | null
        }
        Update: {
          ack?: boolean
          alumni_owned?: boolean
          business_name?: string
          committee_notes?: string | null
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          invited_on?: string | null
          offering?: string
          ou_connection?: string | null
          ou_supplier?: string
          phone?: string | null
          stage?: string
          updated_at?: string
          us_based?: boolean
          vendor_type?: string
          website?: string | null
        }
        Relationships: []
      }
      ebn_videos: {
        Row: {
          created_at: string
          description: string | null
          embed_url: string | null
          event_date: string | null
          id: string
          published: boolean
          submission_id: string | null
          title: string
          video_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          embed_url?: string | null
          event_date?: string | null
          id?: string
          published?: boolean
          submission_id?: string | null
          title: string
          video_path?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          embed_url?: string | null
          event_date?: string | null
          id?: string
          published?: boolean
          submission_id?: string | null
          title?: string
          video_path?: string | null
        }
        Relationships: []
      }
      ebn_volunteer_signups: {
        Row: {
          approved_role: string | null
          committee: string | null
          created_at: string
          email: string
          event_key: string
          event_title: string
          guests: number
          id: string
          member_level: string | null
          name: string
          notes: string | null
          phone: string | null
          requested_role: string
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          text_reminders: boolean
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_role?: string | null
          committee?: string | null
          created_at?: string
          email: string
          event_key: string
          event_title: string
          guests?: number
          id?: string
          member_level?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          requested_role?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          text_reminders?: boolean
          user_id?: string | null
        }
        Update: {
          approved_role?: string | null
          committee?: string | null
          created_at?: string
          email?: string
          event_key?: string
          event_title?: string
          guests?: number
          id?: string
          member_level?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          requested_role?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          text_reminders?: boolean
          user_id?: string | null
        }
        Relationships: []
      }
      ebook_downloads: {
        Row: {
          created_at: string
          ebook: string
          email: string
          id: string
          name: string
          phone: string | null
          source_page: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ebook?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          source_page?: string | null
        }
        Update: {
          created_at?: string
          ebook?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          source_page?: string | null
        }
        Relationships: []
      }
      email_ab_tests: {
        Row: {
          campaign_id: string | null
          completed_at: string | null
          created_at: string
          id: string
          split_percentage: number | null
          status: string | null
          variable: string
          variant_a: string
          variant_a_clicks: number | null
          variant_a_opens: number | null
          variant_a_sends: number | null
          variant_b: string
          variant_b_clicks: number | null
          variant_b_opens: number | null
          variant_b_sends: number | null
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          split_percentage?: number | null
          status?: string | null
          variable?: string
          variant_a: string
          variant_a_clicks?: number | null
          variant_a_opens?: number | null
          variant_a_sends?: number | null
          variant_b: string
          variant_b_clicks?: number | null
          variant_b_opens?: number | null
          variant_b_sends?: number | null
          winner?: string | null
        }
        Update: {
          campaign_id?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          split_percentage?: number | null
          status?: string | null
          variable?: string
          variant_a?: string
          variant_a_clicks?: number | null
          variant_a_opens?: number | null
          variant_a_sends?: number | null
          variant_b?: string
          variant_b_clicks?: number | null
          variant_b_opens?: number | null
          variant_b_sends?: number | null
          winner?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_ab_tests_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "broadcast_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      email_clicks: {
        Row: {
          campaign_id: string | null
          clicked_at: string
          contact_id: string | null
          email: string
          id: string
          ip_address: string | null
          link_position: number | null
          link_text: string | null
          send_id: string | null
          url: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          clicked_at?: string
          contact_id?: string | null
          email: string
          id?: string
          ip_address?: string | null
          link_position?: number | null
          link_text?: string | null
          send_id?: string | null
          url: string
          user_agent?: string | null
        }
        Update: {
          campaign_id?: string | null
          clicked_at?: string
          contact_id?: string | null
          email?: string
          id?: string
          ip_address?: string | null
          link_position?: number | null
          link_text?: string | null
          send_id?: string | null
          url?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_clicks_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "broadcast_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_clicks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "broadcast_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_clicks_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      email_opens: {
        Row: {
          campaign_id: string | null
          contact_id: string | null
          email: string
          id: string
          ip_address: string | null
          opened_at: string
          send_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          contact_id?: string | null
          email: string
          id?: string
          ip_address?: string | null
          opened_at?: string
          send_id?: string | null
          user_agent?: string | null
        }
        Update: {
          campaign_id?: string | null
          contact_id?: string | null
          email?: string
          id?: string
          ip_address?: string | null
          opened_at?: string
          send_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_opens_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "broadcast_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_opens_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "broadcast_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_opens_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      email_preferences: {
        Row: {
          category: string
          email: string
          id: string
          opted_in: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          email: string
          id?: string
          opted_in?: boolean
          updated_at?: string
        }
        Update: {
          category?: string
          email?: string
          id?: string
          opted_in?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      email_signup_forms: {
        Row: {
          created_at: string
          description: string | null
          fields: Json | null
          id: string
          is_active: boolean | null
          name: string
          redirect_url: string | null
          sequence_id: string | null
          style: Json | null
          submissions_count: number | null
          success_message: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          fields?: Json | null
          id?: string
          is_active?: boolean | null
          name: string
          redirect_url?: string | null
          sequence_id?: string | null
          style?: Json | null
          submissions_count?: number | null
          success_message?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          fields?: Json | null
          id?: string
          is_active?: boolean | null
          name?: string
          redirect_url?: string | null
          sequence_id?: string | null
          style?: Json | null
          submissions_count?: number | null
          success_message?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_signup_forms_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "broadcast_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      email_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          source?: string | null
        }
        Relationships: []
      }
      email_unsubscribes: {
        Row: {
          email: string
          id: string
          reason: string | null
          resubscribed_at: string | null
          source: string | null
          unsubscribed_at: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          reason?: string | null
          resubscribed_at?: string | null
          source?: string | null
          unsubscribed_at?: string
        }
        Update: {
          email?: string
          id?: string
          reason?: string | null
          resubscribed_at?: string | null
          source?: string | null
          unsubscribed_at?: string
        }
        Relationships: []
      }
      enterprise_leads: {
        Row: {
          company_name: string
          contact_name: string
          created_at: string
          email: string
          id: string
          message: string | null
          phone: string | null
          plan_interest: string | null
          team_size: string | null
        }
        ComputedFields: never
        Insert: {
          company_name: string
          contact_name: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          phone?: string | null
          plan_interest?: string | null
          team_size?: string | null
        }
        Update: {
          company_name?: string
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          phone?: string | null
          plan_interest?: string | null
          team_size?: string | null
        }
        Relationships: []
      }
      erp_favorites: {
        Row: {
          created_at: string | null
          id: string
          pinned: boolean | null
          record_id: string
          record_label: string
          record_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          pinned?: boolean | null
          record_id: string
          record_label: string
          record_type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          pinned?: boolean | null
          record_id?: string
          record_label?: string
          record_type?: string
          user_id?: string
        }
        Relationships: []
      }
      erp_notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string | null
          record_id: string | null
          record_type: string | null
          severity: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string | null
          record_id?: string | null
          record_type?: string | null
          severity?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string | null
          record_id?: string | null
          record_type?: string | null
          severity?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      erp_workflow_runs: {
        Row: {
          completed_at: string | null
          current_step: number | null
          id: string
          record_id: string
          record_label: string | null
          record_type: string
          started_at: string | null
          status: string | null
          step_history: Json | null
          user_id: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          current_step?: number | null
          id?: string
          record_id: string
          record_label?: string | null
          record_type: string
          started_at?: string | null
          status?: string | null
          step_history?: Json | null
          user_id: string
          workflow_id?: string | null
        }
        Update: {
          completed_at?: string | null
          current_step?: number | null
          id?: string
          record_id?: string
          record_label?: string | null
          record_type?: string
          started_at?: string | null
          status?: string | null
          step_history?: Json | null
          user_id?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "erp_workflow_runs_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "erp_workflow_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_workflow_templates: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          steps: Json | null
          updated_at: string | null
          user_id: string
          workflow_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          steps?: Json | null
          updated_at?: string | null
          user_id: string
          workflow_type: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          steps?: Json | null
          updated_at?: string | null
          user_id?: string
          workflow_type?: string
        }
        Relationships: []
      }
      escalations: {
        Row: {
          coach_notes: string | null
          created_at: string
          id: string
          reason: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          worker_run_id: string | null
        }
        ComputedFields: never
        Insert: {
          coach_notes?: string | null
          created_at?: string
          id?: string
          reason: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          worker_run_id?: string | null
        }
        Update: {
          coach_notes?: string | null
          created_at?: string
          id?: string
          reason?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          worker_run_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "escalations_worker_run_id_fkey"
            columns: ["worker_run_id"]
            isOneToOne: false
            referencedRelation: "worker_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          cancelled_at: string | null
          event_id: string
          id: string
          registered_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          event_id: string
          id?: string
          registered_at?: string
          status?: string
          user_id: string
        }
        Update: {
          cancelled_at?: string | null
          event_id?: string
          id?: string
          registered_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_types: {
        Row: {
          active: boolean
          brand: Database["public"]["Enums"]["event_brand"]
          buffer_after: number
          buffer_before: number
          created_at: string
          custom_questions: NonNullable<Json>
          daily_cap: number | null
          description: string | null
          duration_minutes: number
          host_id: string
          id: string
          location_type: string
          location_value: string | null
          max_days_advance: number
          min_notice_minutes: number
          price_cents: number | null
          slug: string
          stripe_price_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          brand?: Database["public"]["Enums"]["event_brand"]
          buffer_after?: number
          buffer_before?: number
          created_at?: string
          custom_questions?: NonNullable<Json>
          daily_cap?: number | null
          description?: string | null
          duration_minutes?: number
          host_id: string
          id?: string
          location_type?: string
          location_value?: string | null
          max_days_advance?: number
          min_notice_minutes?: number
          price_cents?: number | null
          slug: string
          stripe_price_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          brand?: Database["public"]["Enums"]["event_brand"]
          buffer_after?: number
          buffer_before?: number
          created_at?: string
          custom_questions?: NonNullable<Json>
          daily_cap?: number | null
          description?: string | null
          duration_minutes?: number
          host_id?: string
          id?: string
          location_type?: string
          location_value?: string | null
          max_days_advance?: number
          min_notice_minutes?: number
          price_cents?: number | null
          slug?: string
          stripe_price_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_types_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_types_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string
          description: string | null
          end_date: string | null
          event_date: string
          id: string
          image_url: string | null
          is_published: boolean
          location: string | null
          location_type: string
          pathway: string | null
          slug: string
          tier: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          event_date: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          location?: string | null
          location_type?: string
          pathway?: string | null
          slug: string
          tier?: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          end_date?: string | null
          event_date?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          location?: string | null
          location_type?: string
          pathway?: string | null
          slug?: string
          tier?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      failed_charge_recoveries: {
        Row: {
          amount: number | null
          created_at: string
          currency: string | null
          customer_email: string | null
          customer_name: string | null
          failure_reason: string | null
          id: string
          last_attempt_at: string | null
          recovery_email_sent_at: string | null
          status: string
          stripe_payment_intent_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          customer_email?: string | null
          customer_name?: string | null
          failure_reason?: string | null
          id?: string
          last_attempt_at?: string | null
          recovery_email_sent_at?: string | null
          status?: string
          stripe_payment_intent_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          customer_email?: string | null
          customer_name?: string | null
          failure_reason?: string | null
          id?: string
          last_attempt_at?: string | null
          recovery_email_sent_at?: string | null
          status?: string
          stripe_payment_intent_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_documents: {
        Row: {
          category: string
          created_at: string
          file_name: string
          file_size_bytes: number | null
          file_url: string
          id: string
          mime_type: string | null
          notes: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          file_name: string
          file_size_bytes?: number | null
          file_url: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          file_name?: string
          file_size_bytes?: number | null
          file_url?: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      financial_snapshots: {
        Row: {
          biweekly_payroll_cents: number | null
          business_credit_score: number | null
          cash_reserves_cents: number | null
          created_at: string
          credit_utilization_pct: number | null
          funding_readiness_score: number | null
          id: string
          metadata_json: Json | null
          monthly_expenses_cents: number | null
          payroll_runway_days: number | null
          snapshot_date: string
          survival_index_score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          biweekly_payroll_cents?: number | null
          business_credit_score?: number | null
          cash_reserves_cents?: number | null
          created_at?: string
          credit_utilization_pct?: number | null
          funding_readiness_score?: number | null
          id?: string
          metadata_json?: Json | null
          monthly_expenses_cents?: number | null
          payroll_runway_days?: number | null
          snapshot_date?: string
          survival_index_score?: number | null
          user_id: string
        }
        Update: {
          biweekly_payroll_cents?: number | null
          business_credit_score?: number | null
          cash_reserves_cents?: number | null
          created_at?: string
          credit_utilization_pct?: number | null
          funding_readiness_score?: number | null
          id?: string
          metadata_json?: Json | null
          monthly_expenses_cents?: number | null
          payroll_runway_days?: number | null
          snapshot_date?: string
          survival_index_score?: number | null
          user_id?: string
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          amount_cents: number
          category: string
          client_id: string | null
          created_at: string
          description: string
          id: string
          invoice_id: string | null
          notes: string | null
          recurring: boolean | null
          recurring_interval: string | null
          transaction_date: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          category?: string
          client_id?: string | null
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string | null
          notes?: string | null
          recurring?: boolean | null
          recurring_interval?: string | null
          transaction_date?: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          category?: string
          client_id?: string | null
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string | null
          notes?: string | null
          recurring?: boolean | null
          recurring_interval?: string | null
          transaction_date?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      financing_options: {
        Row: {
          application_url: string | null
          apr_estimate: string | null
          created_at: string
          description: string | null
          display_name: string
          display_order: number
          enabled: boolean
          id: string
          max_amount_cents: number
          min_amount_cents: number
          notes: string | null
          provider: string
          term_months_max: number | null
          term_months_min: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_url?: string | null
          apr_estimate?: string | null
          created_at?: string
          description?: string | null
          display_name: string
          display_order?: number
          enabled?: boolean
          id?: string
          max_amount_cents?: number
          min_amount_cents?: number
          notes?: string | null
          provider: string
          term_months_max?: number | null
          term_months_min?: number | null
          updated_at?: string
        }
        Update: {
          application_url?: string | null
          apr_estimate?: string | null
          created_at?: string
          description?: string | null
          display_name?: string
          display_order?: number
          enabled?: boolean
          id?: string
          max_amount_cents?: number
          min_amount_cents?: number
          notes?: string | null
          provider?: string
          term_months_max?: number | null
          term_months_min?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      flipbook_views: {
        Row: {
          created_at: string
          flipbook_id: string
          id: string
          max_page: number
          pages_viewed: number
          referrer: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          flipbook_id: string
          id?: string
          max_page?: number
          pages_viewed?: number
          referrer?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          flipbook_id?: string
          id?: string
          max_page?: number
          pages_viewed?: number
          referrer?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flipbook_views_flipbook_id_fkey"
            columns: ["flipbook_id"]
            isOneToOne: false
            referencedRelation: "flipbooks"
            referencedColumns: ["id"]
          },
        ]
      }
      flipbooks: {
        Row: {
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          page_count: number
          page_image_urls: NonNullable<Json>
          published: boolean
          slug: string
          source_pdf_url: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          page_count?: number
          page_image_urls?: NonNullable<Json>
          published?: boolean
          slug: string
          source_pdf_url?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          page_count?: number
          page_image_urls?: NonNullable<Json>
          published?: boolean
          slug?: string
          source_pdf_url?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      forum_replies: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          parent_reply_id: string | null
          thread_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          parent_reply_id?: string | null
          thread_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          parent_reply_id?: string | null
          thread_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_replies_parent_reply_id_fkey"
            columns: ["parent_reply_id"]
            isOneToOne: false
            referencedRelation: "forum_replies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_replies_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_threads: {
        Row: {
          author_id: string
          body: string
          community_id: string | null
          created_at: string
          id: string
          is_locked: boolean | null
          is_pinned: boolean | null
          last_reply_at: string | null
          reply_count: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          community_id?: string | null
          created_at?: string
          id?: string
          is_locked?: boolean | null
          is_pinned?: boolean | null
          last_reply_at?: string | null
          reply_count?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          community_id?: string | null
          created_at?: string
          id?: string
          is_locked?: boolean | null
          is_pinned?: boolean | null
          last_reply_at?: string | null
          reply_count?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_threads_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_leads: {
        Row: {
          audience_segment: string | null
          converted: boolean
          created_at: string
          email: string
          funnel_id: string | null
          id: string
          name: string | null
          source_page: string | null
          step: string
          stripe_session_id: string | null
          tags: string[] | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          audience_segment?: string | null
          converted?: boolean
          created_at?: string
          email: string
          funnel_id?: string | null
          id?: string
          name?: string | null
          source_page?: string | null
          step?: string
          stripe_session_id?: string | null
          tags?: string[] | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          audience_segment?: string | null
          converted?: boolean
          created_at?: string
          email?: string
          funnel_id?: string | null
          id?: string
          name?: string | null
          source_page?: string | null
          step?: string
          stripe_session_id?: string | null
          tags?: string[] | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funnel_leads_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      funnels: {
        Row: {
          bump_audio_url: string | null
          bump_description: string | null
          bump_enabled: boolean
          bump_price_cents: number | null
          bump_price_id: string | null
          bump_product_name: string | null
          bump_video_url: string | null
          calendly_cta_text: string
          calendly_url: string
          created_at: string
          delivery_url: string | null
          description: string
          downsell_audio_url: string | null
          downsell_description: string | null
          downsell_enabled: boolean
          downsell_image_url: string | null
          downsell_price_cents: number | null
          downsell_price_id: string | null
          downsell_product_name: string | null
          downsell_video_url: string | null
          exit_intent_enabled: boolean
          exit_intent_headline: string | null
          exit_intent_offer: string | null
          headline: string
          hero_image_url: string | null
          high_ticket_pitch: string | null
          high_ticket_video_url: string | null
          id: string
          is_active: boolean
          main_image_url: string | null
          main_price_cents: number
          main_price_id: string
          main_product_name: string
          name: string
          otm_audio_url: string | null
          otm_countdown_minutes: number
          otm_description: string | null
          otm_image_url: string | null
          otm_original_price_cents: number | null
          otm_price_cents: number | null
          otm_price_id: string | null
          otm_product_name: string | null
          otm_video_url: string | null
          pillar: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          subheadline: string
          target_keyword: string | null
          thank_you_headline: string
          thank_you_message: string | null
          thankyou_audio_url: string | null
          updated_at: string
          vsl_audio_url: string | null
          vsl_video_url: string | null
        }
        ComputedFields: never
        Insert: {
          bump_audio_url?: string | null
          bump_description?: string | null
          bump_enabled?: boolean
          bump_price_cents?: number | null
          bump_price_id?: string | null
          bump_product_name?: string | null
          bump_video_url?: string | null
          calendly_cta_text?: string
          calendly_url?: string
          created_at?: string
          delivery_url?: string | null
          description?: string
          downsell_audio_url?: string | null
          downsell_description?: string | null
          downsell_enabled?: boolean
          downsell_image_url?: string | null
          downsell_price_cents?: number | null
          downsell_price_id?: string | null
          downsell_product_name?: string | null
          downsell_video_url?: string | null
          exit_intent_enabled?: boolean
          exit_intent_headline?: string | null
          exit_intent_offer?: string | null
          headline?: string
          hero_image_url?: string | null
          high_ticket_pitch?: string | null
          high_ticket_video_url?: string | null
          id?: string
          is_active?: boolean
          main_image_url?: string | null
          main_price_cents: number
          main_price_id: string
          main_product_name: string
          name: string
          otm_audio_url?: string | null
          otm_countdown_minutes?: number
          otm_description?: string | null
          otm_image_url?: string | null
          otm_original_price_cents?: number | null
          otm_price_cents?: number | null
          otm_price_id?: string | null
          otm_product_name?: string | null
          otm_video_url?: string | null
          pillar?: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          subheadline?: string
          target_keyword?: string | null
          thank_you_headline?: string
          thank_you_message?: string | null
          thankyou_audio_url?: string | null
          updated_at?: string
          vsl_audio_url?: string | null
          vsl_video_url?: string | null
        }
        Update: {
          bump_audio_url?: string | null
          bump_description?: string | null
          bump_enabled?: boolean
          bump_price_cents?: number | null
          bump_price_id?: string | null
          bump_product_name?: string | null
          bump_video_url?: string | null
          calendly_cta_text?: string
          calendly_url?: string
          created_at?: string
          delivery_url?: string | null
          description?: string
          downsell_audio_url?: string | null
          downsell_description?: string | null
          downsell_enabled?: boolean
          downsell_image_url?: string | null
          downsell_price_cents?: number | null
          downsell_price_id?: string | null
          downsell_product_name?: string | null
          downsell_video_url?: string | null
          exit_intent_enabled?: boolean
          exit_intent_headline?: string | null
          exit_intent_offer?: string | null
          headline?: string
          hero_image_url?: string | null
          high_ticket_pitch?: string | null
          high_ticket_video_url?: string | null
          id?: string
          is_active?: boolean
          main_image_url?: string | null
          main_price_cents?: number
          main_price_id?: string
          main_product_name?: string
          name?: string
          otm_audio_url?: string | null
          otm_countdown_minutes?: number
          otm_description?: string | null
          otm_image_url?: string | null
          otm_original_price_cents?: number | null
          otm_price_cents?: number | null
          otm_price_id?: string | null
          otm_product_name?: string | null
          otm_video_url?: string | null
          pillar?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          subheadline?: string
          target_keyword?: string | null
          thank_you_headline?: string
          thank_you_message?: string | null
          thankyou_audio_url?: string | null
          updated_at?: string
          vsl_audio_url?: string | null
          vsl_video_url?: string | null
        }
        Relationships: []
      }
      gbp_locations: {
        Row: {
          account_id: string
          address: string | null
          category: string | null
          created_at: string
          id: string
          is_primary: boolean | null
          location_id: string
          location_name: string
          phone: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          address?: string | null
          category?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean | null
          location_id: string
          location_name: string
          phone?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          account_id?: string
          address?: string | null
          category?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean | null
          location_id?: string
          location_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      gbp_posts: {
        Row: {
          call_to_action_type: string | null
          call_to_action_url: string | null
          content: string
          created_at: string
          google_post_id: string | null
          id: string
          location_id: string
          media_url: string | null
          post_type: string
          published_at: string | null
          scheduled_for: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          call_to_action_type?: string | null
          call_to_action_url?: string | null
          content: string
          created_at?: string
          google_post_id?: string | null
          id?: string
          location_id: string
          media_url?: string | null
          post_type?: string
          published_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          call_to_action_type?: string | null
          call_to_action_url?: string | null
          content?: string
          created_at?: string
          google_post_id?: string | null
          id?: string
          location_id?: string
          media_url?: string | null
          post_type?: string
          published_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gbp_posts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "gbp_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      gbp_questions: {
        Row: {
          answer_text: string | null
          answered_at: string | null
          auto_answered: boolean | null
          created_at: string
          google_question_id: string | null
          id: string
          location_id: string
          question_date: string | null
          question_text: string
          questioner_name: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_text?: string | null
          answered_at?: string | null
          auto_answered?: boolean | null
          created_at?: string
          google_question_id?: string | null
          id?: string
          location_id: string
          question_date?: string | null
          question_text: string
          questioner_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          answer_text?: string | null
          answered_at?: string | null
          auto_answered?: boolean | null
          created_at?: string
          google_question_id?: string | null
          id?: string
          location_id?: string
          question_date?: string | null
          question_text?: string
          questioner_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gbp_questions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "gbp_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      gbp_reviews: {
        Row: {
          auto_replied: boolean | null
          comment: string | null
          created_at: string
          google_review_id: string | null
          id: string
          location_id: string
          rating: number
          replied_at: string | null
          reply: string | null
          review_date: string | null
          reviewer_name: string | null
          reviewer_photo_url: string | null
          sentiment: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_replied?: boolean | null
          comment?: string | null
          created_at?: string
          google_review_id?: string | null
          id?: string
          location_id: string
          rating: number
          replied_at?: string | null
          reply?: string | null
          review_date?: string | null
          reviewer_name?: string | null
          reviewer_photo_url?: string | null
          sentiment?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_replied?: boolean | null
          comment?: string | null
          created_at?: string
          google_review_id?: string | null
          id?: string
          location_id?: string
          rating?: number
          replied_at?: string | null
          reply?: string | null
          review_date?: string | null
          reviewer_name?: string | null
          reviewer_photo_url?: string | null
          sentiment?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gbp_reviews_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "gbp_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_decks: {
        Row: {
          audience: string | null
          created_at: string
          deck_json: Json | null
          goal: string | null
          id: string
          is_public: boolean
          outline_input: string | null
          revision: number
          schema_version: number
          settings: NonNullable<Json>
          share_slug: string | null
          slides: NonNullable<Json>
          theme: string
          title: string
          updated_at: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          created_at?: string
          deck_json?: Json | null
          goal?: string | null
          id?: string
          is_public?: boolean
          outline_input?: string | null
          revision?: number
          schema_version?: number
          settings?: NonNullable<Json>
          share_slug?: string | null
          slides?: NonNullable<Json>
          theme?: string
          title: string
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          audience?: string | null
          created_at?: string
          deck_json?: Json | null
          goal?: string | null
          id?: string
          is_public?: boolean
          outline_input?: string | null
          revision?: number
          schema_version?: number
          settings?: NonNullable<Json>
          share_slug?: string | null
          slides?: NonNullable<Json>
          theme?: string
          title?: string
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      gift_claims: {
        Row: {
          claimed_at: string
          email: string
          gift_link: string
          gift_name: string
          id: string
          pillar: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          email: string
          gift_link: string
          gift_name: string
          id?: string
          pillar?: string
          source?: string | null
        }
        Update: {
          claimed_at?: string
          email?: string
          gift_link?: string
          gift_name?: string
          id?: string
          pillar?: string
          source?: string | null
        }
        Relationships: []
      }
      gift_shop_claims: {
        Row: {
          category: string | null
          claimed_at: string
          gift_id: string
          gift_title: string | null
          id: string
          subscriber_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          claimed_at?: string
          gift_id: string
          gift_title?: string | null
          id?: string
          subscriber_id: string
        }
        Update: {
          category?: string | null
          claimed_at?: string
          gift_id?: string
          gift_title?: string | null
          id?: string
          subscriber_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_shop_claims_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "gift_shop_subscribers"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_shop_subscribers: {
        Row: {
          category_interests: string[] | null
          created_at: string
          email: string
          first_name: string
          id: string
          source: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_interests?: string[] | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          source?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          category_interests?: string[] | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          source?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      growth_partners: {
        Row: {
          answers: NonNullable<Json>
          approved_audience: string
          company: string | null
          created_at: string
          created_by: string | null
          dodd_angle: string | null
          email: string | null
          fit_score: number
          id: string
          notes: string | null
          offer: string | null
          offer_url: string | null
          partner_name: string
          pitch: string | null
          routing: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          approved_audience?: string
          company?: string | null
          created_at?: string
          created_by?: string | null
          dodd_angle?: string | null
          email?: string | null
          fit_score?: number
          id?: string
          notes?: string | null
          offer?: string | null
          offer_url?: string | null
          partner_name: string
          pitch?: string | null
          routing?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          approved_audience?: string
          company?: string | null
          created_at?: string
          created_by?: string | null
          dodd_angle?: string | null
          email?: string | null
          fit_score?: number
          id?: string
          notes?: string | null
          offer?: string | null
          offer_url?: string | null
          partner_name?: string
          pitch?: string | null
          routing?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      guide_responses: {
        Row: {
          checked_items: boolean[] | null
          created_at: string
          guide_slug: string
          id: string
          notes: string | null
          self_score: number | null
          step_index: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_items?: boolean[] | null
          created_at?: string
          guide_slug: string
          id?: string
          notes?: string | null
          self_score?: number | null
          step_index: number
          updated_at?: string
          user_id: string
        }
        Update: {
          checked_items?: boolean[] | null
          created_at?: string
          guide_slug?: string
          id?: string
          notes?: string | null
          self_score?: number | null
          step_index?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      host_google_accounts: {
        Row: {
          calendar_id: string
          connected_at: string
          created_at: string
          google_email: string
          host_id: string
          id: string
          is_primary: boolean
          refresh_token: string
        }
        ComputedFields: never
        Insert: {
          calendar_id?: string
          connected_at?: string
          created_at?: string
          google_email: string
          host_id: string
          id?: string
          is_primary?: boolean
          refresh_token: string
        }
        Update: {
          calendar_id?: string
          connected_at?: string
          created_at?: string
          google_email?: string
          host_id?: string
          id?: string
          is_primary?: boolean
          refresh_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "host_google_accounts_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "host_google_accounts_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      host_outlook_accounts: {
        Row: {
          calendar_id: string
          connected_at: string
          created_at: string
          host_id: string
          id: string
          is_primary: boolean
          outlook_email: string
          refresh_token: string
        }
        ComputedFields: never
        Insert: {
          calendar_id?: string
          connected_at?: string
          created_at?: string
          host_id: string
          id?: string
          is_primary?: boolean
          outlook_email: string
          refresh_token: string
        }
        Update: {
          calendar_id?: string
          connected_at?: string
          created_at?: string
          host_id?: string
          id?: string
          is_primary?: boolean
          outlook_email?: string
          refresh_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "host_outlook_accounts_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "host_outlook_accounts_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_cents: number
          client_id: string | null
          created_at: string
          customer_email: string
          customer_name: string | null
          description: string
          due_date: string | null
          id: string
          invoice_url: string | null
          notes: string | null
          paid_at: string | null
          recurring: boolean | null
          recurring_interval: string | null
          status: string
          stripe_invoice_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          client_id?: string | null
          created_at?: string
          customer_email: string
          customer_name?: string | null
          description?: string
          due_date?: string | null
          id?: string
          invoice_url?: string | null
          notes?: string | null
          paid_at?: string | null
          recurring?: boolean | null
          recurring_interval?: string | null
          status?: string
          stripe_invoice_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          client_id?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string | null
          description?: string
          due_date?: string | null
          id?: string
          invoice_url?: string | null
          notes?: string | null
          paid_at?: string | null
          recurring?: boolean | null
          recurring_interval?: string | null
          status?: string
          stripe_invoice_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      iwill_application_emails: {
        Row: {
          application_id: string
          created_at: string
          error: string | null
          id: string
          kind: string
          last_opened_at: string | null
          open_count: number
          opened_at: string | null
          recipient_email: string
          resend_message_id: string | null
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          created_at?: string
          error?: string | null
          id?: string
          kind: string
          last_opened_at?: string | null
          open_count?: number
          opened_at?: string | null
          recipient_email: string
          resend_message_id?: string | null
          sent_at?: string
        }
        Update: {
          application_id?: string
          created_at?: string
          error?: string | null
          id?: string
          kind?: string
          last_opened_at?: string | null
          open_count?: number
          opened_at?: string | null
          recipient_email?: string
          resend_message_id?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "iwill_application_emails_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "iwill_guest_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      iwill_episode_checklist: {
        Row: {
          application_id: string | null
          created_at: string
          done: boolean
          done_at: string | null
          episode_id: string | null
          id: string
          item_key: string
          notes: string | null
          phase: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          created_at?: string
          done?: boolean
          done_at?: string | null
          episode_id?: string | null
          id?: string
          item_key: string
          notes?: string | null
          phase: string
          updated_at?: string
        }
        Update: {
          application_id?: string | null
          created_at?: string
          done?: boolean
          done_at?: string | null
          episode_id?: string | null
          id?: string
          item_key?: string
          notes?: string | null
          phase?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "iwill_episode_checklist_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "iwill_guest_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "iwill_episode_checklist_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "iwill_episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      iwill_episodes: {
        Row: {
          apple_embed_url: string | null
          audio_url: string | null
          calendar_synced_at: string | null
          calendar_updated_at: string | null
          chapters: Json | null
          cover_image_url: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          episode_number: number | null
          google_event_id: string | null
          guest_bio: string | null
          guest_company: string | null
          guest_headshot_url: string | null
          guest_name: string | null
          guest_resources: string | null
          guest_social_links: Json | null
          id: string
          jellypod_embed_url: string | null
          published_at: string | null
          recorded_at: string | null
          reminders_enabled: boolean
          seo_description: string | null
          seo_title: string | null
          session_end_at: string | null
          show_notes_md: string | null
          slug: string
          spotify_embed_url: string | null
          status: string
          tags: string[] | null
          title: string
          transcript: string | null
          updated_at: string
          video_url: string | null
          youtube_embed_url: string | null
        }
        ComputedFields: never
        Insert: {
          apple_embed_url?: string | null
          audio_url?: string | null
          calendar_synced_at?: string | null
          calendar_updated_at?: string | null
          chapters?: Json | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          episode_number?: number | null
          google_event_id?: string | null
          guest_bio?: string | null
          guest_company?: string | null
          guest_headshot_url?: string | null
          guest_name?: string | null
          guest_resources?: string | null
          guest_social_links?: Json | null
          id?: string
          jellypod_embed_url?: string | null
          published_at?: string | null
          recorded_at?: string | null
          reminders_enabled?: boolean
          seo_description?: string | null
          seo_title?: string | null
          session_end_at?: string | null
          show_notes_md?: string | null
          slug: string
          spotify_embed_url?: string | null
          status?: string
          tags?: string[] | null
          title: string
          transcript?: string | null
          updated_at?: string
          video_url?: string | null
          youtube_embed_url?: string | null
        }
        Update: {
          apple_embed_url?: string | null
          audio_url?: string | null
          calendar_synced_at?: string | null
          calendar_updated_at?: string | null
          chapters?: Json | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          episode_number?: number | null
          google_event_id?: string | null
          guest_bio?: string | null
          guest_company?: string | null
          guest_headshot_url?: string | null
          guest_name?: string | null
          guest_resources?: string | null
          guest_social_links?: Json | null
          id?: string
          jellypod_embed_url?: string | null
          published_at?: string | null
          recorded_at?: string | null
          reminders_enabled?: boolean
          seo_description?: string | null
          seo_title?: string | null
          session_end_at?: string | null
          show_notes_md?: string | null
          slug?: string
          spotify_embed_url?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          transcript?: string | null
          updated_at?: string
          video_url?: string | null
          youtube_embed_url?: string | null
        }
        Relationships: []
      }
      iwill_guest_applications: {
        Row: {
          bio: string | null
          company: string | null
          created_at: string
          email: string
          id: string
          internal_notes: string | null
          linked_episode_id: string | null
          name: string
          phone: string | null
          preferred_dates: Json | null
          research_summary: string | null
          researched_at: string | null
          riverside_studio_url: string | null
          scheduled_at: string | null
          social_links: Json | null
          source: string | null
          status: string
          suggested_questions: Json | null
          topic_pitch: string
          transformation_questions: Json | null
          transformation_story: string | null
          updated_at: string
          website: string | null
          why_you: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          company?: string | null
          created_at?: string
          email: string
          id?: string
          internal_notes?: string | null
          linked_episode_id?: string | null
          name: string
          phone?: string | null
          preferred_dates?: Json | null
          research_summary?: string | null
          researched_at?: string | null
          riverside_studio_url?: string | null
          scheduled_at?: string | null
          social_links?: Json | null
          source?: string | null
          status?: string
          suggested_questions?: Json | null
          topic_pitch: string
          transformation_questions?: Json | null
          transformation_story?: string | null
          updated_at?: string
          website?: string | null
          why_you?: string | null
        }
        Update: {
          bio?: string | null
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          internal_notes?: string | null
          linked_episode_id?: string | null
          name?: string
          phone?: string | null
          preferred_dates?: Json | null
          research_summary?: string | null
          researched_at?: string | null
          riverside_studio_url?: string | null
          scheduled_at?: string | null
          social_links?: Json | null
          source?: string | null
          status?: string
          suggested_questions?: Json | null
          topic_pitch?: string
          transformation_questions?: Json | null
          transformation_story?: string | null
          updated_at?: string
          website?: string | null
          why_you?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "iwill_guest_applications_linked_episode_id_fkey"
            columns: ["linked_episode_id"]
            isOneToOne: false
            referencedRelation: "iwill_episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      iwill_trial_codes: {
        Row: {
          code: string
          created_at: string
          email: string
          expires_at: string
          id: string
          issued_at: string
          redeemed_at: string | null
          redeemed_meta: Json | null
          subscriber_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          issued_at?: string
          redeemed_at?: string | null
          redeemed_meta?: Json | null
          subscriber_id?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          issued_at?: string
          redeemed_at?: string | null
          redeemed_meta?: Json | null
          subscriber_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      landing_conversions: {
        Row: {
          created_at: string
          destination_url: string
          event_type: string
          id: string
          page_slug: string
          referrer: string | null
          session_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destination_url: string
          event_type?: string
          id?: string
          page_slug: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          destination_url?: string
          event_type?: string
          id?: string
          page_slug?: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      lead_quality_feedback: {
        Row: {
          application_submitted: boolean
          booked_call: boolean
          campaign_id: string | null
          created_at: string
          id: string
          lead_email: string | null
          lead_name: string | null
          lead_source: string
          no_show: boolean
          notes: string | null
          objections: string | null
          outcome: string
          qualification_status: string
          revenue_value_cents: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          application_submitted?: boolean
          booked_call?: boolean
          campaign_id?: string | null
          created_at?: string
          id?: string
          lead_email?: string | null
          lead_name?: string | null
          lead_source?: string
          no_show?: boolean
          notes?: string | null
          objections?: string | null
          outcome?: string
          qualification_status?: string
          revenue_value_cents?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          application_submitted?: boolean
          booked_call?: boolean
          campaign_id?: string | null
          created_at?: string
          id?: string
          lead_email?: string | null
          lead_name?: string | null
          lead_source?: string
          no_show?: boolean
          notes?: string | null
          objections?: string | null
          outcome?: string
          qualification_status?: string
          revenue_value_cents?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lead_scores: {
        Row: {
          audience_segment: string | null
          created_at: string
          email: string
          id: string
          last_activity_at: string | null
          score: number
          signals: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_segment?: string | null
          created_at?: string
          email: string
          id?: string
          last_activity_at?: string | null
          score?: number
          signals?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          audience_segment?: string | null
          created_at?: string
          email?: string
          id?: string
          last_activity_at?: string | null
          score?: number
          signals?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      learning_track_progress: {
        Row: {
          certificate_issued_at: string | null
          completed_at: string | null
          completed_module_indices: number[]
          created_at: string
          current_module_index: number
          id: string
          last_accessed_at: string
          started_at: string
          track_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_issued_at?: string | null
          completed_at?: string | null
          completed_module_indices?: number[]
          created_at?: string
          current_module_index?: number
          id?: string
          last_accessed_at?: string
          started_at?: string
          track_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          certificate_issued_at?: string | null
          completed_at?: string | null
          completed_module_indices?: number[]
          created_at?: string
          current_module_index?: number
          id?: string
          last_accessed_at?: string
          started_at?: string
          track_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_track_progress_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "learning_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_tracks: {
        Row: {
          certificate_template: string | null
          created_at: string
          description: string | null
          display_order: number
          drip_days: number
          duration_minutes: number | null
          hero_image_url: string | null
          id: string
          level: string | null
          modules: NonNullable<Json>
          outcomes: Json | null
          pillar: string
          price_cents: number
          published: boolean
          slug: string
          stripe_price_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          certificate_template?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          drip_days?: number
          duration_minutes?: number | null
          hero_image_url?: string | null
          id?: string
          level?: string | null
          modules?: NonNullable<Json>
          outcomes?: Json | null
          pillar?: string
          price_cents?: number
          published?: boolean
          slug: string
          stripe_price_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          certificate_template?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          drip_days?: number
          duration_minutes?: number | null
          hero_image_url?: string | null
          id?: string
          level?: string | null
          modules?: NonNullable<Json>
          outcomes?: Json | null
          pillar?: string
          price_cents?: number
          published?: boolean
          slug?: string
          stripe_price_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      lifecycle_campaigns: {
        Row: {
          audience_segment: string | null
          created_at: string
          delay_hours: number
          html_body: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          subject: string
          trigger_event: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_segment?: string | null
          created_at?: string
          delay_hours?: number
          html_body: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          subject: string
          trigger_event?: string
          updated_at?: string
        }
        Update: {
          audience_segment?: string | null
          created_at?: string
          delay_hours?: number
          html_body?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          subject?: string
          trigger_event?: string
          updated_at?: string
        }
        Relationships: []
      }
      lifecycle_sends: {
        Row: {
          campaign_id: string
          created_at: string
          email: string
          error_message: string | null
          id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "lifecycle_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "lifecycle_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      live_poll_sessions: {
        Row: {
          active_poll_id: string | null
          created_at: string
          id: string
          join_code: string
          owner_id: string
          status: Database["public"]["Enums"]["live_session_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_poll_id?: string | null
          created_at?: string
          id?: string
          join_code: string
          owner_id: string
          status?: Database["public"]["Enums"]["live_session_status"]
          title?: string
          updated_at?: string
        }
        Update: {
          active_poll_id?: string | null
          created_at?: string
          id?: string
          join_code?: string
          owner_id?: string
          status?: Database["public"]["Enums"]["live_session_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      live_poll_votes: {
        Row: {
          answer: NonNullable<Json>
          created_at: string
          id: string
          participant_id: string
          poll_id: string
        }
        ComputedFields: never
        Insert: {
          answer: NonNullable<Json>
          created_at?: string
          id?: string
          participant_id: string
          poll_id: string
        }
        Update: {
          answer?: NonNullable<Json>
          created_at?: string
          id?: string
          participant_id?: string
          poll_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "live_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      live_polls: {
        Row: {
          correct_answer: Json | null
          created_at: string
          id: string
          is_active: boolean
          options: NonNullable<Json>
          order_index: number
          question: string
          session_id: string
          type: Database["public"]["Enums"]["live_poll_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          correct_answer?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          order_index?: number
          question: string
          session_id: string
          type?: Database["public"]["Enums"]["live_poll_type"]
          updated_at?: string
        }
        Update: {
          correct_answer?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          order_index?: number
          question?: string
          session_id?: string
          type?: Database["public"]["Enums"]["live_poll_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_polls_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "live_poll_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_campaign_steps: {
        Row: {
          agent_name: string
          agent_role: string
          campaign_id: string
          created_at: string
          id: string
          input_data: Json | null
          output_data: Json | null
          skipped: boolean
          status: string
          step_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_name: string
          agent_role: string
          campaign_id: string
          created_at?: string
          id?: string
          input_data?: Json | null
          output_data?: Json | null
          skipped?: boolean
          status?: string
          step_number: number
          updated_at?: string
        }
        Update: {
          agent_name?: string
          agent_role?: string
          campaign_id?: string
          created_at?: string
          id?: string
          input_data?: Json | null
          output_data?: Json | null
          skipped?: boolean
          status?: string
          step_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_campaign_steps_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_campaigns: {
        Row: {
          audience: string | null
          brand: string
          campaign_name: string
          created_at: string
          cta: string | null
          current_step: number
          goal: string | null
          id: string
          notes: string | null
          offer_type: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          brand?: string
          campaign_name: string
          created_at?: string
          cta?: string | null
          current_step?: number
          goal?: string | null
          id?: string
          notes?: string | null
          offer_type?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          audience?: string | null
          brand?: string
          campaign_name?: string
          created_at?: string
          cta?: string | null
          current_step?: number
          goal?: string | null
          id?: string
          notes?: string | null
          offer_type?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      marketing_feedback: {
        Row: {
          analysis: Json | null
          campaign_id: string | null
          content: string
          created_at: string
          feedback_type: string
          id: string
          recommendations: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analysis?: Json | null
          campaign_id?: string | null
          content: string
          created_at?: string
          feedback_type?: string
          id?: string
          recommendations?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          analysis?: Json | null
          campaign_id?: string | null
          content?: string
          created_at?: string
          feedback_type?: string
          id?: string
          recommendations?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_feedback_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "marketing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_weekly_plans: {
        Row: {
          content_ideas: Json | null
          created_at: string
          email_concept: Json | null
          id: string
          priorities: Json | null
          status: string
          updated_at: string
          user_id: string
          visual_direction: Json | null
          week_start: string
        }
        ComputedFields: never
        Insert: {
          content_ideas?: Json | null
          created_at?: string
          email_concept?: Json | null
          id?: string
          priorities?: Json | null
          status?: string
          updated_at?: string
          user_id: string
          visual_direction?: Json | null
          week_start: string
        }
        Update: {
          content_ideas?: Json | null
          created_at?: string
          email_concept?: Json | null
          id?: string
          priorities?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
          visual_direction?: Json | null
          week_start?: string
        }
        Relationships: []
      }
      medicaid_claims: {
        Row: {
          amount_cents: number
          client_name: string
          created_at: string
          expected_pay_date: string | null
          id: string
          notes: string | null
          service_date: string
          service_type: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          client_name: string
          created_at?: string
          expected_pay_date?: string | null
          id?: string
          notes?: string | null
          service_date: string
          service_type?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          client_name?: string
          created_at?: string
          expected_pay_date?: string | null
          id?: string
          notes?: string | null
          service_date?: string
          service_type?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meeting_intake_responses: {
        Row: {
          answers: NonNullable<Json>
          booking_id: string
          event_type_id: string | null
          id: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          booking_id: string
          event_type_id?: string | null
          id?: string
          submitted_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          booking_id?: string
          event_type_id?: string | null
          id?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_intake_responses_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_intake_responses_event_type_id_fkey"
            columns: ["event_type_id"]
            isOneToOne: false
            referencedRelation: "event_types"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_intake_templates: {
        Row: {
          active: boolean
          created_at: string
          event_type_id: string | null
          id: string
          is_default: boolean
          name: string
          questions: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          event_type_id?: string | null
          id?: string
          is_default?: boolean
          name: string
          questions?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          event_type_id?: string | null
          id?: string
          is_default?: boolean
          name?: string
          questions?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_intake_templates_event_type_id_fkey"
            columns: ["event_type_id"]
            isOneToOne: false
            referencedRelation: "event_types"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_surveys: {
        Row: {
          answers: NonNullable<Json>
          booking_id: string
          completed_at: string | null
          expires_at: string
          id: string
          rating: number | null
          sent_at: string
          survey_token: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          booking_id: string
          completed_at?: string | null
          expires_at?: string
          id?: string
          rating?: number | null
          sent_at?: string
          survey_token: string
        }
        Update: {
          answers?: NonNullable<Json>
          booking_id?: string
          completed_at?: string | null
          expires_at?: string
          id?: string
          rating?: number | null
          sent_at?: string
          survey_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_surveys_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_pages: {
        Row: {
          active: boolean
          channel_id: string | null
          created_at: string
          fb_page_id: string
          id: string
          ig_business_account_id: string | null
          last_error: string | null
          last_webhook_at: string | null
          page_access_token: string
          page_name: string
          updated_at: string
          webhook_verify_token: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          channel_id?: string | null
          created_at?: string
          fb_page_id: string
          id?: string
          ig_business_account_id?: string | null
          last_error?: string | null
          last_webhook_at?: string | null
          page_access_token: string
          page_name: string
          updated_at?: string
          webhook_verify_token?: string
        }
        Update: {
          active?: boolean
          channel_id?: string | null
          created_at?: string
          fb_page_id?: string
          id?: string
          ig_business_account_id?: string | null
          last_error?: string | null
          last_webhook_at?: string | null
          page_access_token?: string
          page_name?: string
          updated_at?: string
          webhook_verify_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_pages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_comments: {
        Row: {
          body: string
          created_at: string
          display_name: string
          id: string
          slug: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          display_name: string
          id?: string
          slug: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          display_name?: string
          id?: string
          slug?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      newsletter_issues: {
        Row: {
          act_md: string | null
          audience_segments: string[]
          author: string
          body_markdown: string
          challenge_action: string | null
          challenge_question: string | null
          connected_blog_slug: string | null
          connected_podcast_episode_id: string | null
          created_at: string
          cta_label: string | null
          cta_url: string | null
          data_json: NonNullable<Json>
          excerpt: string
          featured_image: string | null
          featured_image_alt: string | null
          featured_resource_description: string | null
          featured_resource_label: string | null
          featured_resource_url: string | null
          id: string
          issue_date: string
          issue_number: string
          lead_md: string | null
          published: boolean
          published_at: string | null
          slug: string
          theme: string | null
          think_md: string | null
          title_line1: string
          title_line2: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          act_md?: string | null
          audience_segments?: string[]
          author?: string
          body_markdown?: string
          challenge_action?: string | null
          challenge_question?: string | null
          connected_blog_slug?: string | null
          connected_podcast_episode_id?: string | null
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          data_json?: NonNullable<Json>
          excerpt?: string
          featured_image?: string | null
          featured_image_alt?: string | null
          featured_resource_description?: string | null
          featured_resource_label?: string | null
          featured_resource_url?: string | null
          id?: string
          issue_date?: string
          issue_number?: string
          lead_md?: string | null
          published?: boolean
          published_at?: string | null
          slug: string
          theme?: string | null
          think_md?: string | null
          title_line1?: string
          title_line2?: string
          updated_at?: string
        }
        Update: {
          act_md?: string | null
          audience_segments?: string[]
          author?: string
          body_markdown?: string
          challenge_action?: string | null
          challenge_question?: string | null
          connected_blog_slug?: string | null
          connected_podcast_episode_id?: string | null
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          data_json?: NonNullable<Json>
          excerpt?: string
          featured_image?: string | null
          featured_image_alt?: string | null
          featured_resource_description?: string | null
          featured_resource_label?: string | null
          featured_resource_url?: string | null
          id?: string
          issue_date?: string
          issue_number?: string
          lead_md?: string | null
          published?: boolean
          published_at?: string | null
          slug?: string
          theme?: string | null
          think_md?: string | null
          title_line1?: string
          title_line2?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_reactions: {
        Row: {
          created_at: string
          fingerprint: string
          id: string
          kind: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          id?: string
          kind: string
          slug: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          id?: string
          kind?: string
          slug?: string
        }
        Relationships: []
      }
      newsletter_signups: {
        Row: {
          beehiiv_status: string | null
          beehiiv_subscriber_id: string | null
          challenge: string | null
          created_at: string
          email: string
          first_name: string | null
          id: string
          interests: string[]
          referrer: string | null
          source: string | null
          trial_code_id: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          welcome_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          beehiiv_status?: string | null
          beehiiv_subscriber_id?: string | null
          challenge?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          interests?: string[]
          referrer?: string | null
          source?: string | null
          trial_code_id?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          welcome_sent_at?: string | null
        }
        Update: {
          beehiiv_status?: string | null
          beehiiv_subscriber_id?: string | null
          challenge?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          interests?: string[]
          referrer?: string | null
          source?: string | null
          trial_code_id?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          welcome_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_signups_trial_code_id_fkey"
            columns: ["trial_code_id"]
            isOneToOne: false
            referencedRelation: "iwill_trial_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_dedupe: {
        Row: {
          created_at: string
          kind: string
          resource_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kind: string
          resource_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          resource_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string | null
          body: string | null
          comment_id: string | null
          created_at: string
          id: string
          link: string | null
          post_id: string | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          body?: string | null
          comment_id?: string | null
          created_at?: string
          id?: string
          link?: string | null
          post_id?: string | null
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          actor_id?: string | null
          body?: string | null
          comment_id?: string | null
          created_at?: string
          id?: string
          link?: string | null
          post_id?: string | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      offer_launches: {
        Row: {
          completed_at: string | null
          created_at: string
          deck_outline: Json | null
          elapsed_seconds: number | null
          email: string | null
          email_sequence: Json | null
          funnel_copy: Json | null
          id: string
          input: NonNullable<Json>
          pillar: string | null
          roi_preset: Json | null
          share_token: string
          social_posts: Json | null
          status: string
          user_id: string | null
          vsl_script: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          deck_outline?: Json | null
          elapsed_seconds?: number | null
          email?: string | null
          email_sequence?: Json | null
          funnel_copy?: Json | null
          id?: string
          input: NonNullable<Json>
          pillar?: string | null
          roi_preset?: Json | null
          share_token?: string
          social_posts?: Json | null
          status?: string
          user_id?: string | null
          vsl_script?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          deck_outline?: Json | null
          elapsed_seconds?: number | null
          email?: string | null
          email_sequence?: Json | null
          funnel_copy?: Json | null
          id?: string
          input?: NonNullable<Json>
          pillar?: string | null
          roi_preset?: Json | null
          share_token?: string
          social_posts?: Json | null
          status?: string
          user_id?: string | null
          vsl_script?: string | null
        }
        Relationships: []
      }
      output_citations: {
        Row: {
          content_version_id: string | null
          created_at: string
          excerpt_pointer: string | null
          field_name: string
          id: string
          scripture_reference_id: string | null
          worker_output_id: string
        }
        ComputedFields: never
        Insert: {
          content_version_id?: string | null
          created_at?: string
          excerpt_pointer?: string | null
          field_name: string
          id?: string
          scripture_reference_id?: string | null
          worker_output_id: string
        }
        Update: {
          content_version_id?: string | null
          created_at?: string
          excerpt_pointer?: string | null
          field_name?: string
          id?: string
          scripture_reference_id?: string | null
          worker_output_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "output_citations_content_version_id_fkey"
            columns: ["content_version_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "output_citations_scripture_reference_id_fkey"
            columns: ["scripture_reference_id"]
            isOneToOne: false
            referencedRelation: "scripture_references"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "output_citations_worker_output_id_fkey"
            columns: ["worker_output_id"]
            isOneToOne: false
            referencedRelation: "worker_outputs"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_enrollments: {
        Row: {
          current_step: number
          enrolled_at: string
          id: string
          lead_id: string
          next_step_at: string | null
          sequence_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_step?: number
          enrolled_at?: string
          id?: string
          lead_id: string
          next_step_at?: string | null
          sequence_id: string
          status?: string
          user_id: string
        }
        Update: {
          current_step?: number
          enrolled_at?: string
          id?: string
          lead_id?: string
          next_step_at?: string | null
          sequence_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_enrollments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "outreach_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "outreach_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_leads: {
        Row: {
          calls_answered: number
          company: string | null
          created_at: string
          email: string | null
          email_clicks: number
          email_opens: number
          engagement_score: number
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          score: number
          score_label: string
          sms_replies: number
          source: string
          status: string
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calls_answered?: number
          company?: string | null
          created_at?: string
          email?: string | null
          email_clicks?: number
          email_opens?: number
          engagement_score?: number
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          score?: number
          score_label?: string
          sms_replies?: number
          source?: string
          status?: string
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          calls_answered?: number
          company?: string | null
          created_at?: string
          email?: string | null
          email_clicks?: number
          email_opens?: number
          engagement_score?: number
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          score?: number
          score_label?: string
          sms_replies?: number
          source?: string
          status?: string
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      outreach_sequences: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      outreach_steps: {
        Row: {
          body: string | null
          channel: string
          created_at: string
          delay_days: number
          id: string
          sequence_id: string
          step_order: number
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          channel?: string
          created_at?: string
          delay_days?: number
          id?: string
          sequence_id: string
          step_order?: number
          subject?: string | null
        }
        Update: {
          body?: string | null
          channel?: string
          created_at?: string
          delay_days?: number
          id?: string
          sequence_id?: string
          step_order?: number
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outreach_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "outreach_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      paydex_scores: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          recorded_at: string
          score: number
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          score: number
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          score?: number
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          created_at: string
          goals: string[] | null
          habits_json: Json | null
          id: string
          review_json: Json | null
          status: string
          updated_at: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goals?: string[] | null
          habits_json?: Json | null
          id?: string
          review_json?: Json | null
          status?: string
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          goals?: string[] | null
          habits_json?: Json | null
          id?: string
          review_json?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      podcast_episodes: {
        Row: {
          audio_url: string | null
          cover_url: string | null
          created_at: string
          description: string
          duration_seconds: number | null
          episode_number: number | null
          explicit: boolean
          file_size_bytes: number | null
          id: string
          itunes_episode_type: string
          published_at: string | null
          script: Json | null
          season: number
          show_id: string
          show_notes_md: string | null
          slug: string
          source_input: NonNullable<Json>
          source_type: string
          status: string
          title: string
          transcript: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          duration_seconds?: number | null
          episode_number?: number | null
          explicit?: boolean
          file_size_bytes?: number | null
          id?: string
          itunes_episode_type?: string
          published_at?: string | null
          script?: Json | null
          season?: number
          show_id: string
          show_notes_md?: string | null
          slug: string
          source_input?: NonNullable<Json>
          source_type?: string
          status?: string
          title: string
          transcript?: string | null
          updated_at?: string
        }
        Update: {
          audio_url?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          duration_seconds?: number | null
          episode_number?: number | null
          explicit?: boolean
          file_size_bytes?: number | null
          id?: string
          itunes_episode_type?: string
          published_at?: string | null
          script?: Json | null
          season?: number
          show_id?: string
          show_notes_md?: string | null
          slug?: string
          source_input?: NonNullable<Json>
          source_type?: string
          status?: string
          title?: string
          transcript?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "podcast_episodes_show_id_fkey"
            columns: ["show_id"]
            isOneToOne: false
            referencedRelation: "podcast_shows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "podcast_episodes_show_id_fkey"
            columns: ["show_id"]
            isOneToOne: false
            referencedRelation: "podcast_shows_public"
            referencedColumns: ["id"]
          },
        ]
      }
      podcast_public_settings: {
        Row: {
          apple_show_url: string | null
          author: string | null
          cover_url: string | null
          default_riverside_studio_url: string | null
          description: string | null
          id: number
          recording_day_of_week: number | null
          recording_end_time: string | null
          recording_start_time: string | null
          recording_timezone: string | null
          site_url: string | null
          spotify_show_url: string | null
          title: string | null
          youtube_channel_url: string | null
        }
        ComputedFields: never
        Insert: {
          apple_show_url?: string | null
          author?: string | null
          cover_url?: string | null
          default_riverside_studio_url?: string | null
          description?: string | null
          id: number
          recording_day_of_week?: number | null
          recording_end_time?: string | null
          recording_start_time?: string | null
          recording_timezone?: string | null
          site_url?: string | null
          spotify_show_url?: string | null
          title?: string | null
          youtube_channel_url?: string | null
        }
        Update: {
          apple_show_url?: string | null
          author?: string | null
          cover_url?: string | null
          default_riverside_studio_url?: string | null
          description?: string | null
          id?: number
          recording_day_of_week?: number | null
          recording_end_time?: string | null
          recording_start_time?: string | null
          recording_timezone?: string | null
          site_url?: string | null
          spotify_show_url?: string | null
          title?: string | null
          youtube_channel_url?: string | null
        }
        Relationships: []
      }
      podcast_reminders: {
        Row: {
          application_id: string | null
          channel: string
          created_at: string
          episode_id: string
          error: string | null
          id: string
          offset_key: string
          provider_message_id: string | null
          recipient: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          channel: string
          created_at?: string
          episode_id: string
          error?: string | null
          id?: string
          offset_key: string
          provider_message_id?: string | null
          recipient: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          application_id?: string | null
          channel?: string
          created_at?: string
          episode_id?: string
          error?: string | null
          id?: string
          offset_key?: string
          provider_message_id?: string | null
          recipient?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "podcast_reminders_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "iwill_guest_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "podcast_reminders_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "iwill_episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      podcast_settings: {
        Row: {
          apple_show_url: string | null
          author: string
          category: string
          copyright: string
          cover_url: string
          default_riverside_studio_url: string | null
          description: string
          explicit: boolean
          id: number
          language: string
          owner_email: string
          owner_name: string
          recording_day_of_week: number | null
          recording_end_time: string | null
          recording_start_time: string | null
          recording_timezone: string | null
          site_url: string
          spotify_show_url: string | null
          subcategory: string | null
          title: string
          updated_at: string
          youtube_channel_url: string | null
        }
        ComputedFields: never
        Insert: {
          apple_show_url?: string | null
          author?: string
          category?: string
          copyright?: string
          cover_url?: string
          default_riverside_studio_url?: string | null
          description?: string
          explicit?: boolean
          id?: number
          language?: string
          owner_email?: string
          owner_name?: string
          recording_day_of_week?: number | null
          recording_end_time?: string | null
          recording_start_time?: string | null
          recording_timezone?: string | null
          site_url?: string
          spotify_show_url?: string | null
          subcategory?: string | null
          title?: string
          updated_at?: string
          youtube_channel_url?: string | null
        }
        Update: {
          apple_show_url?: string | null
          author?: string
          category?: string
          copyright?: string
          cover_url?: string
          default_riverside_studio_url?: string | null
          description?: string
          explicit?: boolean
          id?: number
          language?: string
          owner_email?: string
          owner_name?: string
          recording_day_of_week?: number | null
          recording_end_time?: string | null
          recording_start_time?: string | null
          recording_timezone?: string | null
          site_url?: string
          spotify_show_url?: string | null
          subcategory?: string | null
          title?: string
          updated_at?: string
          youtube_channel_url?: string | null
        }
        Relationships: []
      }
      podcast_shows: {
        Row: {
          author: string
          category: string
          cohost_voice_id: string | null
          copyright: string | null
          cover_url: string | null
          created_at: string
          default_voice_id: string | null
          description: string
          explicit: boolean
          id: string
          intro_audio_url: string | null
          itunes_type: string
          language: string
          link: string | null
          outro_audio_url: string | null
          owner_email: string | null
          owner_name: string | null
          slug: string
          subcategory: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          category?: string
          cohost_voice_id?: string | null
          copyright?: string | null
          cover_url?: string | null
          created_at?: string
          default_voice_id?: string | null
          description?: string
          explicit?: boolean
          id?: string
          intro_audio_url?: string | null
          itunes_type?: string
          language?: string
          link?: string | null
          outro_audio_url?: string | null
          owner_email?: string | null
          owner_name?: string | null
          slug: string
          subcategory?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string
          cohost_voice_id?: string | null
          copyright?: string | null
          cover_url?: string | null
          created_at?: string
          default_voice_id?: string | null
          description?: string
          explicit?: boolean
          id?: string
          intro_audio_url?: string | null
          itunes_type?: string
          language?: string
          link?: string | null
          outro_audio_url?: string | null
          owner_email?: string | null
          owner_name?: string | null
          slug?: string
          subcategory?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      podcast_voices: {
        Row: {
          created_at: string
          description: string | null
          elevenlabs_voice_id: string
          id: string
          name: string
          preview_url: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          elevenlabs_voice_id: string
          id?: string
          name: string
          preview_url?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          elevenlabs_voice_id?: string
          id?: string
          name?: string
          preview_url?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      pos_brands: {
        Row: {
          audience: string | null
          avoid: string | null
          brand_name: string
          created_at: string
          default_cta: string | null
          default_intro_url: string | null
          default_outro_url: string | null
          description: string | null
          id: string
          logo_url: string | null
          primary_color: string | null
          secondary_color: string | null
          show_name: string | null
          topics: string | null
          updated_at: string
          user_id: string
          voice: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          avoid?: string | null
          brand_name: string
          created_at?: string
          default_cta?: string | null
          default_intro_url?: string | null
          default_outro_url?: string | null
          description?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          show_name?: string | null
          topics?: string | null
          updated_at?: string
          user_id: string
          voice?: string | null
          website?: string | null
        }
        Update: {
          audience?: string | null
          avoid?: string | null
          brand_name?: string
          created_at?: string
          default_cta?: string | null
          default_intro_url?: string | null
          default_outro_url?: string | null
          description?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          show_name?: string | null
          topics?: string | null
          updated_at?: string
          user_id?: string
          voice?: string | null
          website?: string | null
        }
        Relationships: []
      }
      pos_collaborators: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string
          project_id: string
          role: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by: string
          project_id: string
          role?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string
          project_id?: string
          role?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pos_collaborators_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_edit_decisions: {
        Row: {
          action: string
          created_at: string
          end_time: number
          id: string
          metadata: NonNullable<Json>
          project_id: string
          start_time: number
        }
        ComputedFields: never
        Insert: {
          action?: string
          created_at?: string
          end_time: number
          id?: string
          metadata?: NonNullable<Json>
          project_id: string
          start_time: number
        }
        Update: {
          action?: string
          created_at?: string
          end_time?: number
          id?: string
          metadata?: NonNullable<Json>
          project_id?: string
          start_time?: number
        }
        Relationships: [
          {
            foreignKeyName: "pos_edit_decisions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_exports: {
        Row: {
          attempts: number
          claimed_at: string | null
          created_at: string
          edl: NonNullable<Json>
          error_message: string | null
          export_type: string
          format: string
          id: string
          options: NonNullable<Json>
          output_url: string | null
          priority: number
          progress: number
          project_id: string
          status: string
          updated_at: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          edl?: NonNullable<Json>
          error_message?: string | null
          export_type: string
          format: string
          id?: string
          options?: NonNullable<Json>
          output_url?: string | null
          priority?: number
          progress?: number
          project_id: string
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Update: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          edl?: NonNullable<Json>
          error_message?: string | null
          export_type?: string
          format?: string
          id?: string
          options?: NonNullable<Json>
          output_url?: string | null
          priority?: number
          progress?: number
          project_id?: string
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pos_exports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_generated_content: {
        Row: {
          content: NonNullable<Json>
          content_type: string
          created_at: string
          id: string
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          content_type: string
          created_at?: string
          id?: string
          project_id: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          content_type?: string
          created_at?: string
          id?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_generated_content_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_link_imports: {
        Row: {
          claimed_at: string | null
          created_at: string
          error: string | null
          id: string
          project_id: string | null
          status: string
          title: string | null
          updated_at: string
          url: string
          user_id: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          created_at?: string
          error?: string | null
          id?: string
          project_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          url: string
          user_id: string
          worker_id?: string | null
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          error?: string | null
          id?: string
          project_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          url?: string
          user_id?: string
          worker_id?: string | null
        }
        Relationships: []
      }
      pos_projects: {
        Row: {
          ad_breaks: NonNullable<Json>
          audio_name: string | null
          audio_path: string | null
          audio_size: number | null
          audio_type: string | null
          brand_id: string | null
          cold_open_clips: NonNullable<Json>
          cold_open_enabled: boolean
          cold_open_end: number
          cold_open_gap_seconds: number
          cold_open_start: number
          created_at: string
          description: string | null
          duration: number | null
          error_message: string | null
          guest_bio: string | null
          guest_email: string | null
          guest_headshot_url: string | null
          guest_name: string | null
          guest_org: string | null
          guest_title: string | null
          guest_website: string | null
          highlight_voiceover_asset_id: string | null
          highlight_voiceover_gap_seconds: number
          host_name: string | null
          id: string
          intro_asset_id: string | null
          intro_overlap_seconds: number
          intro_to_episode_gap_seconds: number
          intro_trim_seconds: number
          loudness_target_lufs: number
          lower_thirds: NonNullable<Json>
          media_name: string | null
          media_path: string | null
          media_size: number | null
          media_type: string | null
          music_duck_db: number
          music_fade_seconds: number
          music_target_lufs: number
          normalize_loudness: boolean
          notes: string | null
          outro_asset_id: string | null
          outro_overlap_seconds: number
          status: string
          thumbnail_url: string | null
          title: string
          transcript_status: string
          transition_seconds: number
          transition_style: string
          updated_at: string
          user_id: string
          voice_claimed_at: string | null
          voice_error: string | null
          voice_path: string | null
          voice_status: string | null
        }
        ComputedFields: never
        Insert: {
          ad_breaks?: NonNullable<Json>
          audio_name?: string | null
          audio_path?: string | null
          audio_size?: number | null
          audio_type?: string | null
          brand_id?: string | null
          cold_open_clips?: NonNullable<Json>
          cold_open_enabled?: boolean
          cold_open_end?: number
          cold_open_gap_seconds?: number
          cold_open_start?: number
          created_at?: string
          description?: string | null
          duration?: number | null
          error_message?: string | null
          guest_bio?: string | null
          guest_email?: string | null
          guest_headshot_url?: string | null
          guest_name?: string | null
          guest_org?: string | null
          guest_title?: string | null
          guest_website?: string | null
          highlight_voiceover_asset_id?: string | null
          highlight_voiceover_gap_seconds?: number
          host_name?: string | null
          id?: string
          intro_asset_id?: string | null
          intro_overlap_seconds?: number
          intro_to_episode_gap_seconds?: number
          intro_trim_seconds?: number
          loudness_target_lufs?: number
          lower_thirds?: NonNullable<Json>
          media_name?: string | null
          media_path?: string | null
          media_size?: number | null
          media_type?: string | null
          music_duck_db?: number
          music_fade_seconds?: number
          music_target_lufs?: number
          normalize_loudness?: boolean
          notes?: string | null
          outro_asset_id?: string | null
          outro_overlap_seconds?: number
          status?: string
          thumbnail_url?: string | null
          title?: string
          transcript_status?: string
          transition_seconds?: number
          transition_style?: string
          updated_at?: string
          user_id: string
          voice_claimed_at?: string | null
          voice_error?: string | null
          voice_path?: string | null
          voice_status?: string | null
        }
        Update: {
          ad_breaks?: NonNullable<Json>
          audio_name?: string | null
          audio_path?: string | null
          audio_size?: number | null
          audio_type?: string | null
          brand_id?: string | null
          cold_open_clips?: NonNullable<Json>
          cold_open_enabled?: boolean
          cold_open_end?: number
          cold_open_gap_seconds?: number
          cold_open_start?: number
          created_at?: string
          description?: string | null
          duration?: number | null
          error_message?: string | null
          guest_bio?: string | null
          guest_email?: string | null
          guest_headshot_url?: string | null
          guest_name?: string | null
          guest_org?: string | null
          guest_title?: string | null
          guest_website?: string | null
          highlight_voiceover_asset_id?: string | null
          highlight_voiceover_gap_seconds?: number
          host_name?: string | null
          id?: string
          intro_asset_id?: string | null
          intro_overlap_seconds?: number
          intro_to_episode_gap_seconds?: number
          intro_trim_seconds?: number
          loudness_target_lufs?: number
          lower_thirds?: NonNullable<Json>
          media_name?: string | null
          media_path?: string | null
          media_size?: number | null
          media_type?: string | null
          music_duck_db?: number
          music_fade_seconds?: number
          music_target_lufs?: number
          normalize_loudness?: boolean
          notes?: string | null
          outro_asset_id?: string | null
          outro_overlap_seconds?: number
          status?: string
          thumbnail_url?: string | null
          title?: string
          transcript_status?: string
          transition_seconds?: number
          transition_style?: string
          updated_at?: string
          user_id?: string
          voice_claimed_at?: string | null
          voice_error?: string | null
          voice_path?: string | null
          voice_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pos_projects_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "pos_brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_projects_highlight_voiceover_asset_id_fkey"
            columns: ["highlight_voiceover_asset_id"]
            isOneToOne: false
            referencedRelation: "pos_show_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_projects_intro_asset_id_fkey"
            columns: ["intro_asset_id"]
            isOneToOne: false
            referencedRelation: "pos_show_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_projects_outro_asset_id_fkey"
            columns: ["outro_asset_id"]
            isOneToOne: false
            referencedRelation: "pos_show_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_show_assets: {
        Row: {
          brand_id: string | null
          created_at: string
          duration: number | null
          file_name: string | null
          file_size: number | null
          file_type: string | null
          id: string
          kind: string
          name: string
          storage_path: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand_id?: string | null
          created_at?: string
          duration?: number | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          kind: string
          name: string
          storage_path: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brand_id?: string | null
          created_at?: string
          duration?: number | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          kind?: string
          name?: string
          storage_path?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_show_assets_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "pos_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_speakers: {
        Row: {
          created_at: string
          id: string
          label: string
          name: string
          project_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          name: string
          project_id: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          name?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_speakers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_thumbnail_tests: {
        Row: {
          a_clicks: number
          a_end: string | null
          a_ended_at: string | null
          a_go_live_at: string | null
          a_impressions: number
          a_start: string | null
          a_started_at: string | null
          auto_rollover: boolean
          b_clicks: number
          b_end: string | null
          b_ended_at: string | null
          b_go_live_at: string | null
          b_impressions: number
          b_start: string | null
          b_started_at: string | null
          created_at: string
          id: string
          label: string | null
          last_synced_at: string | null
          live_variant: string | null
          project_id: string
          rollover_applied_at: string | null
          schedule_status: string | null
          status: string
          test_ends_at: string | null
          updated_at: string
          user_id: string
          variant_a_id: string | null
          variant_a_path: string
          variant_b_id: string | null
          variant_b_path: string
          video_id: string | null
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          a_clicks?: number
          a_end?: string | null
          a_ended_at?: string | null
          a_go_live_at?: string | null
          a_impressions?: number
          a_start?: string | null
          a_started_at?: string | null
          auto_rollover?: boolean
          b_clicks?: number
          b_end?: string | null
          b_ended_at?: string | null
          b_go_live_at?: string | null
          b_impressions?: number
          b_start?: string | null
          b_started_at?: string | null
          created_at?: string
          id?: string
          label?: string | null
          last_synced_at?: string | null
          live_variant?: string | null
          project_id: string
          rollover_applied_at?: string | null
          schedule_status?: string | null
          status?: string
          test_ends_at?: string | null
          updated_at?: string
          user_id: string
          variant_a_id?: string | null
          variant_a_path: string
          variant_b_id?: string | null
          variant_b_path: string
          video_id?: string | null
          winner?: string | null
        }
        Update: {
          a_clicks?: number
          a_end?: string | null
          a_ended_at?: string | null
          a_go_live_at?: string | null
          a_impressions?: number
          a_start?: string | null
          a_started_at?: string | null
          auto_rollover?: boolean
          b_clicks?: number
          b_end?: string | null
          b_ended_at?: string | null
          b_go_live_at?: string | null
          b_impressions?: number
          b_start?: string | null
          b_started_at?: string | null
          created_at?: string
          id?: string
          label?: string | null
          last_synced_at?: string | null
          live_variant?: string | null
          project_id?: string
          rollover_applied_at?: string | null
          schedule_status?: string | null
          status?: string
          test_ends_at?: string | null
          updated_at?: string
          user_id?: string
          variant_a_id?: string | null
          variant_a_path?: string
          variant_b_id?: string | null
          variant_b_path?: string
          video_id?: string | null
          winner?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pos_thumbnail_tests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_thumbnail_tests_variant_a_id_fkey"
            columns: ["variant_a_id"]
            isOneToOne: false
            referencedRelation: "pos_thumbnails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_thumbnail_tests_variant_b_id_fkey"
            columns: ["variant_b_id"]
            isOneToOne: false
            referencedRelation: "pos_thumbnails"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_thumbnails: {
        Row: {
          created_at: string
          id: string
          is_selected: boolean
          notes: string | null
          overlay_text: string | null
          path: string
          project_id: string
          reason: string | null
          score: number | null
          style: string | null
          tips: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_selected?: boolean
          notes?: string | null
          overlay_text?: string | null
          path: string
          project_id: string
          reason?: string | null
          score?: number | null
          style?: string | null
          tips?: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_selected?: boolean
          notes?: string | null
          overlay_text?: string | null
          path?: string
          project_id?: string
          reason?: string | null
          score?: number | null
          style?: string | null
          tips?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      pos_tracks: {
        Row: {
          created_at: string
          duration: number | null
          id: string
          kind: string
          label: string | null
          mime_type: string | null
          project_id: string
          size_bytes: number | null
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration?: number | null
          id?: string
          kind: string
          label?: string | null
          mime_type?: string | null
          project_id: string
          size_bytes?: number | null
          storage_path: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration?: number | null
          id?: string
          kind?: string
          label?: string | null
          mime_type?: string | null
          project_id?: string
          size_bytes?: number | null
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_tracks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_transcript_segments: {
        Row: {
          confidence: number | null
          created_at: string
          edited_text: string | null
          end_time: number
          highlighted: boolean
          id: string
          project_id: string
          removed: boolean
          seq: number
          speaker_id: string | null
          start_time: number
          text: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          edited_text?: string | null
          end_time?: number
          highlighted?: boolean
          id?: string
          project_id: string
          removed?: boolean
          seq?: number
          speaker_id?: string | null
          start_time?: number
          text?: string
        }
        Update: {
          confidence?: number | null
          created_at?: string
          edited_text?: string | null
          end_time?: number
          highlighted?: boolean
          id?: string
          project_id?: string
          removed?: boolean
          seq?: number
          speaker_id?: string | null
          start_time?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_transcript_segments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_transcript_segments_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: false
            referencedRelation: "pos_speakers"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_transcript_versions: {
        Row: {
          created_at: string
          id: string
          label: string
          project_id: string
          segment_count: number
          segments: NonNullable<Json>
          speakers: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label?: string
          project_id: string
          segment_count?: number
          segments?: NonNullable<Json>
          speakers?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          project_id?: string
          segment_count?: number
          segments?: NonNullable<Json>
          speakers?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "pos_transcript_versions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "pos_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          parent_id: string | null
          post_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          parent_id?: string | null
          post_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          parent_id?: string | null
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "member_directory"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "post_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reactions: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reaction_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          experience_level: string | null
          goals: string[] | null
          id: string
          interests: string[] | null
          leadership_focus: string[] | null
          linkedin_url: string | null
          location: string | null
          onboarding_state: NonNullable<Json>
          primary_pathway: string | null
          professional_background: string | null
          qsv_notify_threshold: string
          updated_at: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          experience_level?: string | null
          goals?: string[] | null
          id?: string
          interests?: string[] | null
          leadership_focus?: string[] | null
          linkedin_url?: string | null
          location?: string | null
          onboarding_state?: NonNullable<Json>
          primary_pathway?: string | null
          professional_background?: string | null
          qsv_notify_threshold?: string
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          experience_level?: string | null
          goals?: string[] | null
          id?: string
          interests?: string[] | null
          leadership_focus?: string[] | null
          linkedin_url?: string | null
          location?: string | null
          onboarding_state?: NonNullable<Json>
          primary_pathway?: string | null
          professional_background?: string | null
          qsv_notify_threshold?: string
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      project_milestones: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          project_id: string
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          project_id: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          project_id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          milestone_id: string | null
          priority: string
          project_id: string
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          milestone_id?: string | null
          priority?: string
          project_id: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          milestone_id?: string | null
          priority?: string
          project_id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_tasks_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "project_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget_cents: number | null
          client_id: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          name: string
          priority: string
          progress_pct: number
          start_date: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          budget_cents?: number | null
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          name: string
          priority?: string
          progress_pct?: number
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          budget_cents?: number | null
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          name?: string
          priority?: string
          progress_pct?: number
          start_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      promissory_notes: {
        Row: {
          additional_terms: string | null
          client_id: string | null
          created_at: string
          default_after_days: number | null
          default_interest_rate: number | null
          demo_audio_url: string | null
          demo_date: string | null
          esign_consent_accepted_at: string | null
          esign_consent_text: string | null
          grace_period_days: number | null
          id: string
          interest_rate: number
          interest_type: string
          late_fee_cents: number | null
          late_fee_type: string | null
          lender_signature_data_url: string | null
          notes: string | null
          payment_frequency: string
          principal_cents: number
          sent_at: string | null
          share_token: string
          signature_data_url: string | null
          signature_hash: string | null
          signed_at: string | null
          signer_ip: string | null
          signer_name: string | null
          signer_user_agent: string | null
          start_date: string | null
          status: string
          term_months: number
          title: string
          tts_overview: string | null
          updated_at: string
          user_id: string
          valid_until: string | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          additional_terms?: string | null
          client_id?: string | null
          created_at?: string
          default_after_days?: number | null
          default_interest_rate?: number | null
          demo_audio_url?: string | null
          demo_date?: string | null
          esign_consent_accepted_at?: string | null
          esign_consent_text?: string | null
          grace_period_days?: number | null
          id?: string
          interest_rate?: number
          interest_type?: string
          late_fee_cents?: number | null
          late_fee_type?: string | null
          lender_signature_data_url?: string | null
          notes?: string | null
          payment_frequency?: string
          principal_cents?: number
          sent_at?: string | null
          share_token?: string
          signature_data_url?: string | null
          signature_hash?: string | null
          signed_at?: string | null
          signer_ip?: string | null
          signer_name?: string | null
          signer_user_agent?: string | null
          start_date?: string | null
          status?: string
          term_months?: number
          title: string
          tts_overview?: string | null
          updated_at?: string
          user_id: string
          valid_until?: string | null
          viewed_at?: string | null
        }
        Update: {
          additional_terms?: string | null
          client_id?: string | null
          created_at?: string
          default_after_days?: number | null
          default_interest_rate?: number | null
          demo_audio_url?: string | null
          demo_date?: string | null
          esign_consent_accepted_at?: string | null
          esign_consent_text?: string | null
          grace_period_days?: number | null
          id?: string
          interest_rate?: number
          interest_type?: string
          late_fee_cents?: number | null
          late_fee_type?: string | null
          lender_signature_data_url?: string | null
          notes?: string | null
          payment_frequency?: string
          principal_cents?: number
          sent_at?: string | null
          share_token?: string
          signature_data_url?: string | null
          signature_hash?: string | null
          signed_at?: string | null
          signer_ip?: string | null
          signer_name?: string | null
          signer_user_agent?: string | null
          start_date?: string | null
          status?: string
          term_months?: number
          title?: string
          tts_overview?: string | null
          updated_at?: string
          user_id?: string
          valid_until?: string | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promissory_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      promissory_payment_reminders: {
        Row: {
          channel: string
          error_message: string | null
          id: string
          note_id: string
          payment_id: string
          reminder_type: string
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          error_message?: string | null
          id?: string
          note_id: string
          payment_id: string
          reminder_type?: string
          sent_at?: string
          status?: string
        }
        Update: {
          channel?: string
          error_message?: string | null
          id?: string
          note_id?: string
          payment_id?: string
          reminder_type?: string
          sent_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "promissory_payment_reminders_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "promissory_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promissory_payment_reminders_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "promissory_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      promissory_payments: {
        Row: {
          created_at: string
          due_date: string
          id: string
          interest_cents: number
          last_reminder_sent_at: string | null
          late_fee_applied_cents: number | null
          note_id: string
          notes: string | null
          paid_amount_cents: number | null
          paid_at: string | null
          payment_number: number
          principal_cents: number
          status: string
          total_cents: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date: string
          id?: string
          interest_cents?: number
          last_reminder_sent_at?: string | null
          late_fee_applied_cents?: number | null
          note_id: string
          notes?: string | null
          paid_amount_cents?: number | null
          paid_at?: string | null
          payment_number: number
          principal_cents?: number
          status?: string
          total_cents?: number
        }
        Update: {
          created_at?: string
          due_date?: string
          id?: string
          interest_cents?: number
          last_reminder_sent_at?: string | null
          late_fee_applied_cents?: number | null
          note_id?: string
          notes?: string | null
          paid_amount_cents?: number | null
          paid_at?: string | null
          payment_number?: number
          principal_cents?: number
          status?: string
          total_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "promissory_payments_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "promissory_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      proof_vault: {
        Row: {
          asset_url: string | null
          body: string | null
          created_at: string
          external_url: string | null
          id: string
          is_active: boolean
          lanes: string[]
          proof_type: string
          tags: string[] | null
          title: string
          updated_at: string
          usage_count: number
        }
        ComputedFields: never
        Insert: {
          asset_url?: string | null
          body?: string | null
          created_at?: string
          external_url?: string | null
          id?: string
          is_active?: boolean
          lanes?: string[]
          proof_type: string
          tags?: string[] | null
          title: string
          updated_at?: string
          usage_count?: number
        }
        Update: {
          asset_url?: string | null
          body?: string | null
          created_at?: string
          external_url?: string | null
          id?: string
          is_active?: boolean
          lanes?: string[]
          proof_type?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          usage_count?: number
        }
        Relationships: []
      }
      proposal_line_items: {
        Row: {
          created_at: string
          description: string
          discount_pct: number
          id: string
          item_type: string
          proposal_id: string
          quantity: number
          sort_order: number
          unit_price_cents: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          discount_pct?: number
          id?: string
          item_type?: string
          proposal_id: string
          quantity?: number
          sort_order?: number
          unit_price_cents?: number
        }
        Update: {
          created_at?: string
          description?: string
          discount_pct?: number
          id?: string
          item_type?: string
          proposal_id?: string
          quantity?: number
          sort_order?: number
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "proposal_line_items_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_sections: {
        Row: {
          content: string | null
          created_at: string
          id: string
          proposal_id: string
          section_type: string
          sort_order: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          proposal_id: string
          section_type?: string
          sort_order?: number
          title?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          proposal_id?: string
          section_type?: string
          sort_order?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_sections_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          accepted_at: string | null
          client_id: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string
          decline_reason: string | null
          declined_at: string | null
          demo_audio_url: string | null
          demo_date: string | null
          id: string
          notes: string | null
          sent_at: string | null
          share_token: string
          signature_data_url: string | null
          signed_at: string | null
          signer_ip: string | null
          signer_name: string | null
          status: string
          summary: string | null
          template_type: string
          title: string
          tts_overview: string | null
          updated_at: string
          valid_until: string | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          client_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          decline_reason?: string | null
          declined_at?: string | null
          demo_audio_url?: string | null
          demo_date?: string | null
          id?: string
          notes?: string | null
          sent_at?: string | null
          share_token?: string
          signature_data_url?: string | null
          signed_at?: string | null
          signer_ip?: string | null
          signer_name?: string | null
          status?: string
          summary?: string | null
          template_type?: string
          title: string
          tts_overview?: string | null
          updated_at?: string
          valid_until?: string | null
          viewed_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          client_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          decline_reason?: string | null
          declined_at?: string | null
          demo_audio_url?: string | null
          demo_date?: string | null
          id?: string
          notes?: string | null
          sent_at?: string | null
          share_token?: string
          signature_data_url?: string | null
          signed_at?: string | null
          signer_ip?: string | null
          signer_name?: string | null
          status?: string
          summary?: string | null
          template_type?: string
          title?: string
          tts_overview?: string | null
          updated_at?: string
          valid_until?: string | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      prospect_api_credits: {
        Row: {
          credits_limit: number
          credits_used: number
          id: string
          period_month: string
          provider: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          credits_limit?: number
          credits_used?: number
          id?: string
          period_month: string
          provider: string
          updated_at?: string
          user_id: string
        }
        Update: {
          credits_limit?: number
          credits_used?: number
          id?: string
          period_month?: string
          provider?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prospect_hubspot_pushes: {
        Row: {
          created_at: string
          email: string
          error: string | null
          hubspot_contact_id: string | null
          id: string
          payload: Json | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          error?: string | null
          hubspot_contact_id?: string | null
          id?: string
          payload?: Json | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          error?: string | null
          hubspot_contact_id?: string | null
          id?: string
          payload?: Json | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      prospect_icp_templates: {
        Row: {
          created_at: string
          description: string | null
          filters: NonNullable<Json>
          id: string
          is_seed: boolean
          name: string
          owner_user_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          filters?: NonNullable<Json>
          id?: string
          is_seed?: boolean
          name: string
          owner_user_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          filters?: NonNullable<Json>
          id?: string
          is_seed?: boolean
          name?: string
          owner_user_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      prospect_list_items: {
        Row: {
          created_at: string
          id: string
          list_id: string
          notes: string | null
          result_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          list_id: string
          notes?: string | null
          result_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          list_id?: string
          notes?: string | null
          result_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospect_list_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "prospect_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospect_list_items_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "prospect_results"
            referencedColumns: ["id"]
          },
        ]
      }
      prospect_lists: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prospect_results: {
        Row: {
          company: string | null
          company_domain: string | null
          created_at: string
          email: string | null
          email_confidence: number | null
          email_status: string | null
          enrichment_source: string[] | null
          first_name: string | null
          full_name: string | null
          id: string
          industry: string | null
          intent_enriched_at: string | null
          intent_score: number | null
          intent_signals: Json | null
          last_name: string | null
          linkedin_enriched_at: string | null
          linkedin_headline: string | null
          linkedin_recent_posts: Json | null
          linkedin_url: string | null
          location: string | null
          personalization_snippet: string | null
          raw: Json | null
          search_id: string | null
          source: string
          tech_stack: string[] | null
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          company_domain?: string | null
          created_at?: string
          email?: string | null
          email_confidence?: number | null
          email_status?: string | null
          enrichment_source?: string[] | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          industry?: string | null
          intent_enriched_at?: string | null
          intent_score?: number | null
          intent_signals?: Json | null
          last_name?: string | null
          linkedin_enriched_at?: string | null
          linkedin_headline?: string | null
          linkedin_recent_posts?: Json | null
          linkedin_url?: string | null
          location?: string | null
          personalization_snippet?: string | null
          raw?: Json | null
          search_id?: string | null
          source?: string
          tech_stack?: string[] | null
          title?: string | null
          user_id: string
        }
        Update: {
          company?: string | null
          company_domain?: string | null
          created_at?: string
          email?: string | null
          email_confidence?: number | null
          email_status?: string | null
          enrichment_source?: string[] | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          industry?: string | null
          intent_enriched_at?: string | null
          intent_score?: number | null
          intent_signals?: Json | null
          last_name?: string | null
          linkedin_enriched_at?: string | null
          linkedin_headline?: string | null
          linkedin_recent_posts?: Json | null
          linkedin_url?: string | null
          location?: string | null
          personalization_snippet?: string | null
          raw?: Json | null
          search_id?: string | null
          source?: string
          tech_stack?: string[] | null
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospect_results_search_id_fkey"
            columns: ["search_id"]
            isOneToOne: false
            referencedRelation: "prospect_searches"
            referencedColumns: ["id"]
          },
        ]
      }
      prospect_saved_searches: {
        Row: {
          created_at: string
          filters: NonNullable<Json>
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prospect_search_alerts: {
        Row: {
          created_at: string
          id: string
          new_result_ids: string[] | null
          new_results_count: number
          notified: boolean
          saved_search_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          new_result_ids?: string[] | null
          new_results_count?: number
          notified?: boolean
          saved_search_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          new_result_ids?: string[] | null
          new_results_count?: number
          notified?: boolean
          saved_search_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospect_search_alerts_saved_search_id_fkey"
            columns: ["saved_search_id"]
            isOneToOne: false
            referencedRelation: "prospect_saved_searches"
            referencedColumns: ["id"]
          },
        ]
      }
      prospect_searches: {
        Row: {
          created_at: string
          filters: NonNullable<Json>
          id: string
          notes: string | null
          provider: string
          query_hash: string | null
          result_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          notes?: string | null
          provider?: string
          query_hash?: string | null
          result_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          notes?: string | null
          provider?: string
          query_hash?: string | null
          result_count?: number
          user_id?: string
        }
        Relationships: []
      }
      prospect_sequence_pushes: {
        Row: {
          created_at: string
          email: string
          error: string | null
          id: string
          prospect_result_id: string | null
          provider: string
          response: Json | null
          sequence_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          error?: string | null
          id?: string
          prospect_result_id?: string | null
          provider: string
          response?: Json | null
          sequence_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          error?: string | null
          id?: string
          prospect_result_id?: string | null
          provider?: string
          response?: Json | null
          sequence_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      prospect_suppression_list: {
        Row: {
          created_at: string
          domain: string | null
          email_hash: string
          id: string
          reason: string | null
          source: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain?: string | null
          email_hash: string
          id?: string
          reason?: string | null
          source?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          domain?: string | null
          email_hash?: string
          id?: string
          reason?: string | null
          source?: string | null
          user_id?: string
        }
        Relationships: []
      }
      prospect_suppressions: {
        Row: {
          created_at: string
          domain: string | null
          email: string | null
          id: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain?: string | null
          email?: string | null
          id?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          domain?: string | null
          email?: string | null
          id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      quick_send_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string | null
          name: string | null
          phone: string | null
          video_id: string
          viewer_token: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name?: string | null
          phone?: string | null
          video_id: string
          viewer_token?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string | null
          phone?: string | null
          video_id?: string
          viewer_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quick_send_leads_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "quick_send_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      quick_send_videos: {
        Row: {
          captions_url: string | null
          created_at: string
          cta_label: string
          cta_url: string
          duration_sec: number | null
          expires_at: string | null
          gif_preview_url: string | null
          gif_render_id: string | null
          id: string
          is_archived: boolean
          mp4_url: string | null
          owner_id: string
          page_config: NonNullable<Json>
          password_hash: string | null
          processing_error: string | null
          processing_status: string
          recipient_hint: string | null
          slug: string
          thumbnail_url: string | null
          thumbnail_variants: NonNullable<Json>
          title: string
          transcript_segments: Json | null
          transcript_summary: string | null
          transcript_text: string | null
          unique_view_count: number
          updated_at: string
          video_url: string | null
          view_count: number
        }
        ComputedFields: never
        Insert: {
          captions_url?: string | null
          created_at?: string
          cta_label?: string
          cta_url?: string
          duration_sec?: number | null
          expires_at?: string | null
          gif_preview_url?: string | null
          gif_render_id?: string | null
          id?: string
          is_archived?: boolean
          mp4_url?: string | null
          owner_id: string
          page_config?: NonNullable<Json>
          password_hash?: string | null
          processing_error?: string | null
          processing_status?: string
          recipient_hint?: string | null
          slug: string
          thumbnail_url?: string | null
          thumbnail_variants?: NonNullable<Json>
          title?: string
          transcript_segments?: Json | null
          transcript_summary?: string | null
          transcript_text?: string | null
          unique_view_count?: number
          updated_at?: string
          video_url?: string | null
          view_count?: number
        }
        Update: {
          captions_url?: string | null
          created_at?: string
          cta_label?: string
          cta_url?: string
          duration_sec?: number | null
          expires_at?: string | null
          gif_preview_url?: string | null
          gif_render_id?: string | null
          id?: string
          is_archived?: boolean
          mp4_url?: string | null
          owner_id?: string
          page_config?: NonNullable<Json>
          password_hash?: string | null
          processing_error?: string | null
          processing_status?: string
          recipient_hint?: string | null
          slug?: string
          thumbnail_url?: string | null
          thumbnail_variants?: NonNullable<Json>
          title?: string
          transcript_segments?: Json | null
          transcript_summary?: string | null
          transcript_text?: string | null
          unique_view_count?: number
          updated_at?: string
          video_url?: string | null
          view_count?: number
        }
        Relationships: []
      }
      quick_send_views: {
        Row: {
          country: string | null
          cta_clicked: boolean
          email_hint: string | null
          id: string
          ip_hash: string | null
          notified_at: string | null
          updated_at: string
          user_agent: string | null
          video_id: string
          viewed_at: string
          viewer_token: string
          watch_seconds: number
          watched_pct: number
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          cta_clicked?: boolean
          email_hint?: string | null
          id?: string
          ip_hash?: string | null
          notified_at?: string | null
          updated_at?: string
          user_agent?: string | null
          video_id: string
          viewed_at?: string
          viewer_token: string
          watch_seconds?: number
          watched_pct?: number
        }
        Update: {
          country?: string | null
          cta_clicked?: boolean
          email_hint?: string | null
          id?: string
          ip_hash?: string | null
          notified_at?: string | null
          updated_at?: string
          user_agent?: string | null
          video_id?: string
          viewed_at?: string
          viewer_token?: string
          watch_seconds?: number
          watched_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "quick_send_views_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "quick_send_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          created_at: string
          id: string
          redeemed: boolean
          redeemed_at: string | null
          referral_count: number
          reward_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          redeemed?: boolean
          redeemed_at?: string | null
          referral_count?: number
          reward_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          redeemed?: boolean
          redeemed_at?: string | null
          referral_count?: number
          reward_type?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          converted_at: string | null
          created_at: string
          id: string
          referred_user_id: string
          referrer_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          converted_at?: string | null
          created_at?: string
          id?: string
          referred_user_id: string
          referrer_id: string
          status?: string
        }
        Update: {
          converted_at?: string | null
          created_at?: string
          id?: string
          referred_user_id?: string
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      rejection_journal: {
        Row: {
          action_taken: string | null
          ai_reframe: string | null
          cant_letter: string | null
          courage_points: number
          created_at: string
          domain: string
          emotion: string | null
          fist_stage: string | null
          id: string
          interpretation: string | null
          mask_type: string | null
          rejection_type: string | null
          situation: string
          truth: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          ai_reframe?: string | null
          cant_letter?: string | null
          courage_points?: number
          created_at?: string
          domain?: string
          emotion?: string | null
          fist_stage?: string | null
          id?: string
          interpretation?: string | null
          mask_type?: string | null
          rejection_type?: string | null
          situation: string
          truth?: string | null
          user_id: string
        }
        Update: {
          action_taken?: string | null
          ai_reframe?: string | null
          cant_letter?: string | null
          courage_points?: number
          created_at?: string
          domain?: string
          emotion?: string | null
          fist_stage?: string | null
          id?: string
          interpretation?: string | null
          mask_type?: string | null
          rejection_type?: string | null
          situation?: string
          truth?: string | null
          user_id?: string
        }
        Relationships: []
      }
      rejection_outreach_logs: {
        Row: {
          cant_barrier: string | null
          communication_type: string
          created_at: string
          id: string
          lesson_learned: string | null
          message_sent: string | null
          outcome: string | null
          prospect_name: string
          prospect_response: string | null
          touch_point_number: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cant_barrier?: string | null
          communication_type?: string
          created_at?: string
          id?: string
          lesson_learned?: string | null
          message_sent?: string | null
          outcome?: string | null
          prospect_name: string
          prospect_response?: string | null
          touch_point_number?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          cant_barrier?: string | null
          communication_type?: string
          created_at?: string
          id?: string
          lesson_learned?: string | null
          message_sent?: string | null
          outcome?: string | null
          prospect_name?: string
          prospect_response?: string | null
          touch_point_number?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      retargeting_journeys: {
        Row: {
          audience_size_estimate: string | null
          campaign_id: string | null
          created_at: string
          id: string
          notes: string | null
          priority: number
          recommended_ad_type: string | null
          recommended_creative_format: string | null
          recommended_cta: string | null
          recommended_message_angle: string | null
          recommended_timing: string | null
          stage_name: string
          status: string
          trigger_behavior: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience_size_estimate?: string | null
          campaign_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          priority?: number
          recommended_ad_type?: string | null
          recommended_creative_format?: string | null
          recommended_cta?: string | null
          recommended_message_angle?: string | null
          recommended_timing?: string | null
          stage_name: string
          status?: string
          trigger_behavior: string
          updated_at?: string
          user_id: string
        }
        Update: {
          audience_size_estimate?: string | null
          campaign_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          priority?: number
          recommended_ad_type?: string | null
          recommended_creative_format?: string | null
          recommended_cta?: string | null
          recommended_message_angle?: string | null
          recommended_timing?: string | null
          stage_name?: string
          status?: string
          trigger_behavior?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      retargeting_segments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          rules: NonNullable<Json>
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          rules?: NonNullable<Json>
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          rules?: NonNullable<Json>
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      review_metrics: {
        Row: {
          average_rating: number | null
          created_at: string
          id: string
          new_reviews_this_month: number | null
          platform: string
          snapshot_date: string
          total_reviews: number | null
        }
        ComputedFields: never
        Insert: {
          average_rating?: number | null
          created_at?: string
          id?: string
          new_reviews_this_month?: number | null
          platform: string
          snapshot_date?: string
          total_reviews?: number | null
        }
        Update: {
          average_rating?: number | null
          created_at?: string
          id?: string
          new_reviews_this_month?: number | null
          platform?: string
          snapshot_date?: string
          total_reviews?: number | null
        }
        Relationships: []
      }
      review_requests: {
        Row: {
          client_email: string
          client_name: string | null
          completed_at: string | null
          created_at: string
          id: string
          platform: string | null
          rating: number | null
          reminder_sent_at: string | null
          review_url: string | null
          sent_at: string | null
          service_type: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_email: string
          client_name?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          platform?: string | null
          rating?: number | null
          reminder_sent_at?: string | null
          review_url?: string | null
          sent_at?: string | null
          service_type?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          client_email?: string
          client_name?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          platform?: string | null
          rating?: number | null
          reminder_sent_at?: string | null
          review_url?: string | null
          sent_at?: string | null
          service_type?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      sales_call_reviews: {
        Row: {
          audio_url: string | null
          call_date: string | null
          close_outcome: string | null
          closer_name: string | null
          created_at: string
          feedback: string | null
          id: string
          next_drill: string | null
          overall_score: number | null
          rubric_scores: Json | null
          transcript: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          call_date?: string | null
          close_outcome?: string | null
          closer_name?: string | null
          created_at?: string
          feedback?: string | null
          id?: string
          next_drill?: string | null
          overall_score?: number | null
          rubric_scores?: Json | null
          transcript?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          audio_url?: string | null
          call_date?: string | null
          close_outcome?: string | null
          closer_name?: string | null
          created_at?: string
          feedback?: string | null
          id?: string
          next_drill?: string | null
          overall_score?: number | null
          rubric_scores?: Json | null
          transcript?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sales_quotes: {
        Row: {
          client_id: string | null
          created_at: string
          id: string
          line_items: NonNullable<Json>
          notes: string | null
          status: string
          title: string
          total_cents: number
          updated_at: string
          user_id: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          id?: string
          line_items?: NonNullable<Json>
          notes?: string | null
          status?: string
          title: string
          total_cents?: number
          updated_at?: string
          user_id: string
          valid_until?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          id?: string
          line_items?: NonNullable<Json>
          notes?: string | null
          status?: string
          title?: string
          total_cents?: number
          updated_at?: string
          user_id?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_tax_rates: {
        Row: {
          coaching_rate: number | null
          coaching_taxable: boolean
          general_rate: number
          id: string
          notes: string | null
          software_rate: number | null
          software_taxable: boolean
          state_code: string
          state_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coaching_rate?: number | null
          coaching_taxable?: boolean
          general_rate?: number
          id?: string
          notes?: string | null
          software_rate?: number | null
          software_taxable?: boolean
          state_code: string
          state_name: string
          updated_at?: string
        }
        Update: {
          coaching_rate?: number | null
          coaching_taxable?: boolean
          general_rate?: number
          id?: string
          notes?: string | null
          software_rate?: number | null
          software_taxable?: boolean
          state_code?: string
          state_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      scheduler_heartbeat: {
        Row: {
          details: NonNullable<Json>
          last_run_at: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          last_run_at?: string
          name: string
          updated_at?: string
        }
        Update: {
          details?: NonNullable<Json>
          last_run_at?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      scheduling_hosts: {
        Row: {
          active: boolean
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string
          google_calendar_id: string | null
          google_refresh_token: string | null
          id: string
          outlook_calendar_id: string | null
          outlook_connected_at: string | null
          outlook_email: string | null
          outlook_refresh_token: string | null
          slug: string
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name: string
          google_calendar_id?: string | null
          google_refresh_token?: string | null
          id?: string
          outlook_calendar_id?: string | null
          outlook_connected_at?: string | null
          outlook_email?: string | null
          outlook_refresh_token?: string | null
          slug: string
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string
          google_calendar_id?: string | null
          google_refresh_token?: string | null
          id?: string
          outlook_calendar_id?: string | null
          outlook_connected_at?: string | null
          outlook_email?: string | null
          outlook_refresh_token?: string | null
          slug?: string
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduling_recurring_blocks: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          host_id: string
          id: string
          label: string | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          host_id: string
          id?: string
          label?: string | null
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          host_id?: string
          id?: string
          label?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduling_recurring_blocks_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduling_recurring_blocks_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "scheduling_hosts_public"
            referencedColumns: ["id"]
          },
        ]
      }
      scripture_references: {
        Row: {
          book: string
          chapter: number
          citation: string
          content_version_id: string | null
          created_at: string
          exact_text: string
          id: string
          translation: string
          verse_end: number | null
          verse_start: number
        }
        ComputedFields: never
        Insert: {
          book: string
          chapter: number
          citation: string
          content_version_id?: string | null
          created_at?: string
          exact_text: string
          id?: string
          translation?: string
          verse_end?: number | null
          verse_start: number
        }
        Update: {
          book?: string
          chapter?: number
          citation?: string
          content_version_id?: string | null
          created_at?: string
          exact_text?: string
          id?: string
          translation?: string
          verse_end?: number | null
          verse_start?: number
        }
        Relationships: [
          {
            foreignKeyName: "scripture_references_content_version_id_fkey"
            columns: ["content_version_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      search_index: {
        Row: {
          body: string
          bucket: string | null
          id: string
          object_path: string | null
          path: string | null
          ref_id: string
          search_tsv: unknown
          source: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          bucket?: string | null
          id?: string
          object_path?: string | null
          path?: string | null
          ref_id: string
          search_tsv?: never
          source: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          bucket?: string | null
          id?: string
          object_path?: string | null
          path?: string | null
          ref_id?: string
          search_tsv?: never
          source?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      seo_content_ideas: {
        Row: {
          created_at: string
          format: string
          id: string
          intent: string | null
          lane: string | null
          notes: string | null
          priority: number
          status: string
          target_keyword: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          format?: string
          id?: string
          intent?: string | null
          lane?: string | null
          notes?: string | null
          priority?: number
          status?: string
          target_keyword?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          format?: string
          id?: string
          intent?: string | null
          lane?: string | null
          notes?: string | null
          priority?: number
          status?: string
          target_keyword?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_ctas: {
        Row: {
          active: boolean
          body: string | null
          button_href: string
          button_label: string
          created_at: string
          funnel_stage: string | null
          headline: string
          id: string
          lane: string | null
          name: string
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body?: string | null
          button_href: string
          button_label: string
          created_at?: string
          funnel_stage?: string | null
          headline: string
          id?: string
          lane?: string | null
          name: string
          updated_at?: string
          variant?: string
        }
        Update: {
          active?: boolean
          body?: string | null
          button_href?: string
          button_label?: string
          created_at?: string
          funnel_stage?: string | null
          headline?: string
          id?: string
          lane?: string | null
          name?: string
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      seo_faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          lane: string | null
          page_path: string
          position: number
          published: boolean
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          lane?: string | null
          page_path: string
          position?: number
          published?: boolean
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          lane?: string | null
          page_path?: string
          position?: number
          published?: boolean
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_internal_links: {
        Row: {
          anchor_text: string
          created_at: string
          id: string
          lane: string | null
          reason: string | null
          source_path: string
          status: string
          target_path: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anchor_text: string
          created_at?: string
          id?: string
          lane?: string | null
          reason?: string | null
          source_path: string
          status?: string
          target_path: string
          updated_at?: string
        }
        Update: {
          anchor_text?: string
          created_at?: string
          id?: string
          lane?: string | null
          reason?: string | null
          source_path?: string
          status?: string
          target_path?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_keyword_clusters: {
        Row: {
          active: boolean
          content_angle: string | null
          created_at: string
          geo_modifier: string | null
          id: string
          intent: string
          last_used_at: string | null
          pillar: string
          primary_keyword: string
          priority: number
          supporting_keywords: string[]
          target_url: string | null
          updated_at: string
          use_count: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          content_angle?: string | null
          created_at?: string
          geo_modifier?: string | null
          id?: string
          intent?: string
          last_used_at?: string | null
          pillar: string
          primary_keyword: string
          priority?: number
          supporting_keywords?: string[]
          target_url?: string | null
          updated_at?: string
          use_count?: number
        }
        Update: {
          active?: boolean
          content_angle?: string | null
          created_at?: string
          geo_modifier?: string | null
          id?: string
          intent?: string
          last_used_at?: string | null
          pillar?: string
          primary_keyword?: string
          priority?: number
          supporting_keywords?: string[]
          target_url?: string | null
          updated_at?: string
          use_count?: number
        }
        Relationships: []
      }
      seo_keywords: {
        Row: {
          business_lane: string
          competition_level: string | null
          content_type: string | null
          cpc: number | null
          created_at: string
          cta_id: string | null
          difficulty: number | null
          id: string
          keyword: string
          notes: string | null
          priority: string
          search_intent: string | null
          search_volume: number | null
          semrush_synced_at: string | null
          status: string
          target_page_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_lane?: string
          competition_level?: string | null
          content_type?: string | null
          cpc?: number | null
          created_at?: string
          cta_id?: string | null
          difficulty?: number | null
          id?: string
          keyword: string
          notes?: string | null
          priority?: string
          search_intent?: string | null
          search_volume?: number | null
          semrush_synced_at?: string | null
          status?: string
          target_page_url?: string | null
          updated_at?: string
        }
        Update: {
          business_lane?: string
          competition_level?: string | null
          content_type?: string | null
          cpc?: number | null
          created_at?: string
          cta_id?: string | null
          difficulty?: number | null
          id?: string
          keyword?: string
          notes?: string | null
          priority?: string
          search_intent?: string | null
          search_volume?: number | null
          semrush_synced_at?: string | null
          status?: string
          target_page_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      seo_landing_pages: {
        Row: {
          content_html: string | null
          created_at: string
          cta_text: string
          cta_url: string
          faqs: Json | null
          h1: string
          hero_body: string | null
          id: string
          image_url: string | null
          is_published: boolean
          meta_description: string | null
          pillar: string
          slug: string
          target_keyword: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_html?: string | null
          created_at?: string
          cta_text?: string
          cta_url?: string
          faqs?: Json | null
          h1: string
          hero_body?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          meta_description?: string | null
          pillar?: string
          slug: string
          target_keyword?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          content_html?: string | null
          created_at?: string
          cta_text?: string
          cta_url?: string
          faqs?: Json | null
          h1?: string
          hero_body?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          meta_description?: string | null
          pillar?: string
          slug?: string
          target_keyword?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_page_audits: {
        Row: {
          ai_score: number | null
          business_lane: string | null
          conversion_score: number | null
          created_at: string
          id: string
          last_audited_at: string | null
          overall_score: number | null
          page_title: string | null
          page_url: string
          raw_analysis: Json | null
          recommendations: NonNullable<Json>
          seo_score: number | null
          strengths: NonNullable<Json>
          trust_score: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_score?: number | null
          business_lane?: string | null
          conversion_score?: number | null
          created_at?: string
          id?: string
          last_audited_at?: string | null
          overall_score?: number | null
          page_title?: string | null
          page_url: string
          raw_analysis?: Json | null
          recommendations?: NonNullable<Json>
          seo_score?: number | null
          strengths?: NonNullable<Json>
          trust_score?: number | null
          updated_at?: string
        }
        Update: {
          ai_score?: number | null
          business_lane?: string | null
          conversion_score?: number | null
          created_at?: string
          id?: string
          last_audited_at?: string | null
          overall_score?: number | null
          page_title?: string | null
          page_url?: string
          raw_analysis?: Json | null
          recommendations?: NonNullable<Json>
          seo_score?: number | null
          strengths?: NonNullable<Json>
          trust_score?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      seo_schema_templates: {
        Row: {
          attached_pages: string[] | null
          business_lane: string | null
          created_at: string
          id: string
          jsonld: NonNullable<Json>
          name: string
          notes: string | null
          schema_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attached_pages?: string[] | null
          business_lane?: string | null
          created_at?: string
          id?: string
          jsonld?: NonNullable<Json>
          name: string
          notes?: string | null
          schema_type: string
          updated_at?: string
        }
        Update: {
          attached_pages?: string[] | null
          business_lane?: string | null
          created_at?: string
          id?: string
          jsonld?: NonNullable<Json>
          name?: string
          notes?: string | null
          schema_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      session_notes: {
        Row: {
          body: string
          booking_id: string | null
          client_user_id: string
          coach_id: string
          created_at: string
          id: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          body: string
          booking_id?: string | null
          client_user_id: string
          coach_id: string
          created_at?: string
          id?: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          body?: string
          booking_id?: string | null
          client_user_id?: string
          coach_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: []
      }
      shield_coach_sessions: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sigma_nashville_claims: {
        Row: {
          address_line1: string
          address_line2: string | null
          admin_notes: string | null
          chapter: string
          city: string
          country: string
          created_at: string
          crossing_year: string | null
          email: string
          first_name: string
          id: string
          ip_address: string | null
          last_name: string
          line_name: string | null
          phone: string | null
          post_platform: string
          post_url: string
          postal_code: string
          rejection_reason: string | null
          shipped_at: string | null
          slot_number: number | null
          state: string
          status: string
          testimonial: string | null
          updated_at: string
          user_agent: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          address_line1: string
          address_line2?: string | null
          admin_notes?: string | null
          chapter: string
          city: string
          country?: string
          created_at?: string
          crossing_year?: string | null
          email: string
          first_name: string
          id?: string
          ip_address?: string | null
          last_name: string
          line_name?: string | null
          phone?: string | null
          post_platform: string
          post_url: string
          postal_code: string
          rejection_reason?: string | null
          shipped_at?: string | null
          slot_number?: number | null
          state: string
          status?: string
          testimonial?: string | null
          updated_at?: string
          user_agent?: string | null
          verified_at?: string | null
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          admin_notes?: string | null
          chapter?: string
          city?: string
          country?: string
          created_at?: string
          crossing_year?: string | null
          email?: string
          first_name?: string
          id?: string
          ip_address?: string | null
          last_name?: string
          line_name?: string | null
          phone?: string | null
          post_platform?: string
          post_url?: string
          postal_code?: string
          rejection_reason?: string | null
          shipped_at?: string | null
          slot_number?: number | null
          state?: string
          status?: string
          testimonial?: string | null
          updated_at?: string
          user_agent?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      simulator_results: {
        Row: {
          ai_analysis: Json | null
          choice_index: number | null
          choice_type: string
          courage_points: number
          created_at: string
          domain: string
          free_response: string | null
          id: string
          scenario_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: Json | null
          choice_index?: number | null
          choice_type?: string
          courage_points?: number
          created_at?: string
          domain?: string
          free_response?: string | null
          id?: string
          scenario_id: string
          user_id: string
        }
        Update: {
          ai_analysis?: Json | null
          choice_index?: number | null
          choice_type?: string
          courage_points?: number
          created_at?: string
          domain?: string
          free_response?: string | null
          id?: string
          scenario_id?: string
          user_id?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          kind: string
          updated_at: string
          updated_by: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          kind?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Update: {
          key?: string
          kind?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Relationships: []
      }
      social_bot_state: {
        Row: {
          channel_id: string
          last_error: string | null
          last_polled_at: string | null
          update_offset: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          last_error?: string | null
          last_polled_at?: string | null
          update_offset?: number
          updated_at?: string
        }
        Update: {
          channel_id?: string
          last_error?: string | null
          last_polled_at?: string | null
          update_offset?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_bot_state_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: true
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      social_channels: {
        Row: {
          account_id: string
          active: boolean
          avatar_url: string | null
          config: NonNullable<Json>
          created_at: string
          credentials_ref: string | null
          display_name: string
          id: string
          platform: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          active?: boolean
          avatar_url?: string | null
          config?: NonNullable<Json>
          created_at?: string
          credentials_ref?: string | null
          display_name: string
          id?: string
          platform: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          active?: boolean
          avatar_url?: string | null
          config?: NonNullable<Json>
          created_at?: string
          credentials_ref?: string | null
          display_name?: string
          id?: string
          platform?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_connections: {
        Row: {
          access_token: string
          created_at: string
          id: string
          is_active: boolean | null
          metadata_json: Json | null
          page_access_token: string | null
          page_id: string | null
          platform: string
          platform_user_id: string | null
          platform_username: string | null
          refresh_token: string | null
          scopes: string[] | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          metadata_json?: Json | null
          page_access_token?: string | null
          page_id?: string | null
          platform: string
          platform_user_id?: string | null
          platform_username?: string | null
          refresh_token?: string | null
          scopes?: string[] | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          metadata_json?: Json | null
          page_access_token?: string | null
          page_id?: string | null
          platform?: string
          platform_user_id?: string | null
          platform_username?: string | null
          refresh_token?: string | null
          scopes?: string[] | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      social_conversations: {
        Row: {
          assigned_to: string | null
          channel_id: string
          created_at: string
          id: string
          last_message_at: string | null
          last_message_preview: string | null
          status: string
          subscriber_id: string
          unread_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          channel_id: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          status?: string
          subscriber_id: string
          unread_count?: number
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          channel_id?: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          status?: string
          subscriber_id?: string
          unread_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_conversations_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_conversations_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "social_subscribers"
            referencedColumns: ["id"]
          },
        ]
      }
      social_media_posts: {
        Row: {
          blog_post_id: string | null
          content: string
          created_at: string
          engagement_data: Json | null
          hashtags: string[] | null
          id: string
          media_urls: string[] | null
          platform: string
          posted_at: string | null
          scheduled_for: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blog_post_id?: string | null
          content: string
          created_at?: string
          engagement_data?: Json | null
          hashtags?: string[] | null
          id?: string
          media_urls?: string[] | null
          platform?: string
          posted_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blog_post_id?: string | null
          content?: string
          created_at?: string
          engagement_data?: Json | null
          hashtags?: string[] | null
          id?: string
          media_urls?: string[] | null
          platform?: string
          posted_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_media_posts_blog_post_id_fkey"
            columns: ["blog_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_messages: {
        Row: {
          attachments: NonNullable<Json>
          conversation_id: string
          created_at: string
          direction: string
          id: string
          meta_comment_id: string | null
          meta_post_id: string | null
          metadata: NonNullable<Json>
          platform_message_id: string | null
          sender_id: string | null
          sender_type: string
          sent_via: string | null
          text: string | null
          trigger_id: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          conversation_id: string
          created_at?: string
          direction: string
          id?: string
          meta_comment_id?: string | null
          meta_post_id?: string | null
          metadata?: NonNullable<Json>
          platform_message_id?: string | null
          sender_id?: string | null
          sender_type: string
          sent_via?: string | null
          text?: string | null
          trigger_id?: string | null
        }
        Update: {
          attachments?: NonNullable<Json>
          conversation_id?: string
          created_at?: string
          direction?: string
          id?: string
          meta_comment_id?: string | null
          meta_post_id?: string | null
          metadata?: NonNullable<Json>
          platform_message_id?: string | null
          sender_id?: string | null
          sender_type?: string
          sent_via?: string | null
          text?: string | null
          trigger_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "social_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      social_posts: {
        Row: {
          approval_notes: string | null
          approval_status: string | null
          approval_token: string | null
          approver_email: string | null
          connection_id: string | null
          content: string
          created_at: string
          error_message: string | null
          group_id: string | null
          id: string
          media_urls: string[] | null
          metadata_json: Json | null
          platform: string
          platform_post_id: string | null
          published_at: string | null
          scheduled_for: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approval_notes?: string | null
          approval_status?: string | null
          approval_token?: string | null
          approver_email?: string | null
          connection_id?: string | null
          content: string
          created_at?: string
          error_message?: string | null
          group_id?: string | null
          id?: string
          media_urls?: string[] | null
          metadata_json?: Json | null
          platform: string
          platform_post_id?: string | null
          published_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approval_notes?: string | null
          approval_status?: string | null
          approval_token?: string | null
          approver_email?: string | null
          connection_id?: string | null
          content?: string
          created_at?: string
          error_message?: string | null
          group_id?: string | null
          id?: string
          media_urls?: string[] | null
          metadata_json?: Json | null
          platform?: string
          platform_post_id?: string | null
          published_at?: string | null
          scheduled_for?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_posts_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "social_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      social_scheduled_posts: {
        Row: {
          blog_post_id: string | null
          content: string
          created_at: string
          external_url: string | null
          id: string
          platform: string
          posted_at: string | null
          scheduled_for: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blog_post_id?: string | null
          content: string
          created_at?: string
          external_url?: string | null
          id?: string
          platform: string
          posted_at?: string | null
          scheduled_for: string
          status?: string
          user_id: string
        }
        Update: {
          blog_post_id?: string | null
          content?: string
          created_at?: string
          external_url?: string | null
          id?: string
          platform?: string
          posted_at?: string | null
          scheduled_for?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_scheduled_posts_blog_post_id_fkey"
            columns: ["blog_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_subscribers: {
        Row: {
          avatar_url: string | null
          channel_id: string | null
          created_at: string
          custom_fields: NonNullable<Json>
          id: string
          last_seen_at: string | null
          name: string | null
          opted_in: boolean
          platform: string
          platform_user_id: string
          tags: string[]
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          channel_id?: string | null
          created_at?: string
          custom_fields?: NonNullable<Json>
          id?: string
          last_seen_at?: string | null
          name?: string | null
          opted_in?: boolean
          platform: string
          platform_user_id: string
          tags?: string[]
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          channel_id?: string | null
          created_at?: string
          custom_fields?: NonNullable<Json>
          id?: string
          last_seen_at?: string | null
          name?: string | null
          opted_in?: boolean
          platform?: string
          platform_user_id?: string
          tags?: string[]
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_subscribers_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      social_triggers: {
        Row: {
          active: boolean
          add_tags: string[]
          case_sensitive: boolean
          channel_id: string | null
          created_at: string
          fire_count: number
          id: string
          last_fired_at: string | null
          match_pattern: string | null
          name: string
          priority: number
          remove_tags: string[]
          response_attachments: NonNullable<Json>
          response_text: string | null
          trigger_type: string
          updated_at: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          add_tags?: string[]
          case_sensitive?: boolean
          channel_id?: string | null
          created_at?: string
          fire_count?: number
          id?: string
          last_fired_at?: string | null
          match_pattern?: string | null
          name: string
          priority?: number
          remove_tags?: string[]
          response_attachments?: NonNullable<Json>
          response_text?: string | null
          trigger_type: string
          updated_at?: string
          workflow_id?: string | null
        }
        Update: {
          active?: boolean
          add_tags?: string[]
          case_sensitive?: boolean
          channel_id?: string | null
          created_at?: string
          fire_count?: number
          id?: string
          last_fired_at?: string | null
          match_pattern?: string | null
          name?: string
          priority?: number
          remove_tags?: string[]
          response_attachments?: NonNullable<Json>
          response_text?: string | null
          trigger_type?: string
          updated_at?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_triggers_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      social_workflow_contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          metadata: Json | null
          name: string | null
          phone: string | null
          platform: string
          platform_user_id: string | null
          tags: string[] | null
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          metadata?: Json | null
          name?: string | null
          phone?: string | null
          platform?: string
          platform_user_id?: string | null
          tags?: string[] | null
          workflow_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          metadata?: Json | null
          name?: string | null
          phone?: string | null
          platform?: string
          platform_user_id?: string | null
          tags?: string[] | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_workflow_contacts_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "social_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      social_workflow_runs: {
        Row: {
          completed_at: string | null
          contact_id: string | null
          current_node_id: string | null
          history: Json | null
          id: string
          next_action_at: string | null
          started_at: string | null
          status: string
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          contact_id?: string | null
          current_node_id?: string | null
          history?: Json | null
          id?: string
          next_action_at?: string | null
          started_at?: string | null
          status?: string
          workflow_id: string
        }
        Update: {
          completed_at?: string | null
          contact_id?: string | null
          current_node_id?: string | null
          history?: Json | null
          id?: string
          next_action_at?: string | null
          started_at?: string | null
          status?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_workflow_runs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "social_workflow_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_workflow_runs_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "social_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      social_workflows: {
        Row: {
          created_at: string
          description: string | null
          edges: Json | null
          id: string
          is_active: boolean | null
          name: string
          nodes: Json | null
          stats: Json | null
          trigger_config: Json | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          edges?: Json | null
          id?: string
          is_active?: boolean | null
          name: string
          nodes?: Json | null
          stats?: Json | null
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          edges?: Json | null
          id?: string
          is_active?: boolean | null
          name?: string
          nodes?: Json | null
          stats?: Json | null
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      streaks: {
        Row: {
          best_count: number
          created_at: string
          current_count: number
          habit_key: string
          id: string
          last_checkin: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_count?: number
          created_at?: string
          current_count?: number
          habit_key: string
          id?: string
          last_checkin?: string | null
          user_id: string
        }
        Update: {
          best_count?: number
          created_at?: string
          current_count?: number
          habit_key?: string
          id?: string
          last_checkin?: string | null
          user_id?: string
        }
        Relationships: []
      }
      teleprompter_folders: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      teleprompter_scripts: {
        Row: {
          content: string
          created_at: string
          folder_id: string | null
          id: string
          last_used_at: string | null
          title: string
          updated_at: string
          user_id: string
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          folder_id?: string | null
          id?: string
          last_used_at?: string | null
          title: string
          updated_at?: string
          user_id: string
          word_count?: number | null
        }
        Update: {
          content?: string
          created_at?: string
          folder_id?: string | null
          id?: string
          last_used_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "teleprompter_scripts_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "teleprompter_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonial_submissions: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          is_approved: boolean | null
          is_featured: boolean | null
          name: string
          photo_url: string | null
          rating: number
          role: string | null
          service_type: string | null
          source: string | null
          testimonial: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          is_approved?: boolean | null
          is_featured?: boolean | null
          name: string
          photo_url?: string | null
          rating?: number
          role?: string | null
          service_type?: string | null
          source?: string | null
          testimonial: string
          video_url?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          is_approved?: boolean | null
          is_featured?: boolean | null
          name?: string
          photo_url?: string | null
          rating?: number
          role?: string | null
          service_type?: string | null
          source?: string | null
          testimonial?: string
          video_url?: string | null
        }
        Relationships: []
      }
      tracking_config: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          pixel_id: string
          pixel_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          pixel_id: string
          pixel_type: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          pixel_id?: string
          pixel_type?: string
        }
        Relationships: []
      }
      trust_profile: {
        Row: {
          bio_coaching: string | null
          bio_compliance: string | null
          bio_long: string | null
          bio_sacred_greeks: string | null
          bio_short: string | null
          books: NonNullable<Json>
          certifications: NonNullable<Json>
          created_at: string
          degrees: NonNullable<Json>
          id: string
          industries_served: NonNullable<Json>
          media_mentions: NonNullable<Json>
          organizations_served: NonNullable<Json>
          people_trained: number | null
          podcast_appearances: NonNullable<Json>
          signature_methods: NonNullable<Json>
          speaking_topics: NonNullable<Json>
          updated_at: string
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          bio_coaching?: string | null
          bio_compliance?: string | null
          bio_long?: string | null
          bio_sacred_greeks?: string | null
          bio_short?: string | null
          books?: NonNullable<Json>
          certifications?: NonNullable<Json>
          created_at?: string
          degrees?: NonNullable<Json>
          id?: string
          industries_served?: NonNullable<Json>
          media_mentions?: NonNullable<Json>
          organizations_served?: NonNullable<Json>
          people_trained?: number | null
          podcast_appearances?: NonNullable<Json>
          signature_methods?: NonNullable<Json>
          speaking_topics?: NonNullable<Json>
          updated_at?: string
          years_experience?: number | null
        }
        Update: {
          bio_coaching?: string | null
          bio_compliance?: string | null
          bio_long?: string | null
          bio_sacred_greeks?: string | null
          bio_short?: string | null
          books?: NonNullable<Json>
          certifications?: NonNullable<Json>
          created_at?: string
          degrees?: NonNullable<Json>
          id?: string
          industries_served?: NonNullable<Json>
          media_mentions?: NonNullable<Json>
          organizations_served?: NonNullable<Json>
          people_trained?: number | null
          podcast_appearances?: NonNullable<Json>
          signature_methods?: NonNullable<Json>
          speaking_topics?: NonNullable<Json>
          updated_at?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          created_at: string
          faith_mode: boolean
          goals: string[] | null
          id: string
          notification_settings: Json | null
          time_zone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faith_mode?: boolean
          goals?: string[] | null
          id?: string
          notification_settings?: Json | null
          time_zone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          faith_mode?: boolean
          goals?: string[] | null
          id?: string
          notification_settings?: Json | null
          time_zone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      video_reels: {
        Row: {
          ai_prompt: string | null
          aspect_ratio: string
          audio_track_id: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          error_message: string | null
          id: string
          platform: string
          status: string
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string | null
          visual_style: string | null
        }
        ComputedFields: never
        Insert: {
          ai_prompt?: string | null
          aspect_ratio?: string
          audio_track_id?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          error_message?: string | null
          id?: string
          platform?: string
          status?: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
          visual_style?: string | null
        }
        Update: {
          ai_prompt?: string | null
          aspect_ratio?: string
          audio_track_id?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          error_message?: string | null
          id?: string
          platform?: string
          status?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
          visual_style?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_reels_audio_track_id_fkey"
            columns: ["audio_track_id"]
            isOneToOne: false
            referencedRelation: "audio_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      viral_coach_runs: {
        Row: {
          cache_hit: boolean
          created_at: string
          goal: string
          id: string
          input_script: string | null
          input_thumbnail_url: string | null
          input_video_url: string | null
          platform: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cache_hit?: boolean
          created_at?: string
          goal: string
          id?: string
          input_script?: string | null
          input_thumbnail_url?: string | null
          input_video_url?: string | null
          platform: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          cache_hit?: boolean
          created_at?: string
          goal?: string
          id?: string
          input_script?: string | null
          input_thumbnail_url?: string | null
          input_video_url?: string | null
          platform?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      viral_templates: {
        Row: {
          body: string
          category: string
          created_at: string
          created_by: string | null
          id: string
          is_featured: boolean
          pillar: string
          platform: string
          tags: string[] | null
          title: string
          updated_at: string
          uses_count: number
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_featured?: boolean
          pillar?: string
          platform: string
          tags?: string[] | null
          title: string
          updated_at?: string
          uses_count?: number
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_featured?: boolean
          pillar?: string
          platform?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          uses_count?: number
        }
        Relationships: []
      }
      webinar_challenges: {
        Row: {
          created_at: string
          description: string | null
          id: string
          published: boolean
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          slug: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          slug?: string
          title?: string
        }
        Relationships: []
      }
      webinar_chat: {
        Row: {
          created_at: string
          hidden: boolean
          id: string
          is_host: boolean
          message: string
          name: string
          registrant_id: string | null
          session_start: string
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hidden?: boolean
          id?: string
          is_host?: boolean
          message: string
          name: string
          registrant_id?: string | null
          session_start: string
          webinar_id: string
        }
        Update: {
          created_at?: string
          hidden?: boolean
          id?: string
          is_host?: boolean
          message?: string
          name?: string
          registrant_id?: string | null
          session_start?: string
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_chat_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: false
            referencedRelation: "webinar_registrants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_chat_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinars"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_messages: {
        Row: {
          channel: string
          error: string | null
          id: string
          kind: string
          registrant_id: string
          sent_at: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string
          error?: string | null
          id?: string
          kind: string
          registrant_id: string
          sent_at?: string
          variant?: string | null
        }
        Update: {
          channel?: string
          error?: string | null
          id?: string
          kind?: string
          registrant_id?: string
          sent_at?: string
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webinar_messages_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: false
            referencedRelation: "webinar_registrants"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_moments: {
        Row: {
          at_second: number
          author: string | null
          body: string | null
          countdown_minutes: number | null
          created_at: string
          id: string
          kind: string
          options: string[]
          title: string | null
          url: string | null
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          at_second?: number
          author?: string | null
          body?: string | null
          countdown_minutes?: number | null
          created_at?: string
          id?: string
          kind: string
          options?: string[]
          title?: string | null
          url?: string | null
          webinar_id: string
        }
        Update: {
          at_second?: number
          author?: string | null
          body?: string | null
          countdown_minutes?: number | null
          created_at?: string
          id?: string
          kind?: string
          options?: string[]
          title?: string | null
          url?: string | null
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_moments_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinars"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_poll_votes: {
        Row: {
          choice: number
          created_at: string
          id: string
          moment_id: string
          registrant_id: string
        }
        ComputedFields: never
        Insert: {
          choice: number
          created_at?: string
          id?: string
          moment_id: string
          registrant_id: string
        }
        Update: {
          choice?: number
          created_at?: string
          id?: string
          moment_id?: string
          registrant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_poll_votes_moment_id_fkey"
            columns: ["moment_id"]
            isOneToOne: false
            referencedRelation: "webinar_moments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_poll_votes_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: false
            referencedRelation: "webinar_registrants"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_questions: {
        Row: {
          answer: string | null
          created_at: string
          id: string
          question: string
          registrant_id: string | null
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          created_at?: string
          id?: string
          question: string
          registrant_id?: string | null
          webinar_id: string
        }
        Update: {
          answer?: string | null
          created_at?: string
          id?: string
          question?: string
          registrant_id?: string | null
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_questions_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: false
            referencedRelation: "webinar_registrants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_questions_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinars"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_registrants: {
        Row: {
          ab_variant: string
          ai_count: number
          ai_day: string | null
          created_at: string
          email: string
          id: string
          joined_at: string | null
          last_seen_at: string | null
          max_position: number
          name: string
          offer_clicked_at: string | null
          phone: string | null
          purchased_at: string | null
          reminders_stopped: boolean
          room_token: string
          session_start: string
          watch_seconds: number
          webinar_id: string
        }
        ComputedFields: never
        Insert: {
          ab_variant?: string
          ai_count?: number
          ai_day?: string | null
          created_at?: string
          email: string
          id?: string
          joined_at?: string | null
          last_seen_at?: string | null
          max_position?: number
          name: string
          offer_clicked_at?: string | null
          phone?: string | null
          purchased_at?: string | null
          reminders_stopped?: boolean
          room_token?: string
          session_start: string
          watch_seconds?: number
          webinar_id: string
        }
        Update: {
          ab_variant?: string
          ai_count?: number
          ai_day?: string | null
          created_at?: string
          email?: string
          id?: string
          joined_at?: string | null
          last_seen_at?: string | null
          max_position?: number
          name?: string
          offer_clicked_at?: string | null
          phone?: string | null
          purchased_at?: string | null
          reminders_stopped?: boolean
          room_token?: string
          session_start?: string
          watch_seconds?: number
          webinar_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webinar_registrants_webinar_id_fkey"
            columns: ["webinar_id"]
            isOneToOne: false
            referencedRelation: "webinars"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_registrations: {
        Row: {
          agency_name: string
          biggest_challenge: string
          clients_served: string
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          phone: string
          revenue_range: string
        }
        ComputedFields: never
        Insert: {
          agency_name: string
          biggest_challenge: string
          clients_served: string
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          phone: string
          revenue_range: string
        }
        Update: {
          agency_name?: string
          biggest_challenge?: string
          clients_served?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          phone?: string
          revenue_range?: string
        }
        Relationships: []
      }
      webinar_waitlist: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          invite_variant: string | null
          invited_at: string | null
          notified_at: string | null
          webinar_slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          invite_variant?: string | null
          invited_at?: string | null
          notified_at?: string | null
          webinar_slug: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          invite_variant?: string | null
          invited_at?: string | null
          notified_at?: string | null
          webinar_slug?: string
        }
        Relationships: []
      }
      webinars: {
        Row: {
          ai_notes: string | null
          challenge_day: number | null
          challenge_id: string | null
          created_at: string
          daily_times: string[]
          description: string | null
          duration_minutes: number
          fixed_times: string[]
          id: string
          jit_interval_minutes: number
          offer_at_minute: number | null
          offer_title: string | null
          offer_url: string | null
          presenter: string | null
          published: boolean
          reminders_enabled: boolean
          replay_hours: number
          schedule_type: string
          slug: string
          sms_enabled: boolean
          subtitle: string | null
          timezone: string
          title: string
          updated_at: string
          video_path: string | null
        }
        ComputedFields: never
        Insert: {
          ai_notes?: string | null
          challenge_day?: number | null
          challenge_id?: string | null
          created_at?: string
          daily_times?: string[]
          description?: string | null
          duration_minutes?: number
          fixed_times?: string[]
          id?: string
          jit_interval_minutes?: number
          offer_at_minute?: number | null
          offer_title?: string | null
          offer_url?: string | null
          presenter?: string | null
          published?: boolean
          reminders_enabled?: boolean
          replay_hours?: number
          schedule_type?: string
          slug: string
          sms_enabled?: boolean
          subtitle?: string | null
          timezone?: string
          title: string
          updated_at?: string
          video_path?: string | null
        }
        Update: {
          ai_notes?: string | null
          challenge_day?: number | null
          challenge_id?: string | null
          created_at?: string
          daily_times?: string[]
          description?: string | null
          duration_minutes?: number
          fixed_times?: string[]
          id?: string
          jit_interval_minutes?: number
          offer_at_minute?: number | null
          offer_title?: string | null
          offer_url?: string | null
          presenter?: string | null
          published?: boolean
          reminders_enabled?: boolean
          replay_hours?: number
          schedule_type?: string
          slug?: string
          sms_enabled?: boolean
          subtitle?: string | null
          timezone?: string
          title?: string
          updated_at?: string
          video_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webinars_challenge_fk"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "webinar_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_content_reports: {
        Row: {
          created_at: string
          id: string
          report_data: NonNullable<Json>
          sent_at: string | null
          top_performing_content: string | null
          total_conversions: number | null
          total_engagement: number | null
          total_views: number | null
          week_end: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          report_data?: NonNullable<Json>
          sent_at?: string | null
          top_performing_content?: string | null
          total_conversions?: number | null
          total_engagement?: number | null
          total_views?: number | null
          week_end: string
          week_start: string
        }
        Update: {
          created_at?: string
          id?: string
          report_data?: NonNullable<Json>
          sent_at?: string | null
          top_performing_content?: string | null
          total_conversions?: number | null
          total_engagement?: number | null
          total_views?: number | null
          week_end?: string
          week_start?: string
        }
        Relationships: []
      }
      worker_outputs: {
        Row: {
          created_at: string
          fields_json: NonNullable<Json>
          id: string
          saved: boolean
          worker_run_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fields_json?: NonNullable<Json>
          id?: string
          saved?: boolean
          worker_run_id: string
        }
        Update: {
          created_at?: string
          fields_json?: NonNullable<Json>
          id?: string
          saved?: boolean
          worker_run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_outputs_worker_run_id_fkey"
            columns: ["worker_run_id"]
            isOneToOne: false
            referencedRelation: "worker_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      worker_runs: {
        Row: {
          completed_at: string | null
          confidence: number | null
          created_at: string
          id: string
          inputs: Json | null
          status: string
          trigger: string
          user_id: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          confidence?: number | null
          created_at?: string
          id?: string
          inputs?: Json | null
          status?: string
          trigger?: string
          user_id: string
          worker_id: string
        }
        Update: {
          completed_at?: string | null
          confidence?: number | null
          created_at?: string
          id?: string
          inputs?: Json | null
          status?: string
          trigger?: string
          user_id?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_runs_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      workers: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          template_json: NonNullable<Json>
          thresholds: Json | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          template_json?: NonNullable<Json>
          thresholds?: Json | null
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          template_json?: NonNullable<Json>
          thresholds?: Json | null
        }
        Relationships: []
      }
      youtube_publish_queue: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          error_message: string | null
          id: string
          pillar: string | null
          playlist_key: string | null
          privacy_status: string | null
          published_at: string | null
          retry_count: number | null
          scheduled_at: string
          source_id: string | null
          source_type: string | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          video_url: string
          youtube_url: string | null
          youtube_video_id: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          error_message?: string | null
          id?: string
          pillar?: string | null
          playlist_key?: string | null
          privacy_status?: string | null
          published_at?: string | null
          retry_count?: number | null
          scheduled_at?: string
          source_id?: string | null
          source_type?: string | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          video_url: string
          youtube_url?: string | null
          youtube_video_id?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          error_message?: string | null
          id?: string
          pillar?: string | null
          playlist_key?: string | null
          privacy_status?: string | null
          published_at?: string | null
          retry_count?: number | null
          scheduled_at?: string
          source_id?: string | null
          source_type?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          video_url?: string
          youtube_url?: string | null
          youtube_video_id?: string | null
        }
        Relationships: []
      }
      youtube_tracked_channels: {
        Row: {
          alerted_video_ids: string[]
          channel_id: string
          created_at: string
          id: string
          last_alerts: NonNullable<Json>
          last_checked_at: string | null
          subscribers: number | null
          thumbnail: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alerted_video_ids?: string[]
          channel_id: string
          created_at?: string
          id?: string
          last_alerts?: NonNullable<Json>
          last_checked_at?: string | null
          subscribers?: number | null
          thumbnail?: string | null
          title: string
          user_id: string
        }
        Update: {
          alerted_video_ids?: string[]
          channel_id?: string
          created_at?: string
          id?: string
          last_alerts?: NonNullable<Json>
          last_checked_at?: string | null
          subscribers?: number | null
          thumbnail?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      yt_opportunity_library: {
        Row: {
          audience_score: number | null
          auto_triggers: string[] | null
          channel: string | null
          comments: number | null
          created_at: string
          emotional_score: number | null
          high_alert: boolean | null
          id: string
          likes: number | null
          notes: string | null
          priority: number | null
          priority_label: string | null
          profile: string
          published_at: string | null
          response_format: string | null
          response_score: number | null
          segment: string | null
          suggested_angle: string | null
          thumbnail: string | null
          title: string
          updated_at: string
          url: string | null
          user_id: string
          video_id: string
          views: number | null
          why_it_matters: string | null
        }
        ComputedFields: never
        Insert: {
          audience_score?: number | null
          auto_triggers?: string[] | null
          channel?: string | null
          comments?: number | null
          created_at?: string
          emotional_score?: number | null
          high_alert?: boolean | null
          id?: string
          likes?: number | null
          notes?: string | null
          priority?: number | null
          priority_label?: string | null
          profile?: string
          published_at?: string | null
          response_format?: string | null
          response_score?: number | null
          segment?: string | null
          suggested_angle?: string | null
          thumbnail?: string | null
          title: string
          updated_at?: string
          url?: string | null
          user_id: string
          video_id: string
          views?: number | null
          why_it_matters?: string | null
        }
        Update: {
          audience_score?: number | null
          auto_triggers?: string[] | null
          channel?: string | null
          comments?: number | null
          created_at?: string
          emotional_score?: number | null
          high_alert?: boolean | null
          id?: string
          likes?: number | null
          notes?: string | null
          priority?: number | null
          priority_label?: string | null
          profile?: string
          published_at?: string | null
          response_format?: string | null
          response_score?: number | null
          segment?: string | null
          suggested_angle?: string | null
          thumbnail?: string | null
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
          video_id?: string
          views?: number | null
          why_it_matters?: string | null
        }
        Relationships: []
      }
      yt_opportunity_overrides: {
        Row: {
          audience_score: number | null
          channel_title: string | null
          created_at: string
          emotional_score: number | null
          id: string
          notes: string | null
          response_format: string | null
          response_score: number | null
          segment: string | null
          updated_at: string
          user_id: string
          video_id: string
          video_title: string | null
        }
        ComputedFields: never
        Insert: {
          audience_score?: number | null
          channel_title?: string | null
          created_at?: string
          emotional_score?: number | null
          id?: string
          notes?: string | null
          response_format?: string | null
          response_score?: number | null
          segment?: string | null
          updated_at?: string
          user_id: string
          video_id: string
          video_title?: string | null
        }
        Update: {
          audience_score?: number | null
          channel_title?: string | null
          created_at?: string
          emotional_score?: number | null
          id?: string
          notes?: string | null
          response_format?: string | null
          response_score?: number | null
          segment?: string | null
          updated_at?: string
          user_id?: string
          video_id?: string
          video_title?: string | null
        }
        Relationships: []
      }
      yt_response_briefs: {
        Row: {
          brand_mode: string | null
          brief_json: NonNullable<Json>
          created_at: string
          id: string
          profile: string
          thumbnail_hook: string | null
          thumbnail_prompt: string | null
          thumbnail_url: string | null
          updated_at: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          brand_mode?: string | null
          brief_json: NonNullable<Json>
          created_at?: string
          id?: string
          profile: string
          thumbnail_hook?: string | null
          thumbnail_prompt?: string | null
          thumbnail_url?: string | null
          updated_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          brand_mode?: string | null
          brief_json?: NonNullable<Json>
          created_at?: string
          id?: string
          profile?: string
          thumbnail_hook?: string | null
          thumbnail_prompt?: string | null
          thumbnail_url?: string | null
          updated_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      courage_leaderboard: {
        Row: {
          challenge_rejections: number | null
          courage_index: number | null
          current_streak: number | null
          display_name: string | null
          total_missions_completed: number | null
          total_rejections_logged: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      member_directory: {
        Row: {
          avatar_url: string | null
          display_name: string | null
          primary_pathway: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          display_name?: string | null
          primary_pathway?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          display_name?: string | null
          primary_pathway?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      podcast_shows_public: {
        Row: {
          author: string | null
          category: string | null
          cover_url: string | null
          created_at: string | null
          description: string | null
          explicit: boolean | null
          id: string | null
          language: string | null
          link: string | null
          slug: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          category?: string | null
          cover_url?: string | null
          created_at?: string | null
          description?: string | null
          explicit?: boolean | null
          id?: string | null
          language?: string | null
          link?: string | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          author?: string | null
          category?: string | null
          cover_url?: string | null
          created_at?: string | null
          description?: string | null
          explicit?: boolean | null
          id?: string | null
          language?: string | null
          link?: string | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_testimonials: {
        Row: {
          created_at: string | null
          id: string | null
          is_featured: boolean | null
          name: string | null
          photo_url: string | null
          rating: number | null
          role: string | null
          service_type: string | null
          source: string | null
          testimonial: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          is_featured?: boolean | null
          name?: string | null
          photo_url?: string | null
          rating?: number | null
          role?: string | null
          service_type?: string | null
          source?: string | null
          testimonial?: string | null
          video_url?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_featured?: boolean | null
          name?: string | null
          photo_url?: string | null
          rating?: number | null
          role?: string | null
          service_type?: string | null
          source?: string | null
          testimonial?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      scheduling_hosts_public: {
        Row: {
          active: boolean | null
          avatar_url: string | null
          bio: string | null
          display_name: string | null
          id: string | null
          slug: string | null
          timezone: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          display_name?: string | null
          id?: string | null
          slug?: string | null
          timezone?: string | null
        }
        Update: {
          active?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          display_name?: string | null
          id?: string | null
          slug?: string | null
          timezone?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_proposal_by_token: {
        Args: {
          _signature_data_url: string
          _signer_name: string
          _token: string
        }
        Returns: undefined
      }
      broadcast_engagement_by_segment: {
        Args: { _ab_test_id: string }
        Returns: {
          campaign_id: string
          campaign_name: string
          segment: string
          sent: number
          unique_clicks: number
          unique_opens: number
          variant: string
        }[]
      }
      claim_sigma_slot: {
        Args: {
          _address_line1: string
          _address_line2: string
          _chapter: string
          _city: string
          _country: string
          _crossing_year: string
          _email: string
          _first_name: string
          _ip_address: string
          _last_name: string
          _line_name: string
          _phone: string
          _post_platform: string
          _post_url: string
          _postal_code: string
          _state: string
          _testimonial?: string
          _user_agent: string
        }
        Returns: {
          claim_id: string
          slot_number: number
          status: string
        }[]
      }
      cleanup_ai_cache: { Args: Record<PropertyKey, never>; Returns: number }
      compute_lead_score: { Args: { p_email: string }; Returns: number }
      decline_proposal_by_token: {
        Args: { _reason: string; _token: string }
        Returns: undefined
      }
      delete_newsletter_reaction: {
        Args: { _fingerprint: string; _kind: string; _slug: string }
        Returns: undefined
      }
      ebn_level_rank: { Args: { _uid: string }; Returns: number }
      ebn_my_level: { Args: Record<PropertyKey, never>; Returns: string }
      ebn_tbar_approved_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          committee: string
          name: string
          role: string
        }[]
      }
      ebn_tbar_change_comments: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      ebn_tbar_committee_daily: {
        Args: Record<PropertyKey, never>
        Returns: {
          day: string
          requests: number
        }[]
      }
      ebn_tbar_filled_chair_names: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      ebn_tbar_public_history: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ebn_tbar_redact_comment: { Args: { _t: string }; Returns: string }
      ebn_tbar_survey_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_agreement_by_token: { Args: { _token: string }; Returns: Json }
      get_booking_by_token: {
        Args: { _token: string }
        Returns: {
          cancel_token: string
          end_at: string
          event_type_id: string
          guest_email: string
          guest_name: string
          guest_timezone: string
          host_id: string
          id: string
          meet_url: string
          reschedule_token: string
          start_at: string
          status: string
        }[]
      }
      get_broadcast_analytics: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      get_clarity_score_by_token: {
        Args: { _token: string }
        Returns: {
          ai_feedback: string | null
          answers: NonNullable<Json>
          created_at: string
          dimension_scores: NonNullable<Json>
          email: string
          id: string
          name: string | null
          pillar: string | null
          recommendations: NonNullable<Json>
          share_token: string
          tier: string
          total_score: number
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "clarity_scores"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_course_outline: {
        Args: { _course_ids: string[] }
        Returns: {
          course_id: string
          description: string
          duration_minutes: number
          id: string
          is_preview: boolean
          sort_order: number
          title: string
        }[]
      }
      get_daily_ai_usage: { Args: { _user_id: string }; Returns: number }
      get_offer_launch_by_token: {
        Args: { _token: string }
        Returns: {
          completed_at: string | null
          created_at: string
          deck_outline: Json | null
          elapsed_seconds: number | null
          email: string | null
          email_sequence: Json | null
          funnel_copy: Json | null
          id: string
          input: NonNullable<Json>
          pillar: string | null
          roi_preset: Json | null
          share_token: string
          social_posts: Json | null
          status: string
          user_id: string | null
          vsl_script: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "offer_launches"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_promissory_note_by_token: { Args: { _token: string }; Returns: Json }
      get_proposal_by_token: { Args: { _token: string }; Returns: Json }
      get_public_challenge: { Args: { _slug: string }; Returns: Json }
      get_public_deck: { Args: { _slug: string }; Returns: Json }
      get_public_podcast_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          apple_show_url: string
          author: string
          cover_url: string
          default_riverside_studio_url: string
          description: string
          recording_day_of_week: number
          recording_end_time: string
          recording_start_time: string
          recording_timezone: string
          site_url: string
          spotify_show_url: string
          title: string
          youtube_channel_url: string
        }[]
      }
      get_public_webinar: { Args: { _slug: string }; Returns: Json }
      get_quick_send_video_by_slug: {
        Args: { _slug: string }
        Returns: {
          captions_url: string
          cta_label: string
          cta_url: string
          expires_at: string
          gif_preview_url: string
          id: string
          mp4_url: string
          page_config: Json
          slug: string
          thumbnail_url: string
          title: string
          transcript_segments: Json
          transcript_summary: string
          transcript_text: string
          video_url: string
        }[]
      }
      get_sigma_claim_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_social_group_by_token: {
        Args: { _token: string }
        Returns: {
          approval_notes: string | null
          approval_status: string | null
          approval_token: string | null
          approver_email: string | null
          connection_id: string | null
          content: string
          created_at: string
          error_message: string | null
          group_id: string | null
          id: string
          media_urls: string[] | null
          metadata_json: Json | null
          platform: string
          platform_post_id: string | null
          published_at: string | null
          scheduled_for: string | null
          status: string
          updated_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "social_posts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_survey_by_token: {
        Args: { _token: string }
        Returns: {
          booking_id: string
          completed_at: string
          event_title: string
          expires_at: string
          guest_name: string
          meeting_end: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_free_published_event: { Args: { _event_id: string }; Returns: boolean }
      lookup_referrer_by_code: { Args: { _code: string }; Returns: string }
      mark_proposal_viewed: { Args: { _token: string }; Returns: undefined }
      my_newsletter_comment_ids: { Args: { _slug: string }; Returns: string[] }
      my_newsletter_reactions: {
        Args: { _fingerprint: string; _slug: string }
        Returns: string[]
      }
      pos_accept_invites: { Args: Record<PropertyKey, never>; Returns: number }
      pos_can_view_project: { Args: { _project_id: string }; Returns: boolean }
      pos_is_project_owner: { Args: { _project_id: string }; Returns: boolean }
      pos_owns_project: { Args: { _project_id: string }; Returns: boolean }
      pos_project_role: { Args: { _project_id: string }; Returns: string }
      record_deck_view: {
        Args: { _session_id: string; _slug: string }
        Returns: undefined
      }
      register_webinar: {
        Args: {
          _email: string
          _name: string
          _phone: string
          _session_start: string
          _slug: string
        }
        Returns: string
      }
      set_social_group_approval: {
        Args: {
          _approver_email: string
          _notes: string
          _status: string
          _token: string
        }
        Returns: number
      }
      submit_guest_application: { Args: { _payload: Json }; Returns: string }
      submit_intake: {
        Args: { _answers: Json; _booking_id: string }
        Returns: string
      }
      submit_survey: {
        Args: { _answers: Json; _rating: number; _token: string }
        Returns: boolean
      }
    }
    Enums: {
      affiliate_application_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "approved"
        | "waitlisted"
        | "rejected"
        | "suspended"
        | "terminated"
      ai_approval_level: "green" | "yellow" | "red" | "black"
      app_role: "admin" | "coach" | "client"
      attribution_model:
        | "last_click"
        | "first_click"
        | "coupon_code"
        | "partner_code"
        | "manual"
        | "hybrid"
      commission_type:
        | "one_time_percentage"
        | "recurring_percentage"
        | "flat_bounty_sale"
        | "flat_bounty_appointment"
        | "revenue_share"
        | "custom_rev_share"
        | "tiered"
      ebn_level: "viewer" | "contributor" | "editor" | "approver" | "webmaster"
      event_brand: "coaching" | "consulting" | "faith"
      live_poll_type:
        | "mc"
        | "wordcloud"
        | "rating"
        | "text"
        | "quiz"
        | "ranking"
      live_session_status: "draft" | "live" | "closed"
      partner_lane:
        | "affiliate"
        | "referral_partner"
        | "ambassador"
        | "strategic"
      partner_tier: "starter" | "growth" | "elite" | "strategic"
      payout_frequency:
        | "monthly"
        | "twice_monthly"
        | "net_15"
        | "net_30"
        | "net_45"
        | "after_refund_window"
      qualifying_action:
        | "purchase_completed"
        | "payment_collected"
        | "appointment_attended"
        | "lead_approved"
        | "subscription_retained"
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
      affiliate_application_status: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "waitlisted",
        "rejected",
        "suspended",
        "terminated",
      ],
      ai_approval_level: ["green", "yellow", "red", "black"],
      app_role: ["admin", "coach", "client"],
      attribution_model: [
        "last_click",
        "first_click",
        "coupon_code",
        "partner_code",
        "manual",
        "hybrid",
      ],
      commission_type: [
        "one_time_percentage",
        "recurring_percentage",
        "flat_bounty_sale",
        "flat_bounty_appointment",
        "revenue_share",
        "custom_rev_share",
        "tiered",
      ],
      ebn_level: ["viewer", "contributor", "editor", "approver", "webmaster"],
      event_brand: ["coaching", "consulting", "faith"],
      live_poll_type: ["mc", "wordcloud", "rating", "text", "quiz", "ranking"],
      live_session_status: ["draft", "live", "closed"],
      partner_lane: [
        "affiliate",
        "referral_partner",
        "ambassador",
        "strategic",
      ],
      partner_tier: ["starter", "growth", "elite", "strategic"],
      payout_frequency: [
        "monthly",
        "twice_monthly",
        "net_15",
        "net_30",
        "net_45",
        "after_refund_window",
      ],
      qualifying_action: [
        "purchase_completed",
        "payment_collected",
        "appointment_attended",
        "lead_approved",
        "subscription_retained",
      ],
    },
  },
} as const
