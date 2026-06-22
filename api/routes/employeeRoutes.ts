import { Router } from 'express'
import { listEmployees } from '../controllers/index.js'

const router = Router()

router.get('/', listEmployees)

export default router
