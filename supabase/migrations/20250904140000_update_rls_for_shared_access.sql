-- Drop existing restrictive RLS policies
DROP POLICY IF EXISTS "Users can view own data" ON extracted_data;
DROP POLICY IF EXISTS "Users can insert own data" ON extracted_data;
DROP POLICY IF EXISTS "Users can update own data" ON extracted_data;
DROP POLICY IF EXISTS "Users can delete own data" ON extracted_data;

-- Drop the trigger that prevents user_id changes
DROP TRIGGER IF EXISTS prevent_user_id_change_trigger ON extracted_data;
DROP FUNCTION IF EXISTS prevent_user_id_change();

-- Create new policies that allow all authenticated users to access all data
CREATE POLICY "Authenticated users can view all data" ON extracted_data
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert data" ON extracted_data
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update all data" ON extracted_data
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete all data" ON extracted_data
    FOR DELETE USING (auth.role() = 'authenticated');

-- Keep RLS enabled but with shared access policies
-- This ensures only authenticated users can access the data, but all authenticated users can access all records
