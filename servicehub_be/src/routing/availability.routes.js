import express from 'express'

import { getAllAvailability } from '../controllers/availability.controller.js'   

const router = express.Router();

//Get all availability records  

router.get('/', getAllAvailability)

export default router;