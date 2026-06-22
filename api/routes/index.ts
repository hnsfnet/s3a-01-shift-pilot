import type { Application } from 'express'
import storeRoutes from './storeRoutes.js'
import positionRoutes from './positionRoutes.js'
import skillRoutes from './skillRoutes.js'
import employeeRoutes from './employeeRoutes.js'
import shiftRoutes from './shiftRoutes.js'
import leaveRoutes from './leaveRoutes.js'
import summaryRoutes from './summaryRoutes.js'

export const registerRoutes = (app: Application): void => {
  app.use('/api/stores', storeRoutes)
  app.use('/api/positions', positionRoutes)
  app.use('/api/skills', skillRoutes)
  app.use('/api/employees', employeeRoutes)
  app.use('/api/shifts', shiftRoutes)
  app.use('/api/leaves', leaveRoutes)
  app.use('/api/summary', summaryRoutes)
}
