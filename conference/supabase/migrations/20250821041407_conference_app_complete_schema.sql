-- Location: supabase/migrations/20250821041407_conference_app_complete_schema.sql
-- Schema Analysis: Fresh project - no existing schema
-- Integration Type: Complete conference application schema
-- Dependencies: None (fresh start)

-- 1. Create Types
CREATE TYPE public.user_role AS ENUM ('admin', 'host', 'participant', 'guest');
CREATE TYPE public.meeting_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');
CREATE TYPE public.meeting_type AS ENUM ('instant', 'scheduled', 'recurring');
CREATE TYPE public.recording_quality AS ENUM ('SD', 'HD', 'FHD');
CREATE TYPE public.participant_status AS ENUM ('invited', 'joined', 'left', 'absent');
CREATE TYPE public.recurrence_type AS ENUM ('daily', 'weekly', 'monthly', 'custom');

-- 2. Core Tables
-- User profiles table (intermediary for auth.users)
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role public.user_role DEFAULT 'participant'::public.user_role,
    avatar_url TEXT,
    phone TEXT,
    timezone TEXT DEFAULT 'UTC',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Meeting rooms table
CREATE TABLE public.meeting_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    room_id TEXT UNIQUE NOT NULL, -- Public meeting ID
    owner_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    type TEXT DEFAULT 'personal', -- 'personal', 'team', 'conference'
    max_capacity INTEGER DEFAULT 100,
    is_password_protected BOOLEAN DEFAULT false,
    password_hash TEXT,
    is_recording_enabled BOOLEAN DEFAULT true,
    allow_dial_in BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Meetings table
CREATE TABLE public.meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    host_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    meeting_room_id UUID REFERENCES public.meeting_rooms(id) ON DELETE SET NULL,
    type public.meeting_type DEFAULT 'scheduled'::public.meeting_type,
    status public.meeting_status DEFAULT 'scheduled'::public.meeting_status,
    scheduled_start TIMESTAMPTZ,
    scheduled_end TIMESTAMPTZ,
    actual_start TIMESTAMPTZ,
    actual_end TIMESTAMPTZ,
    timezone TEXT DEFAULT 'UTC',
    is_recurring BOOLEAN DEFAULT false,
    recurrence_type public.recurrence_type,
    recurrence_interval INTEGER, -- Every X days/weeks/months
    recurrence_end_date TIMESTAMPTZ,
    max_participants INTEGER DEFAULT 100,
    is_password_protected BOOLEAN DEFAULT false,
    password_hash TEXT,
    waiting_room_enabled BOOLEAN DEFAULT true,
    mute_on_entry BOOLEAN DEFAULT true,
    enable_chat BOOLEAN DEFAULT true,
    allow_screen_share BOOLEAN DEFAULT true,
    recording_option TEXT DEFAULT 'none', -- 'none', 'local', 'cloud'
    is_recorded BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Meeting participants table
CREATE TABLE public.meeting_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID REFERENCES public.meetings(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    email TEXT NOT NULL, -- For external participants
    full_name TEXT,
    status public.participant_status DEFAULT 'invited'::public.participant_status,
    joined_at TIMESTAMPTZ,
    left_at TIMESTAMPTZ,
    is_host BOOLEAN DEFAULT false,
    is_moderator BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(meeting_id, user_id),
    UNIQUE(meeting_id, email)
);

-- Recordings table
CREATE TABLE public.recordings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID REFERENCES public.meetings(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    host_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    file_path TEXT, -- Storage path
    file_size BIGINT, -- Size in bytes
    duration INTEGER, -- Duration in seconds
    quality public.recording_quality DEFAULT 'HD'::public.recording_quality,
    thumbnail_url TEXT,
    video_url TEXT,
    meeting_room_id TEXT,
    participant_count INTEGER DEFAULT 0,
    has_transcript BOOLEAN DEFAULT false,
    transcript_content TEXT,
    captions_content TEXT,
    is_shared BOOLEAN DEFAULT false,
    is_password_protected BOOLEAN DEFAULT false,
    password_hash TEXT,
    recorded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Contacts table (user's contact list)
CREATE TABLE public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    contact_user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    is_starred BOOLEAN DEFAULT false,
    is_blocked BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(owner_id, contact_user_id),
    UNIQUE(owner_id, email)
);

-- Meeting templates table
CREATE TABLE public.meeting_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    title_template TEXT,
    description_template TEXT,
    duration_minutes INTEGER DEFAULT 60,
    settings JSONB DEFAULT '{}', -- Store meeting settings as JSON
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Essential Indexes
CREATE INDEX idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX idx_meeting_rooms_owner ON public.meeting_rooms(owner_id);
CREATE INDEX idx_meeting_rooms_room_id ON public.meeting_rooms(room_id);
CREATE INDEX idx_meetings_host ON public.meetings(host_id);
CREATE INDEX idx_meetings_status ON public.meetings(status);
CREATE INDEX idx_meetings_scheduled_start ON public.meetings(scheduled_start);
CREATE INDEX idx_meeting_participants_meeting ON public.meeting_participants(meeting_id);
CREATE INDEX idx_meeting_participants_user ON public.meeting_participants(user_id);
CREATE INDEX idx_recordings_host ON public.recordings(host_id);
CREATE INDEX idx_recordings_meeting ON public.recordings(meeting_id);
CREATE INDEX idx_recordings_recorded_at ON public.recordings(recorded_at);
CREATE INDEX idx_contacts_owner ON public.contacts(owner_id);
CREATE INDEX idx_meeting_templates_creator ON public.meeting_templates(creator_id);

-- 4. RLS Setup
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_templates ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies - Using Pattern 1 & 2 from instructions

-- Pattern 1: Core user table (user_profiles) - Simple only, no functions
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Pattern 2: Simple user ownership for other tables
CREATE POLICY "users_manage_own_meeting_rooms"
ON public.meeting_rooms
FOR ALL
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "users_manage_hosted_meetings"
ON public.meetings
FOR ALL
TO authenticated
USING (host_id = auth.uid())
WITH CHECK (host_id = auth.uid());

CREATE POLICY "participants_view_their_meetings"
ON public.meeting_participants
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "hosts_manage_meeting_participants"
ON public.meeting_participants
FOR ALL
TO authenticated
USING (
    meeting_id IN (
        SELECT id FROM public.meetings WHERE host_id = auth.uid()
    )
)
WITH CHECK (
    meeting_id IN (
        SELECT id FROM public.meetings WHERE host_id = auth.uid()
    )
);

CREATE POLICY "users_manage_own_recordings"
ON public.recordings
FOR ALL
TO authenticated
USING (host_id = auth.uid())
WITH CHECK (host_id = auth.uid());

CREATE POLICY "users_manage_own_contacts"
ON public.contacts
FOR ALL
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "users_manage_own_templates"
ON public.meeting_templates
FOR ALL
TO authenticated
USING (creator_id = auth.uid())
WITH CHECK (creator_id = auth.uid());

-- Public read for shared recordings
CREATE POLICY "public_view_shared_recordings"
ON public.recordings
FOR SELECT
TO public
USING (is_shared = true);

-- 6. Functions for automatic profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'participant')::public.user_role
  );
  RETURN NEW;
END;
$$;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- 7. Triggers for new user creation and timestamps
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER handle_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_meeting_rooms_updated_at
  BEFORE UPDATE ON public.meeting_rooms
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_meetings_updated_at
  BEFORE UPDATE ON public.meetings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_recordings_updated_at
  BEFORE UPDATE ON public.recordings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 8. Mock Data for Conference Application
DO $$
DECLARE
    admin_uuid UUID := gen_random_uuid();
    host_uuid UUID := gen_random_uuid();
    participant_uuid UUID := gen_random_uuid();
    room1_uuid UUID := gen_random_uuid();
    room2_uuid UUID := gen_random_uuid();
    meeting1_uuid UUID := gen_random_uuid();
    meeting2_uuid UUID := gen_random_uuid();
    recording1_uuid UUID := gen_random_uuid();
    recording2_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth users with required fields
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@conference.com', crypt('Password123!', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "John Admin", "role": "admin"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (host_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'host@conference.com', crypt('Password123!', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Sarah Host", "role": "host"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (participant_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'participant@conference.com', crypt('Password123!', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Mike Participant", "role": "participant"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Create meeting rooms
    INSERT INTO public.meeting_rooms (id, name, room_id, owner_id, type, max_capacity, is_recording_enabled) VALUES
        (room1_uuid, 'My Personal Room', '123-456-789', admin_uuid, 'personal', 100, true),
        (room2_uuid, 'Team Conference Room', '987-654-321', host_uuid, 'team', 50, true);

    -- Create meetings
    INSERT INTO public.meetings (id, title, description, host_id, meeting_room_id, status, scheduled_start, scheduled_end, max_participants) VALUES
        (meeting1_uuid, 'Weekly Team Standup', 'Review progress and plan for the week ahead', admin_uuid, room1_uuid, 'scheduled'::public.meeting_status, 
         now() + interval '15 minutes', now() + interval '1 hour 15 minutes', 25),
        (meeting2_uuid, 'Client Presentation - Q4 Results', 'Present quarterly results to key stakeholders', host_uuid, room2_uuid, 'completed'::public.meeting_status,
         now() - interval '1 day', now() - interval '1 day' + interval '2 hours', 50);

    -- Create meeting participants
    INSERT INTO public.meeting_participants (meeting_id, user_id, email, full_name, status, is_host) VALUES
        (meeting1_uuid, admin_uuid, 'admin@conference.com', 'John Admin', 'invited'::public.participant_status, true),
        (meeting1_uuid, participant_uuid, 'participant@conference.com', 'Mike Participant', 'invited'::public.participant_status, false),
        (meeting2_uuid, host_uuid, 'host@conference.com', 'Sarah Host', 'joined'::public.participant_status, true);

    -- Create recordings
    INSERT INTO public.recordings (id, meeting_id, title, host_id, duration, quality, participant_count, has_transcript, is_shared, file_size) VALUES
        (recording1_uuid, meeting2_uuid, 'Client Presentation - Q4 Results', host_uuid, 3600, 'HD'::public.recording_quality, 12, true, false, 1073741824),
        (recording2_uuid, null, 'Product Demo - New Features', host_uuid, 1800, 'HD'::public.recording_quality, 25, false, true, 524288000);

    -- Create contacts
    INSERT INTO public.contacts (owner_id, contact_user_id, email, full_name, is_starred) VALUES
        (admin_uuid, host_uuid, 'host@conference.com', 'Sarah Host', true),
        (admin_uuid, participant_uuid, 'participant@conference.com', 'Mike Participant', false),
        (host_uuid, admin_uuid, 'admin@conference.com', 'John Admin', true);

    -- Create meeting templates
    INSERT INTO public.meeting_templates (creator_id, name, title_template, description_template, duration_minutes, settings) VALUES
        (admin_uuid, 'Team Standup', 'Weekly Team Standup - {{date}}', 'Review progress and plan activities', 30, 
         '{"waiting_room_enabled": true, "mute_on_entry": true, "recording_option": "cloud"}'::jsonb),
        (host_uuid, 'Client Meeting', 'Client Meeting - {{client_name}}', 'Meeting with {{client_name}}', 60,
         '{"waiting_room_enabled": false, "allow_screen_share": true, "recording_option": "local"}'::jsonb);

EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE NOTICE 'Foreign key error: %', SQLERRM;
    WHEN unique_violation THEN
        RAISE NOTICE 'Unique constraint error: %', SQLERRM;
    WHEN OTHERS THEN
        RAISE NOTICE 'Unexpected error: %', SQLERRM;
END $$;