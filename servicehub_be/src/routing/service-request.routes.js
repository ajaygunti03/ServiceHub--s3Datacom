import express from 'express'

import { createRequest, deleteRequest, getAllRequests, getRequestById, updateRequest } from '../controllers/service-request.controller.js';
// import { updateRequest } from '../services/service-request.service.js';

const router = express.Router();

//Get all requests

router.get('/', getAllRequests);

// GET request by ID
router.get('/:id', getRequestById);

// POST request
router.post('/', createRequest);

// PUT request
router.put('/:id', updateRequest);

// DELETE request
router.delete('/:id', deleteRequest);
export default router;