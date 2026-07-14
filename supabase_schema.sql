-- SQL Script to set up the 'leads' table in Supabase.
-- Copy and paste this script directly into your Supabase SQL Editor and click 'Run'.

CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  city TEXT NOT NULL,
  pincode TEXT NOT NULL,
  property_type TEXT NOT NULL,
  property_status TEXT NOT NULL,
  property_size TEXT NOT NULL,
  bedrooms TEXT NOT NULL,
  services TEXT NOT NULL,
  budget TEXT NOT NULL,
  timeline TEXT NOT NULL,
  inspiration TEXT DEFAULT 'None',
  site_visit TEXT NOT NULL,
  meeting_mode TEXT NOT NULL,
  meeting_date TEXT NOT NULL,
  notes TEXT DEFAULT 'No additional insights added'
);

-- (Optional) Enable Row Level Security (RLS)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public inserts (needed if you insert directly from client, 
-- but since we route requests through our Express backend, our backend can bypass RLS 
-- or we can allow all insert operations).
CREATE POLICY "Enable insert access for all users" ON leads
  FOR INSERT WITH CHECK (true);

-- Create policy to allow read access (normally we secure this, but for simplicity we 
-- allow it, or manage it via backend authentication API).
CREATE POLICY "Enable read access for all users" ON leads
  FOR SELECT USING (true);
