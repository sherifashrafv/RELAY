
-- Create customer permissions
INSERT INTO permissions (permission_key, description)
VALUES
    ('customers.create', 'Create customers'),
    ('customers.read', 'View customers'),
    ('customers.update', 'Update customers'),
    ('customers.delete', 'Delete customers')
ON CONFLICT (permission_key) DO NOTHING;


-- Owner and Admin: Full customer access
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.role_key IN ('owner', 'admin')
  AND p.permission_key IN (
      'customers.create',
      'customers.read',
      'customers.update',
      'customers.delete'
  )
ON CONFLICT DO NOTHING;


-- Manager: Create, read and update
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.role_key = 'manager'
  AND p.permission_key IN (
      'customers.create',
      'customers.read',
      'customers.update'
  )
ON CONFLICT DO NOTHING;


-- Dispatcher and Technician: Read only
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.role_key IN ('dispatcher', 'technician')
  AND p.permission_key = 'customers.read'
ON CONFLICT DO NOTHING;
