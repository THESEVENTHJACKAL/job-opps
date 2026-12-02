-- Initial schema for the Talent Opportunity Platform scaffold.
-- Applied by scripts/migrate.mjs. Do not wrap in BEGIN/COMMIT; the runner owns the transaction.
-- Requires PostgreSQL 13+ (gen_random_uuid is core from PG13).

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
CREATE TYPE account_state AS ENUM ('EMAIL_UNVERIFIED', 'ACTIVE', 'SUSPENDED', 'DELETION_REQUESTED');
CREATE TYPE account_role AS ENUM ('SEEKER', 'EMPLOYER', 'ADMIN');
CREATE TYPE org_member_role AS ENUM ('OWNER', 'ADMIN', 'RECRUITER', 'VIEWER');
CREATE TYPE verification_status AS ENUM ('NOT_SUBMITTED', 'PENDING', 'VERIFIED', 'ACTION_REQUIRED', 'REJECTED');
CREATE TYPE job_status AS ENUM ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED', 'CLOSED', 'REMOVED');
CREATE TYPE moderation_state AS ENUM ('NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE employment_type AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'TEMPORARY', 'FREELANCE');
CREATE TYPE work_arrangement AS ENUM ('ON_SITE', 'HYBRID', 'REMOTE');
CREATE TYPE application_status AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN');
CREATE TYPE requirement_type AS ENUM ('REQUIRED', 'PREFERRED');
CREATE TYPE visibility AS ENUM ('PRIVATE', 'ORGANIZATIONS');
CREATE TYPE scan_status AS ENUM ('PENDING', 'CLEAN', 'INFECTED', 'FAILED');
CREATE TYPE report_status AS ENUM ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED');
CREATE TYPE notification_type AS ENUM ('APPLICATION_STATUS', 'NEW_APPLICATION', 'MESSAGE', 'INTERVIEW', 'MATCH', 'VERIFICATION', 'MODERATION', 'SYSTEM');
CREATE TYPE ai_interaction_type AS ENUM ('CHAT', 'JOB_DRAFT', 'PROFILE_SUGGEST', 'MATCH_EXPLAIN', 'INTERVIEW_PREP', 'CV_LAYOUT', 'EXTRACTION');
CREATE TYPE match_direction AS ENUM ('JOB_TO_SEEKER', 'SEEKER_TO_JOB');
CREATE TYPE match_band AS ENUM ('STRONG', 'GOOD', 'PARTIAL', 'WEAK');

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
CREATE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------------
-- Reference data
-- ---------------------------------------------------------------------------
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code CHAR(2) NOT NULL DEFAULT 'NG',
  state TEXT,
  city TEXT,
  normalized_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (country_code, state, city)
);

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email CITEXT NOT NULL UNIQUE,
  auth_subject TEXT UNIQUE,
  account_state account_state NOT NULL DEFAULT 'EMAIL_UNVERIFIED',
  email_verified_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  description TEXT NOT NULL DEFAULT '',
  website TEXT,
  location_id UUID REFERENCES locations(id),
  logo_storage_key TEXT,
  verification_status verification_status NOT NULL DEFAULT 'NOT_SUBMITTED',
  account_state account_state NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER organizations_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role account_role NOT NULL,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role, organization_id)
);

-- ---------------------------------------------------------------------------
-- Job seeker profile
-- ---------------------------------------------------------------------------
CREATE TABLE job_seeker_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  headline TEXT,
  summary TEXT NOT NULL DEFAULT '',
  location_id UUID REFERENCES locations(id),
  visibility visibility NOT NULL DEFAULT 'PRIVATE',
  completeness_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON job_seeker_profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL,
  title TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT false,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT experience_dates_valid CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE TABLE educations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  institution TEXT NOT NULL,
  qualification TEXT NOT NULL,
  field_of_study TEXT,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  issuer TEXT,
  issued_at DATE,
  expires_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE portfolio_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT portfoliolink_url_scheme CHECK (url ~* '^https?://')
);

CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name CITEXT NOT NULL UNIQUE,
  category TEXT,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE profile_skills (
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  proficiency TEXT,
  years_experience NUMERIC(4,1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, skill_id)
);

CREATE TABLE cv_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  scan_status scan_status NOT NULL DEFAULT 'PENDING',
  visibility visibility NOT NULL DEFAULT 'PRIVATE',
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE seeker_preferences (
  profile_id UUID PRIMARY KEY REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  desired_roles TEXT[] NOT NULL DEFAULT '{}',
  industries TEXT[] NOT NULL DEFAULT '{}',
  locations TEXT[] NOT NULL DEFAULT '{}',
  salary_min BIGINT,
  salary_max BIGINT,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  work_arrangements work_arrangement[] NOT NULL DEFAULT '{}',
  employment_types employment_type[] NOT NULL DEFAULT '{}',
  open_to_relocation BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT preference_salary_valid CHECK (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max)
);

-- ---------------------------------------------------------------------------
-- Organization membership and verification
-- ---------------------------------------------------------------------------
CREATE TABLE organization_members (
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role org_member_role NOT NULL,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, user_id)
);

CREATE TABLE organization_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email CITEXT NOT NULL,
  role org_member_role NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  submitted_by UUID NOT NULL REFERENCES users(id),
  evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  status verification_status NOT NULL DEFAULT 'PENDING',
  reviewer_id UUID REFERENCES users(id),
  review_notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

-- ---------------------------------------------------------------------------
-- Jobs and discovery
-- ---------------------------------------------------------------------------
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  responsibilities TEXT NOT NULL DEFAULT '',
  location_id UUID REFERENCES locations(id),
  work_arrangement work_arrangement NOT NULL DEFAULT 'ON_SITE',
  employment_type employment_type NOT NULL DEFAULT 'FULL_TIME',
  salary_min BIGINT,
  salary_max BIGINT,
  salary_disclosed BOOLEAN NOT NULL DEFAULT false,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  experience_min_years INTEGER NOT NULL DEFAULT 0,
  education_requirement TEXT,
  status job_status NOT NULL DEFAULT 'DRAFT',
  moderation_state moderation_state NOT NULL DEFAULT 'NOT_REQUIRED',
  published_at TIMESTAMPTZ,
  closing_at TIMESTAMPTZ,
  duplicate_of UUID REFERENCES jobs(id),
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(responsibilities, '')), 'C')
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT job_salary_valid CHECK (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max),
  CONSTRAINT job_dates_valid CHECK (closing_at IS NULL OR published_at IS NULL OR closing_at >= published_at)
);

CREATE TRIGGER jobs_updated_at BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE job_skills (
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  requirement_type requirement_type NOT NULL,
  min_years NUMERIC(4,1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (job_id, skill_id, requirement_type)
);

CREATE TABLE job_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'TEXT',
  required BOOLEAN NOT NULL DEFAULT false,
  max_length INTEGER,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE saved_jobs (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, job_id)
);

CREATE TABLE job_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  frequency TEXT NOT NULL DEFAULT 'DAILY',
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Applications and pipeline
-- ---------------------------------------------------------------------------
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  applicant_profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  cv_document_id UUID REFERENCES cv_documents(id),
  status application_status NOT NULL DEFAULT 'SUBMITTED',
  source TEXT NOT NULL DEFAULT 'ORGANIC',
  idempotency_key TEXT UNIQUE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER applications_updated_at BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE application_answers (
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES job_questions(id) ON DELETE CASCADE,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (application_id, question_id)
);

CREATE TABLE application_stage_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  from_status application_status,
  to_status application_status NOT NULL,
  actor_id UUID REFERENCES users(id),
  actor_type TEXT NOT NULL DEFAULT 'USER',
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE private_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE shortlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Matching
-- ---------------------------------------------------------------------------
CREATE TABLE match_configs (
  version TEXT PRIMARY KEY,
  weights JSONB NOT NULL,
  thresholds JSONB NOT NULL,
  hard_constraints JSONB NOT NULL DEFAULT '[]'::jsonb,
  published_by UUID REFERENCES users(id),
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES job_seeker_profiles(user_id) ON DELETE CASCADE,
  direction match_direction NOT NULL,
  score NUMERIC(5,2) NOT NULL,
  band match_band NOT NULL,
  explanation JSONB NOT NULL DEFAULT '{}'::jsonb,
  input_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  model_version TEXT NOT NULL,
  config_version TEXT NOT NULL REFERENCES match_configs(version),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ
);

CREATE TABLE match_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Communication
-- ---------------------------------------------------------------------------
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  context_type TEXT,
  context_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE conversation_participants (
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  edited_at TIMESTAMPTZ
);

CREATE TABLE blocked_users (
  blocker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT no_self_block CHECK (blocker_id <> blocked_id)
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notification_preferences (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  in_app BOOLEAN NOT NULL DEFAULT true,
  email BOOLEAN NOT NULL DEFAULT true,
  whatsapp BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, type)
);

-- ---------------------------------------------------------------------------
-- Trust, safety, audit
-- ---------------------------------------------------------------------------
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES users(id),
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status report_status NOT NULL DEFAULT 'OPEN',
  resolution TEXT,
  resolver_id UUID REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_type TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE appeals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES reports(id),
  moderation_action_id UUID REFERENCES audit_logs(id),
  submitted_by UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN',
  reviewer_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- AI and analytics
-- ---------------------------------------------------------------------------
CREATE TABLE ai_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type ai_interaction_type NOT NULL,
  prompt_version TEXT NOT NULL,
  context_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  output_ref TEXT,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  cost_estimate NUMERIC(10,4) NOT NULL DEFAULT 0,
  safety_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  user_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ai_usage_counters (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  requests INTEGER NOT NULL DEFAULT 0,
  tokens INTEGER NOT NULL DEFAULT 0,
  cost_estimate NUMERIC(10,4) NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, period_start)
);

CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  actor_id UUID,
  anonymous_id TEXT,
  properties JSONB NOT NULL DEFAULT '{}'::jsonb,
  schema_version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX users_email_lower ON users (lower(email));
CREATE INDEX jobs_org_status_published ON jobs (organization_id, status, published_at DESC);
CREATE INDEX jobs_active_feed ON jobs (published_at DESC) WHERE status = 'ACTIVE';
CREATE INDEX jobs_search_gin ON jobs USING GIN (search_vector);
CREATE INDEX jobs_title_trgm ON jobs USING GIN (title gin_trgm_ops);
CREATE INDEX skills_name_trgm ON skills USING GIN (canonical_name gin_trgm_ops);
CREATE INDEX job_skills_skill_lookup ON job_skills (skill_id, requirement_type);
CREATE INDEX applications_pipeline ON applications (job_id, status, submitted_at DESC);
CREATE UNIQUE INDEX applications_one_active_per_job_seeker
  ON applications (job_id, applicant_profile_id)
  WHERE status NOT IN ('WITHDRAWN', 'REJECTED');
CREATE INDEX matches_seeker_rank ON matches (profile_id, direction, score DESC);
CREATE INDEX matches_job_rank ON matches (job_id, direction, score DESC);
CREATE INDEX notifications_inbox ON notifications (user_id, read_at, created_at DESC);
CREATE INDEX audit_logs_recent ON audit_logs (created_at DESC, actor_id);
CREATE INDEX analytics_events_props ON analytics_events USING GIN (properties jsonb_path_ops);
CREATE INDEX verifications_queue ON verifications (status, submitted_at);
CREATE INDEX reports_queue ON reports (status, created_at);

-- Seed the first versioned matching configuration.
INSERT INTO match_configs (version, weights, thresholds, published_by)
VALUES (
  'rules-v1',
  '{"requiredSkills":35,"relevantExperience":25,"roleAlignment":15,"location":10,"preferredSkills":10,"salary":5}'::jsonb,
  '{"strong":80,"good":60,"partial":40}'::jsonb,
  NULL
);

-- ---------------------------------------------------------------------------
-- Row-level security templates.
-- Disabled until the production auth identity is available (ADR-0003).
-- Application-layer ownership checks remain authoritative when RLS is enabled.
-- ---------------------------------------------------------------------------
-- ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY applications_org_scope ON applications
--   USING (job_id IN (SELECT id FROM jobs WHERE organization_id = current_setting('app.organization_id')::uuid));
-- CREATE POLICY applications_seeker_scope ON applications
--   USING (applicant_profile_id = current_setting('app.profile_id')::uuid);
