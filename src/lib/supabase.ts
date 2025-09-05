import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Debug logging
console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key exists:', !!supabaseAnonKey);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables!');
  console.error('VITE_SUPABASE_URL:', supabaseUrl);
  console.error('VITE_SUPABASE_ANON_KEY exists:', !!supabaseAnonKey);
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      extracted_data: {
        Row: {
          id: string;
          user_id: string;
          file_name: string;
          bid_number: string | null;
          quantity: string | null;
          bid_date: string | null;
          closing_date: string | null;
          department_name: string | null;
          organization_name: string | null;
          office_name: string | null;
          item_category: string | null;
          contract_period: string | null;
          mse_exemption: string | null;
          primary_product_category: string | null;
          vendor_price: number | null;
          installation_charges: number | null;
          bidding_price: number | null;
          emd_amount: number | null;
          epbg_percentage: number | null;
          duration_of_epbg: string | null;
          mii_compliance: string | null;
          boq: string | null;
          officer: string | null;
          address: string | null;
          city: string | null;
          state: string | null;
          scope_of_work: string | null;
          website: string | null;
          model_number: string | null;
          supply_installation: string | null;
          bidding_remark: string | null;
          company_1: string | null;
          dealer_company: string | null;
          if_dq: string | null;
          l1_price: number | null;
          additional_requirement: string | null;
          extracted_at: string;
          processing_status: string;
          raw_text: string | null;
          error_message: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          file_name: string;
          bid_number?: string | null;
          quantity?: string | null;
          bid_date?: string | null;
          closing_date?: string | null;
          department_name?: string | null;
          organization_name?: string | null;
          office_name?: string | null;
          item_category?: string | null;
          contract_period?: string | null;
          mse_exemption?: string | null;
          primary_product_category?: string | null;
          vendor_price?: number | null;
          installation_charges?: number | null;
          bidding_price?: number | null;
          emd_amount?: number | null;
          epbg_percentage?: number | null;
          duration_of_epbg?: string | null;
          mii_compliance?: string | null;
          boq?: string | null;
          officer?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          scope_of_work?: string | null;
          website?: string | null;
          model_number?: string | null;
          supply_installation?: string | null;
          bidding_remark?: string | null;
          company_1?: string | null;
          dealer_company?: string | null;
          if_dq?: string | null;
          l1_price?: number | null;
          additional_requirement?: string | null;
          extracted_at?: string;
          processing_status?: string;
          raw_text?: string | null;
          error_message?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          file_name?: string;
          bid_number?: string | null;
          quantity?: string | null;
          bid_date?: string | null;
          closing_date?: string | null;
          department_name?: string | null;
          organization_name?: string | null;
          office_name?: string | null;
          item_category?: string | null;
          contract_period?: string | null;
          mse_exemption?: string | null;
          primary_product_category?: string | null;
          vendor_price?: number | null;
          installation_charges?: number | null;
          bidding_price?: number | null;
          emd_amount?: number | null;
          epbg_percentage?: number | null;
          duration_of_epbg?: string | null;
          mii_compliance?: string | null;
          boq?: string | null;
          officer?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          scope_of_work?: string | null;
          website?: string | null;
          model_number?: string | null;
          supply_installation?: string | null;
          bidding_remark?: string | null;
          company_1?: string | null;
          dealer_company?: string | null;
          if_dq?: string | null;
          l1_price?: number | null;
          additional_requirement?: string | null;
          extracted_at?: string;
          processing_status?: string;
          raw_text?: string | null;
          error_message?: string | null;
        };
      };
    };
  };
};