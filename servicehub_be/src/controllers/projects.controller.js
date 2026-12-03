import * as Projects from '../services/projects.service.js';

export const getAllProjects = async (req, res) => {
    try {
        const projects = await Projects.getAllProjects();
        res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

export const getProjectById = async (req, res) => {
    try {
        const project = await Projects.getProjectById(req.params.id);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

export const createProject = async (req, res) => {
    try {
        const { projectCode, name, manager, team, priority, status, startDate, endDate } = req.body;

        if (!projectCode || !name || !manager || !team || !priority || !status || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'projectCode, name, manager, team, priority, status, startDate and endDate are required'
            });
        }

        const project = await Projects.createProject(req.body);

        res.status(201).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error(error);

        // 23505 = PostgreSQL unique_violation (duplicate project_code)
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'A project with this projectCode already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

export const updateProject = async (req, res) => {
    try {
        const { projectCode, name, manager, team, priority, status, startDate, endDate } = req.body;

        if (!projectCode || !name || !manager || !team || !priority || !status || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'projectCode, name, manager, team, priority, status, startDate and endDate are required'
            });
        }

        const project = await Projects.updateProject(req.params.id, req.body);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'A project with this projectCode already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

export const deleteProject = async (req, res) => {
    try {
        const deleted = await Projects.deleteProject(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Project deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};
