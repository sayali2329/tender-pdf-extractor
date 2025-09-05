-- Enable Row Level Security on the extracted_data table
ALTER TABLE extracted_data ENABLE ROW LEVEL SECURITY;

-- Policy for SELECT: Users can only view their own data
CREATE POLICY "Users can view own data" ON extracted_data
    FOR SELECT USING (auth.uid() = user_id);

-- Policy for INSERT: Users can only insert data with their own user_id
CREATE POLICY "Users can insert own data" ON extracted_data
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy for UPDATE: Users can only update their own data
CREATE POLICY "Users can update own data" ON extracted_data
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy for DELETE: Users can only delete their own data
CREATE POLICY "Users can delete own data" ON extracted_data
    FOR DELETE USING (auth.uid() = user_id);

-- Grant necessary permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON extracted_data TO authenticated;

-- Ensure the user_id column cannot be modified after insertion for security
-- This prevents users from changing ownership of records
CREATE OR REPLACE FUNCTION prevent_user_id_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Prevent changing user_id on existing records
    IF OLD.user_id IS DISTINCT FROM NEW.user_id THEN
        RAISE EXCEPTION 'Cannot change user_id of existing record';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to prevent user_id changes
DROP TRIGGER IF EXISTS prevent_user_id_change_trigger ON extracted_data;
CREATE TRIGGER prevent_user_id_change_trigger
    BEFORE UPDATE ON extracted_data
    FOR EACH ROW
    EXECUTE FUNCTION prevent_user_id_change();

-- Add index on user_id for better query performance
CREATE INDEX IF NOT EXISTS idx_extracted_data_user_id ON extracted_data(user_id);

-- Add index on user_id and extracted_at for dashboard queries
CREATE INDEX IF NOT EXISTS idx_extracted_data_user_id_extracted_at ON extracted_data(user_id, extracted_at DESC);
