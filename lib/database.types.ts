export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          monthly_income: number
          monthly_budget: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          monthly_income?: number
          monthly_budget?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          monthly_income?: number
          monthly_budget?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          name: string
          icon: string
          color: string
          type: 'income' | 'expense'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon: string
          color: string
          type: 'income' | 'expense'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          icon?: string
          color?: string
          type?: 'income' | 'expense'
          created_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          amount: number
          description: string | null
          merchant: string | null
          transaction_date: string
          type: 'income' | 'expense'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id?: string | null
          amount: number
          description?: string | null
          merchant?: string | null
          transaction_date: string
          type: 'income' | 'expense'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount?: number
          description?: string | null
          merchant?: string | null
          transaction_date?: string
          type?: 'income' | 'expense'
          created_at?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          id: string
          user_id: string
          name: string
          target_amount: number
          current_amount: number
          deadline: string | null
          icon: string
          color: string
          status: 'active' | 'completed' | 'paused'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          target_amount: number
          current_amount?: number
          deadline?: string | null
          icon?: string
          color?: string
          status?: 'active' | 'completed' | 'paused'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          target_amount?: number
          current_amount?: number
          deadline?: string | null
          icon?: string
          color?: string
          status?: 'active' | 'completed' | 'paused'
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      vulnerability_scores: {
        Row: {
          id: string
          user_id: string
          score: number
          income_ratio_score: number | null
          savings_rate_score: number | null
          debt_load_score: number | null
          spending_volatility_score: number | null
          emergency_fund_score: number | null
          calculated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          score: number
          income_ratio_score?: number | null
          savings_rate_score?: number | null
          debt_load_score?: number | null
          spending_volatility_score?: number | null
          emergency_fund_score?: number | null
          calculated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          score?: number
          income_ratio_score?: number | null
          savings_rate_score?: number | null
          debt_load_score?: number | null
          spending_volatility_score?: number | null
          emergency_fund_score?: number | null
          calculated_at?: string
        }
        Relationships: []
      }
      nudges: {
        Row: {
          id: string
          user_id: string
          message: string
          type: 'tip' | 'warning' | 'achievement' | 'reminder'
          category: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          message: string
          type?: 'tip' | 'warning' | 'achievement' | 'reminder'
          category?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          message?: string
          type?: 'tip' | 'warning' | 'achievement' | 'reminder'
          category?: string | null
          is_read?: boolean
          created_at?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          type: 'bill_due' | 'budget_alert' | 'savings_goal' | 'daily_nudge' | 'custom'
          frequency: 'once' | 'daily' | 'weekly' | 'monthly'
          amount: number | null
          due_date: string | null
          time_of_day: string
          is_enabled: boolean
          last_triggered_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          type: 'bill_due' | 'budget_alert' | 'savings_goal' | 'daily_nudge' | 'custom'
          frequency?: 'once' | 'daily' | 'weekly' | 'monthly'
          amount?: number | null
          due_date?: string | null
          time_of_day?: string
          is_enabled?: boolean
          last_triggered_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          type?: 'bill_due' | 'budget_alert' | 'savings_goal' | 'daily_nudge' | 'custom'
          frequency?: 'once' | 'daily' | 'weekly' | 'monthly'
          amount?: number | null
          due_date?: string | null
          time_of_day?: string
          is_enabled?: boolean
          last_triggered_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_history: {
        Row: {
          id: string
          user_id: string
          reminder_id: string | null
          title: string
          message: string
          type: 'bill_due' | 'budget_alert' | 'savings_goal' | 'daily_nudge' | 'custom' | 'system'
          status: 'pending' | 'sent' | 'read' | 'dismissed'
          created_at: string
          read_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          reminder_id?: string | null
          title: string
          message: string
          type: 'bill_due' | 'budget_alert' | 'savings_goal' | 'daily_nudge' | 'custom' | 'system'
          status?: 'pending' | 'sent' | 'read' | 'dismissed'
          created_at?: string
          read_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          reminder_id?: string | null
          title?: string
          message?: string
          type?: 'bill_due' | 'budget_alert' | 'savings_goal' | 'daily_nudge' | 'custom' | 'system'
          status?: 'pending' | 'sent' | 'read' | 'dismissed'
          created_at?: string
          read_at?: string | null
        }
        Relationships: []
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
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Transaction = Database['public']['Tables']['transactions']['Row']
export type Goal = Database['public']['Tables']['goals']['Row']
export type VulnerabilityScore = Database['public']['Tables']['vulnerability_scores']['Row']
export type Nudge = Database['public']['Tables']['nudges']['Row']
export type Reminder = Database['public']['Tables']['reminders']['Row']
export type NotificationHistory = Database['public']['Tables']['notification_history']['Row']
