import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import summarizeRouter from './routes/summarize'

const app = express()
const PORT = process.env.PORT ?? 3001
const isDev = process.env.NODE_ENV !== 'production'

app.use(express.json({ limit: '2mb' }))

app.use(
  cors({
    origin: isDev
      ? ['http://localhost:5173', 'http://localhost:4173', /^http:\/\/192\.168\.\d+\.\d+:\d+$/]
      : false,
    credentials: false
  })
)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/summarize', summarizeRouter)

// Serve built client in production
if (!isDev) {
  const clientDist = path.join(__dirname, '../../client/dist')
  app.use(express.static(clientDist))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Transcriber server running on http://localhost:${PORT}`)
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('⚠  ANTHROPIC_API_KEY is not set — summarization will fail')
  }
})
