import express from 'express'
import { createAsset, deleteAsset, getAllAssets, getAssetById, updateAsset } from '../controllers/assets.controller.js'

const router = express.Router()

router.get('/', getAllAssets)
router.get('/:id', getAssetById)
router.post('/', createAsset)
router.put('/:id', updateAsset)
router.delete('/:id', deleteAsset)

export default router