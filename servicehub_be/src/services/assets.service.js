import pool from '../config/db.js';

// Assets — PostgreSQL CRUD (table: assets).
// Column aliases return the exact Asset model shape the frontend expects:
// { id, assetTag, name, category, manufacturer, assignedTo, department,
//   purchaseDate, warrantyExpiry, status }
const ASSET_COLUMNS = `
  id,
  asset_tag AS "assetTag",
  name,
  category,
  manufacturer,
  assigned_to AS "assignedTo",
  department,
  to_char(purchase_date, 'YYYY-MM-DD') AS "purchaseDate",
  to_char(warranty_expiry, 'YYYY-MM-DD') AS "warrantyExpiry",
  status
`;

// GET all assets (optional ?status= and ?category= filters, same style
// as service requests)
export const getAllAssets = async (filter = {}) => {
  let query = `SELECT ${ASSET_COLUMNS} FROM assets`;
  const values = [];
  const conditions = [];

  if (filter.status) {
    values.push(filter.status);
    conditions.push(`status ILIKE $${values.length}`);
  }

  if (filter.category) {
    values.push(filter.category);
    conditions.push(`category ILIKE $${values.length}`);
  }

  if (conditions.length) {
    query += ` WHERE ${conditions.join(' AND ')}`;
  }
  query += ' ORDER BY id';

  const result = await pool.query(query, values);
  return result.rows;
};

// GET one asset by id (null when it does not exist)
export const getAssetById = async (id) => {
  const result = await pool.query(
    `SELECT ${ASSET_COLUMNS} FROM assets WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
};

// CREATE a new asset (asset_tag is UNIQUE -> 409 on a duplicate)
export const createAsset = async (assetData) => {
  try {
    const result = await pool.query(
      `INSERT INTO assets (
         asset_tag, name, category, manufacturer, assigned_to,
         department, purchase_date, warranty_expiry, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING ${ASSET_COLUMNS}`,
      [
        assetData.assetTag,
        assetData.name,
        assetData.category,
        assetData.manufacturer,
        assetData.assignedTo ?? '',
        assetData.department,
        assetData.purchaseDate,
        assetData.warrantyExpiry,
        assetData.status ?? 'Available'
      ]
    );
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      const duplicate = new Error('An asset with this assetTag already exists');
      duplicate.status = 409;
      throw duplicate;
    }
    throw error;
  }
};

// UPDATE an asset (only the fields sent are changed;
// null when the id does not exist)
export const updateAsset = async (id, assetData) => {
  // Only allow editable fields
  const allowedFields = {
    assetTag: 'asset_tag',
    name: 'name',
    category: 'category',
    manufacturer: 'manufacturer',
    assignedTo: 'assigned_to',
    department: 'department',
    purchaseDate: 'purchase_date',
    warrantyExpiry: 'warranty_expiry',
    status: 'status'
  };

  const fields = Object.entries(assetData).filter(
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

  try {
    const result = await pool.query(
      `WITH updated AS (
         UPDATE assets
         SET ${setClause}
         WHERE id = $${values.length}
         RETURNING id
       )
       SELECT ${ASSET_COLUMNS}
       FROM assets
       WHERE id = (SELECT id FROM updated)`,
      values
    );
    return result.rows[0] ?? null;
  } catch (error) {
    if (error.code === '23505') {
      const duplicate = new Error('An asset with this assetTag already exists');
      duplicate.status = 409;
      throw duplicate;
    }
    throw error;
  }
};

// DELETE an asset (true when a row was actually removed)
export const deleteAsset = async (id) => {
  const result = await pool.query(
    'DELETE FROM assets WHERE id = $1',
    [id]
  );
  return result.rowCount > 0;
};