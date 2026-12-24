-- التحميل: مخطط src لأنظمة الجهة، وtruth للحقيقة التي لا تملكها جهة حقيقية
DROP SCHEMA IF EXISTS src, truth, pdp, release CASCADE; CREATE SCHEMA src; CREATE SCHEMA truth; CREATE SCHEMA pdp; CREATE SCHEMA release;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE src.beneficiary(ben_id text PRIMARY KEY, nid text, full_name text, gender text, birth_date date,
  mobile text, email text, city text, district text, edu_level text, iban text, reg_date date);
CREATE TABLE src.visit(visit_no text PRIMARY KEY, ben_id text, visit_date date, service_code text, facility_id text, staff_no text, fee int);
CREATE TABLE src.ticket(ticket_no text PRIMARY KEY, ben_id text, opened_at date, channel text, notes text);
CREATE TABLE src.legacy_export(f1 text, f2 text, f3 text, f4 int, f5 text, f6 text, f7 text, f8 text);
CREATE TABLE src.staff(staff_no text PRIMARY KEY, staff_name text, work_email text, ext text, dept text);
CREATE TABLE src.facility(facility_id text PRIMARY KEY, facility_name text, district text, switchboard text, info_mail text);
CREATE TABLE src.service(service_code text PRIMARY KEY, service_name text, price int);
\copy src.beneficiary FROM 'data/beneficiary.csv' CSV HEADER
\copy src.visit FROM 'data/visit.csv' CSV HEADER
\copy src.ticket FROM 'data/ticket.csv' CSV HEADER
\copy src.legacy_export FROM 'data/legacy_export.csv' CSV HEADER
\copy src.staff FROM 'data/staff.csv' CSV HEADER
\copy src.facility FROM 'data/facility.csv' CSV HEADER
\copy src.service FROM 'data/service.csv' CSV HEADER
CREATE TABLE truth.person(ben_id text PRIMARY KEY, person int);
CREATE TABLE truth.mention(ticket_no text, kind text, value text, shown text);
CREATE TABLE truth.public_list(member_no text PRIMARY KEY, member_name text, gender text, birth_date date, city text, district text, person int);
\copy truth.person FROM 'data/truth_person.csv' CSV HEADER
\copy truth.mention FROM 'data/truth_mention.csv' CSV HEADER
\copy truth.public_list FROM 'data/public_list.csv' CSV HEADER
ANALYZE;
