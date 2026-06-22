import { Router } from 'express'
import { listShifts, createShift, updateShift, deleteShift, validateShiftList } from '../controllers/index.js'

const router = Router()

router.get('/', listShifts)
router.post('/', createShift)
router.put('/:id', updateShift)
router.delete('/:id', deleteShift)
router.post('/validate', validateShiftList)

export default router
