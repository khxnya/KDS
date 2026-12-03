-- Normalise direct grants on internal/service-only routines for existing installations.
begin;
revoke execute on function
  public.kds_project_participant_ids(text),
  public.kds_write_audit(text,text,text,text,jsonb),
  public.kds_emit_notification(uuid,text,text,text,text,text,uuid,jsonb),
  public.kds_record_contact_submission(text,text,text,text,text,jsonb),
  public.kds_check_contact_rate(text),
  public.kds_record_agreement_completion(uuid,text,timestamptz)
from public, anon, authenticated;
grant execute on function
  public.kds_record_contact_submission(text,text,text,text,text,jsonb),
  public.kds_check_contact_rate(text),
  public.kds_record_agreement_completion(uuid,text,timestamptz)
to service_role;
commit;
