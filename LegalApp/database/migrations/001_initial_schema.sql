-- NyayaOne AI — PostgreSQL Schema
-- Version: 001 — Initial Schema
-- Multi-tenant, enterprise-grade legal platform

-- ─── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ─── Tenants ──────────────────────────────────────────────────────────────────
CREATE TABLE tenants (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(255) NOT NULL,
    type            VARCHAR(50) NOT NULL CHECK (type IN (
                        'law_firm','government_agency','police_department',
                        'cybercrime_unit','corporate_legal','compliance_team',
                        'arbitration_firm','judiciary','investigation_agency'
                    )),
    domain          VARCHAR(255) UNIQUE NOT NULL,
    logo_url        TEXT,
    plan            VARCHAR(30) NOT NULL DEFAULT 'professional'
                        CHECK (plan IN ('starter','professional','enterprise','government')),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    storage_quota_gb INTEGER NOT NULL DEFAULT 500,
    max_users       INTEGER NOT NULL DEFAULT 50,
    features        JSONB NOT NULL DEFAULT '[]',
    settings        JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ
);

CREATE INDEX idx_tenants_domain ON tenants(domain);
CREATE INDEX idx_tenants_type ON tenants(type);

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email               CITEXT NOT NULL,
    name                VARCHAR(255) NOT NULL,
    role                VARCHAR(50) NOT NULL CHECK (role IN (
                            'super_admin','tenant_admin','attorney','investigator',
                            'compliance_officer','paralegal','auditor',
                            'police_officer','judge','client'
                        )),
    password_hash       TEXT,
    avatar_url          TEXT,
    bar_council_id      VARCHAR(100),
    designation         VARCHAR(200),
    department          VARCHAR(200),
    mfa_enabled         BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_secret          TEXT,
    backup_codes        TEXT[],
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at       TIMESTAMPTZ,
    last_login_ip       INET,
    failed_login_count  INTEGER NOT NULL DEFAULT 0,
    locked_until        TIMESTAMPTZ,
    azure_ad_object_id  TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ
);

CREATE UNIQUE INDEX idx_users_email_tenant ON users(email, tenant_id);
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_role ON users(role);

-- ─── Legal Cases ──────────────────────────────────────────────────────────────
CREATE TABLE cases (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
    case_number         VARCHAR(50) NOT NULL,
    title               VARCHAR(500) NOT NULL,
    description         TEXT,
    status              VARCHAR(30) NOT NULL DEFAULT 'pending'
                            CHECK (status IN (
                                'pending','active','hearing_scheduled','under_review',
                                'closed','archived','appeal'
                            )),
    priority            VARCHAR(20) NOT NULL DEFAULT 'medium'
                            CHECK (priority IN ('critical','high','medium','low')),
    case_type           VARCHAR(30) NOT NULL
                            CHECK (case_type IN (
                                'civil','criminal','arbitration','investigation',
                                'compliance','corporate'
                            )),
    court               VARCHAR(300),
    filing_date         DATE NOT NULL,
    next_hearing_date   TIMESTAMPTZ,
    ai_risk_score       DECIMAL(5,2) DEFAULT 0 CHECK (ai_risk_score BETWEEN 0 AND 100),
    ai_summary          TEXT,
    is_archived         BOOLEAN NOT NULL DEFAULT FALSE,
    tags                TEXT[] DEFAULT '{}',
    jurisdictions       TEXT[] DEFAULT '{}',
    metadata            JSONB DEFAULT '{}',
    created_by          UUID NOT NULL REFERENCES users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ,
    updated_by          UUID REFERENCES users(id)
);

CREATE UNIQUE INDEX idx_cases_number_tenant ON cases(case_number, tenant_id);
CREATE INDEX idx_cases_tenant ON cases(tenant_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_priority ON cases(priority);
CREATE INDEX idx_cases_next_hearing ON cases(next_hearing_date) WHERE next_hearing_date IS NOT NULL;
CREATE INDEX idx_cases_tags ON cases USING gin(tags);
CREATE INDEX idx_cases_title_search ON cases USING gin(to_tsvector('english', title));

-- ─── Case Attorneys ───────────────────────────────────────────────────────────
CREATE TABLE case_attorneys (
    case_id     UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role        VARCHAR(100) NOT NULL DEFAULT 'attorney',
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (case_id, user_id)
);

-- ─── Hearings ─────────────────────────────────────────────────────────────────
CREATE TABLE hearings (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id         UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    hearing_date    TIMESTAMPTZ NOT NULL,
    court           VARCHAR(300) NOT NULL,
    judge           VARCHAR(200),
    type            VARCHAR(50) CHECK (type IN (
                        'preliminary','evidence','arguments','judgment','bail','other'
                    )),
    status          VARCHAR(30) DEFAULT 'scheduled'
                        CHECK (status IN ('scheduled','completed','adjourned','cancelled')),
    notes           TEXT,
    ai_summary      TEXT,
    next_date       TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_hearings_case ON hearings(case_id);
CREATE INDEX idx_hearings_date ON hearings(hearing_date);

-- ─── Digital Evidence ─────────────────────────────────────────────────────────
CREATE TABLE evidence (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    case_id             UUID REFERENCES cases(id),
    investigation_id    UUID,
    file_name           VARCHAR(500) NOT NULL,
    original_file_name  VARCHAR(500) NOT NULL,
    file_type           VARCHAR(50) NOT NULL,
    file_size_bytes     BIGINT NOT NULL,
    storage_path        TEXT NOT NULL,
    storage_container   VARCHAR(100) NOT NULL,
    hash_md5            VARCHAR(32) NOT NULL,
    hash_sha256         VARCHAR(64) NOT NULL,
    hash_sha512         VARCHAR(128) NOT NULL,
    blockchain_tx_id    TEXT,
    blockchain_verified BOOLEAN DEFAULT FALSE,
    status              VARCHAR(30) DEFAULT 'uploaded'
                            CHECK (status IN (
                                'uploaded','processing','analyzed','verified','flagged','admitted','rejected'
                            )),
    is_admissible       BOOLEAN,
    court_reference_id  VARCHAR(100),
    metadata            JSONB DEFAULT '{}',
    ai_analysis         JSONB DEFAULT '{}',
    tags                TEXT[] DEFAULT '{}',
    uploaded_by         UUID NOT NULL REFERENCES users(id),
    uploaded_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    analyzed_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_evidence_tenant ON evidence(tenant_id);
CREATE INDEX idx_evidence_case ON evidence(case_id);
CREATE INDEX idx_evidence_status ON evidence(status);
CREATE INDEX idx_evidence_hash ON evidence(hash_sha256);
CREATE INDEX idx_evidence_tags ON evidence USING gin(tags);

-- ─── Chain of Custody ─────────────────────────────────────────────────────────
CREATE TABLE custody_chain (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    evidence_id     UUID NOT NULL REFERENCES evidence(id) ON DELETE CASCADE,
    action          VARCHAR(50) NOT NULL CHECK (action IN (
                        'collected','transferred','analyzed','produced','returned','viewed','sealed'
                    )),
    performed_by    UUID NOT NULL REFERENCES users(id),
    performed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    location        VARCHAR(300),
    notes           TEXT,
    digital_signature TEXT NOT NULL,
    ip_address      INET,
    is_immutable    BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_custody_evidence ON custody_chain(evidence_id);
CREATE INDEX idx_custody_performed_at ON custody_chain(performed_at);

-- ─── eDiscovery Projects ──────────────────────────────────────────────────────
CREATE TABLE discovery_projects (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    case_id         UUID REFERENCES cases(id),
    name            VARCHAR(300) NOT NULL,
    description     TEXT,
    status          VARCHAR(30) DEFAULT 'active'
                        CHECK (status IN ('active','processing','review','production','closed')),
    total_documents INTEGER DEFAULT 0,
    reviewed_documents INTEGER DEFAULT 0,
    responsive_documents INTEGER DEFAULT 0,
    privileged_documents INTEGER DEFAULT 0,
    storage_gb      DECIMAL(10,3) DEFAULT 0,
    deadline        DATE,
    settings        JSONB DEFAULT '{}',
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_discovery_tenant ON discovery_projects(tenant_id);

-- ─── Discovery Documents ──────────────────────────────────────────────────────
CREATE TABLE discovery_documents (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id          UUID NOT NULL REFERENCES discovery_projects(id) ON DELETE CASCADE,
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    file_name           VARCHAR(500) NOT NULL,
    file_type           VARCHAR(50),
    file_size_bytes     BIGINT,
    custodian           VARCHAR(200),
    date_created        TIMESTAMPTZ,
    date_received       TIMESTAMPTZ,
    status              VARCHAR(30) DEFAULT 'ingesting'
                            CHECK (status IN (
                                'ingesting','processing','review','produced','withheld'
                            )),
    ai_relevance_score  DECIMAL(5,2),
    ai_privilege_score  DECIMAL(5,2),
    ai_sentiment_score  DECIMAL(5,2),
    is_hot_document     BOOLEAN DEFAULT FALSE,
    is_duplicate        BOOLEAN DEFAULT FALSE,
    near_duplicate_group TEXT,
    email_thread_id     TEXT,
    review_status       VARCHAR(30) DEFAULT 'unreviewed'
                            CHECK (review_status IN (
                                'unreviewed','responsive','non_responsive','privileged','needs_review'
                            )),
    reviewer_assigned   UUID REFERENCES users(id),
    reviewed_at         TIMESTAMPTZ,
    redaction_applied   BOOLEAN DEFAULT FALSE,
    ocr_text            TEXT,
    extracted_entities  JSONB DEFAULT '[]',
    issues              TEXT[] DEFAULT '{}',
    tags                TEXT[] DEFAULT '{}',
    storage_path        TEXT,
    hash_sha256         VARCHAR(64),
    ingested_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_disc_docs_project ON discovery_documents(project_id);
CREATE INDEX idx_disc_docs_status ON discovery_documents(review_status);
CREATE INDEX idx_disc_docs_relevance ON discovery_documents(ai_relevance_score DESC);
CREATE INDEX idx_disc_docs_thread ON discovery_documents(email_thread_id);
CREATE INDEX idx_disc_docs_text ON discovery_documents USING gin(to_tsvector('english', COALESCE(ocr_text,'')));

-- ─── Investigations ───────────────────────────────────────────────────────────
CREATE TABLE investigations (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    title               VARCHAR(300) NOT NULL,
    description         TEXT,
    status              VARCHAR(30) DEFAULT 'open'
                            CHECK (status IN ('open','active','under_analysis','report_generated','closed')),
    type                VARCHAR(50) NOT NULL,
    priority            VARCHAR(20) DEFAULT 'medium',
    risk_score          DECIMAL(5,2) DEFAULT 0,
    ai_insights         JSONB DEFAULT '[]',
    start_date          DATE NOT NULL DEFAULT CURRENT_DATE,
    target_date         DATE,
    report_generated_at TIMESTAMPTZ,
    created_by          UUID NOT NULL REFERENCES users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Investigation Subjects ───────────────────────────────────────────────────
CREATE TABLE investigation_subjects (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    investigation_id UUID NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    name            VARCHAR(300) NOT NULL,
    type            VARCHAR(50) NOT NULL,
    identifiers     JSONB DEFAULT '{}',
    risk_score      DECIMAL(5,2) DEFAULT 0,
    tags            TEXT[] DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Compliance Frameworks ────────────────────────────────────────────────────
CREATE TABLE compliance_frameworks (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    code            VARCHAR(50) NOT NULL,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    version         VARCHAR(20),
    compliance_score DECIMAL(5,2) DEFAULT 0,
    is_active       BOOLEAN DEFAULT TRUE,
    last_assessed_at TIMESTAMPTZ,
    next_review_date DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Compliance Controls ──────────────────────────────────────────────────────
CREATE TABLE compliance_controls (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    framework_id    UUID NOT NULL REFERENCES compliance_frameworks(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    control_id      VARCHAR(100) NOT NULL,
    title           VARCHAR(300) NOT NULL,
    description     TEXT,
    status          VARCHAR(30) DEFAULT 'not_applicable'
                        CHECK (status IN (
                            'compliant','non_compliant','partial','not_applicable','under_review'
                        )),
    risk_level      VARCHAR(20) DEFAULT 'medium',
    evidence        TEXT[],
    ai_recommendations JSONB DEFAULT '[]',
    assigned_to     UUID REFERENCES users(id),
    last_assessed_at TIMESTAMPTZ,
    next_review_date DATE,
    updated_at      TIMESTAMPTZ
);

-- ─── Audit Log (Immutable) ────────────────────────────────────────────────────
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id       UUID NOT NULL,
    user_id         UUID,
    action          VARCHAR(100) NOT NULL,
    resource_type   VARCHAR(100) NOT NULL,
    resource_id     TEXT,
    details         TEXT,
    ip_address      INET,
    user_agent      TEXT,
    session_id      TEXT,
    request_id      TEXT,
    severity        VARCHAR(20) DEFAULT 'info',
    timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (timestamp);

-- Monthly partitions for performance
CREATE TABLE audit_logs_2024_12 PARTITION OF audit_logs
    FOR VALUES FROM ('2024-12-01') TO ('2025-01-01');
CREATE TABLE audit_logs_2025_01 PARTITION OF audit_logs
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE INDEX idx_audit_tenant_ts ON audit_logs(tenant_id, timestamp DESC);
CREATE INDEX idx_audit_user ON audit_logs(user_id, timestamp DESC);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);

-- ─── Row-Level Security ───────────────────────────────────────────────────────
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigations ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_frameworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE hearings ENABLE ROW LEVEL SECURITY;

-- Tenant isolation policy
CREATE POLICY tenant_isolation_cases ON cases
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_evidence ON evidence
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

CREATE POLICY tenant_isolation_investigations ON investigations
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);

-- ─── Functions ────────────────────────────────────────────────────────────────

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON cases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Prevent audit log modification
CREATE RULE no_update_audit AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE RULE no_delete_audit AS ON DELETE TO audit_logs DO INSTEAD NOTHING;
