const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
})

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > 16000) return json({ error: 'Message is too large.' }, 413)

    const origin = request.headers.get('origin')
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'Forbidden' }, 403)

    let data
    try {
      data = await request.json()
    } catch {
      return json({ error: 'Invalid request' }, 400)
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'Invalid request' }, 400)

    if (typeof data.website === 'string' && data.website.trim()) return json({ success: true })

    const name = typeof data.name === 'string' ? data.name.trim().slice(0, 100) : ''
    const email = typeof data.email === 'string' ? data.email.trim().slice(0, 254) : ''
    const phone = typeof data.phone === 'string' ? data.phone.trim().slice(0, 40) : ''
    const message = typeof data.message === 'string' ? data.message.trim().slice(0, 5000) : ''
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Please provide a name, valid email, and message.' }, 400)
    }

    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.RESEND_FROM_EMAIL
    const to = process.env.CONTACT_EMAIL || 'd62077299@gmail.com'
    if (!apiKey || !from) return json({ error: 'Email service is not configured.' }, 503)

    const text = [
      'New message from your portfolio contact form',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || 'Not provided'}`,
      '',
      'Message:',
      message,
    ].join('\n')

    try {
      const upstream = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], reply_to: email, subject: `Portfolio message from ${name}`, text }),
        signal: AbortSignal.timeout(12000),
      })
      if (!upstream.ok) return json({ error: 'Email provider rejected the message.' }, 502)
      return json({ success: true })
    } catch {
      return json({ error: 'Email provider could not be reached.' }, 502)
    }
  },
}
