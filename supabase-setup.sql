-- Create Admin Users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL
);

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to recreate them safely
DROP POLICY IF EXISTS "Admins can read own status" ON admin_users;
CREATE POLICY "Admins can read own status" ON admin_users FOR SELECT USING (auth.uid() = user_id);

-- Create Services table
CREATE TABLE IF NOT EXISTS services (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read services" ON services;
DROP POLICY IF EXISTS "Admins can manage services" ON services;

CREATE POLICY "Anyone can read services" ON services FOR SELECT USING (true);
CREATE POLICY "Admins can manage services" ON services FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Create Appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  phone text NOT NULL,
  service_id uuid REFERENCES services(id),
  notes text,
  appointment_date date,
  status text DEFAULT 'pending',
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can insert appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can manage appointments" ON appointments;

CREATE POLICY "Anyone can insert appointments" ON appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage appointments" ON appointments FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Create Business Hours table
CREATE TABLE IF NOT EXISTS business_hours (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  weekday integer NOT NULL CHECK (weekday >= 0 AND weekday <= 6),
  start_time time,
  end_time time,
  is_open boolean DEFAULT true
);

ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read business hours" ON business_hours;
DROP POLICY IF EXISTS "Admins can manage business hours" ON business_hours;

CREATE POLICY "Anyone can read business hours" ON business_hours FOR SELECT USING (true);
CREATE POLICY "Admins can manage business hours" ON business_hours FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Create Blocked Dates table
CREATE TABLE IF NOT EXISTS blocked_dates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  blocked_date date NOT NULL,
  reason text
);

ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read blocked dates" ON blocked_dates;
DROP POLICY IF EXISTS "Admins can manage blocked dates" ON blocked_dates;

CREATE POLICY "Anyone can read blocked dates" ON blocked_dates FOR SELECT USING (true);
CREATE POLICY "Admins can manage blocked dates" ON blocked_dates FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Create Clinic Settings table
CREATE TABLE IF NOT EXISTS clinic_settings (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  clinic_name text DEFAULT 'Marti Dental Clinic',
  clinic_email text DEFAULT 'info@martidental.com',
  clinic_phone text DEFAULT '+251 91 168 0994',
  clinic_address text DEFAULT 'Addis Ababa, Ethiopia',
  slot_interval_minutes integer DEFAULT 30,
  booking_notice_hours integer DEFAULT 24
);

ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read clinic settings" ON clinic_settings;
DROP POLICY IF EXISTS "Admins can manage clinic settings" ON clinic_settings;

CREATE POLICY "Anyone can read clinic settings" ON clinic_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage clinic settings" ON clinic_settings FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Insert default clinic settings if empty
INSERT INTO clinic_settings (clinic_name) 
SELECT 'Marti Dental Clinic' WHERE NOT EXISTS (SELECT 1 FROM clinic_settings LIMIT 1);
