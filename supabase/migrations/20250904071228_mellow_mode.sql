/*
  # Create PDF extraction database schema

  1. New Tables
    - `extracted_data`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `file_name` (text)
      - `bid_number` (text)
      - `quantity` (text)
      - `bid_date` (date)
      - `closing_date` (date)
      - `department_name` (text)
      - `organization_name` (text)
      - `office_name` (text)
      - `item_category` (text)
      - `contract_period` (text)
      - `mse_exemption` (text)
      - `primary_product_category` (text)
      - `vendor_price` (numeric)
      - `installation_charges` (numeric)
      - `bidding_price` (numeric)
      - `emd_amount` (numeric)
      - `epbg_percentage` (numeric)
      - `duration_of_epbg` (text)
      - `mii_compliance` (text)
      - `boq` (text)
      - `officer` (text)
      - `address` (text)
      - `city` (text)
      - `state` (text)
      - `scope_of_work` (text)
      - `website` (text)
      - `model_number` (text)
      - `supply_installation` (text)
      - `bidding_remark` (text)
      - `company_1` (text)
      - `dealer_company` (text)
      - `if_dq` (text)
      - `l1_price` (numeric)
      - `additional_requirement` (text)
      - `extracted_at` (timestamptz, default now())
      - `processing_status` (text, default 'pending')

  2. Security
    - Enable RLS on `extracted_data` table
    - Add policies for users to manage their own data
*/

CREATE TABLE IF NOT EXISTS extracted_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_name text NOT NULL,
  bid_number text,
  quantity text,
  bid_date date,
  closing_date date,
  department_name text,
  organization_name text,
  office_name text,
  item_category text,
  contract_period text,
  mse_exemption text,
  primary_product_category text,
  vendor_price numeric,
  installation_charges numeric,
  bidding_price numeric,
  emd_amount numeric,
  epbg_percentage numeric,
  duration_of_epbg text,
  mii_compliance text,
  boq text,
  officer text,
  address text,
  city text,
  state text,
  scope_of_work text,
  website text,
  model_number text,
  supply_installation text,
  bidding_remark text,
  company_1 text,
  dealer_company text,
  if_dq text,
  l1_price numeric,
  additional_requirement text,
  extracted_at timestamptz DEFAULT now(),
  processing_status text DEFAULT 'pending',
  raw_text text,
  error_message text
);

ALTER TABLE extracted_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own extracted data"
  ON extracted_data
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own extracted data"
  ON extracted_data
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own extracted data"
  ON extracted_data
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own extracted data"
  ON extracted_data
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_extracted_data_user_id ON extracted_data(user_id);
CREATE INDEX IF NOT EXISTS idx_extracted_data_created_at ON extracted_data(extracted_at DESC);