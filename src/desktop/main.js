// FortifAI desktop (was VIGIL, D-020): a window around the built console (src/frontend/dist).
// The console is served from 127.0.0.1 on a random port by a tiny static server,
// so the same build runs in the browser and here. Data still comes from the
// recorded run (USE_MOCK) or the FastAPI backend on :8000 of this machine.
const { app, BrowserWindow, dialog, shell } = require('electron')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..', 'frontend', 'dist')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

// Only this machine, only our files, scripts from our own origin only.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' http://127.0.0.1:8000 http://localhost:8000",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ')

function serve(req, res) {
  let rel
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  } catch {
    res.writeHead(400).end()
    return
  }
  let file = path.normalize(path.join(WEB, rel))
  // No path traversal; unknown paths fall back to index.html (client-side routes).
  if (!file.startsWith(WEB)) file = path.join(WEB, 'index.html')
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(WEB, 'index.html')
  res.writeHead(200, {
    'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    'Content-Security-Policy': CSP,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  })
  fs.createReadStream(file).pipe(res)
}

// Port 4173: the backend's CORS rule (app.py FRONTEND_ORIGIN_RE) trusts :5173 and :4173 only,
// so a random port would make every API call fail ("Backend unreachable").
const PORT = 4173

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(serve)
    server.once('error', reject)
    server.listen(PORT, '127.0.0.1', () => resolve(server.address().port))
  })
}

async function createWindow() {
  if (!fs.existsSync(path.join(WEB, 'index.html'))) {
    console.error(`No console build at ${WEB}. Run "npm run web" first.`)
    app.quit()
    return
  }
  let port
  try {
    port = await startServer()
  } catch (e) {
    dialog.showErrorBox('FortifAI', `Port ${PORT} is busy (${e.code}). Close the other app using it (vite preview?) and start FortifAI again.`)
    app.quit()
    return
  }
  const origin = `http://127.0.0.1:${port}`
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    title: 'FortifAI',
    icon: path.join(__dirname, 'icon.ico'),
    backgroundColor: '#0d0f12',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  // Links to other sites open in the normal browser; the window never leaves the console.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url) && !url.startsWith(origin)) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(origin)) e.preventDefault()
  })
  win.loadURL(`${origin}/`)
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())
