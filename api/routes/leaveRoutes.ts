import { Router } from 'express'
import { listLeaves, createLeave, approveLeave, rejectLeave } from '../controllers/index.js'

const router = Router()

router.get('/', listLeaves)
router.post('/', createLeave)
router.put('/:id/approve', approveLeave)
router.put('/:id/reject', rejectLeave)

export default router
