import crypto from 'crypto'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret-change-me'

export function signAdminToken() {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
  const payloadB64 = Buffer.from(JSON.stringify({ sub: 'admin', exp })).toString('base64url')
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(payloadB64).digest('base64url')
  return `${payloadB64}.${sig}`
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return null
  const dot = token.indexOf('.')
  if (dot <= 0) return null
  const payloadB64 = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(payloadB64).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return null
  try {
    if (!crypto.timingSafeEqual(a, b)) return null
  } catch {
    return null
  }
  let payload
  try {
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString())
  } catch {
    return null
  }
  if (payload.sub !== 'admin') return null
  if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) return null
  return payload
}

export function requireAdmin(req, res, next) {
  const h = req.headers.authorization || ''
  const m = /^Bearer\s+(.+)$/i.exec(h.trim())
  const payload = m ? verifyAdminToken(m[1]) : null
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  next()
}

export function checkAdminCredentials(username, password) {
  const u = process.env.ADMIN_USERNAME || 'admin'
  const p = process.env.ADMIN_PASSWORD || 'changeme'
  return username === u && password === p
}
