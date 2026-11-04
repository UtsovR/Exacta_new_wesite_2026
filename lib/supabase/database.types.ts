export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AdminRole = "super_admin" | "content_admin" | "lead_manager";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "follow_up_required"
  | "proposal_sent"
  | "converted"
  | "not_interested"
  | "closed"
  | "spam";

export type FeedbackApprovalStatus = "pending" | "approved" | "rejected" | "hidden";

export type MediaAssetType = "image" | "video" | "document" | "embed";

type Timestamp = string;
type DateString = string;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          role: AdminRole;
          avatar_url: string | null;
          is_active: boolean;
          last_login_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          role?: AdminRole;
          avatar_url?: string | null;
          is_active?: boolean;
          last_login_at?: Timestamp | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          role?: AdminRole;
          avatar_url?: string | null;
          is_active?: boolean;
          last_login_at?: Timestamp | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          name: string;
          slug: string;
          short_description: string | null;
          full_description: string | null;
          icon: string | null;
          cover_media: string | null;
          display_order: number;
          is_published: boolean;
          seo_title: string | null;
          seo_description: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          short_description?: string | null;
          full_description?: string | null;
          icon?: string | null;
          cover_media?: string | null;
          display_order?: number;
          is_published?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          short_description?: string | null;
          full_description?: string | null;
          icon?: string | null;
          cover_media?: string | null;
          display_order?: number;
          is_published?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      enquiries: {
        Row: {
          id: string;
          enquiry_number: string;
          full_name: string;
          business_name: string | null;
          phone: string;
          email: string;
          city: string | null;
          service_id: string | null;
          budget_range: string | null;
          preferred_contact_method: string | null;
          project_description: string;
          expected_start_date: DateString | null;
          status: EnquiryStatus;
          source_page: string | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
          assigned_to: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          enquiry_number: string;
          full_name: string;
          business_name?: string | null;
          phone: string;
          email: string;
          city?: string | null;
          service_id?: string | null;
          budget_range?: string | null;
          preferred_contact_method?: string | null;
          project_description: string;
          expected_start_date?: DateString | null;
          status?: EnquiryStatus;
          source_page?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          assigned_to?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          enquiry_number?: string;
          full_name?: string;
          business_name?: string | null;
          phone?: string;
          email?: string;
          city?: string | null;
          service_id?: string | null;
          budget_range?: string | null;
          preferred_contact_method?: string | null;
          project_description?: string;
          expected_start_date?: DateString | null;
          status?: EnquiryStatus;
          source_page?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          assigned_to?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      enquiry_notes: {
        Row: {
          id: string;
          enquiry_id: string;
          author_id: string | null;
          note: string;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          enquiry_id: string;
          author_id?: string | null;
          note: string;
          created_at?: Timestamp;
        };
        Update: {
          id?: string;
          enquiry_id?: string;
          author_id?: string | null;
          note?: string;
          created_at?: Timestamp;
        };
        Relationships: [];
      };
      feedback: {
        Row: {
          id: string;
          client_name: string;
          business_name: string | null;
          email: string | null;
          phone: string | null;
          service_id: string | null;
          rating: number;
          feedback_text: string;
          consent_to_publish: boolean;
          approval_status: FeedbackApprovalStatus;
          is_featured: boolean;
          client_photo_url: string | null;
          company_logo_url: string | null;
          business_logo_url: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          client_name: string;
          business_name?: string | null;
          email?: string | null;
          phone?: string | null;
          service_id?: string | null;
          rating: number;
          feedback_text: string;
          consent_to_publish?: boolean;
          approval_status?: FeedbackApprovalStatus;
          is_featured?: boolean;
          client_photo_url?: string | null;
          company_logo_url?: string | null;
          business_logo_url?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          client_name?: string;
          business_name?: string | null;
          email?: string | null;
          phone?: string | null;
          service_id?: string | null;
          rating?: number;
          feedback_text?: string;
          consent_to_publish?: boolean;
          approval_status?: FeedbackApprovalStatus;
          is_featured?: boolean;
          client_photo_url?: string | null;
          company_logo_url?: string | null;
          business_logo_url?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      team_members: {
        Row: {
          id: string;
          full_name: string;
          designation: string;
          biography: string | null;
          expertise: string[];
          photo_asset_id: string | null;
          photo_url: string | null;
          linkedin_url: string | null;
          portfolio_url: string | null;
          display_order: number;
          is_active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          full_name: string;
          designation: string;
          biography?: string | null;
          expertise?: string[];
          photo_asset_id?: string | null;
          photo_url?: string | null;
          linkedin_url?: string | null;
          portfolio_url?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          full_name?: string;
          designation?: string;
          biography?: string | null;
          expertise?: string[];
          photo_asset_id?: string | null;
          photo_url?: string | null;
          linkedin_url?: string | null;
          portfolio_url?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      portfolio_projects: {
        Row: {
          id: string;
          title: string;
          slug: string;
          client_name: string | null;
          industry: string | null;
          service_id: string | null;
          summary: string | null;
          challenge: string | null;
          solution: string | null;
          deliverables: Json;
          results: string | null;
          cover_asset_id: string | null;
          cover_asset_url: string | null;
          website_url: string | null;
          is_featured: boolean;
          is_published: boolean;
          completed_at: DateString | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          client_name?: string | null;
          industry?: string | null;
          service_id?: string | null;
          summary?: string | null;
          challenge?: string | null;
          solution?: string | null;
          deliverables?: Json;
          results?: string | null;
          cover_asset_id?: string | null;
          cover_asset_url?: string | null;
          website_url?: string | null;
          is_featured?: boolean;
          is_published?: boolean;
          completed_at?: DateString | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          client_name?: string | null;
          industry?: string | null;
          service_id?: string | null;
          summary?: string | null;
          challenge?: string | null;
          solution?: string | null;
          deliverables?: Json;
          results?: string | null;
          cover_asset_id?: string | null;
          cover_asset_url?: string | null;
          website_url?: string | null;
          is_featured?: boolean;
          is_published?: boolean;
          completed_at?: DateString | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      portfolio_assets: {
        Row: {
          id: string;
          project_id: string;
          cloudinary_public_id: string | null;
          asset_url: string | null;
          asset_type: MediaAssetType;
          alt_text: string | null;
          caption: string | null;
          display_order: number;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          project_id: string;
          cloudinary_public_id?: string | null;
          asset_url?: string | null;
          asset_type?: MediaAssetType;
          alt_text?: string | null;
          caption?: string | null;
          display_order?: number;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          project_id?: string;
          cloudinary_public_id?: string | null;
          asset_url?: string | null;
          asset_type?: MediaAssetType;
          alt_text?: string | null;
          caption?: string | null;
          display_order?: number;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      site_content: {
        Row: {
          id: string;
          content_key: string;
          page: string;
          section: string;
          heading: string | null;
          body_content: string | null;
          content: string | null;
          media_reference: string | null;
          seo_metadata: Json;
          seo_title: string | null;
          seo_description: string | null;
          updated_by: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          content_key: string;
          page: string;
          section: string;
          heading?: string | null;
          body_content?: string | null;
          content?: string | null;
          media_reference?: string | null;
          seo_metadata?: Json;
          seo_title?: string | null;
          seo_description?: string | null;
          updated_by?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          content_key?: string;
          page?: string;
          section?: string;
          heading?: string | null;
          body_content?: string | null;
          content?: string | null;
          media_reference?: string | null;
          seo_metadata?: Json;
          seo_title?: string | null;
          seo_description?: string | null;
          updated_by?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          settings_key: string;
          company_name: string;
          logo_url: string | null;
          logo_dark_url: string | null;
          logo_light_url: string | null;
          favicon_url: string | null;
          address: string | null;
          phone: string | null;
          alternative_phone: string | null;
          email: string | null;
          business_hours: string | null;
          map_url: string | null;
          instagram_url: string | null;
          facebook_url: string | null;
          linkedin_url: string | null;
          x_url: string | null;
          updated_by: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          settings_key?: string;
          company_name?: string;
          logo_url?: string | null;
          logo_dark_url?: string | null;
          logo_light_url?: string | null;
          favicon_url?: string | null;
          address?: string | null;
          phone?: string | null;
          alternative_phone?: string | null;
          email?: string | null;
          business_hours?: string | null;
          map_url?: string | null;
          instagram_url?: string | null;
          facebook_url?: string | null;
          linkedin_url?: string | null;
          x_url?: string | null;
          updated_by?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: {
          id?: string;
          settings_key?: string;
          company_name?: string;
          logo_url?: string | null;
          logo_dark_url?: string | null;
          logo_light_url?: string | null;
          favicon_url?: string | null;
          address?: string | null;
          phone?: string | null;
          alternative_phone?: string | null;
          email?: string | null;
          business_hours?: string | null;
          map_url?: string | null;
          instagram_url?: string | null;
          facebook_url?: string | null;
          linkedin_url?: string | null;
          x_url?: string | null;
          updated_by?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          admin_id: string | null;
          action: string;
          entity_type: string | null;
          entity_id: string | null;
          metadata: Json;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          admin_id?: string | null;
          action: string;
          entity_type?: string | null;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: Timestamp;
        };
        Update: {
          id?: string;
          admin_id?: string | null;
          action?: string;
          entity_type?: string | null;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: Timestamp;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_admin_role: {
        Args: Record<string, never>;
        Returns: AdminRole | null;
      };
      is_active_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      has_admin_role: {
        Args: { allowed_roles: AdminRole[] };
        Returns: boolean;
      };
    };
    Enums: {
      admin_role: AdminRole;
      enquiry_status: EnquiryStatus;
      feedback_approval_status: FeedbackApprovalStatus;
      media_asset_type: MediaAssetType;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TableInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TableUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
