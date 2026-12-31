import test from 'node:test'
import assert from 'node:assert/strict'
import site from './retired.js'
import dns from './dns/src/retired.js'
import { retirementResponse } from './go/src/retirement.js'

test('the website and DNS API never invoke OAuth, GitHub or assets', async () => {
    for (const path of ['/', '/subdomain/register', '/api/auth', '/api/callback', '/dns']) {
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
