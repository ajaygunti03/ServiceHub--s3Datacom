import express from 'express';
import { getAllProjects, getProjectById, createProject, updateProject, deleteProject } from '../controllers/projects.controller.js';

const router = express.Router();

// Get all projects
router.get('/', getAllProjects);

// Get one project by id
router.get('/:id', getProjectById);

// Create a new project
router.post('/', createProject);

// Update a project (full replacement)
router.put('/:id', updateProject);

// Delete a project (children are removed by ON DELETE CASCADE)
router.delete('/:id', deleteProject);

export default router;
