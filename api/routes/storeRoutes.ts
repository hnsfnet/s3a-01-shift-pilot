import { Router } from 'express'
import { listStores } from '../controllers/index.js'

const router = Router()

router.get('/', listStores)

export default router
