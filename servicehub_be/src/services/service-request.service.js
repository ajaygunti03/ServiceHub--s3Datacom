import pool from "../config/db.js";

// Map PostgreSQL snake_case columns to Angular camelCase
const columns = `
  id,
  request_id AS "requestId",
  title,
  description,
  category,
  priority,
  status,
  requested_by AS "requestedBy",
  assigned_to AS "assignedTo",
  TO_CHAR(created_at, 'YYYY-MM-DD') AS "createdAt"
`;
// aget aLL SERVICE REQUESTS
export const getAllRequests = async (filter = {}) => {
  try {
    let query = `SELECT ${columns} FROM service_requests`;
    const values = [];

    const conditions = [];

    if (filter.status) {
      values.push(filter.status);
      conditions.push(`status ILIKE $${values.length}`);
    }

    if (filter.priority) {
      values.push(filter.priority);
      conditions.push(`priority ILIKE $${values.length}`);
    }

    if (conditions.length) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    query += " ORDER BY request_id ASC";
    const result = await pool.query(query, values);
    return result.rows;
  } catch (error) {
    console.error("Error fetching service requests:", error);
    throw error;
  }
};

// GET request by ID
export const getRequestById = async (id) => {
  const query = `
    SELECT ${columns}
    FROM service_requests
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] ?? null;
};

export const createRequest = async (requestData) => {
  try {
    const year = new Date().getFullYear();

    // Get the highest request number for the current year
    const lastRequest = await pool.query(
      `SELECT MAX(
          CAST(SPLIT_PART(request_id, '-', 3) AS INTEGER)
       ) AS latest_number
       FROM service_requests
       WHERE request_id LIKE $1`,
      [`SR-${year}-%`]
    );
    // Generate the next request number
    const nextNumber =
      Number(lastRequest.rows[0].latest_number || 0) + 1;

    const requestId =
      `SR-${year}-${String(nextNumber).padStart(3, '0')}`;

    const query = `
      INSERT INTO service_requests (
        request_id,
        title,
        description,
        category,
        priority,
        status,
        requested_by,
        assigned_to
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING ${columns}
    `;

    const values = [
      requestId,
      requestData.title,
      requestData.description,
      requestData.category,
      requestData.priority,
      requestData.status ?? 'Open',
      requestData.requestedBy,
      requestData.assignedTo ?? null
    ];

    const result = await pool.query(query, values);

    return result.rows[0];

  } catch (error) {
    console.error("Error creating service request:", error);
    throw error;
  }
};
export const deleteRequest = async (Id) => {
  try {
    const query = `DELETE FROM service_requests WHERE id = $1`;
    const result = await pool.query(query, [Id]);
    return result.rowCount > 0;
  } catch (error) {
    console.error("Error deleting service request:", error);
    throw error;
  }
};

// UPDATE request
export const updateRequest = async (id, requestData) => {
  // Only allow editable fields
  const allowedFields = {
    title: 'title',
    description: 'description',
    category: 'category',
    priority: 'priority',
    status: 'status',
    requestedBy: 'requested_by',
    assignedTo: 'assigned_to'
  };

  const fields = Object.entries(requestData).filter(
    ([key, value]) =>
      Object.hasOwn(allowedFields, key) &&
      value !== undefined
  );

  if (fields.length === 0) {
    const error = new Error('No valid fields provided');
    error.status = 400;
    throw error;
  }

  const values = [];

  const setClause = fields.map(([key, value]) => {
    values.push(value);
    return `${allowedFields[key]} = $${values.length}`;
  }).join(', ');

  values.push(id);

  const query = `
    WITH updated AS (
      UPDATE service_requests
      SET ${setClause}
      WHERE id = $${values.length}
      RETURNING id
    )
    SELECT ${columns}
    FROM service_requests
    WHERE id = (SELECT id FROM updated)
  `;

  const result = await pool.query(query, values);

  return result.rows[0] ?? null;
};