// End retrieval at midnight in Bangkok. This never deletes objects or keys.
const cutoff = Date.parse('2027-01-08T00:00:00+07:00')

export function retirementResponse(method, slug, now = Date.now()) {
	const readable = method === 'GET' || method === 'HEAD'
	const download = slug.startsWith('api/dl/') || slug.startsWith('api/gd/')
	if (now < cutoff && readable && (download || !slug.startsWith('api/'))) return null

	return new Response(method === 'HEAD' ? null : 'This service has been permanently discontinued.', {
		status: 410,
		headers: { 'Cache-Control': 'no-store' }
	})
}
