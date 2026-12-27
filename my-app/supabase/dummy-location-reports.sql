-- Demo data for map density testing around latitude 26.65, longitude 87.28.
-- Run in the Supabase SQL editor. Remove these rows later if needed.

with inserted as (
  insert into public.reports(
    id,
    is_anonymous,
    title,
    description,
    scam_type,
    scam_method,
    scammer_identifiers,
    status,
    me_too_count
  )
  values
    (gen_random_uuid(), true, '[Demo] Fake QR payment request',
     'Demo report: A QR code was sent for an supposed refund, but it requested an OTP.',
     'phishing', 'QR code', '{"phones":["9800000201"]}'::jsonb, 'open', 3),
    (gen_random_uuid(), true, '[Demo] Advance-fee job offer',
     'Demo report: A local job offer required a registration fee before work started.',
     'fake job', 'Facebook/WhatsApp', '{"handles":["@demo_job_offer"]}'::jsonb, 'verified', 5),
    (gen_random_uuid(), true, '[Demo] Loan app harassment',
     'Demo report: An instant-loan app requested bank details and threatened the borrower.',
     'loan app', 'Mobile app', '{"phones":["9800000203"]}'::jsonb, 'open', 2),
    (gen_random_uuid(), true, '[Demo] Fake shopping page',
     'Demo report: An online store took advance payment and never delivered the product.',
     'online shopping', 'Social commerce', '{"urls":["demo-shop.example"]}'::jsonb, 'verified', 4),
    (gen_random_uuid(), true, '[Demo] Lottery prize call',
     'Demo report: A caller claimed the recipient won a prize and demanded a delivery fee.',
     'lottery', 'Phone call', '{"phones":["9800000205"]}'::jsonb, 'open', 1),
    (gen_random_uuid(), true, '[Demo] Account impersonation',
     'Demo report: Someone impersonated a bank employee and asked for account details.',
     'impersonation', 'Phone call', '{"phones":["9800000206"]}'::jsonb, 'open', 2)
  returning id, title
)
insert into public.report_locations(
  report_id,
  latitude,
  longitude,
  accuracy_m,
  location_source
)
select
  inserted.id,
  coordinates.latitude,
  coordinates.longitude,
  100,
  'browser'
from inserted
join lateral (
  values
    ('[Demo] Fake QR payment request', 26.65, 87.28),
    ('[Demo] Advance-fee job offer', 26.66, 87.28),
    ('[Demo] Loan app harassment', 26.64, 87.29),
    ('[Demo] Fake shopping page', 26.65, 87.27),
    ('[Demo] Lottery prize call', 26.67, 87.29),
    ('[Demo] Account impersonation', 26.63, 87.28)
) as coordinates(title, latitude, longitude)
  on coordinates.title = inserted.title;
