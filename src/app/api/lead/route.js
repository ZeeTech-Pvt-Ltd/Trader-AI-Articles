import { NextResponse } from 'next/server'

const MERIDIANC = 'https://meridianc-au.com/webactive-gb.php'

// Same-origin lead proxy: the browser posts here (no CORS involved), and the
// server performs the meridianc cookie handshake + JSON POST itself.
export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Bad request.' }, { status: 400 })
  }

  try {
    // Step 1: GET to establish the anti-bot session cookie.
    const session = await fetch(MERIDIANC, {
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      },
    })
    const setCookies = session.headers.getSetCookie?.() || []
    const cookie = setCookies.map((c) => c.split(';')[0]).join('; ')

    // Step 2: POST the lead with the session cookie and the site's origin.
    const res = await fetch(MERIDIANC, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://traderai.ai',
        Referer: 'https://traderai.ai/',
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: JSON.stringify(body),
    })
    const text = await res.text()
    const blocked = /One moment, please/i.test(text)
    return NextResponse.json({ ok: res.ok && !blocked, status: res.status })
  } catch (err) {
    return NextResponse.json({ ok: false, message: String(err.message || err) }, { status: 502 })
  }
}
