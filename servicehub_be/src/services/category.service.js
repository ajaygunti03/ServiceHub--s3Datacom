import pool from '../config/db.js';

let columns = `
  id,
  name,
  percentage,
  css_class AS "cssClass"
`;

export const getAllCategories = async (filters = {}) => {
  try {
    let query = `SELECT ${columns} FROM request_categories`;
    let result = await pool.query(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};
