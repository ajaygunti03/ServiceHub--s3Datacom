import pool from '../config/db.js';

// Availability — PostgreSQL version (replaces the availability.json read).
// Identity lives in `employees`; current status lives in `availability`.
// This JOIN rebuilds the exact TeamMember shape the frontend expects:
// { initials, name, role, availability, avatarClass }
export const getAllAvailability = async (filters = {}) => {
  const result = await pool.query(
    `SELECT e.initials,
            e.name,
            e.role,
            a.availability,
            e.avatar_class AS "avatarClass"
     FROM availability a
     JOIN employees e ON e.id = a.employee_id
     ORDER BY e.id`
  );
  return result.rows;
};