-- Readable dashboard view for the existing private enquiry table.
create or replace view public.speak_with_us_inbox
with (security_invoker = true) as
select
  'FF-' || upper(left(id::text, 8)) as "Reference",
  to_char(created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM') as "Received (IST)",
  full_name as "Name",
  country_code || ' ' || phone_number as "Mobile",
  service as "Menu Service",
  quantity as "Quantity",
  message as "Message",
  id as "Record ID"
from public.speak_with_us_inquiries
order by created_at desc;

comment on view public.speak_with_us_inbox is
  'Speak With Us enquiries, newest first. Times shown in India Standard Time. Inquiry records are private.';
revoke all on public.speak_with_us_inbox from public, anon, authenticated;
grant select on public.speak_with_us_inbox to service_role;
