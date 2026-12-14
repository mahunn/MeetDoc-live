import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { createPaymentsApp } from './payments/index.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE_ROOT = path.resolve(__dirname, '..')
const ENV_DIR = path.join(SITE_ROOT, 'env')
const STATE_DIR = path.join(SITE_ROOT, 'state')
const VENV_DIR = path.join(SITE_ROOT, '.venv')
const VENV_PYTHON = path.join(VENV_DIR, 'bin', 'python')
const WEB_DIR = path.join(__dirname, 'web')
const WEB_DIST_DIR = path.join(WEB_DIR, 'dist')
const BACKEND_DIR = path.join(__dirname, 'backend')
const PAYMENTS_DIR = path.join(__dirname, 'payments')

const rawPort = (process.env.PORT || '').trim()
const PORT = rawPort ? (/^\d+$/.test(rawPort) ? Number(rawPort) : rawPort) : 3000
const BACKEND_PORT = Number(process.env.BACKEND_INTERNAL_PORT || 18000)
const DEFAULT_PUBLIC_URL = 'https://meetdoc.websy.bd'

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function parseEnvFile(filePath) {
  const result = {}
  if (!fs.existsSync(filePath)) return result
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue
    const key = trimmed.slice(0, eqIdx).trim()
    let val = trimmed.slice(eqIdx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    result[key] = val
  }
  return result
}

function mergeOrigins(existingRaw, requiredOrigins) {
  const list = (existingRaw || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean)
  const set = new Set(list)
  for (const origin of requiredOrigins) {
    if (origin) set.add(origin.replace(/\/+$/, ''))
  }
  return Array.from(set).join(',')
}

function buildRuntimeEnv(fileName, extra = {}) {
  const externalEnv = parseEnvFile(path.join(ENV_DIR, fileName))
  const localEnv = parseEnvFile(path.join(__dirname, fileName.replace('.env', ''), '.env'))
  const merged = {
    ...localEnv,
    ...externalEnv,
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (val !== undefined && val !== '') {
      merged[key] = val
    }
  }
  return { ...merged, ...extra }
}

function buildChildPath() {
  const nodeBin = path.dirname(process.execPath)
  const homeDir = process.env.HOME || path.resolve(SITE_ROOT, '..', '..')
  const localBin = path.join(homeDir, '.local', 'bin')
  const existing = process.env.PATH || '/usr/local/bin:/usr/bin:/bin'
  return [nodeBin, localBin, existing].filter(Boolean).join(':')
}

function getGitHeadSha() {
  try {
    const res = spawnSync('git', ['rev-parse', 'HEAD'], {
      cwd: __dirname,
      encoding: 'utf8',
      timeout: 5000,
    })
    if (res.status === 0 && res.stdout.trim()) {
      return res.stdout.trim()
    }
  } catch {
    // Fallback below
  }
  return 'no-git'
}

function sha256File(filePath) {
  if (!fs.existsSync(filePath)) return 'missing'
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
}

function readState(name) {
  const file = path.join(STATE_DIR, name)
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : ''
}

function writeState(name, value) {
  ensureDir(STATE_DIR)
  fs.writeFileSync(path.join(STATE_DIR, name), String(value), 'utf8')
}

function runAsyncCommand(cmd, args, { cwd, env }) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      env: { ...env, PATH: buildChildPath() },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let output = ''
    const append = (chunk) => {
      output += chunk.toString()
      if (output.length > 16384) output = output.slice(-16384)
    }
    child.stdout.on('data', append)
    child.stderr.on('data', append)
    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) resolve(output)
      else reject(new Error(`${cmd} ${args.join(' ')} exited with ${code}:\n${output}`))
    })
  })
}

const publicUrl = (process.env.PUBLIC_APP_URL || parseEnvFile(path.join(ENV_DIR, 'payments.env')).PUBLIC_APP_URL || DEFAULT_PUBLIC_URL).trim().replace(/\/+$/, '')

const paymentsEnv = buildRuntimeEnv('payments.env')
paymentsEnv.PUBLIC_APP_URL = publicUrl
paymentsEnv.ALLOWED_ORIGINS = mergeOrigins(paymentsEnv.ALLOWED_ORIGINS, [
  publicUrl,
  'http://localhost:5173',
  'https://meetdoc-live.vercel.app',
])

const backendEnv = buildRuntimeEnv('backend.env')
backendEnv.ALLOWED_ORIGINS = mergeOrigins(backendEnv.ALLOWED_ORIGINS, [
  publicUrl,
  'http://localhost:5173',
  'https://meetdoc-live.vercel.app',
])

function getWebBuildEnv() {
  const fileEnv = {
    ...parseEnvFile(path.join(WEB_DIR, '.env')),
    ...parseEnvFile(path.join(ENV_DIR, 'web.env')),
  }
  const webEnv = { ...process.env, PATH: buildChildPath() }
  for (const [key, val] of Object.entries(fileEnv)) {
    if (key.startsWith('VITE_') && !webEnv[key]) {
      webEnv[key] = val
    }
  }
  if (!webEnv.VITE_API_URL) webEnv.VITE_API_URL = '/api'
  return webEnv
}

let uvicornChild = null
let uvicornReady = false
let shuttingDown = false
let buildInProgress = false
let buildError = null
let lastCheckedCommit = getGitHeadSha()

function stopStaleUvicornPid() {
  const pidFile = path.join(STATE_DIR, 'uvicorn.pid')
  if (!fs.existsSync(pidFile)) return
  const oldPid = Number(fs.readFileSync(pidFile, 'utf8').trim())
  if (!Number.isInteger(oldPid) || oldPid <= 1 || oldPid === process.pid) return
  try {
    process.kill(oldPid, 'SIGTERM')
  } catch {
    // Process already gone
  }
}

function waitForBackendReady(attempts = 30) {
  return new Promise((resolve) => {
    let tries = 0
    const check = () => {
      if (shuttingDown || !uvicornChild) {
        resolve(false)
        return
      }
      const req = http.get(`http://127.0.0.1:${BACKEND_PORT}/health`, { timeout: 1500 }, (res) => {
        res.resume()
        if (res.statusCode && res.statusCode < 500) {
          uvicornReady = true
          resolve(true)
        } else retry()
      })
      req.on('error', retry)
      req.on('timeout', () => {
        req.destroy()
        retry()
      })
    }
    const retry = () => {
      tries += 1
      if (tries >= attempts) {
        resolve(false)
        return
      }
      setTimeout(check, 500)
    }
    check()
  })
}

let restartDelayMs = 1000

function startUvicorn() {
  if (shuttingDown) return
  if (!fs.existsSync(VENV_PYTHON)) {
    console.error(`[hostnin] Python venv not found at ${VENV_PYTHON}; FastAPI backend unavailable.`)
    return
  }

  stopStaleUvicornPid()
  uvicornReady = false

  const child = spawn(
    VENV_PYTHON,
    ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', String(BACKEND_PORT)],
    {
      cwd: BACKEND_DIR,
      env: { ...backendEnv, PATH: buildChildPath(), PYTHONUNBUFFERED: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  )

  uvicornChild = child
  writeState('uvicorn.pid', child.pid)

  child.stdout.on('data', (d) => process.stdout.write(`[fastapi] ${d}`))
  child.stderr.on('data', (d) => process.stderr.write(`[fastapi] ${d}`))

  waitForBackendReady().then((ok) => {
    if (ok) {
      restartDelayMs = 1000
      console.log(`[hostnin] FastAPI backend listening on 127.0.0.1:${BACKEND_PORT}`)
    }
  })

  child.on('exit', (code, signal) => {
    if (uvicornChild === child) {
      uvicornChild = null
      uvicornReady = false
    }
    if (shuttingDown) return
    console.error(`[hostnin] FastAPI exited (code=${code}, signal=${signal}); restarting in ${restartDelayMs}ms`)
    const delay = restartDelayMs
    restartDelayMs = Math.min(restartDelayMs * 2, 15000)
    setTimeout(startUvicorn, delay)
  })
}

async function syncDependenciesAndBuild(forceReason = '') {
  if (buildInProgress) return
  buildInProgress = true
  buildError = null

  try {
    ensureDir(STATE_DIR)
    const headSha = getGitHeadSha()

    // 1. Update Python requirements if changed
    const reqHash = sha256File(path.join(BACKEND_DIR, 'requirements.txt'))
    if (reqHash !== 'missing' && reqHash !== readState('req.sha256') && fs.existsSync(VENV_PYTHON)) {
      console.log('[hostnin] Installing updated backend Python packages...')
      const homeDir = process.env.HOME || path.resolve(SITE_ROOT, '..', '..')
      const uvBin = path.join(homeDir, '.local', 'bin', 'uv')
      if (fs.existsSync(uvBin)) {
        await runAsyncCommand(
          uvBin,
          ['pip', 'install', '--python', VENV_PYTHON, '-r', path.join(BACKEND_DIR, 'requirements.txt')],
          { cwd: BACKEND_DIR, env: process.env }
        )
      } else {
        await runAsyncCommand(VENV_PYTHON, ['-m', 'pip', 'install', '-r', 'requirements.txt'], {
          cwd: BACKEND_DIR,
          env: process.env,
        })
      }
      writeState('req.sha256', reqHash)
      if (uvicornChild) {
        uvicornChild.kill('SIGTERM')
      }
    }

    // 2. Build web/dist if missing or git commit changed
    const builtSha = readState('web-built.sha')
    const distMissing = !fs.existsSync(path.join(WEB_DIST_DIR, 'index.html'))
    if (distMissing || (headSha !== 'no-git' && headSha !== builtSha) || forceReason) {
      console.log(`[hostnin] Building web frontend (reason: ${forceReason || (distMissing ? 'dist missing' : 'new commit')})...`)
      const webLockHash = sha256File(path.join(WEB_DIR, 'package-lock.json'))
      const viteBin = path.join(WEB_DIR, 'node_modules', '.bin', 'vite')
      if (!fs.existsSync(viteBin) || webLockHash !== readState('web-lock.sha256')) {
        console.log('[hostnin] Installing web npm dependencies...')
        await runAsyncCommand('npm', ['ci', '--no-audit', '--no-fund'], {
          cwd: WEB_DIR,
          env: process.env,
        })
        writeState('web-lock.sha256', webLockHash)
      }

      const webEnv = getWebBuildEnv()
      await runAsyncCommand('npx', ['tsc', '-b'], { cwd: WEB_DIR, env: webEnv })
      const nextDist = path.join(WEB_DIR, 'dist-next')
      const oldDist = path.join(WEB_DIR, 'dist-old')
      fs.rmSync(nextDist, { recursive: true, force: true })
      fs.rmSync(oldDist, { recursive: true, force: true })
      await runAsyncCommand('npx', ['vite', 'build', '--outDir', 'dist-next'], {
        cwd: WEB_DIR,
        env: webEnv,
      })

      if (fs.existsSync(WEB_DIST_DIR)) {
        fs.renameSync(WEB_DIST_DIR, oldDist)
      }
      fs.renameSync(nextDist, WEB_DIST_DIR)
      fs.rmSync(oldDist, { recursive: true, force: true })
      if (headSha !== 'no-git') {
        writeState('web-built.sha', headSha)
      }
      console.log('[hostnin] web/dist build complete.')
    }
  } catch (err) {
    buildError = err instanceof Error ? err.message : String(err)
    console.error('[hostnin] Build/sync error:', buildError)
  } finally {
    buildInProgress = false
  }
}

const app = express()
app.disable('x-powered-by')

const paymentsApp = createPaymentsApp({ env: paymentsEnv })

app.use((req, res, next) => {
  if (req.path === '/api/bkash' || req.path.startsWith('/api/bkash/') || req.path === '/api/notifications' || req.path.startsWith('/api/notifications/')) {
    paymentsApp(req, res, next)
    return
  }
  next()
})

app.use('/api', (req, res) => {
  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: BACKEND_PORT,
      path: req.originalUrl,
      method: req.method,
      headers: {
        ...req.headers,
        host: `127.0.0.1:${BACKEND_PORT}`,
        'x-forwarded-for': req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
        'x-forwarded-proto': req.headers['x-forwarded-proto'] || 'https',
      },
      timeout: 120000,
    },
    (proxyRes) => {
      res.statusCode = proxyRes.statusCode || 502
      for (const [k, v] of Object.entries(proxyRes.headers)) {
        if (v !== undefined) res.setHeader(k, v)
      }
      proxyRes.pipe(res)
    }
  )

  proxyReq.on('timeout', () => {
    proxyReq.destroy(new Error('FastAPI backend timed out'))
  })

  proxyReq.on('error', (err) => {
    if (!res.headersSent) {
      res.status(503).json({
        detail: uvicornReady
          ? `Backend proxy error: ${err.message}`
          : 'MeetDoc AI backend is starting up. Please retry in a few seconds.',
      })
    } else {
      res.end()
    }
  })

  req.pipe(proxyReq)
})

const assetsStatic = express.static(path.join(WEB_DIST_DIR, 'assets'), {
  maxAge: '1y',
  immutable: true,
})
const rootStatic = express.static(WEB_DIST_DIR, {
  index: false,
  maxAge: '1h',
})

app.use('/assets', (req, res, next) => assetsStatic(req, res, next))
app.use((req, res, next) => rootStatic(req, res, next))

app.get('*', (req, res) => {
  const indexHtml = path.join(WEB_DIST_DIR, 'index.html')
  if (!fs.existsSync(indexHtml)) {
    res.status(503).setHeader('Cache-Control', 'no-store').send(
      buildError
        ? `MeetDoc build failed: ${buildError}`
        : 'MeetDoc is building. Please refresh in a few seconds.'
    )
    return
  }
  res.setHeader('Cache-Control', 'no-store')
  res.sendFile(indexHtml)
})

const server = app.listen(PORT, () => {
  console.log(`[hostnin] MeetDoc server listening on port ${PORT}`)
  startUvicorn()
  syncDependenciesAndBuild()
})

// Detect git pulls even if Hostnin does not restart the Node process
const watchInterval = setInterval(() => {
  if (shuttingDown || buildInProgress) return
  const currentSha = getGitHeadSha()
  if (currentSha !== 'no-git' && currentSha !== lastCheckedCommit) {
    console.log(`[hostnin] Detected new git commit ${currentSha} (was ${lastCheckedCommit})`)
    lastCheckedCommit = currentSha
    syncDependenciesAndBuild('git update').then(() => {
      // Restart cleanly so Passenger/systemd reloads any updated payments/server code
      if (!shuttingDown) {
        console.log('[hostnin] Exiting cleanly to reload updated server modules...')
        shutdown(0)
      }
    })
  }
}, 30000)

function shutdown(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true
  clearInterval(watchInterval)
  if (uvicornChild) {
    try {
      uvicornChild.kill('SIGTERM')
    } catch {
      // ignore
    }
  }
  server.close(() => process.exit(exitCode))
  setTimeout(() => process.exit(exitCode), 5000).unref()
}

process.on('SIGTERM', () => shutdown(0))
process.on('SIGINT', () => shutdown(0))
