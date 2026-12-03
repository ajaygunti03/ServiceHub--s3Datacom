import express from 'express'

import { getAllCategories } from '../controllers/category.controller.js'   

const router = express.Router();

//Get all categories

router.get('/', getAllCategories)

export default router;