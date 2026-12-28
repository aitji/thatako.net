import { readFileSync, writeFileSync } from 'node:fs'

const { routes } = JSON.parse(readFileSync('public/routes.json', 'utf8'))
const rules = [
    '/.well-known/discord /zDesk/discord.html 302',
    '/ /index.html 200'
]
for (const { path } of routes) {
    if (path !== '/') rules.push(path + ' /index.html 200', path + '/ /index.html 200')
}
for (const path of ['/short', '/subdomain/register']) {
    rules.push(path + ' ' + path + '/index.html 200', path + '/ ' + path + '/index.html 200')
}
writeFileSync('public/_redirects', rules.join('\n') + '\n')
