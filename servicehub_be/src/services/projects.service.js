import pool from '../config/db.js';

const PROJECT_COLUMNS = `
  id,
  project_code AS "projectCode",
  name,
  description,
  manager,
  team,
  priority,
  status,
  to_char(start_date, 'YYYY-MM-DD') AS "startDate",
  to_char(end_date, 'YYYY-MM-DD') AS "endDate",
  progress,
  image
`;

const attachChildren = async (projects) => {
  if (projects.length === 0) return projects;

  const ids = projects.map(p => p.id);

  const [workflow, tasks, serviceRequests, activity] = await Promise.all([
    pool.query(
      `SELECT project_id, title, description, status
       FROM workflow_steps
       WHERE project_id = ANY($1)
       ORDER BY step_order`,
      [ids]
    ),
    pool.query(
      `SELECT project_id, task, assigned_to AS "assignedTo",
              to_char(due_date, 'YYYY-MM-DD') AS "dueDate", status
       FROM project_tasks
       WHERE project_id = ANY($1)`,
      [ids]
    ),
    pool.query(
      `SELECT project_id, request_id AS "requestId", issue, status
       FROM project_service_requests
       WHERE project_id = ANY($1)`,
      [ids]
    ),
    pool.query(
      `SELECT project_id, to_char(activity_date, 'YYYY-MM-DD') AS date,
              activity, user_name AS "user"
       FROM project_activity_history
       WHERE project_id = ANY($1)
       ORDER BY activity_date`,
      [ids]
    )
  ]);

  const group = (rows) => {
    const map = new Map();
    for (const row of rows) {
      const { project_id, ...rest } = row;
      if (!map.has(project_id)) map.set(project_id, []);
      map.get(project_id).push(rest);
    }
    return map;
  };

  const workflowBy = group(workflow.rows);
  const tasksBy = group(tasks.rows);
  const requestsBy = group(serviceRequests.rows);
  const activityBy = group(activity.rows);

  for (const project of projects) {
    project.workflow = workflowBy.get(project.id) || [];
    project.tasks = tasksBy.get(project.id) || [];
    project.serviceRequests = requestsBy.get(project.id) || [];
    project.activityHistory = activityBy.get(project.id) || [];
  }

  return projects;
};

export const getAllProjects = async () => {
  const result = await pool.query(
    `SELECT ${PROJECT_COLUMNS} FROM projects ORDER BY id`
  );
  return attachChildren(result.rows);
};

export const getProjectById = async (id) => {
  const result = await pool.query(
    `SELECT ${PROJECT_COLUMNS} FROM projects WHERE id = $1`,
    [id]
  );
  if (result.rows.length === 0) return null;

  const [project] = await attachChildren(result.rows);
  return project;
};

// Insert all child rows for a project. Used by create AND update,
// always inside a transaction on the given client.
const insertChildren = async (client, projectId, data) => {
  const steps = data.workflow || [];
  for (let i = 0; i < steps.length; i++) {
    await client.query(
      `INSERT INTO workflow_steps (project_id, step_order, title, description, status)
       VALUES ($1, $2, $3, $4, $5)`,
      [projectId, i + 1, steps[i].title, steps[i].description || '', steps[i].status]
    );
  }

  for (const task of data.tasks || []) {
    await client.query(
      `INSERT INTO project_tasks (project_id, task, assigned_to, due_date, status)
       VALUES ($1, $2, $3, $4, $5)`,
      [projectId, task.task, task.assignedTo, task.dueDate, task.status]
    );
  }

  for (const request of data.serviceRequests || []) {
    await client.query(
      `INSERT INTO project_service_requests (project_id, request_id, issue, status)
       VALUES ($1, $2, $3, $4)`,
      [projectId, request.requestId, request.issue, request.status]
    );
  }

  for (const item of data.activityHistory || []) {
    await client.query(
      `INSERT INTO project_activity_history (project_id, activity_date, activity, user_name)
       VALUES ($1, $2, $3, $4)`,
      [projectId, item.date, item.activity, item.user]
    );
  }
};

// Create a project together with its children — ONE transaction:
// either everything is saved, or nothing is.
export const createProject = async (data) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const projectResult = await client.query(
      `INSERT INTO projects (project_code, name, description, manager, team,
                             priority, status, start_date, end_date, progress, image)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [data.projectCode, data.name, data.description || '', data.manager,
       data.team, data.priority, data.status, data.startDate, data.endDate,
       data.progress || 0, data.image || '']
    );
    const projectId = projectResult.rows[0].id;

    await insertChildren(client, projectId, data);

    await client.query('COMMIT');

    return getProjectById(projectId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Update a project: replace the main row AND all child rows,
// again inside one transaction. Returns null if not found.
export const updateProject = async (id, data) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const projectResult = await client.query(
      `UPDATE projects
       SET project_code = $1, name = $2, description = $3, manager = $4,
           team = $5, priority = $6, status = $7, start_date = $8,
           end_date = $9, progress = $10, image = $11
       WHERE id = $12
       RETURNING id`,
      [data.projectCode, data.name, data.description || '', data.manager,
       data.team, data.priority, data.status, data.startDate, data.endDate,
       data.progress || 0, data.image || '', id]
    );

    if (projectResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    // Replace the children: delete the old set, insert the new set
    await client.query('DELETE FROM workflow_steps WHERE project_id = $1', [id]);
    await client.query('DELETE FROM project_tasks WHERE project_id = $1', [id]);
    await client.query('DELETE FROM project_service_requests WHERE project_id = $1', [id]);
    await client.query('DELETE FROM project_activity_history WHERE project_id = $1', [id]);

    await insertChildren(client, id, data);

    await client.query('COMMIT');

    return getProjectById(id);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Delete a project. Its child rows are removed automatically
// by the ON DELETE CASCADE foreign keys. Returns false if
// no project with that id exists.
export const deleteProject = async (id) => {
  const result = await pool.query(
    'DELETE FROM projects WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rows.length > 0;
};
