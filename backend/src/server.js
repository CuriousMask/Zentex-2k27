import { createApp } from './app.js'
import { closePool } from './db/pool.js'
import { env } from './config/env.js'

const app = createApp()

const server = app.listen(env.port, () => {
  console.log(
    `[zentex-backend] listening on port ${env.port} (env: ${env.nodeEnv})`,
  )
})

function shutdown(signal) {
  console.log(`[zentex-backend] received ${signal}, shutting down`)
  server.close(async () => {
    try {
      const poolResult = await closePool()
      console.log(`[zentex-backend] database pool ${poolResult}`)
    } catch (error) {
      console.error(
        `[zentex-backend] error closing database pool: ${error.message}`,
      )
      process.exit(1)
    }
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

export default server
