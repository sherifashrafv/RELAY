
BEGIN;

-- 1. Create asset permissions
INSERT INTO permissions (permission_key)
VALUES
    ('assets.create'),
    ('assets.read'),
    ('assets.update'),
    ('assets.delete')
ON CONFLICT (permission_key) DO NOTHING;


-- 2. Assign permissions to system roles

-- Owner & Admin: Full access
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.role_key IN ('owner', 'admin')
  AND p.permission_key IN (
    'assets.create',
    'assets.read',
    'assets.update',
    'assets.delete'
  )
ON CONFLICT DO NOTHING;


-- Manager: Create, Read, Update
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.role_key = 'manager'
  AND p.permission_key IN (
    'assets.create',
    'assets.read',
    'assets.update'
  )
ON CONFLICT DO NOTHING;


-- Dispatcher & Technician: Read only
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.role_key IN ('dispatcher', 'technician')
  AND p.permission_key = 'assets.read'
ON CONFLICT DO NOTHING;

COMMIT;
