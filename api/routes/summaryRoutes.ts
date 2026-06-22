import { Router } from 'express'
import { getSummary } from '../controllers/index.js'

const router = Router()

router.get('/', getSummary)

export default router
