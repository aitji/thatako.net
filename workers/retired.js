const notice = `<!doctype html>
<html lang="th"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ประกาศยุติบริการ thatako.net</title>
<style>
body{margin:0;background:#f7f6f1;color:#182a28;font:1.1rem/1.8 system-ui,sans-serif}
main{max-width:38rem;margin:9vh auto;padding:1.5rem}
h1{line-height:1.3;font-size:clamp(1.7rem,5vw,2.4rem)}
a{color:#056358;text-underline-offset:.2em}
strong{color:#93390b}
</style></head><body><main>
<p>thatako.net</p><h1>ประกาศยุติบริการถาวร</h1>
<p>ปิดรับจดโดเมนย่อย สร้างลิงก์สั้น และอัปโหลดไฟล์ใหม่แล้ว
บริการเดิมจะสิ้นสุดในวันที่ 8 มกราคม 2570</p>
<p>โปรดเปิดลิงก์เดิมเพื่อดาวน์โหลดไฟล์ก่อนลิงก์หมดอายุ และ
<strong>ภายในวันที่ 7 มกราคม 2570 ตามเวลาประเทศไทย</strong>
จะไม่มีการย้ายไฟล์ ลิงก์สั้น หรือโดเมนย่อยไปยังเว็บไซต์ใหม่</p>
<p>กรุณาเปลี่ยนที่อยู่เว็บไซต์ที่บันทึกไว้</p>
<ul><li><a href="https://council.tp.aitji.xyz/">สภานักเรียน</a></li>
<li><a href="https://songs.tp.aitji.xyz/">ขอเพลงตอนเช้า</a></li></ul>
<p lang="en">New registrations, links and uploads are closed. Use your existing
links to download unexpired files by 7 January 2027, Bangkok time.</p>
</main></body></html>`

export default {
    fetch(request) {
        const { pathname, search } = new URL(request.url)
        if (!['GET', 'HEAD'].includes(request.method) || /^\/api(?:\/|$)/i.test(pathname)) {
            return Response.json({ error: 'Service discontinued' }, { status: 410 })
        }
        if (pathname === '/' || pathname === '/index.html') {
            return Response.redirect('https://aitji.xyz/', 301)
        }
        const service = /^\/(council|songs)(\/.*)?$/i.exec(pathname)
        if (service) {
            const path = service[2] || '/'
            if (/^\/(?:api|elections)(?:\/|$)/i.test(path)) return new Response('Gone', { status: 410 })
            const origin = service[1].toLowerCase() === 'council' ? 'https://council.tp.aitji.xyz' : 'https://songs.tp.aitji.xyz'
            return Response.redirect(origin + path + search, 301)
        }
        return new Response(request.method === 'HEAD' ? null : notice, {
            status: 410,
            headers: {
                'Content-Type': 'text/html; charset=utf-8',
                'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
                'Cache-Control': 'no-store',
                'Referrer-Policy': 'no-referrer'
            }
        })
    }
}
