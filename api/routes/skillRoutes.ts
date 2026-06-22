import { Router } from 'express'
import { listSkills } from '../controllers/index.js'

const router = Router()

router.get('/', listSkills)

export default router
