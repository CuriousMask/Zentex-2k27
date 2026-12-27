import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { env } from './config/env.js'
import apiRouter from './routes/index.js'
import { notFoundHandler } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

/**
 * Application configuration, kept separate from server startup (see server.js).
 */
export function createApp() {
  const app = express()

  app.disable('x-powered-by')

  // Security headers
  app.use(helmet())

  // CORS: allowed frontend origins come from CORS_ORIGIN environment variable.
  // Credentials are enabled only for the explicit origin allowlist so the
  // admin refresh-token cookie can be sent cross-origin by the dashboard.
  const usesWildcard = env.corsOrigins.includes('*')
  const corsOptions =
    env.corsOrigins.length === 0 || usesWildcard
      ? {}
      : { origin: env.corsOrigins, credentials: true }

  app.use(cors(corsOptions))

  // Body parsing
  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: true, limit: '1mb' }))

  // API routes
  app.use('/api', apiRouter)

  // 404 + centralized error handling
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
