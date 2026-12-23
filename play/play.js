// Small things to play with. Everything here is optional: the text under it is plain HTML.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const near = (el, f) => new IntersectionObserver((e) => f(e[e.length - 1].isIntersecting), { rootMargin: '80px' }).observe(el)
  const run = (id, f) => { const el = document.getElementById(id); if (el) try { f(el) } catch (e) { console.warn(id, e) } }

  // ---------- the dots at the top: each picture is split into four inks, and the dots jump between pictures
  run('hxDots', (cv) => {
    const ctx = cv.getContext('2d'), N = innerWidth < 760 ? 62 : 84, INK = ['#00A6DC', '#EC2F86', '#FFD400', '#201E1D'], OFF = [[-1.4, .6], [1.4, -.4], [0, 1.4], [0, 0]]
    let W, H, S, d, pics = [], at = 0, dots = [], live = false, raf = 0, px = -1e4, py = -1e4, hot = 0
    const read = (draw) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.save(); x.scale(N / 100, N / 100); draw(x); x.restore(); const a = x.getImageData(0, 0, N, N).data, o = []
      for (let i = 0; i < N * N; i++) { const q = 1 - a[i * 4] / 255, m = 1 - a[i * 4 + 1] / 255, y = 1 - a[i * 4 + 2] / 255, k = Math.min(q, m, y), kk = k * k * 1.05; o.push([q - kk * .8, m - kk * .8, y - kk * .8, kk].map((v) => (v < .05 ? 0 : Math.sqrt(clamp(v, 0, 1)) * .66))) } return o }
    const tape = (x) => { x.lineCap = 'round'; x.fillStyle = '#D8232A'; x.beginPath(); x.roundRect(28, 34, 44, 56, 12); x.fill(); x.fillStyle = '#8E1218'; x.beginPath(); x.roundRect(56, 34, 16, 56, 10); x.fill(); x.fillStyle = '#8E1218'; x.fillRect(32, 88, 36, 6); x.strokeStyle = '#201E1D'; x.lineWidth = 4; x.beginPath(); x.arc(50, 24, 12, Math.PI * .9, Math.PI * 2.1); x.stroke(); x.fillStyle = '#555'; x.fillRect(45, 22, 10, 13); x.fillStyle = '#FFD400'; x.fillRect(25, 52, 50, 11); x.fillStyle = '#EC2F86'; x.fillRect(48, 52, 14, 11) }
    const medal = (x) => { x.fillStyle = '#00A6DC'; x.beginPath(); x.moveTo(26, 4); x.lineTo(44, 4); x.lineTo(56, 44); x.lineTo(42, 48); x.fill(); x.fillStyle = '#EC2F86'; x.beginPath(); x.moveTo(74, 4); x.lineTo(56, 4); x.lineTo(44, 44); x.lineTo(58, 48); x.fill(); x.fillStyle = '#D98200'; x.beginPath(); x.arc(50, 66, 29, 0, TAU); x.fill(); x.fillStyle = '#FFD21F'; x.beginPath(); x.arc(50, 66, 24, 0, TAU); x.fill(); x.fillStyle = '#201E1D'; x.font = '900 34px Georgia,serif'; x.textAlign = 'center'; x.fillText('15', 50, 78) }
    const bot = (x) => { x.fillStyle = '#201E1D'; x.fillRect(48, 6, 4, 14); x.fillStyle = '#EC2F86'; x.beginPath(); x.arc(50, 8, 6, 0, TAU); x.fill(); x.fillStyle = '#00A6DC'; x.beginPath(); x.roundRect(20, 20, 60, 42, 12); x.fill(); x.fillStyle = '#201E1D'; x.beginPath(); x.roundRect(27, 29, 46, 24, 10); x.fill(); x.fillStyle = '#FFD400'; x.beginPath(); x.arc(40, 41, 6, 0, TAU); x.arc(60, 41, 6, 0, TAU); x.fill(); x.fillStyle = '#EC2F86'; x.beginPath(); x.roundRect(28, 66, 44, 28, 8); x.fill(); x.fillStyle = '#FFD400'; x.beginPath(); x.arc(50, 80, 8, 0, TAU); x.fill(); x.fillStyle = '#006786'; x.beginPath(); x.roundRect(12, 67, 12, 24, 6); x.roundRect(76, 67, 12, 24, 6); x.fill() }
    const size = () => { d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; S = Math.min(W, H) / N; const ox = (W - S * N) / 2 + S / 2, oy = (H - S * N) / 2 + S / 2; dots.forEach((p, i) => { p.hx = ox + (i % N) * S; p.hy = oy + Math.floor(i / N) * S }) }
    const step = () => {
      raf = 0; let busy = false; hot *= .94; const P = pics[at], R = Math.min(W, H) * .17, rad = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]
      for (let i = 0; i < dots.length; i++) { const p = dots[i], T = P[i]; let moving = false
        if (p.wait > 0) { p.wait--; moving = true } else for (let k = 0; k < 4; k++) { const g = T[k] - p.r[k]; if (Math.abs(g) > .004) { p.r[k] += g * .16; moving = true } else p.r[k] = T[k] }
        const x = p.hx + p.x, y = p.hy + p.y, dx = x - px, dy = y - py, q = dx * dx + dy * dy
        if (q < R * R && q > 1) { const m = Math.sqrt(q), f = (1 - m / R) * 2.6; p.vx += dx / m * f; p.vy += dy / m * f }
        p.vx = (p.vx - p.x * .055) * .84; p.vy = (p.vy - p.y * .055) * .84; p.x += p.vx; p.y += p.vy
        if (moving || Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.x) + Math.abs(p.y) > .05) busy = true
        const sp = 1 + Math.min(3, Math.hypot(p.x, p.y) / 14)
        for (let k = 0; k < 4; k++) { const r = p.r[k] * S; if (r > .3) { const X = p.hx + p.x + OFF[k][0] * sp, Y = p.hy + p.y + OFF[k][1] * sp; rad[k].moveTo(X + r, Y); rad[k].arc(X, Y, r, 0, TAU) } } }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; rad.forEach((r, k) => { ctx.fillStyle = INK[k]; ctx.fill(r) })
      if (busy && live) raf = requestAnimationFrame(step)
    }
    const wake = () => { if (!raf && live && pics.length) raf = requestAnimationFrame(step) }
    const next = () => { if (!pics.length) return; at = (at + 1) % pics.length; const cx = N / 2, cy = N / 2; dots.forEach((p, i) => { const x = i % N - cx, y = Math.floor(i / N) - cy, m = Math.hypot(x, y) || 1; { p.wait = Math.round(m * .45); const f = 5 + Math.random() * 7; p.vx += x / m * f; p.vy += y / m * f } }); wake() }
    const im = new Image(); im.onload = () => { pics = [read((x) => x.drawImage(im, 0, 0, 100, 100)), read(tape), read(bot), read(medal)]; dots = Array.from({ length: N * N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: [0, 0, 0, 0], wait: still ? 0 : Math.round(Math.random() * 40) })); if (still) dots.forEach((p, i) => { p.r = pics[0][i].slice() }); size(); wake() }; im.src = 'photo.jpg'
    near(cv, (v) => { live = v; wake() }); addEventListener('resize', () => { if (dots.length) { size(); wake() } })
    { cv.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; wake() }); const off = () => { px = py = -1e4; wake() }; cv.addEventListener('pointerleave', off); cv.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') off() }); cv.addEventListener('pointercancel', off) }
    cv.addEventListener('click', next); $('#hxNext').addEventListener('click', next)
  })

  // ---------- news windows can be pulled around
  $$('.hero__news .win').forEach((w) => { const bar = $('.win__bar', w); let x = 0, y = 0, sx, sy, on = false
    bar.addEventListener('pointerdown', (e) => { on = true; sx = e.clientX - x; sy = e.clientY - y; bar.setPointerCapture(e.pointerId); $$('.hero__news .win').forEach((o) => { o.style.zIndex = '' }); w.style.zIndex = 4; w.classList.add('is-held') })
    bar.addEventListener('pointermove', (e) => { if (!on) return; const b = w.parentElement.getBoundingClientRect(); x = clamp(e.clientX - sx, -b.width, b.width); y = clamp(e.clientY - sy, -400, 500); w.style.translate = `${x}px ${y}px` })
    const up = () => { on = false; w.classList.remove('is-held') }; bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up) })

  // ---------- find the leak
  run('leak', (box) => {
    const r = $('input', box), g = $('.leak__gas', box), t = $('.leak__tape', box), out = $('output', box), again = $('button', box); let at, done
    const say = (h, s) => { const b = document.createElement('b'); b.textContent = h + ' '; out.replaceChildren(b, s) }
    const draw = () => { const v = +r.value, k = clamp(1 - Math.abs(v - at) / 26, 0, 1); t.setAttribute('transform', `translate(${250 + v * 5.7} 0)`); const h = Math.pow(k, 1.6); $$('.leak__c', t).forEach((e) => e.setAttribute('fill', `rgb(${Math.round(255 - h * 23)},${Math.round(255 - h * 217)},${Math.round(255 - h * 128)})`)); if (!done && Math.abs(v - at) <= 2.5) { done = true; g.innerHTML = [0, .5, 1].map((n) => `<circle class="leak__puff" cx="${250 + at * 5.7}" cy="112" r="17" fill="#D82071" opacity=".5" style="animation-delay:-${n}s"/>`).join(''); say('Found it.', 'No battery, no alarm, no app. Just a colour.') } else if (!done) say(k > .55 ? 'Warmer!' : k > .1 ? 'Something’s here.' : 'Nothing yet.', k > .1 ? 'The tape is turning pink.' : 'You can’t see gas. Slide the tape along the pipe.') }
    const deal = () => { done = false; g.innerHTML = ''; at = 22 + Math.random() * 72; r.value = 0; draw() }
    r.addEventListener('input', draw); again.addEventListener('click', deal); deal()
  })

  // ---------- real or made up
  run('quiz', (box) => {
    const Q = [['A university in America gave him money to work on a ₹50 tape.', 1, 'US$9,500, from the Mercatus Center at George Mason University.'], ['You can already buy the tape in shops.', 0, 'Not yet. It’s still being researched.'], ['His first diagram looked wrong because it had three wires in one hole.', 1, 'Even the teacher thought it was a mistake. It wasn’t.'], ['NASA sent him to space.', 0, 'He’ll look for asteroids from Earth, in a NASA citizen science programme.'], ['He was the only school student among the 10 finalists at Perfios.', 1, 'He came third, at IIT Bombay Techfest.'], ['He learned to code in Class 12.', 0, 'He’s in Class 9.']]
    const card = $('.quiz__card', box), [a, b, n] = $$('button', box), sc = $('.quiz__s', box); let i = 0, pts = 0
    const show = () => { card.textContent = Q[i][0]; card.classList.remove('deal'); void card.offsetWidth; card.classList.add('deal'); a.hidden = b.hidden = false; n.hidden = true; sc.textContent = `${i + 1} of ${Q.length}` }
    const pick = (v) => { const ok = v === Q[i][1]; pts += ok; const s = document.createElement('small'), e = document.createElement('em'); s.textContent = Q[i][2]; e.textContent = Q[i][1] ? 'REAL' : 'MADE UP'; e.style.color = Q[i][1] ? '#006786' : '#AA0B56'; card.append(s, e); a.hidden = b.hidden = true; n.hidden = false; n.textContent = i < Q.length - 1 ? 'Next' : 'Play again'; sc.textContent = i < Q.length - 1 ? (ok ? 'You got it' : 'He fooled you') : `${pts} out of ${Q.length}`; n.focus({ preventScroll: true }) }
    a.addEventListener('click', () => pick(1)); b.addEventListener('click', () => pick(0)); n.addEventListener('click', () => { if (++i >= Q.length) { i = 0; pts = 0 } show() }); show()
  })

  // ---------- breadboard: holes in one column are the same piece of metal
  run('bb', (box) => {
    const svg = $('svg', box), out = $('output', box), G = $('.bb__holes', svg), wire = $('.bb__wire', svg), led = $('.bb__led', svg), glow = $('.bb__glow', svg), HOT = 4; let tries = 0, lit = 0, last = ''
    let h = '', m = ''; for (let c = 0; c < 12; c++) { const x = 118 + c * 40; m += `<rect x="${x - 10}" y="118" width="20" height="172" rx="6" fill="${c === HOT ? '#D82071' : '#B8860B'}"/>`; for (let r = 0; r < 5; r++) if (!(c === HOT && r === 0)) h += `<g class="hole" tabindex="${r === 2 ? 0 : -1}" role="button" aria-label="Column ${c + 1}, hole ${r + 1}" data-c="${c}" data-r="${r}"><circle cx="${x}" cy="${134 + r * 35}" r="17" fill="transparent"/><circle cx="${x}" cy="${134 + r * 35}" r="7" fill="#201E1D"/></g>` }
    $('.metal', svg).innerHTML = m; G.innerHTML = h
    const say = (t, s) => { const b = document.createElement('b'); b.textContent = t + ' '; out.replaceChildren(b, s) }
    const plug = (el) => { const c = +el.dataset.c, r = +el.dataset.r, x = 118 + c * 40, y = 134 + r * 35, ok = c === HOT; wire.setAttribute('d', `M640 178Q${(640 + x) / 2} ${y - 90} ${x} ${y}`); led.setAttribute('fill', ok ? '#FF458E' : '#C9BDBD'); glow.style.opacity = ok ? 1 : 0; tries++; const id = c + '-' + r
      if (ok) { lit += id !== last; say(lit > 1 ? 'Still on!' : 'It lights!', lit > 1 ? 'Different hole, same strip of metal underneath.' : 'Now try another hole in the same column.') } else say('Nothing.', tries > 3 ? 'Try peeling the plastic off.' : 'Wrong hole. Or is it the wrong column?'); last = id }
    G.addEventListener('click', (e) => { const el = e.target.closest('.hole'); if (el) plug(el) })
    G.addEventListener('keydown', (e) => { const el = e.target.closest('.hole'); if (!el) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); plug(el) } const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (mv) { e.preventDefault(); $(`[data-c="${+el.dataset.c + mv[0]}"][data-r="${+el.dataset.r + mv[1]}"]`, G)?.focus() } })
    const b = $('button', box); b.addEventListener('click', () => { const on = box.classList.toggle('bare'); b.textContent = on ? 'Put the plastic back' : 'Peel off the plastic'; b.setAttribute('aria-pressed', on) })
    say('One hole is right.', 'Plug the LED’s wire in and find it.')
  })

  // ---------- fifteen medals you can throw around
  run('pit', (pit) => {
    const LOOK = [['2nd', 'coin'], ['2nd', 'burst'], ['Top 5', 'shield'], ['2nd', 'coin'], ['3rd', 'burst'], ['1st', 'star'], ['$9,500', 'note'], ['INSPIRE', 'burst'], ['40', 'hex'], ['1st', 'star'], ['5th', 'coin'], ['Finalist', 'shield'], ['300', 'hex'], ['CIIC', 'gear'], ['89', 'gear']], BIG = [1, 1, 1.02, 1, 1.4, 1.42, 1.5, 1.32, 1.05, 1.4, 1.12, 1.04, .9, 1.2, .92]
    const COL = [['#00A6DC', '#0078A8'], ['#EC2F86', '#B0145C'], ['#1FA35B', '#0E7A3E'], ['#6A3FD8', '#4A25AC'], ['#F2542D', '#C23611']], CARD = ['#006786', '#AA0B56', '#0C6B38', '#4A25AC', '#B4310E']
    const data = $$('.wins__list section').flatMap((s) => $$('li', s).map((li) => { const rank = $('strong', li).textContent, proj = $('span', li).textContent.replace(/^\(|\)$/g, ''), c = li.cloneNode(true); $('strong', c).remove(); $('span', c).remove(); return { rank, proj, year: $('h3', s).textContent, what: c.textContent.replace(/^\s*—\s*/, '').trim() } }))
    const poly = (n, a, b, off = 0) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = i / (n * 2) * TAU - Math.PI / 2 + off; return `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}` }).join('L')
    const SH = { coin: 'M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2', burst: 'M' + poly(18, 49, 42), star: 'M' + poly(10, 50, 39), hex: 'M' + poly(3, 49, 49), gear: 'M' + poly(12, 49, 41), shield: 'M50 2L92 16V52Q90 84 50 98Q10 84 8 52V16Z', note: 'M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2' }
    const B = data.map((it, i) => { const [t, s] = LOOK[i] || ['★', 'coin'], ci = i % 5, [f, k] = COL[ci], el = document.createElement('button'), fs = t.length < 3 ? 34 : t.length < 4 ? 28 : t.length < 6 ? 21 : t.length < 7 ? 19 : 14.5; el.type = 'button'; el.className = 'medal'; el.setAttribute('aria-label', `${it.rank}, ${it.year}`)
      el.innerHTML = `<svg viewBox="0 0 100 100"><path d="${SH[s]}Z" fill="#201E1D" transform="translate(3 5)"/><path class="rim" d="${SH[s]}Z" fill="${f}" stroke="#201E1D" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="35" fill="${k}"/><circle cx="50" cy="50" r="31.500" fill="none" stroke="#fff" stroke-width="1.500" stroke-dasharray="1 4" stroke-linecap="round"/><path d="M22 36A31 31 0 0 1 44 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/><text x="50" y="${50 + fs * .34}" text-anchor="middle" font-family="Source Serif 4,Georgia,serif" font-weight="800" font-size="${fs}" fill="#fff">${t}</text><g class="tick"><circle cx="82" cy="18" r="13" fill="#FFD400" stroke="#201E1D" stroke-width="3"/><path d="M76 18l4 5 8-9" fill="none" stroke="#201E1D" stroke-width="3.500"/></g></svg>`
      pit.append(el); return { el, it, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, big: BIG[i] || 1, yr: { 2024: 0, 2025: 1, 2026: 2 }[it.year] ?? 2, r: 40 } })
    let W, H, sorted = false, live = false, raf = 0, held = null, seen = 0, dropped = false, quiet = 0, go = !still
    const card = $('#pitCard'), n = $('#pitN')
    const size = () => { W = pit.clientWidth; H = pit.clientHeight - 8; const base = clamp(Math.sqrt(W * H * .5 / B.reduce((s, b) => s + 4 * b.big * b.big, 0)), 20, 72); B.forEach((b) => { b.r = base * b.big; b.el.style.width = b.el.style.height = b.r * 2 + 'px'; b.x = clamp(b.x, b.r, W - b.r) }) }
    const put = () => B.forEach((b) => { b.el.style.transform = `translate(${(b.x - b.r).toFixed(1)}px,${(b.y - b.r).toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)` })
    const tick = () => { let e = 0
      for (let s = 0; s < 3; s++) { B.forEach((b) => { if (b === held) { b.vx = (b.tx - b.x) * .35; b.vy = (b.ty - b.y) * .35 } else { b.vy += .22; if (sorted) b.vx += clamp((W * [.085, .295, .71][b.yr] - b.x) * .0016, -.4, .4) } b.vx *= .996; b.vy *= .996; b.vx = clamp(b.vx, -22, 22); b.vy = clamp(b.vy, -22, 22); b.x += b.vx; b.y += b.vy; b.a += b.w; b.w *= .985; if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .5 } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .5 } if (b.y > H - b.r) { b.y = H - b.r; b.vy = b.vy > 1 ? -b.vy * .42 : 0; b.vx *= .97; b.w += (b.vx / b.r - b.w) * .2 } })
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r, D = dx * dx + dy * dy; if (D >= m * m || !D) continue; const l = Math.sqrt(D), nx = dx / l, ny = dy / l, ov = (m - l) / 2, pi = p === held ? 0 : q === held ? 2 : 1; p.x -= nx * ov * pi; p.y -= ny * ov * pi; q.x += nx * ov * (2 - pi); q.y += ny * ov * (2 - pi); const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny, tv = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx; if (rv < 0) { const k = rv * (rv < -1 ? .68 : .5); p.vx += k * nx; p.vy += k * ny; q.vx -= k * nx; q.vy -= k * ny } p.w += (tv / p.r - p.w) * .03; q.w += (tv / q.r - q.w) * .03 } }
      B.forEach((b) => { b.a -= Math.sin(b.a) * .04; e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy)) }); put(); quiet = e < .35 && !held ? quiet + 1 : 0; raf = live && quiet < 90 ? requestAnimationFrame(tick) : 0 }
    const wake = () => { quiet = 0; if (!raf && live && go) raf = requestAnimationFrame(tick) }
    const grid = () => { let x = 0, y = H, row = 0; B.slice().sort((p, q) => sorted ? p.yr - q.yr : q.r - p.r).forEach((b) => { if (x + b.r * 2 > W) { x = 0; y -= row; row = 0 } b.x = x + b.r; b.y = y - b.r; x += b.r * 2 + 6; row = Math.max(row, b.r * 2 + 6) }); put() }
    const drop = () => { size(); if (still) return grid(); B.forEach((b, i) => { b.x = clamp(((i * 7) % 15 + .5) / 15 * W, b.r, W - b.r); b.y = -b.r - i * 62; b.vx = (Math.random() - .5) * 3; b.vy = 0; b.a = (Math.random() - .5) * 2 }); wake() }
    const confetti = () => { for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.className = 'bit'; c.style.cssText = `left:${Math.random() * 100}%;top:-20px;background:${['#00A6DC', '#EC2F86', '#201E1D', '#1FA35B', '#fff'][i % 5]}`; pit.append(c); c.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - .5) * 240}px,${H + 60}px) rotate(${Math.random() * 1400}deg)` }], { duration: 1600 + Math.random() * 1900, easing: 'cubic-bezier(.3,.1,.7,1)' }).onfinish = () => c.remove() } }
    const open = (b) => { B.forEach((o) => o.el.classList.toggle('sel', o === b)); if (!b.el.classList.contains('seen')) { b.el.classList.add('seen'); seen++ } const h = document.createElement('strong'), w = document.createElement('p'), s = document.createElement('small'); h.textContent = b.it.rank; w.textContent = b.it.what; s.textContent = `${b.it.proj} · ${b.it.year}`; card.style.setProperty('--mc', CARD[b.i % 5]); card.replaceChildren(h, w, s); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); n.textContent = seen === B.length ? 'That’s all fifteen.' : `${seen} of ${B.length} opened`; if (seen === B.length && !pit.dataset.done) { pit.dataset.done = 1; confetti() } }
    B.forEach((b) => { let mx, my, moved, hist = []
      b.el.addEventListener('pointerdown', (e) => { if (e.button) return; moved = 0; mx = e.clientX; my = e.clientY; const r = pit.getBoundingClientRect(); b.ox = b.x - (mx - r.left); b.oy = b.y - (my - r.top); b.tx = b.x; b.ty = b.y; { go = true; hist = []; held = b; b.el.setPointerCapture(e.pointerId); b.el.style.zIndex = 3; wake() } })
      b.el.addEventListener('pointermove', (e) => { if (held !== b) return; moved = Math.max(moved, Math.hypot(e.clientX - mx, e.clientY - my)); const r = pit.getBoundingClientRect(); b.tx = clamp(e.clientX - r.left + b.ox, b.r, W - b.r); b.ty = clamp(e.clientY - r.top + b.oy, b.r, H - b.r); hist.push([performance.now(), b.tx, b.ty]); if (hist.length > 6) hist.shift(); wake() })
      const up = () => { if (held === b) { held = null; const h = hist.filter((q) => performance.now() - q[0] < 120); if (h.length > 1) { const p = h[0], q = h[h.length - 1], k = 7.5 / Math.max(12, q[0] - p[0]); b.vx = (q[1] - p[1]) * k; b.vy = (q[2] - p[2]) * k; b.w = b.vx / 160 } else b.vx = b.vy = 0 } b.el.style.zIndex = '' }; b.el.addEventListener('pointerup', up); b.el.addEventListener('pointercancel', up); b.el.addEventListener('click', (e) => { if (e.detail && moved > 7) return; open(b); if (go) { b.vy -= 5; b.w += .08; wake() } }) })
    $('#pitShake').addEventListener('click', () => { go = true; B.forEach((b) => { b.vx += (Math.random() - .5) * 30; b.vy -= 9 + Math.random() * 11; b.w += (Math.random() - .5) * .3 }); wake() })
    const sb = $('#pitSort'); sb.addEventListener('click', () => { sorted = pit.classList.toggle('sorted'); sb.textContent = sorted ? 'Mix them up' : 'Sort by year'; go = true; B.forEach((b) => { b.vy -= 7 + Math.random() * 5; if (!sorted) b.vx += (Math.random() - .5) * 26 }); wake() })
    size(); near(pit, (v) => { live = v; if (v && !dropped) { dropped = true; drop() } else wake() }); let ww = innerWidth; addEventListener('resize', () => { if (innerWidth === ww) return; ww = innerWidth; size(); go ? wake() : grid() })
  })

  // ---------- clippings spiral around the press links
  run('vortex', (vx) => {
    const C = $$('.vx__c', vx), n = C.length, btn = $('#vxBtn'), big = $('#vxBig'), sec = $('#press'); let W, H, live = false, raf = 0, last = 0, ph = 0, v = 0, spin = !still, drag = null, moved = 0, old = 0
    const M = C.map((el) => { const i = $('img', el); return { el, ar: i.getAttribute('height') / i.getAttribute('width') } })
    const size = () => { W = sec.clientWidth; H = sec.clientHeight; const b = clamp(W * .13, 84, 200); M.forEach((m) => { m.w = m.ar > 1.7 ? b * .72 : m.ar < .6 ? b * 1.3 : b; m.el.style.width = m.w + 'px' }) }
    const put = () => M.forEach((m, i) => { const t = (((i / n + ph) % 1) + 1) % 1, a = t * TAU * 4 + ph * TAU * 1.5, k = 1 - t, r = .2 + k * .44, s = .42 + k * .95, x = Math.cos(a) * r * W * 1.02, y = Math.sin(a) * r * H * 1.08; m.el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(Math.sin(a) * 16).toFixed(1)}deg) scale(${s.toFixed(3)})`; m.el.style.opacity = Math.min(1, k * 7, t * 9).toFixed(2); m.el.style.zIndex = Math.round(k * 100) })
    const tick = (now) => { const dt = Math.min(50, now - last || 16); last = now; if (spin && !drag) ph += dt * .000022; ph += v; v *= .93; put(); raf = live && (spin || drag || Math.abs(v) > 1e-5) ? requestAnimationFrame(tick) : 0 }
    const wake = () => { if (!raf && live) { last = 0; raf = requestAnimationFrame(tick) } }
    const label = () => { btn.textContent = spin ? 'Stop the spin' : 'Spin it' }
    btn.addEventListener('click', () => { spin = !spin; label(); wake() }); label()
    addEventListener('scroll', () => { const d = scrollY - old; old = scrollY; if (live) { v += clamp(d, -120, 120) * .0000045; wake() } }, { passive: true })
    vx.addEventListener('pointerdown', (e) => { if (e.button) return; drag = [e.clientX, e.clientY]; moved = 0; vx.classList.add('held'); wake() })
    addEventListener('pointermove', (e) => { if (!drag) return; const b = sec.getBoundingClientRect(), cx = b.left + W / 2, cy = b.top + H / 2; let d = Math.atan2(e.clientY - cy, e.clientX - cx) - Math.atan2(drag[1] - cy, drag[0] - cx); if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; moved += Math.hypot(e.clientX - drag[0], e.clientY - drag[1]); drag = [e.clientX, e.clientY]; v = v * .5 + d * .012; wake() })
    const up = () => { drag = null; vx.classList.remove('held') }; addEventListener('pointerup', up); addEventListener('pointercancel', up)
    vx.addEventListener('click', (e) => { const c = e.target.closest('.vx__c'); if (!c || moved > 8) return; const i = $('img', big); i.src = 'archive/' + c.dataset.f; i.alt = $('img', c).alt; big.showModal() })
    big.addEventListener('click', (e) => { if (e.target === big || e.target.closest('button')) big.close() })
    size(); put(); near(sec, (x) => { live = x; wake() }); addEventListener('resize', () => { size(); put() })
  })

  // ---------- the trajectory: a paper rocket, flown by scrolling
  run('path', (sec) => {
    const st = $('.fly', sec), cv = $('canvas', st), ctx = cv.getContext('2d'), L = $$('.fly__stops li', sec), rocks = $$('.fly__rock', st), q = $('.fly__q', st), head = $('.fly__head', sec), out = $('.fly__alt', sec), mini = $('.fly__mini', sec), md = $('.fly__dot', mini), hint = $('.fly__hint', sec), N = L.length
    const LAYER = ['Launchpad', 'Rooftops', 'Clouds', 'Above the clouds', 'Thin air', 'Edge of space', 'Orbit', 'Asteroids', 'What’s next?']
    let W, H, d, P = [], len, u = 0, want = 0, live = false, raf = 0, last = 0, time = 0, vel = 0, drag = null, found = 0, phone
    sec.classList.add('flying')
    const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }, mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
    const paper = new Image(); paper.src = 'play/clips/toi-grant-2026-10.webp'; paper.onload = () => wake()
    // each leg goes less sideways and more upwards than the one before
    const size = () => { W = st.clientWidth; H = st.clientHeight; phone = W < 760; d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; P = [[0, 0]]
      for (let i = 0; i < N; i++) { const p = P[i], k = i / (N - 1); P.push(phone ? [p[0] + (i % 2 ? -1 : 1) * W * .05, p[1] + H * mix(.62, .82, k)] : [p[0] + W * mix(.62, .1, Math.sqrt(k)), p[1] + H * mix(.34, 1.02, k)]) }
      len = sec.offsetHeight - H
      const X = P[N][0] || 1, Y = P[N][1], m = (p) => phone ? [22 + p[0] / W * 60, 112 - p[1] / Y * 104] : [10 + p[0] / X * 120, 112 - p[1] / Y * 104]; mini._m = m
      let s = ''; for (let i = 0; i <= 80; i++) { const [a, b] = m(at(i / 80 * N)); s += (i ? 'L' : 'M') + a.toFixed(1) + ' ' + b.toFixed(1) } $('path', mini).setAttribute('d', s) }
    const at = (v) => { v = clamp(v, 0, N); const i = Math.min(N - 1, Math.floor(v)), t = v - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(N, i + 2)]; return [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t)) }
    const SKY = [[0, '#FFB75E', '#FFE7B8'], [1, '#7CC9F0', '#FFE0A8'], [2.4, '#2E9FE0', '#BFE8FF'], [3.6, '#1D62C4', '#8CCBF5'], [4.6, '#152F86', '#4C86DA'], [5.5, '#0C1038', '#3B3F9E'], [6.4, '#07081C', '#1A1650'], [8, '#07081C', '#1B0F38']].map(([a, b, c]) => [a, ...[b, c].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))])
    const sky = (v) => { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < v) i++; const a = SKY[i], b = SKY[i + 1], t = clamp((v - a[0]) / (b[0] - a[0]), 0, 1), g = ctx.createLinearGradient(0, 0, 0, H); [1, 2].forEach((k) => g.addColorStop(k - 1, `rgb(${a[k].map((c, j) => Math.round(mix(c, b[k][j], t)))})`)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
    const cloud = (x, y, s, a) => { ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); [[0, 0, 40], [44, -18, 50], [96, -4, 42], [136, 8, 28], [-34, 10, 26]].forEach(([p, r, z]) => { ctx.moveTo(x + (p + z) * s, y + r * s); ctx.arc(x + p * s, y + r * s, z * s, 0, TAU) }); ctx.moveTo(x - 34 * s, y); ctx.lineTo(x + 136 * s, y); ctx.lineTo(x + 136 * s, y + 36 * s); ctx.lineTo(x - 34 * s, y + 36 * s); ctx.fill(); ctx.globalAlpha = 1 }
    const town = (cx, cy) => { [[.35, '#E8895A', 150, 7], [.65, '#A8434B', 105, 21], [1, '#3B2233', 62, 43]].forEach(([k, col, h, sd], n) => { const base = H * .5 + cy * k + (phone ? 215 : 250) - n * 6; if (base - 320 > H) return; ctx.fillStyle = col; const w = [92, 76, 64][n], o = -cx * k * .5, a = Math.floor(-o / w) - 1
      for (let i = a; i < a + W / w + 3; i++) { const x = o + i * w, z = h * (.6 + rnd(i * 3 + sd) * .8), r = rnd(i + sd * 9); ctx.fillRect(x, base - z, w + 1, z + H)
        if (n === 0 && r > .8) { ctx.beginPath(); ctx.moveTo(x + 16, base - z); ctx.lineTo(x + 24, base - z - 110); ctx.lineTo(x + 42, base - z - 110); ctx.lineTo(x + 52, base - z); ctx.fill() }
        if (n && r < .32) { ctx.fillRect(x + 16, base - z - 22, 26, 17); ctx.fillRect(x + 19, base - z - 6, 4, 8); ctx.fillRect(x + 35, base - z - 6, 4, 8) } else if (n && r > .74) { ctx.fillRect(x + 28, base - z - 34, 2.5, 34); ctx.fillRect(x + 18, base - z - 32, 22, 2.5); ctx.fillRect(x + 21, base - z - 24, 16, 2.5) }
        if (n === 2) { ctx.fillStyle = '#FFD24A'; for (let j = 0; j < 4; j++) if (rnd(i * 11 + j * 5) > .45) ctx.fillRect(x + 12 + (j % 2) * 24, base - z + 14 + (j >> 1) * 22, 10, 12); ctx.fillStyle = col } } }) }
    const rocket = (x, y, ang, s, fire) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s)
      if (fire > .02) { const f = (still ? 1 : .86 + Math.sin(time * .045) * .1 + Math.sin(time * .021) * .06) * fire; [['#EC2F86', 15, 88], ['#FFD400', 10, 58], ['#fff', 5, 30]].forEach(([c, w, l]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, 42); ctx.quadraticCurveTo(-w * .9, 42 + l * f * .55, 0, 42 + l * f); ctx.quadraticCurveTo(w * .9, 42 + l * f * .55, w, 42); ctx.fill() }) }
      const face = (pts, shade, ox) => { ctx.save(); ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.closePath(); ctx.fillStyle = '#F6F0E2'; ctx.fill(); ctx.clip(); if (paper.complete && paper.naturalWidth) ctx.drawImage(paper, ox, 0, 170, 179, -46, -62, 100, 112); ctx.fillStyle = shade; ctx.fillRect(-60, -70, 120, 130); ctx.restore(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#201E1D'; ctx.lineJoin = 'round'; ctx.stroke() }
      face([[-15, 12], [-44, 50], [-13, 40]], 'rgba(214,0,108,.72)', 0); face([[15, 12], [44, 50], [13, 40]], 'rgba(150,0,80,.82)', 0)
      face([[0, -64], [-19, -18], [-14, 42], [0, 48]], 'rgba(255,255,255,.12)', 0); face([[0, -64], [19, -18], [14, 42], [0, 48]], 'rgba(60,40,30,.3)', 120)
      face([[0, -64], [-19, -18], [0, -24]], 'rgba(0,136,176,.72)', 0); face([[0, -64], [19, -18], [0, -24]], 'rgba(0,80,110,.85)', 0)
      ctx.beginPath(); ctx.arc(0, -2, 8, 0, TAU); ctx.fillStyle = '#FFD400'; ctx.fill(); ctx.stroke(); ctx.restore() }
    const draw = () => {
      const c = at(u), ax = W * (phone ? .16 : .36), ay = H * (phone ? .42 : .5), sx = (p) => ax + p[0] - c[0], sy = (p) => ay - (p[1] - c[1])
      ctx.setTransform(d, 0, 0, d, 0, 0); sky(u)
      const star = smooth(4.2, 5.8, u); if (star) for (let i = 0; i < 150; i++) { const k = .06 + rnd(i) * .16, y = (((rnd(i + 200) * H * 1.2 + c[1] * k) % (H * 1.2)) + H * 1.2) % (H * 1.2), x = (((rnd(i + 400) * W - c[0] * k) % W) + W) % W; ctx.globalAlpha = star * (.35 + rnd(i + 600) * .65) * (still ? 1 : .8 + Math.sin(time * .002 + i) * .2); ctx.fillStyle = ['#fff', '#fff', '#8FE3FF', '#FFE27A', '#FF9CC8'][i % 5]; const z = 1 + rnd(i + 800) * 2; ctx.fillRect(x, y, z, z) } ctx.globalAlpha = 1
      if (u < 2.6) { const y = H * .3 + c[1] * .16; ctx.fillStyle = '#FFF3C4'; ctx.globalAlpha = 1 - smooth(1.8, 2.6, u); ctx.beginPath(); ctx.arc(W * .8, y, phone ? 38 : 62, 0, TAU); ctx.fill(); ctx.globalAlpha = 1 }
      if (u > 5) { const y = -H * .25 + (c[1] - P[5][1]) * .22; ctx.fillStyle = '#EDE6D6'; ctx.beginPath(); ctx.arc(W * .86, y, phone ? 34 : 60, 0, TAU); ctx.fill(); ctx.fillStyle = '#CFC6B4'; [[-20, -14, 12], [16, 10, 16], [-10, 26, 8]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(W * .86 + a * (phone ? .55 : 1), y + b * (phone ? .55 : 1), r * (phone ? .55 : 1), 0, TAU); ctx.fill() }) }
      if (u > 4.3) { const R = Math.max(W, H) * 1.5, rise = smooth(4.3, 5.4, u) - smooth(6.4, 7.6, u) * 1.3, y = H + R - rise * H * .24; ctx.fillStyle = 'rgba(120,215,255,.35)'; ctx.beginPath(); ctx.arc(W / 2, y, R + 14, 0, TAU); ctx.fill(); ctx.fillStyle = '#1279C9'; ctx.beginPath(); ctx.arc(W / 2, y, R, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#3BA55C'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(W * (i / 6), y - R + 60 + rnd(i) * 90, (90 + rnd(i + 9) * 90) * (phone ? .3 : 1), (24 + rnd(i + 5) * 26) * (phone ? .5 : 1), .2, 0, TAU); ctx.fill() } ctx.restore() }
      for (let i = 0; i < 26; i++) { const k = .55 + rnd(i + 50) * .75, wy = mix(P[1][1] * .7, P[4][1], rnd(i + 70)), y = ay - (wy - c[1]) * k, x = ((rnd(i + 90) * (W + 500) - c[0] * k * .5 + (still ? 0 : time * .006 * k)) % (W + 500) + W + 500) % (W + 500) - 250; if (y > -90 && y < H + 90) cloud(x, y, k * (phone ? .6 : 1), .5 + k * .3) }
      town(c[0], c[1])
      ctx.lineCap = 'round'; const line = (a, b, col, w, dash, ox) => { ctx.setLineDash(dash); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); let f = 0; for (let v = Math.max(a, u - 2.5); v <= Math.min(b, u + 2.5) + .001; v += .04) { const p = at(Math.min(v, b)); ctx[f++ ? 'lineTo' : 'moveTo'](sx(p) + ox, sy(p) + ox) } ctx.stroke(); ctx.setLineDash([]) }
      line(0, N - 1, 'rgba(255,255,255,.75)', 3, [2, 12], 0); line(N - 1, N, '#FFD400', 4, [2, 14], 0)
      if (u > .01) { line(0, u, '#0088B0', 6, [], -4); line(0, u, '#D6006C', 6, [], 4); line(0, u, '#FFD400', 6, [], 0) }
      for (let i = 0; i < N; i++) { const x = sx(P[i]), y = sy(P[i]); if (y < -40 || y > H + 40) continue; ctx.fillStyle = u >= i - .02 ? '#FFD400' : '#fff'; ctx.strokeStyle = '#201E1D'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill(); ctx.stroke() }
      const p1 = at(u - .03), p2 = at(u + .03), boost = smooth(4.95, 5.15, u) * (1 - smooth(5.7, 6, u)), ang = u < .05 ? mix(0, Math.atan2(p2[0] - p1[0], p2[1] - p1[1]), u / .05) : Math.atan2(p2[0] - p1[0], p2[1] - p1[1]), sh = still ? 0 : boost * 2.4
      if (u > 5.02 && u < 6.2) { const f = u - 5.02, b = at(5.02), x = sx(b) - f * 60, y = sy(b) + f * 40; ctx.save(); ctx.translate(x, y); ctx.rotate(f * 5); ctx.fillStyle = '#D6006C'; ctx.strokeStyle = '#201E1D'; ctx.lineWidth = 2; ctx.fillRect(-13, -20, 26, 40); ctx.strokeRect(-13, -20, 26, 40); ctx.restore() }
      rocket(ax + Math.sin(time * .09) * sh, ay + Math.cos(time * .11) * sh, ang, phone ? .78 : 1.15, u < .02 ? 0 : clamp(.45 + Math.abs(vel) * 260, 0, 1.1) + boost * 1.3)
      L.forEach((li, i) => { const o = 1 - smooth(.4, .58, Math.abs(u - i)), x = phone ? W * .3 : sx(P[i]) + 76, y = sy(P[i]) + (phone ? -70 : i < 2 ? 26 : -40); li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; li.style.opacity = o.toFixed(2); li.style.visibility = o > .02 ? 'visible' : 'hidden' })
      rocks.forEach((r, i) => { const w = (phone ? [[.62, 1.1], [.9, .47], [.5, .36], [.95, .98], [.8, .28]] : [[.6, .62], [.8, .34], [.55, .16], [.86, .82], [.7, -.06]])[i], b = at(7.45), x = (phone ? .24 + w[0] * .62 : w[0]) * W, y = H * w[1] + (c[1] - b[1]) * .8; r.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; r.style.visibility = u > 6.3 && y > -120 && y < H + 60 ? 'visible' : 'hidden' })
      const e = P[N]; q.style.transform = `translate(${sx(e).toFixed(1)}px,${sy(e).toFixed(1)}px) translate(-50%,-165%)`; q.style.visibility = u > 6.9 ? 'visible' : 'hidden'
      head.style.opacity = (1 - smooth(.25, .6, u)).toFixed(2); hint.style.opacity = (1 - smooth(.05, .3, u)).toFixed(2)
      const m = mini._m(c); md.setAttribute('cx', m[0]); md.setAttribute('cy', m[1]); out.textContent = LAYER[Math.round(u)]
    }
    const tick = (now) => { const dt = Math.min(50, now - last || 16); last = now; time += dt; want = clamp(-sec.getBoundingClientRect().top / len, 0, 1) * N; const o = u; u += (want - u) * (still ? 1 : 1 - Math.pow(.0001, dt / 1000 * 1.1)); if (Math.abs(want - u) < .0005) u = want; vel = (u - o) / dt; draw(); raf = live && (!still || u !== o) ? requestAnimationFrame(tick) : 0 }
    const wake = () => { if (!raf && live) { last = 0; raf = requestAnimationFrame(tick) } }
    const go = (v) => scrollTo({ top: scrollY + sec.getBoundingClientRect().top + clamp(v, 0, N) / N * len, behavior: 'instant' })
    // drag the rocket along its path, or the dot on the small map
    const mv = (e) => { const b = mini.getBoundingClientRect(), y = (e.clientY - b.top) / b.height * 120, x = (e.clientX - b.left) / b.width * 140; let best = 0, bd = 1e9; for (let i = 0; i <= 160; i++) { const m = mini._m(at(i / 160 * N)), D = (m[0] - x) ** 2 + (m[1] - y) ** 2; if (D < bd) { bd = D; best = i / 160 * N } } go(best) }
    mini.addEventListener('pointerdown', (e) => { e.preventDefault(); mini.setPointerCapture(e.pointerId); mv(e); mini.onpointermove = mv }); ['pointerup', 'pointercancel'].forEach((t) => mini.addEventListener(t, () => { mini.onpointermove = null }))
    const grip = $('.fly__grip', st); grip.addEventListener('pointerdown', (e) => { e.preventDefault(); grip.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY, want] })
    grip.addEventListener('pointermove', (e) => { if (!drag) return; const a = at(drag[2] - .05), b = at(drag[2] + .05), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = ((e.clientX - drag[0]) * (b[0] - a[0]) - (e.clientY - drag[1]) * (b[1] - a[1])) / l; drag = [e.clientX, e.clientY, clamp(drag[2] + m * 2 * .1 / l, 0, N)]; go(drag[2]) })
    ;['pointerup', 'pointercancel'].forEach((t) => grip.addEventListener(t, () => { drag = null }))
    grip.addEventListener('keydown', (e) => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(Math.round(want) + k) } })
    const msg = $('.fly__found', sec); rocks.forEach((r) => r.addEventListener('click', () => { if (r.classList.contains('hit')) return; r.classList.add('hit'); r.setAttribute('aria-label', 'Found'); found++; msg.textContent = found < rocks.length ? `${found} of ${rocks.length} found` : 'All five found. The real ones are much harder to spot.' }))
    q.addEventListener('click', () => { $('#postcard').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => $('#pcMsg').focus({ preventScroll: true }), still ? 0 : 900) })
    size(); draw(); near(sec, (v) => { live = v; wake() }); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { size(); wake() })
  })

  // ---------- postcard
  run('postcard', (f) => {
    const q = $('.qm', f), m = $('textarea', f); m.addEventListener('input', () => { q.textContent = m.value.trim().length > 12 ? '!' : '?' })
    f.addEventListener('submit', (e) => { e.preventDefault(); const who = $('input', f).value.trim(), body = m.value.trim() + (who ? `\n\n${who}` : ''), go = () => { location.href = `mailto:akshat.innovate@gmail.com?subject=${encodeURIComponent('A postcard' + (who ? ' from ' + who : ' from your website'))}&body=${encodeURIComponent(body)}` }
      f.classList.add('stamped'); if (still) return go(); setTimeout(() => f.classList.add('gone'), 520); setTimeout(() => { go(); setTimeout(() => f.classList.remove('gone', 'stamped'), 900) }, 1150) })
  })
})()
