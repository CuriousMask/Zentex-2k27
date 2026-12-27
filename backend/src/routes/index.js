import { Router } from 'express'
import healthRouter from './health.routes.js'
import dbHealthRouter from './dbHealth.routes.js'
import zentexRouter from './zentex.routes.js'

const router = Router()

router.use('/', healthRouter)
router.use('/', dbHealthRouter)
router.use('/zentex-2k27', zentexRouter)

export default router
