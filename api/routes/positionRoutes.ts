import { Router } from 'express'
import { listPositions } from '../controllers/index.js'

const router = Router()

router.get('/', listPositions)

export default router
