-- ============================================================================
-- CampusCadence — RRCE Placement Portal Supabase Schema
-- Run this script in the Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. STUDENTS TABLE
CREATE TABLE IF NOT EXISTS public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usn text UNIQUE NOT NULL CHECK (usn ~ '^1RR[0-9]{2}[A-Z]{2,4}[0-9]{2,3}$'),
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  branch text,
  cgpa numeric(4, 2),
  active_backlogs integer NOT NULL DEFAULT 0,
  password_hash text NOT NULL,
  phone text,
  semester text DEFAULT '7th Semester',
  tenth_percentage numeric(5, 2),
  twelfth_percentage numeric(5, 2),
  gender text DEFAULT 'Male',
  dob text,
  aadhar_number text,
  passport_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. ADMINS TABLE
CREATE TABLE IF NOT EXISTS public.admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text,
  role text NOT NULL DEFAULT 'Placement Coordinator',
  department text NOT NULL DEFAULT 'Department of Training & Placement',
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Seed default admin account (Admin ID: RRCE-ADMIN, Password: admin123)
INSERT INTO public.admins (admin_id, name, email, role, department, password_hash)
VALUES (
  'RRCE-ADMIN',
  'Placement Coordinator',
  'placement@rrce.org',
  'Placement Coordinator',
  'Department of Training & Placement',
  '$2b$10$eQj5tGrqa.l.XUbcvzmHvuQ.QBdoe/Fdz1ckTmdSJWTWe3lOlQlSa'
)
ON CONFLICT (admin_id) DO NOTHING;

-- 3. DRIVES TABLE
CREATE TABLE IF NOT EXISTS public.drives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  role text NOT NULL,
  package_lpa text,
  min_cgpa numeric(4, 2) DEFAULT 0,
  max_backlogs integer DEFAULT 0,
  allowed_branches text[] DEFAULT '{}',
  deadline date,
  location text,
  job_type text DEFAULT 'Full-time',
  description text,
  rounds text[] DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. RESUMES TABLE
CREATE TABLE IF NOT EXISTS public.resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_usn text NOT NULL REFERENCES public.students(usn) ON DELETE CASCADE,
  tag text NOT NULL DEFAULT 'Tech',
  file_name text NOT NULL,
  file_url text,
  is_default boolean NOT NULL DEFAULT false,
  source text NOT NULL DEFAULT 'uploaded',
  structured_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  drive_id uuid NOT NULL REFERENCES public.drives(id) ON DELETE CASCADE,
  student_usn text NOT NULL REFERENCES public.students(usn) ON DELETE CASCADE,
  status text NOT NULL CHECK (status = 'Applied' OR status = 'Opted-Out' OR status LIKE 'Shortlisted%' OR status LIKE 'Selected%'),
  resume_id uuid REFERENCES public.resumes(id) ON DELETE SET NULL,
  opt_out_reason text,
  opt_out_remarks text,
  current_round text NOT NULL DEFAULT 'Applied',
  history jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (drive_id, student_usn)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Note: CampusCadence authenticates against public.students / public.admins
-- using USN/Admin ID and SHA-256 password_hash without Supabase Auth JWTs.
-- Replace these policies with auth.uid() checks if you later migrate to Supabase Auth.

CREATE POLICY "students_select_all" ON public.students FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "students_insert_all" ON public.students FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "students_update_all" ON public.students FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "admins_select_all" ON public.admins FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins_insert_all" ON public.admins FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins_update_all" ON public.admins FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "drives_select_all" ON public.drives FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "drives_insert_all" ON public.drives FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "drives_update_all" ON public.drives FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "drives_delete_all" ON public.drives FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "resumes_select_all" ON public.resumes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "resumes_insert_all" ON public.resumes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "resumes_update_all" ON public.resumes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "resumes_delete_all" ON public.resumes FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "applications_select_all" ON public.applications FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "applications_insert_all" ON public.applications FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "applications_update_all" ON public.applications FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "applications_delete_all" ON public.applications FOR DELETE TO anon, authenticated USING (true);
