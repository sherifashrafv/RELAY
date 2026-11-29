
BEGIN;

-- 1. Allow organization-scoped customer references
ALTER TABLE customers
ADD CONSTRAINT uq_customers_id_organization
UNIQUE (id, organization_id);

-- 2. Assets
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL,
    customer_id UUID NOT NULL,
    branch_id UUID,

    name VARCHAR(150) NOT NULL,
    asset_code VARCHAR(100) NOT NULL,
    serial_number VARCHAR(150),

    category VARCHAR(100),
    manufacturer VARCHAR(150),
    model VARCHAR(150),

    installation_date DATE,
    warranty_expiry DATE,

    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (
            status IN (
                'active',
                'inactive',
                'under_maintenance',
                'retired'
            )
        ),

    notes TEXT,

    created_by UUID
        REFERENCES users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Customer must belong to the same organization
    CONSTRAINT fk_assets_customer
        FOREIGN KEY (customer_id, organization_id)
        REFERENCES customers(id, organization_id)
        ON DELETE CASCADE,

    -- Branch must belong to the same organization
    CONSTRAINT fk_assets_branch
        FOREIGN KEY (branch_id, organization_id)
        REFERENCES branches(id, organization_id)
        ON DELETE SET NULL (branch_id),

    -- Asset code must be unique within an organization
    CONSTRAINT uq_assets_id_organization
        UNIQUE (id, organization_id)
);

-- 3. Indexes
CREATE INDEX assets_organization_id_idx
    ON assets (organization_id);

CREATE INDEX assets_customer_id_idx
    ON assets (customer_id, organization_id);

CREATE INDEX assets_branch_id_idx
    ON assets (branch_id, organization_id)
    WHERE branch_id IS NOT NULL;

CREATE INDEX assets_organization_created_at_idx
    ON assets (organization_id, created_at DESC);

CREATE INDEX assets_organization_status_idx
    ON assets (organization_id, status)
    WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX assets_organization_asset_code_idx
    ON assets (organization_id, asset_code)
    WHERE deleted_at IS NULL;

COMMIT;
