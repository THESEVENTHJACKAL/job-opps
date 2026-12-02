-- WARNING: Destructive scaffold reset.
-- Drops every table, function, and enum created by docs/schema/001_initial.sql.
-- Use only on a throwaway/dev database. Do not run in production.

SET search_path = public;

DROP TABLE IF EXISTS
  schema_migrations,
  analytics_events,
  ai_usage_counters,
  ai_interactions,
  appeals,
  audit_logs,
  reports,
  notification_preferences,
  notifications,
  blocked_users,
  messages,
  conversation_participants,
  conversations,
  match_feedback,
  matches,
  match_configs,
  shortlists,
  private_notes,
  application_stage_history,
  application_answers,
  applications,
  job_alerts,
  saved_jobs,
  job_questions,
  job_skills,
  jobs,
  verifications,
  organization_invitations,
  organization_members,
  seeker_preferences,
  cv_documents,
  profile_skills,
  skills,
  portfolio_links,
  certifications,
  educations,
  experiences,
  job_seeker_profiles,
  user_roles,
  organizations,
  users,
  locations
CASCADE;

DROP FUNCTION IF EXISTS public.set_updated_at() CASCADE;

DROP TYPE IF EXISTS
  public.account_state,
  public.account_role,
  public.org_member_role,
  public.verification_status,
  public.job_status,
  public.moderation_state,
  public.employment_type,
  public.work_arrangement,
  public.application_status,
  public.requirement_type,
  public.visibility,
  public.scan_status,
  public.report_status,
  public.notification_type,
  public.ai_interaction_type,
  public.match_direction,
  public.match_band
CASCADE;
