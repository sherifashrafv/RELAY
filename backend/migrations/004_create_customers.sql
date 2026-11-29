
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL
        REFERENCES organizations(id)
        ON DELETE CASCADE,

    name VARCHAR(150) NOT NULL,

    customer_type VARCHAR(20) NOT NULL DEFAULT 'individual'
        CHECK (customer_type IN ('individual', 'company')),

    contact_person VARCHAR(150),

    email VARCHAR(255),

    phone VARCHAR(30),

    alternate_phone VARCHAR(30),

    tax_number VARCHAR(50),

    notes TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_by UUID
        REFERENCES users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);

-- Organization-scoped indexes
CREATE INDEX customers_organization_id_idx
    ON customers(organization_id);

CREATE INDEX customers_organization_created_at_idx
    ON customers(organization_id, created_at DESC);

CREATE INDEX customers_organization_status_idx
    ON customers(organization_id, status)
    WHERE deleted_at IS NULL;

-- Case-insensitive email lookup within an organization
CREATE INDEX customers_organization_email_idx
    ON customers(organization_id, LOWER(email))
    WHERE email IS NOT NULL AND deleted_at IS NULL;
