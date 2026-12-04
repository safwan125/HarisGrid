-- Product records and constraints used by the HarisGrid workspaces.
ALTER TABLE users ADD COLUMN demo BOOLEAN NOT NULL DEFAULT false;
INSERT INTO roles (code,name) VALUES ('enterprise','Enterprise coordinator');
CREATE TABLE app_sessions (
  token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX app_sessions_owner ON app_sessions(user_id);
CREATE TABLE command_receipts (
  user_id uuid NOT NULL REFERENCES users(id), request_id uuid NOT NULL, action text NOT NULL,
  result jsonb, PRIMARY KEY(user_id,request_id)
);
ALTER TABLE societies ADD COLUMN regional_summary jsonb NOT NULL DEFAULT '{}';
ALTER TABLE services ADD COLUMN slug text UNIQUE;
ALTER TABLE services ADD COLUMN trade text;
ALTER TABLE services ADD COLUMN starting_rate integer NOT NULL DEFAULT 0;
ALTER TABLE worker_profiles ADD COLUMN trade text;
ALTER TABLE worker_profiles ADD COLUMN city text;
ALTER TABLE worker_profiles ADD COLUMN locality text;
ALTER TABLE worker_profiles ADD COLUMN hourly_rate integer NOT NULL DEFAULT 0;
ALTER TABLE worker_profiles ADD COLUMN sample_distance numeric;
ALTER TABLE worker_profiles ADD COLUMN passport_code text UNIQUE;
ALTER TABLE worker_profiles ADD COLUMN valid_through date;
ALTER TABLE worker_profiles ADD COLUMN benefits jsonb NOT NULL DEFAULT '{}';
ALTER TABLE worker_profiles ADD COLUMN opening_earnings jsonb NOT NULL DEFAULT '{}';
ALTER TABLE worker_profiles ADD COLUMN geo_skill text;
ALTER TABLE cooperative_memberships ADD COLUMN review_state text NOT NULL DEFAULT 'in_review';
ALTER TABLE worker_documents ADD COLUMN label text;
ALTER TABLE worker_documents ADD CONSTRAINT worker_document_pillar UNIQUE(worker_id,document_type);
CREATE TABLE employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, name text NOT NULL, trade text NOT NULL,
  hub text NOT NULL, years integer NOT NULL CHECK(years BETWEEN 0 AND 65), society_id uuid NOT NULL REFERENCES societies,
  applied date NOT NULL DEFAULT current_date
);
CREATE SEQUENCE employee_codes START WITH 100;
CREATE TABLE employee_checks (
  employee_id uuid NOT NULL REFERENCES employees ON DELETE CASCADE, pillar text NOT NULL CHECK(pillar IN ('identity','qualification','background')),
  status verification_status NOT NULL DEFAULT 'pending', evidence text, PRIMARY KEY (employee_id,pillar)
);
CREATE TABLE private_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid REFERENCES users, employee_id uuid REFERENCES employees,
  pillar text NOT NULL, file_name text NOT NULL, mime_type text NOT NULL, contents bytea NOT NULL,
  CHECK(num_nonnulls(owner_id,employee_id)=1), CHECK(octet_length(contents) BETWEEN 1 AND 2097152)
);
CREATE SEQUENCE booking_codes START WITH 9000;
ALTER TABLE bookings ADD COLUMN society_id uuid REFERENCES societies;
ALTER TABLE bookings ADD COLUMN escalated boolean NOT NULL DEFAULT false;
ALTER TABLE bookings ADD COLUMN arrived_at timestamptz;
ALTER TABLE bookings ADD COLUMN emergency_id uuid REFERENCES emergency_requests;
CREATE UNIQUE INDEX one_worker_per_booking ON booking_assignments(booking_id) WHERE assignment_status IN ('accepted','in_progress','completed');
CREATE UNIQUE INDEX one_captured_payment ON payments(booking_id) WHERE status IN ('paid','partially_refunded','refunded');
CREATE UNIQUE INDEX one_split_per_payment ON transaction_splits(payment_id);
CREATE TABLE dispatch_tracking (
  booking_id uuid PRIMARY KEY REFERENCES bookings, worker_id uuid NOT NULL REFERENCES worker_profiles(user_id),
  lat double precision NOT NULL, lng double precision NOT NULL, last_seen timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE bookings ADD COLUMN dispatch_mode text;
CREATE TABLE policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, category text NOT NULL, description text NOT NULL,
  impact text NOT NULL, proposed_by text NOT NULL, status text NOT NULL, reviewed_by uuid REFERENCES users
);
CREATE TABLE enterprise_contracts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), coordinator uuid UNIQUE NOT NULL REFERENCES users,
  client text NOT NULL, tier text NOT NULL, covered int NOT NULL, starts date NOT NULL, ends date NOT NULL, billing jsonb NOT NULL);
CREATE TABLE facilities (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contract_id uuid NOT NULL REFERENCES enterprise_contracts,
  name text NOT NULL, city text NOT NULL, address text NOT NULL, budget integer NOT NULL, society_id uuid NOT NULL REFERENCES societies);
CREATE TABLE crew_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text UNIQUE NOT NULL, facility_id uuid NOT NULL REFERENCES facilities,
  service text NOT NULL, crew integer NOT NULL CHECK(crew BETWEEN 1 AND 12), recurrence text NOT NULL, scheduled text NOT NULL,
  status text NOT NULL DEFAULT 'In review', notes text, cost numeric NOT NULL DEFAULT 0, sla text NOT NULL DEFAULT 'Under review',
  created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE planning_records (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL, actor uuid NOT NULL REFERENCES users,
  inputs jsonb NOT NULL, result jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE VIEW worker_directory AS
SELECT w.user_id AS id,concat_ws(' ',u.first_name,u.last_name) AS name,w.worker_code AS code,w.trade,w.city,w.locality,
 w.hourly_rate AS rate,w.sample_distance::float AS distance,w.average_rating::float AS rating,w.completed_jobs AS jobs,
 w.years_experience::float AS years,w.verification_status AS verification,w.availability_status AS availability,
 w.passport_code AS passport,w.valid_through::text,w.geo_skill,m.society_id,s.name AS society,
 ST_Y(w.current_location::geometry) AS lat, ST_X(w.current_location::geometry) AS lng
FROM worker_profiles w JOIN users u ON u.id=w.user_id JOIN cooperative_memberships m ON m.id=w.membership_id JOIN societies s ON s.id=m.society_id;
