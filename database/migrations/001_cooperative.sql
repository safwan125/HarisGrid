-- Cooperative Gig Services Platform
-- PostgreSQL 16+ with PostGIS
-- UUID primary keys; run on a new database.
-- Django can manage these entities through equivalent models/migrations.
--
-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. ENUM TYPES
CREATE TYPE account_status AS ENUM ('pending','active','suspended','deactivated');
CREATE TYPE cooperative_status AS ENUM ('pending','active','inactive');
CREATE TYPE verification_status AS ENUM ('pending','approved','rejected','expired');
CREATE TYPE worker_availability_status AS ENUM ('available','busy','unavailable','on_leave');
CREATE TYPE booking_status AS ENUM ('draft','requested','matching','offered','confirmed','worker_on_the_way','in_progress','completed','cancelled','rejected','disputed');
CREATE TYPE urgency_level AS ENUM ('normal','high','emergency');
CREATE TYPE assignment_status AS ENUM ('offered','accepted','rejected','withdrawn','in_progress','completed','cancelled','expired');
CREATE TYPE payment_status AS ENUM ('pending','authorized','paid','failed','partially_refunded','refunded');
CREATE TYPE payment_method AS ENUM ('cash','upi','card','net_banking','wallet','other');
CREATE TYPE ledger_account_type AS ENUM ('worker_earnings','cooperative','welfare','platform','customer_wallet');
CREATE TYPE ledger_entry_type AS ENUM ('credit','debit');
CREATE TYPE complaint_status AS ENUM ('open','under_review','resolved','rejected','closed');
CREATE TYPE emergency_status AS ENUM ('open','alerting','accepted','responding','resolved','cancelled');
CREATE TYPE notification_channel AS ENUM ('in_app','sms','email','push');
CREATE TYPE notification_status AS ENUM ('queued','sent','delivered','read','failed');
CREATE TYPE training_status AS ENUM ('enrolled','in_progress','completed','failed','cancelled');
CREATE TYPE recommendation_status AS ENUM ('pending','accepted','rejected','implemented','expired');

-- 2. IDENTITY, AUTHENTICATION AND USER PROFILES
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(254) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    account_status account_status NOT NULL DEFAULT 'pending',
    email_verified_at TIMESTAMPTZ,
    phone_verified_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE TABLE roles (
    id SMALLSERIAL PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(80) NOT NULL,
    description TEXT
);

CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id SMALLINT NOT NULL REFERENCES roles(id),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE permissions (
    id SMALLSERIAL PRIMARY KEY,
    code VARCHAR(80) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE role_permissions (
    role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id SMALLINT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(50),
    recipient_name VARCHAR(150),
    phone VARCHAR(20),
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    locality VARCHAR(120),
    city VARCHAR(120) NOT NULL,
    district VARCHAR(120),
    state VARCHAR(120) NOT NULL,
    postal_code VARCHAR(20),
    country VARCHAR(80) NOT NULL DEFAULT 'India',
    location GEOGRAPHY(POINT,4326),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_addresses_location ON addresses USING GIST(location);
CREATE INDEX idx_addresses_user ON addresses(user_id);

CREATE TABLE customer_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    customer_type VARCHAR(20) NOT NULL DEFAULT 'individual'
        CHECK (customer_type IN ('individual','business','institution','community')),
    organization_name VARCHAR(200),
    tax_identifier VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. FEDERATION / SOCIETY / WORKER ORGANIZATION
CREATE TABLE federations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    registration_number VARCHAR(100) UNIQUE,
    description TEXT,
    contact_email VARCHAR(254),
    contact_phone VARCHAR(20),
    address_id UUID REFERENCES addresses(id),
    status cooperative_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE societies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    federation_id UUID NOT NULL REFERENCES federations(id),
    name VARCHAR(200) NOT NULL,
    registration_number VARCHAR(100) UNIQUE,
    description TEXT,
    contact_email VARCHAR(254),
    contact_phone VARCHAR(20),
    address_id UUID REFERENCES addresses(id),
    service_area GEOGRAPHY(MULTIPOLYGON,4326),
    status cooperative_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (federation_id, name)
);
CREATE INDEX idx_societies_service_area ON societies USING GIST(service_area);

CREATE TABLE federation_admins (
    federation_id UUID NOT NULL REFERENCES federations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    designation VARCHAR(100),
    PRIMARY KEY (federation_id,user_id)
);

CREATE TABLE society_admins (
    society_id UUID NOT NULL REFERENCES societies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    designation VARCHAR(100),
    PRIMARY KEY (society_id,user_id)
);

CREATE TABLE cooperative_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    society_id UUID NOT NULL REFERENCES societies(id),
    user_id UUID NOT NULL REFERENCES users(id),
    membership_number VARCHAR(80),
    joined_on DATE NOT NULL DEFAULT CURRENT_DATE,
    left_on DATE,
    membership_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (membership_status IN ('pending','active','suspended','left')),
    UNIQUE (society_id,user_id),
    UNIQUE (society_id,membership_number),
    CHECK (left_on IS NULL OR left_on >= joined_on)
);

-- 4. WORKER PROFILE, DOCUMENTS AND SKILL PASSPORT
CREATE TABLE worker_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    membership_id UUID UNIQUE REFERENCES cooperative_memberships(id),
    worker_code VARCHAR(80) UNIQUE,
    bio TEXT,
    years_experience NUMERIC(4,1) NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
    date_of_birth DATE,
    profile_photo_url TEXT,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    availability_status worker_availability_status NOT NULL DEFAULT 'unavailable',
    average_rating NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (average_rating BETWEEN 0 AND 5),
    completed_jobs INTEGER NOT NULL DEFAULT 0 CHECK (completed_jobs >= 0),
    current_location GEOGRAPHY(POINT,4326),
    location_updated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_workers_location ON worker_profiles USING GIST(current_location);
CREATE INDEX idx_workers_status ON worker_profiles(verification_status,availability_status);

CREATE TABLE worker_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    document_type VARCHAR(60) NOT NULL,
    document_number_masked VARCHAR(80),
    file_url TEXT NOT NULL,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    rejection_reason TEXT,
    expiry_date DATE,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    category VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE worker_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id),
    proficiency_level VARCHAR(20) NOT NULL DEFAULT 'intermediate'
        CHECK (proficiency_level IN ('beginner','intermediate','advanced','expert')),
    years_experience NUMERIC(4,1) NOT NULL DEFAULT 0,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    UNIQUE(worker_id,skill_id)
);

CREATE TABLE certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id),
    issuing_authority VARCHAR(200) NOT NULL,
    certificate_name VARCHAR(200) NOT NULL,
    certificate_number VARCHAR(120),
    issue_date DATE,
    expiry_date DATE,
    document_url TEXT,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ
);

CREATE TABLE worker_training_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    course_title VARCHAR(200) NOT NULL,
    provider VARCHAR(200),
    skill_id UUID REFERENCES skills(id),
    completed_on DATE,
    certificate_url TEXT,
    verification_status verification_status NOT NULL DEFAULT 'pending'
);

CREATE TABLE worker_service_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    area_name VARCHAR(150),
    boundary GEOGRAPHY(POLYGON,4326),
    radius_km NUMERIC(6,2),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (radius_km IS NULL OR radius_km > 0)
);
CREATE INDEX idx_worker_service_area_boundary ON worker_service_areas USING GIST(boundary);

-- 5. SERVICE CATALOGUE AND PRICING
CREATE TABLE service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES service_categories(id),
    name VARCHAR(120) NOT NULL,
    description TEXT,
    icon_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES service_categories(id),
    name VARCHAR(160) NOT NULL,
    description TEXT,
    estimated_duration_minutes INTEGER CHECK (estimated_duration_minutes > 0),
    is_emergency_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(category_id,name)
);

CREATE TABLE service_required_skills (
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id),
    minimum_proficiency VARCHAR(20) NOT NULL DEFAULT 'intermediate'
        CHECK (minimum_proficiency IN ('beginner','intermediate','advanced','expert')),
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY(service_id,skill_id)
);

CREATE TABLE service_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID NOT NULL REFERENCES services(id),
    society_id UUID REFERENCES societies(id),
    labour_charge NUMERIC(12,2) NOT NULL CHECK (labour_charge >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    valid_from DATE NOT NULL DEFAULT CURRENT_DATE,
    valid_until DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (valid_until IS NULL OR valid_until >= valid_from)
);

-- 6. WORKER AVAILABILITY AND SCHEDULING
CREATE TABLE worker_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (end_time > start_time)
);

CREATE TABLE worker_time_off (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    reason TEXT,
    CHECK (ends_at > starts_at)
);

-- 7. BOOKINGS, ASSIGNMENTS AND JOB EXECUTION
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_number VARCHAR(40) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customer_profiles(user_id),
    service_id UUID NOT NULL REFERENCES services(id),
    service_address_id UUID NOT NULL REFERENCES addresses(id),
    requested_for TIMESTAMPTZ,
    urgency urgency_level NOT NULL DEFAULT 'normal',
    status booking_status NOT NULL DEFAULT 'requested',
    customer_notes TEXT,
    estimated_duration_minutes INTEGER,
    estimated_total NUMERIC(12,2) CHECK (estimated_total IS NULL OR estimated_total >= 0),
    final_total NUMERIC(12,2) CHECK (final_total IS NULL OR final_total >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT
);
CREATE INDEX idx_bookings_customer_date ON bookings(customer_id,created_at DESC);
CREATE INDEX idx_bookings_status_date ON bookings(status,requested_for);
CREATE INDEX idx_bookings_service_date ON bookings(service_id,created_at DESC);

CREATE TABLE booking_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    society_id UUID NOT NULL REFERENCES societies(id),
    assignment_status assignment_status NOT NULL DEFAULT 'offered',
    match_score NUMERIC(5,2) CHECK (match_score BETWEEN 0 AND 100),
    distance_km NUMERIC(8,2),
    offered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    responded_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    worker_notes TEXT,
    UNIQUE(booking_id,worker_id)
);
CREATE INDEX idx_assignments_worker_status ON booking_assignments(worker_id,assignment_status);

CREATE TABLE booking_status_history (
    id BIGSERIAL PRIMARY KEY,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    old_status booking_status,
    new_status booking_status NOT NULL,
    changed_by UUID REFERENCES users(id),
    note TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE booking_line_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    description VARCHAR(200) NOT NULL,
    item_type VARCHAR(30) NOT NULL
        CHECK (item_type IN ('labour','travel','material','welfare','other')),
    quantity NUMERIC(10,2) NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
    line_total NUMERIC(12,2) NOT NULL CHECK (line_total >= 0)
);

CREATE TABLE job_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    file_url TEXT NOT NULL,
    caption TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. PAYMENT, INVOICES AND REFUNDS
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id),
    payer_id UUID NOT NULL REFERENCES users(id),
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    method payment_method NOT NULL,
    status payment_status NOT NULL DEFAULT 'pending',
    provider VARCHAR(80),
    provider_transaction_id VARCHAR(160),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(provider,provider_transaction_id)
);
CREATE INDEX idx_payments_booking ON payments(booking_id);

CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES payments(id),
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    reason TEXT,
    provider_refund_id VARCHAR(160),
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending','processed','failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id),
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES users(id),
    subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
    tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    invoice_file_url TEXT,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. EARNINGS SPLIT AND FINANCIAL LEDGER
CREATE TABLE transaction_splits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES payments(id),
    worker_id UUID REFERENCES worker_profiles(user_id),
    society_id UUID REFERENCES societies(id),
    worker_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (worker_amount >= 0),
    cooperative_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cooperative_amount >= 0),
    welfare_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (welfare_amount >= 0),
    platform_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (platform_amount >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (worker_amount + cooperative_amount + welfare_amount + platform_amount >= 0)
);

CREATE TABLE financial_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID REFERENCES payments(id),
    worker_id UUID REFERENCES worker_profiles(user_id),
    society_id UUID REFERENCES societies(id),
    account_type ledger_account_type NOT NULL,
    entry_type ledger_entry_type NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    reference_type VARCHAR(50) NOT NULL,
    reference_id UUID,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ledger_worker_date ON financial_ledger(worker_id,created_at DESC);
CREATE INDEX idx_ledger_society_date ON financial_ledger(society_id,created_at DESC);

CREATE TABLE welfare_funds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    federation_id UUID REFERENCES federations(id),
    society_id UUID REFERENCES societies(id),
    name VARCHAR(150) NOT NULL,
    purpose TEXT,
    contribution_type VARCHAR(20) NOT NULL DEFAULT 'percentage'
        CHECK (contribution_type IN ('percentage','fixed')),
    contribution_value NUMERIC(8,2) NOT NULL CHECK (contribution_value >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (federation_id IS NOT NULL OR society_id IS NOT NULL)
);

CREATE TABLE welfare_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL UNIQUE REFERENCES worker_profiles(user_id),
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    current_balance NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (current_balance >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE welfare_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES welfare_wallets(id),
    fund_id UUID REFERENCES welfare_funds(id),
    booking_id UUID REFERENCES bookings(id),
    transaction_type VARCHAR(20) NOT NULL
        CHECK (transaction_type IN ('contribution','benefit_credit','withdrawal','adjustment')),
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_welfare_transactions_wallet_date ON welfare_transactions(wallet_id,created_at DESC);

CREATE TABLE welfare_benefit_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    fund_id UUID REFERENCES welfare_funds(id),
    benefit_type VARCHAR(100) NOT NULL,
    requested_amount NUMERIC(12,2) NOT NULL CHECK (requested_amount > 0),
    approved_amount NUMERIC(12,2),
    reason TEXT NOT NULL,
    status verification_status NOT NULL DEFAULT 'pending',
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. REVIEWS, PERFORMANCE AND COMPLAINTS
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id),
    customer_id UUID NOT NULL REFERENCES users(id),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    punctuality_rating SMALLINT CHECK (punctuality_rating BETWEEN 1 AND 5),
    quality_rating SMALLINT CHECK (quality_rating BETWEEN 1 AND 5),
    professionalism_rating SMALLINT CHECK (professionalism_rating BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE worker_performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    customer_satisfaction NUMERIC(5,2),
    on_time_arrival NUMERIC(5,2),
    job_completion_rate NUMERIC(5,2),
    safety_compliance NUMERIC(5,2),
    completed_jobs INTEGER NOT NULL DEFAULT 0,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(worker_id,period_start,period_end),
    CHECK (period_end >= period_start)
);

CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES bookings(id),
    raised_by UUID NOT NULL REFERENCES users(id),
    against_user_id UUID REFERENCES users(id),
    society_id UUID REFERENCES societies(id),
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    status complaint_status NOT NULL DEFAULT 'open',
    assigned_to UUID REFERENCES users(id),
    resolution TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

CREATE TABLE complaint_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. EMERGENCY SERVICE NETWORK
CREATE TABLE emergency_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number VARCHAR(40) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES users(id),
    service_id UUID REFERENCES services(id),
    address_id UUID NOT NULL REFERENCES addresses(id),
    location GEOGRAPHY(POINT,4326) NOT NULL,
    emergency_type VARCHAR(120) NOT NULL,
    description TEXT,
    priority SMALLINT NOT NULL DEFAULT 1 CHECK (priority BETWEEN 1 AND 5),
    status emergency_status NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ
);
CREATE INDEX idx_emergency_location ON emergency_requests USING GIST(location);
CREATE INDEX idx_emergency_status_date ON emergency_requests(status,created_at DESC);

CREATE TABLE emergency_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    emergency_id UUID NOT NULL REFERENCES emergency_requests(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    distance_km NUMERIC(8,2),
    alert_sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    responded_at TIMESTAMPTZ,
    response VARCHAR(20) CHECK (response IN ('accepted','rejected','no_response')),
    UNIQUE(emergency_id,worker_id)
);

-- 12. TRAINING AND SKILL GAP MANAGEMENT
CREATE TABLE training_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    society_id UUID REFERENCES societies(id),
    federation_id UUID REFERENCES federations(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    provider VARCHAR(200),
    skill_id UUID REFERENCES skills(id),
    start_date DATE,
    end_date DATE,
    capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);

CREATE TABLE training_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id UUID NOT NULL REFERENCES training_programs(id),
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    status training_status NOT NULL DEFAULT 'enrolled',
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    assessment_score NUMERIC(5,2),
    certificate_url TEXT,
    UNIQUE(program_id,worker_id)
);

-- 13. AI MATCHING, DEMAND FORECASTING AND WORKFORCE ALLOCATION
CREATE TABLE matching_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    algorithm_version VARCHAR(80),
    input_features JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE worker_match_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    matching_run_id UUID NOT NULL REFERENCES matching_runs(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES worker_profiles(user_id),
    skill_score NUMERIC(5,2),
    certification_score NUMERIC(5,2),
    distance_score NUMERIC(5,2),
    availability_score NUMERIC(5,2),
    experience_score NUMERIC(5,2),
    performance_score NUMERIC(5,2),
    total_score NUMERIC(5,2) NOT NULL CHECK (total_score BETWEEN 0 AND 100),
    rank_position INTEGER NOT NULL CHECK (rank_position > 0),
    explanation JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(matching_run_id,worker_id),
    UNIQUE(matching_run_id,rank_position)
);

CREATE TABLE demand_forecasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    federation_id UUID REFERENCES federations(id),
    society_id UUID REFERENCES societies(id),
    service_id UUID REFERENCES services(id),
    skill_id UUID REFERENCES skills(id),
    area_name VARCHAR(150),
    area_location GEOGRAPHY(POINT,4326),
    forecast_period_start DATE NOT NULL,
    forecast_period_end DATE NOT NULL,
    predicted_demand NUMERIC(12,2) NOT NULL CHECK (predicted_demand >= 0),
    confidence_score NUMERIC(5,2) CHECK (confidence_score BETWEEN 0 AND 100),
    model_version VARCHAR(80),
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (forecast_period_end >= forecast_period_start)
);
CREATE INDEX idx_forecast_area ON demand_forecasts USING GIST(area_location);
CREATE INDEX idx_forecast_period ON demand_forecasts(forecast_period_start,forecast_period_end);

CREATE TABLE workforce_allocation_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    federation_id UUID NOT NULL REFERENCES federations(id),
    from_society_id UUID REFERENCES societies(id),
    to_society_id UUID REFERENCES societies(id),
    skill_id UUID REFERENCES skills(id),
    recommended_worker_count INTEGER NOT NULL CHECK (recommended_worker_count > 0),
    reason TEXT,
    status recommendation_status NOT NULL DEFAULT 'pending',
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ
);

CREATE TABLE skill_gap_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    federation_id UUID REFERENCES federations(id),
    society_id UUID REFERENCES societies(id),
    skill_id UUID NOT NULL REFERENCES skills(id),
    available_workers INTEGER NOT NULL DEFAULT 0 CHECK (available_workers >= 0),
    forecast_demand NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (forecast_demand >= 0),
    shortage_count INTEGER NOT NULL DEFAULT 0,
    recommended_training_seats INTEGER NOT NULL DEFAULT 0,
    analysis_period_start DATE NOT NULL,
    analysis_period_end DATE NOT NULL,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (analysis_period_end >= analysis_period_start)
);

-- 14. NOTIFICATIONS AND MULTILINGUAL CONTENT
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) NOT NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    title_template VARCHAR(200) NOT NULL,
    body_template TEXT NOT NULL,
    channel notification_channel NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(code,language_code,channel)
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    template_id UUID REFERENCES notification_templates(id),
    channel notification_channel NOT NULL DEFAULT 'in_app',
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status notification_status NOT NULL DEFAULT 'queued',
    sent_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_date ON notifications(user_id,created_at DESC);

CREATE TABLE translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID NOT NULL,
    field_name VARCHAR(80) NOT NULL,
    language_code VARCHAR(10) NOT NULL,
    translated_text TEXT NOT NULL,
    UNIQUE(entity_type,entity_id,field_name,language_code)
);

-- 15. AUDIT AND SYSTEM CONFIGURATION
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type,entity_id);
CREATE INDEX idx_audit_actor_date ON audit_logs(actor_user_id,created_at DESC);

CREATE TABLE platform_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key VARCHAR(120) NOT NULL UNIQUE,
    setting_value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. SEED CORE ROLE CODES
INSERT INTO roles(code,name,description) VALUES
('customer','Customer','Household, business, institution or community customer'),
('worker','Worker','Verified cooperative service worker'),
('society_admin','Society Administrator','Manages one cooperative society'),
('federation_admin','Federation Administrator','Manages multiple cooperative societies'),
('platform_admin','Platform Administrator','Platform-level administration')
ON CONFLICT (code) DO NOTHING;

-- Notes:
-- 1. Store password hashes only; never store plaintext passwords.
-- 2. Store identity-document files in private object storage and save secure URLs here.
-- 3. Use database transactions when capturing a payment and writing ledger/split rows.
-- 4. Treat financial_ledger and welfare_transactions as append-only records.
-- 5. Add row-level/tenant authorization in Django services; foreign keys alone do not
--    enforce that a society admin can access only their own society.
-- 6. For production, add exclusion constraints or application-level locking to prevent
--    overlapping accepted assignments and worker time-off conflicts.
-- 7. Do not store live worker GPS pings indefinitely; use a separate retention policy.
