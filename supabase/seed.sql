-- Fictional portfolio data. The owner password is random and never exposed or reused.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values (
  '00000000-0000-0000-0000-000000000000',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'authenticated',
  'authenticated',
  'seed-owner@talentbridge.invalid',
  crypt(gen_random_uuid()::text, gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"TalentBridge Seed Owner","account_role":"employer"}'::jsonb,
  now(),
  now()
)
on conflict (id) do nothing;

insert into public.skills (id, name, slug) values
  ('10000000-0000-4000-8000-000000000001', 'TypeScript', 'typescript'),
  ('10000000-0000-4000-8000-000000000002', 'React', 'react'),
  ('10000000-0000-4000-8000-000000000003', 'Next.js', 'next-js'),
  ('10000000-0000-4000-8000-000000000004', 'Product Design', 'product-design'),
  ('10000000-0000-4000-8000-000000000005', 'Figma', 'figma'),
  ('10000000-0000-4000-8000-000000000006', 'PostgreSQL', 'postgresql'),
  ('10000000-0000-4000-8000-000000000007', 'People Operations', 'people-operations'),
  ('10000000-0000-4000-8000-000000000008', 'Data Analysis', 'data-analysis'),
  ('10000000-0000-4000-8000-000000000009', 'Node.js', 'node-js'),
  ('10000000-0000-4000-8000-000000000010', 'Accessibility', 'accessibility'),
  ('10000000-0000-4000-8000-000000000011', 'UX Research', 'ux-research'),
  ('10000000-0000-4000-8000-000000000012', 'Leadership', 'leadership')
on conflict (id) do update set name = excluded.name, slug = excluded.slug;

insert into public.companies (
  id, created_by, name, slug, tagline, description, industry, company_size,
  website_url, city, country_code, is_public
) values
  (
    '20000000-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Northstar Labs', 'northstar-labs', 'Designing calmer tools for complex work.',
    'Northstar Labs is a fictional Amsterdam product studio creating thoughtful collaboration software for distributed European teams.',
    'Software', '51-200', 'https://example.com', 'Amsterdam', 'NL', true
  ),
  (
    '20000000-0000-4000-8000-000000000002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Mosaic Works', 'mosaic-works', 'Infrastructure for independent businesses.',
    'Mosaic Works is a fictional remote-first engineering company building dependable commerce operations software across Europe.',
    'Financial Technology', '201-500', 'https://example.com', 'Berlin', 'DE', true
  ),
  (
    '20000000-0000-4000-8000-000000000003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Harbor & Pine', 'harbor-and-pine', 'Better systems for healthier organisations.',
    'Harbor & Pine is a fictional Copenhagen workplace technology company focused on sustainable team growth and employee experience.',
    'People Technology', '51-200', 'https://example.com', 'Copenhagen', 'DK', true
  )
on conflict (id) do update set
  name = excluded.name, tagline = excluded.tagline, description = excluded.description,
  industry = excluded.industry, company_size = excluded.company_size,
  city = excluded.city, country_code = excluded.country_code, is_public = excluded.is_public;

insert into public.company_members (company_id, user_id, member_role) values
  ('20000000-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'owner'),
  ('20000000-0000-4000-8000-000000000002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'owner'),
  ('20000000-0000-4000-8000-000000000003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'owner')
on conflict (company_id, user_id) do nothing;

insert into public.jobs (
  id, company_id, created_by, slug, title, summary, description, responsibilities,
  requirements, city, country_code, work_mode, employment_type, experience_level,
  industry, salary_min, salary_max, salary_currency, status, moderation_status, published_at
) values
  (
    '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'senior-product-designer', 'Senior Product Designer',
    'Lead end-to-end design for collaboration products used by distributed European teams.',
    'You will work with product, research and engineering to turn complex workflows into focused, accessible experiences. This role combines hands-on interface design with thoughtful product direction and close customer collaboration.',
    array['Own discovery through delivery', 'Build and evolve the design system', 'Partner closely with engineering'],
    array['Strong product design portfolio', 'Advanced Figma practice', 'Clear written communication'],
    'Amsterdam', 'NL', 'hybrid', 'full_time', 'senior', 'Software', 75000, 92000, 'EUR', 'published', 'approved', now() - interval '2 days'
  ),
  (
    '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'frontend-engineer', 'Frontend Engineer',
    'Build reliable TypeScript product experiences for independent European businesses.',
    'Join a small platform group delivering fast, accessible and resilient product surfaces. You will shape frontend architecture, collaborate with product designers and raise the quality of testing and delivery across the team.',
    array['Build Next.js product features', 'Improve frontend reliability', 'Review and mentor peers'],
    array['Commercial React experience', 'Strong TypeScript fundamentals', 'Product-minded communication'],
    null, null, 'remote', 'full_time', 'mid', 'Financial Technology', 68000, 86000, 'EUR', 'published', 'approved', now() - interval '1 day'
  ),
  (
    '30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'people-operations-lead', 'People Operations Lead',
    'Design practical people systems for a growing Copenhagen technology company.',
    'You will own core people operations, improve manager enablement and turn employee insight into dependable processes. The role suits a pragmatic operator who balances empathy, data and careful organisational design.',
    array['Lead people operations', 'Improve manager systems', 'Develop practical workforce insights'],
    array['People operations leadership', 'Strong analytical judgement', 'Experience in a scaling company'],
    'Copenhagen', 'DK', 'hybrid', 'full_time', 'lead', 'People Technology', 70000, 84000, 'EUR', 'published', 'approved', now() - interval '4 days'
  ),
  (
    '30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'ux-researcher', 'UX Researcher',
    'Bring customer evidence into the decisions that shape a growing collaboration platform.',
    'Plan and run mixed-method research across product discovery and evaluation. You will help teams frame useful questions, synthesise evidence and connect research findings to clear product opportunities.',
    array['Run qualitative research', 'Build reusable research practices', 'Communicate evidence clearly'],
    array['Commercial UX research experience', 'Excellent synthesis', 'Comfort with distributed teams'],
    'Amsterdam', 'NL', 'hybrid', 'full_time', 'mid', 'Software', 58000, 72000, 'EUR', 'published', 'approved', now() - interval '7 days'
  ),
  (
    '30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'senior-backend-engineer', 'Senior Backend Engineer',
    'Build secure, observable services behind a European commerce operations platform.',
    'You will design Node.js and PostgreSQL services, strengthen data integrity and help the team make pragmatic architecture decisions. The work spans product delivery, performance and operational reliability.',
    array['Design product services', 'Improve database performance', 'Strengthen operational practices'],
    array['Node.js production experience', 'Strong PostgreSQL knowledge', 'Security-minded engineering'],
    'Berlin', 'DE', 'remote', 'full_time', 'senior', 'Financial Technology', 82000, 102000, 'EUR', 'published', 'approved', now() - interval '3 days'
  ),
  (
    '30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'people-data-analyst', 'People Data Analyst',
    'Turn workforce data into clear, responsible insight for modern people teams.',
    'Work with product and customer teams to define useful workforce metrics, build transparent analyses and communicate findings responsibly. You will influence both internal decisions and product direction.',
    array['Develop workforce analysis', 'Define responsible metrics', 'Partner with product teams'],
    array['Strong data analysis', 'Clear stakeholder communication', 'Interest in responsible people analytics'],
    'Copenhagen', 'DK', 'on_site', 'full_time', 'mid', 'People Technology', 56000, 70000, 'EUR', 'published', 'approved', now() - interval '10 days'
  ),
  (
    '30000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'platform-engineer-pending', 'Platform Engineer',
    'Improve the foundations behind a dependable European collaboration platform.',
    'This fictional role is intentionally pending review so the read-only administrator demonstration has a realistic moderation queue without exposing unapproved content in the public marketplace.',
    array['Improve delivery foundations', 'Partner with product engineering', 'Strengthen observability'],
    array['Production platform experience', 'Clear systems thinking', 'Pragmatic security judgement'],
    'Amsterdam', 'NL', 'hybrid', 'full_time', 'senior', 'Software', 80000, 98000, 'EUR', 'published', 'pending_review', now()
  )
on conflict (id) do update set
  title = excluded.title, summary = excluded.summary, description = excluded.description,
  status = excluded.status, moderation_status = excluded.moderation_status, published_at = excluded.published_at;

insert into public.job_skills (job_id, skill_id, requirement_type) values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', 'required'),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', 'required'),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000010', 'preferred'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'required'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'required'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 'preferred'),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000007', 'required'),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000012', 'required'),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000011', 'required'),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', 'preferred'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000009', 'required'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000006', 'required'),
  ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000008', 'required'),
  ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000007', 'preferred')
on conflict (job_id, skill_id) do update set requirement_type = excluded.requirement_type;

insert into public.reports(id, reporter_id, target_type, target_id, reason, details, status)
values (
  '40000000-0000-4000-8000-000000000001',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'job',
  '30000000-0000-4000-8000-000000000007',
  'Review requested',
  'Fictional seeded report for the read-only administrator demonstration.',
  'open'
)
on conflict (id) do update set reason = excluded.reason, details = excluded.details, status = excluded.status;
