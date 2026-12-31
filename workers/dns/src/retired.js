export default {
    fetch() {
        return Response.json({ error: 'Subdomain registrations and management are permanently closed.' }, {
            status: 410,
            headers: { 'Cache-Control': 'no-store' }
        })
    }
}
