import test from 'node:test'
import assert from 'node:assert/strict'
import site from './retired.js'
import dns from './dns/src/retired.js'
import { retirementResponse } from './go/src/retirement.js'

test('homepage and service bookmarks only redirect page reads to fixed destinations', async () => {
    for (const [path, target] of [
        ['/', 'https://aitji.xyz/'],
        ['/index.html?from=old', 'https://aitji.xyz/'],
        ['/council', 'https://council.tp.aitji.xyz/'],
        ['/council/area/?view=today', 'https://council.tp.aitji.xyz/area/?view=today'],
        ['/songs/', 'https://songs.tp.aitji.xyz/'],
        ['/songs/pr?tab=a', 'https://songs.tp.aitji.xyz/pr?tab=a']
    ]) {
        for (const method of ['GET', 'HEAD', 'POST', 'OPTIONS', 'DELETE']) {
            const request = new Request('https://thatako.net' + path, { method })
            const response = await site.fetch(request)
            const read = method === 'GET' || method === 'HEAD'
            assert.equal(response.status, read ? 301 : 410)
            assert.equal(response.headers.get('Location'), read ? target : null)
            assert.equal((await dns.fetch(request)).status, 410)
        }
    }
})

test('retired pages, API and DNS stay closed', async () => {
    for (const path of ['/short', '/subdomain', '/subdomain/register', '/api/auth', '/api/callback', '/dns', '/songs/api/events', '/council/api/auth', '/council/elections/', '/other']) {
        for (const method of ['GET', 'HEAD', 'POST', 'DELETE']) {
            const request = new Request('https://thatako.net' + path, { method })
            assert.equal((await site.fetch(request)).status, 410)
            assert.equal((await dns.fetch(request)).status, 410)
        }
    }
})

test('allow only reads of existing links and downloads before the Bangkok cutoff', () => {
    const cutoff = Date.parse('2027-01-07T17:00:00Z')
    for (const path of ['sample', 'api/dl/abc/0', 'api/gd/abc/0']) {
        for (const method of ['GET', 'HEAD']) {
            assert.equal(retirementResponse(method, path, cutoff - 1), null)
            assert.equal(retirementResponse(method, path, cutoff).status, 410)
        }
        assert.equal(retirementResponse('POST', path, cutoff - 1).status, 410)
    }
    for (const path of ['api/create', 'api/list', 'api/file/init', 'api/file/chunk', 'api/file/drive', 'api/revoke']) {
        for (const method of ['GET', 'POST', 'PUT', 'DELETE']) {
            assert.equal(retirementResponse(method, path, cutoff - 1).status, 410)
        }
    }
})
