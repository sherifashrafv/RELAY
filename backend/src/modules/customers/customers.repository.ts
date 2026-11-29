
import { pool } from '../../config/db.js';
import { CustomersQuery } from './customers.query.validation.js';
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from './customers.validation.js';

export const createCustomer = async (
  organizationId: string,
  userId: string,
  input: CreateCustomerInput,
) => {
  const result = await pool.query(
    `INSERT INTO customers (
      organization_id,
      created_by,
      name,
      customer_type,
      contact_person,
      email,
      phone,
      alternate_phone,
      tax_number,
      notes
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *`,
    [
      organizationId,
      userId,
      input.name,
      input.customerType,
      input.contactPerson || null,
      input.email || null,
      input.phone || null,
      input.alternatePhone || null,
      input.taxNumber || null,
      input.notes || null,
    ],
  );

  return result.rows[0];
};


export const findCustomers = async (
  organizationId: string,
  query: CustomersQuery,
) => {
  
  // 1. Base conditions and values
  const conditions: string[] = [
    'organization_id = $1',
    'deleted_at IS NULL',
  ];

  const values: unknown[] = [organizationId];

  // 2. Search
  if (query.search) {
    values.push(`%${query.search}%`);

    const paramIndex = values.length;

    conditions.push(`
      (
        name ILIKE $${paramIndex}
        OR email ILIKE $${paramIndex}
        OR phone ILIKE $${paramIndex}
      )
    `);
  }

  // 3. Filter by customer type
  if (query.type) {
    values.push(query.type);

    conditions.push(
      `customer_type = $${values.length}`,
    );
  }

  // 4. Filter by status
  if (query.status) {
    values.push(query.status);

    conditions.push(
      `status = $${values.length}`,
    );
  }

  // 5. Build WHERE clause
  const whereClause = conditions.join(' AND ');

  // 6. Count total matching customers
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM customers
     WHERE ${whereClause}`,
    values,
  );

  const total = countResult.rows[0].total as number;

  // 7. Safe sorting using an allowlist
  const sortColumns: Record<string, string> = {
    name: 'name',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  };

  const sortColumn = sortColumns[query.sortBy];
  const sortOrder = query.sortOrder.toUpperCase();

  // 8. Pagination
  const offset = (query.page - 1) * query.limit;

  const dataValues = [...values, query.limit, offset];

  const limitIndex = dataValues.length - 1;
  const offsetIndex = dataValues.length;

  // 9. Fetch paginated customers
  const result = await pool.query(
    `SELECT *
     FROM customers
     WHERE ${whereClause}
     ORDER BY ${sortColumn} ${sortOrder}
     LIMIT $${limitIndex}
     OFFSET $${offsetIndex}`,
    dataValues,
  );

  return {
    data: result.rows,
    total,
  };
};


export const findCustomerById = async (
  organizationId: string,
  customerId: string,
) => {
  const result = await pool.query(
    `SELECT *
     FROM customers
     WHERE organization_id = $1
       AND id = $2
       AND deleted_at IS NULL
     LIMIT 1`,
    [organizationId, customerId],
  );

  return result.rows[0] ?? null;
};

export const updateCustomer = async (
  organizationId: string,
  customerId: string,
  input: UpdateCustomerInput,
) => {
  const fields: Record<string, unknown> = {
    name: input.name,
    contact_person: input.contactPerson,
    email: input.email,
    phone: input.phone,
    alternate_phone: input.alternatePhone,
    tax_number: input.taxNumber,
    notes: input.notes,
  };

  const updates = Object.entries(fields).filter(
    ([, value]) => value !== undefined,
  );

  const values = updates.map(([, value]) => value || null);

  const setClauses = updates.map(
    ([column], index) => `${column} = $${index + 1}`,
  );

  values.push(organizationId, customerId);

  const result = await pool.query(
    `UPDATE customers
     SET ${setClauses.join(', ')},
         updated_at = NOW()
     WHERE organization_id = $${values.length - 1}
       AND id = $${values.length}
       AND deleted_at IS NULL
     RETURNING *`,
    values,
  );

  return result.rows[0] ?? null;
};

export const softDeleteCustomer = async (
  organizationId: string,
  customerId: string,
) => {
  const result = await pool.query(
    `UPDATE customers
     SET deleted_at = NOW(),
         updated_at = NOW()
     WHERE organization_id = $1
       AND id = $2
       AND deleted_at IS NULL
     RETURNING id`,
    [organizationId, customerId],
  );

  return result.rowCount !== null && result.rowCount > 0;
};
