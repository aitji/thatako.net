import auth from '../api/auth.js'
import callback from '../api/callback.js'
import profile from '../api/gh-user.js'

const handlers = new Map([['/api/auth', auth], ['/api/callback', callback], ['/api/gh-user', profile]])

export default {
    async fetch(request, env) {
        const url = new URL(request.url)
        const handler = handlers.get(url.pathname.replace(/\/$/, ''))
        if (!handler) {
            if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
                'Access-Control-Allow-Origin': 'https://go.thatako.net',
                'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                'Access-Control-Max-Age': '86400'
            } })
            return env.ASSETS.fetch(request)
        }
        const headers = new Headers({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
        let status = 200
        const res = {
            status(code) { status = code; return this },
            setHeader(key, value) { headers.set(key, value) },
            json(data) { return Response.json(data, { status, headers }) },
            send(data) { return new Response(data, { status, headers }) },
            end() { return this.send(null) },
            redirect(location) { headers.set('Location', location); return this.status(307).end() }
        }
        const req = {
            method: request.method,
            headers: { origin: request.headers.get('origin'), host: url.host },
            query: Object.fromEntries(url.searchParams)
        }
        return handler(req, res)
    }
}
