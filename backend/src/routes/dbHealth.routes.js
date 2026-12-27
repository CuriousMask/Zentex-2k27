import { Router } from 'express'
import { dbHealthController } from '../controllers/dbHealth.controller.js'

const router = Router()

router.get('/health/db', dbHealthController)

export default router
