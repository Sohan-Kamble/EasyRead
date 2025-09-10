export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          subscription_tier: 'free' | 'pro' | 'enterprise'
          subscription_status: 'active' | 'canceled' | 'past_due'
          stripe_customer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          subscription_status?: 'active' | 'canceled' | 'past_due'
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          subscription_status?: 'active' | 'canceled' | 'past_due'
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          user_id: string
          filename: string
          original_filename: string
          file_type: string
          file_size: number
          upload_path: string
          status: 'uploaded' | 'processing' | 'completed' | 'error'
          page_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          filename: string
          original_filename: string
          file_type: string
          file_size: number
          upload_path: string
          status?: 'uploaded' | 'processing' | 'completed' | 'error'
          page_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          filename?: string
          original_filename?: string
          file_type?: string
          file_size?: number
          upload_path?: string
          status?: 'uploaded' | 'processing' | 'completed' | 'error'
          page_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      processing_jobs: {
        Row: {
          id: string
          document_id: string
          user_id: string
          job_type: 'simplification' | 'audio' | 'flowchart' | 'animation'
          simplification_level: 'easy' | 'medium' | 'original' | null
          status: 'pending' | 'processing' | 'completed' | 'error'
          progress: number
          error_message: string | null
          started_at: string | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          user_id: string
          job_type: 'simplification' | 'audio' | 'flowchart' | 'animation'
          simplification_level?: 'easy' | 'medium' | 'original' | null
          status?: 'pending' | 'processing' | 'completed' | 'error'
          progress?: number
          error_message?: string | null
          started_at?: string | null
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          user_id?: string
          job_type?: 'simplification' | 'audio' | 'flowchart' | 'animation'
          simplification_level?: 'easy' | 'medium' | 'original' | null
          status?: 'pending' | 'processing' | 'completed' | 'error'
          progress?: number
          error_message?: string | null
          started_at?: string | null
          completed_at?: string | null
          created_at?: string
        }
      }
      simplified_content: {
        Row: {
          id: string
          document_id: string
          user_id: string
          page_number: number
          original_text: string | null
          simplified_text: string | null
          simplification_level: 'easy' | 'medium' | 'original'
          audio_url: string | null
          flowchart_data: Json | null
          key_concepts: string[] | null
          summary: string | null
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          user_id: string
          page_number: number
          original_text?: string | null
          simplified_text?: string | null
          simplification_level: 'easy' | 'medium' | 'original'
          audio_url?: string | null
          flowchart_data?: Json | null
          key_concepts?: string[] | null
          summary?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          user_id?: string
          page_number?: number
          original_text?: string | null
          simplified_text?: string | null
          simplification_level?: 'easy' | 'medium' | 'original'
          audio_url?: string | null
          flowchart_data?: Json | null
          key_concepts?: string[] | null
          summary?: string | null
          created_at?: string
        }
      }
      usage_tracking: {
        Row: {
          id: string
          user_id: string
          resource_type: 'pages' | 'pdfs' | 'audio' | 'flowcharts'
          amount: number
          month_year: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          resource_type: 'pages' | 'pdfs' | 'audio' | 'flowcharts'
          amount?: number
          month_year: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          resource_type?: 'pages' | 'pdfs' | 'audio' | 'flowcharts'
          amount?: number
          month_year?: string
          created_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_subscription_id: string | null
          status: 'active' | 'canceled' | 'past_due' | 'unpaid'
          current_period_start: string | null
          current_period_end: string | null
          plan_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_subscription_id?: string | null
          status: 'active' | 'canceled' | 'past_due' | 'unpaid'
          current_period_start?: string | null
          current_period_end?: string | null
          plan_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_subscription_id?: string | null
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid'
          current_period_start?: string | null
          current_period_end?: string | null
          plan_id?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}