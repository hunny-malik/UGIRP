-- UGIRP Supabase SQL Schema

-- Enable PostGIS for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Nullable for anonymous complaints
  description TEXT NOT NULL,
  category VARCHAR(50),
  priority VARCHAR(20),
  priority_score NUMERIC(5,2),
  status VARCHAR(20) DEFAULT 'PENDING',
  location_lat NUMERIC(10, 6) NOT NULL,
  location_lng NUMERIC(10, 6) NOT NULL,
  image_url TEXT,
  video_url TEXT,
  audio_url TEXT,
  department VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: citizens see own, admins see all
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert" ON complaints
  FOR INSERT WITH CHECK (true);

-- Users can see their own complaints, or admins can see all
CREATE POLICY "Citizens see own, admins see all" ON complaints
  FOR SELECT USING (
    (auth.uid() = user_id) OR
    (auth.role() = 'admin') OR
    (user_id IS NULL) -- Allow viewing anonymous complaints for demo
  );

CREATE POLICY "Admins can update" ON complaints
  FOR UPDATE USING (
    auth.role() = 'admin'
  );

-- Indexes for Delhi NCR queries using PostGIS
-- We create a generated column for the PostGIS point to build a GIST index on it
ALTER TABLE complaints
ADD COLUMN location geometry(Point, 4326)
GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(location_lng, location_lat), 4326)) STORED;

CREATE INDEX idx_location ON complaints USING GIST (location);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_complaints_updated_at
BEFORE UPDATE ON complaints
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
