/* The clippings desk. It draws itself from ACHIEVEMENTS and ENTRIES in archive.html. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches
  const desk = $('#desk'), q = $('#q'), lens = $('.lens'), cap = $('.lens__cap'), glass = $('i', lens), dlg = $('#read'), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  document.documentElement.classList.add('js')
  const date = (d) => { if (!d) return 'Date to confirm'; const p = d.split('-'); return p[2] ? `${+p[2]} ${M[p[1] - 1]} ${p[0]}` : p[1] ? `${M[p[1] - 1]} ${p[0]}` : d }
  const rnd = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5; return x - Math.floor(x) }, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e }
  const story = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a])), short = (a) => a.name.split(' · ')[0], paper = (e) => /certificate|letter/.test(e.img || '') ? 'Certificates and letters' : e.paper.replace(/\s*\((online|social post)\)/i, '').trim()
  const thumb = (e) => 'play/clips/' + e.img.split('/').pop().replace(/\.\w+$/, '.webp')
  const pic = (e, eager) => { const i = el('img'); i.alt = ''; i.decoding = 'async'; if (!eager) i.loading = 'lazy'; i.onerror = () => { i.onerror = null; i.src = e.img }; i.src = thumb(e); return i }
  const C = ENTRIES.map((e, i) => { const b = el('button', 'clip'); b.type = 'button'; b.setAttribute('aria-label', `${e.paper}, ${date(e.date)}: ${e.title}`); const c = { e, b, i, ar: 1.27, x: 0, y: 0, r: 0, z: 1, w: 100, h: 127, on: true, text: `${e.paper} ${e.title} ${e.orig || ''} ${date(e.date)} ${e.date} ${story[e.ach] ? story[e.ach].name : ''}`.toLowerCase() }
    if (e.img) { const m = pic(e, true); m.onload = () => { const a = m.naturalHeight / m.naturalWidth; if (Math.abs(a - c.ar) > .01) { c.ar = a; soon() } }; b.append(m) } else { const n = el('span', 'clip__no', e.title); n.prepend(el('b', '', e.paper)); b.append(n) }; desk.append(b); return c })
  let W, H, mode = 'pile', labs = [], top = 60, tm = 0, glassOn = mouse
  const soon = () => { clearTimeout(tm); tm = setTimeout(() => arrange(false), 60) }
  // every clipping fits inside a box this wide
  const fit = (c, w) => { const k = c.ar > 1.27 ? 1.27 / c.ar : 1; c.w = w * k; c.h = c.w * c.ar }
  const lab = (x, y, w, t, n, mid) => { const l = el('div', 'lab' + (mid ? ' mid' : ''), t); l.append(el('b', '', n)); l.style.cssText = `max-width:${w}px;${mid ? `width:${w}px;` : ''}transform:translate(${x}px,${y}px)`; desk.append(l); labs.push(l) }
  const groups = (key, order) => { const g = new Map(); C.filter((c) => c.on).forEach((c) => { const k = key(c.e); g.has(k) ? g.get(k).push(c) : g.set(k, [c]) }); return [...g].sort(order) }
  const barH = () => (getComputedStyle($('.bar')).position === 'sticky' ? $('.bar').offsetHeight : 0)
  const L = {
    pile(on, top0) { const vh = Math.max(560, innerHeight - barH()), n = on.length, m = W < 700 ? 10 : 40; let w = clamp(W / 8.2, 88, 190), cols = Math.max(1, Math.floor((W - m * 2) / (w * .82))), rows = Math.ceil(n / cols), rh = Math.min(w * 1.12, Math.max(w * .72, (vh - top0 - w * 1.3) / Math.max(1, rows - 1))); const sx = (W - m * 2 - w) / Math.max(1, cols - 1)
      on.map((c) => [rnd(c.i + 5), c]).sort((a, b) => a[0] - b[0]).forEach(([, c], i) => { fit(c, w); const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, off = (cols - inRow) * sx / 2; c.x = clamp(m + off + (i % cols) * sx + (rnd(i) - .5) * w * .3, 4, W - c.w - 4); c.y = top0 + 22 + r * rh + (rnd(i + 90) - .5) * w * .28; c.r = (rnd(i + 40) - .5) * 26; c.z = 1 + Math.floor(rnd(i + 70) * 60) }); return Math.max(vh, top0 + 60 + (rows - 1) * rh + w * 1.4) },
    // a bar chart made of the clippings themselves
    date(on, top0) { const g = groups((e) => (e.date || '').slice(0, 7) || '?', (a, b) => (a[0] === '?') - (b[0] === '?') || a[0].localeCompare(b[0])), name = (k) => k === '?' ? 'No date' : k.length < 7 ? k : `${M[k.slice(5) - 1]} ${k.slice(0, 4)}`; g.forEach(([, a]) => a.sort((x, y) => x.e.date.localeCompare(y.e.date)))
      if (W < 760) { let y = top0 + 24; const w = 82; g.forEach(([k, a]) => { lab(12, y, W - 24, name(k), a.length); y += 42; const per = Math.max(1, Math.floor((W - 24 - w) / 46) + 1); a.forEach((c, i) => { fit(c, w); c.x = 12 + (i % per) * 46; c.y = y + Math.floor(i / per) * 74; c.r = 0; c.z = i + 1 }); y += Math.floor((a.length - 1) / per) * 74 + w * 1.27 + 24 }); return y + 10 }
      const m = 34, cw = (W - m * 2) / g.length, w = Math.min(cw - 12, 168), h0 = w * 1.27, big = Math.max(1, ...g.map((x) => x[1].length)), vh = Math.max(620, innerHeight - barH()), step = clamp((vh - top0 - h0 - 130) / Math.max(1, big - 1), 13, 74), hh = Math.max(vh, top0 + h0 + 130 + step * (big - 1)), base = hh - 84
      g.forEach(([k, a], j) => { const x = m + j * cw + (cw - w) / 2; lab(m + j * cw + 4, base + 12, cw - 8, name(k), a.length, true); a.forEach((c, i) => { fit(c, w); c.x = x + (w - c.w) / 2; c.y = i ? Math.min(a[i - 1].y - step, base - c.h) : base - c.h; c.r = (rnd(c.i) - .5) * 1.6; c.z = a.length - i + 1 }) }); return hh },
    group(on, top0, g) { const m = W < 700 ? 10 : 34, cols = Math.max(1, Math.floor((W - m * 2) / 350)), cw = (W - m * 2) / cols, w = Math.min(126, cw * .3), ys = Array(cols).fill(top0 + 26), sx = w * .66, per = Math.max(1, Math.floor((cw - 26 - w) / sx) + 1); g.forEach(([k, a]) => { const j = ys.indexOf(Math.min(...ys)), x = m + j * cw, y = ys[j]; lab(x, y, cw - 26, k, a.length); a.forEach((c, i) => { fit(c, w); c.x = x + (i % per) * sx; c.y = y + 46 + Math.floor(i / per) * w * .92; c.r = (rnd(c.i + 3) - .5) * 7; c.z = i + 1 }); ys[j] = y + 46 + Math.floor((a.length - 1) / per) * w * .92 + w * 1.27 + 34 }); return Math.max(innerHeight * .7, ...ys) + 20 },
    story(on, t) { const o = ACHIEVEMENTS.map(short); return L.group(on, t, groups((e) => story[e.ach] ? short(story[e.ach]) : 'Other', (a, b) => o.indexOf(a[0]) - o.indexOf(b[0]))) },
    paper(on, t) { return L.group(on, t, groups(paper, (a, b) => /confirm/i.test(a[0]) - /confirm/i.test(b[0]) || b[1].length - a[1].length || a[0].localeCompare(b[0]))) }
  }
  const put = (c, extra = '') => { c.b.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.r.toFixed(2)}deg)${extra}` }
  const arrange = (move, wave) => { W = desk.clientWidth; labs.forEach((l) => l.remove()); labs = []; const on = C.filter((c) => c.on); H = on.length ? L[mode](on, 118) : 520; desk.style.height = H + 'px'; $('.none', desk).hidden = !!on.length
    C.forEach((c, i) => { c.b.classList.toggle('go', !!move); c.b.style.setProperty('--w', wave ? `${i * .032}s` : `${rnd(i) * .16}s`); c.b.style.setProperty('--d', '.85s'); c.b.classList.toggle('out', !c.on); if (c.on) { c.b.style.width = c.w + 'px'; c.b.style.height = c.h + 'px'; c.b.style.zIndex = c.z; put(c) } }); look(null) }
  // the press: everything starts under the rollers and is thrown out one by one
  let stop = 0
  const print = () => { mode = 'pile'; press(); W = desk.clientWidth; arrange(false); C.forEach((c) => { c.b.style.transform = `translate(${W * .12 + rnd(c.i + 8) * W * .7}px,-190px) rotate(${(rnd(c.i) - .5) * 8}deg)` }); desk.offsetHeight; desk.classList.add('run'); arrange(true, true); clearTimeout(stop); stop = setTimeout(() => desk.classList.remove('run'), C.length * 32 + 500) }
  const press = () => $$('[data-sort]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sort === mode))
  $$('[data-sort]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.sort; press(); arrange(true); const t = desk.getBoundingClientRect().top; if (t < -40 || t > innerHeight * .5) scrollTo({ top: scrollY + t - barH(), behavior: still ? 'auto' : 'smooth' }) }))
  $('#again').addEventListener('click', print)
  const count = () => { const n = C.filter((c) => c.on).length; $('#count').textContent = n === C.length ? `${n} items` : `${n} of ${C.length}` }
  q.addEventListener('input', () => { const w = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); C.forEach((c) => { c.on = w.every((x) => c.text.includes(x)) }); count(); arrange(true); list() })

  // pick up, throw, open
  let held = null, front = 100
  desk.addEventListener('pointerdown', (e) => { const b = e.target.closest('.clip'); if (!b || e.button || e.pointerType === 'touch') return; e.preventDefault(); const c = C.find((k) => k.b === b); held = { c, x: e.clientX, y: e.clientY, ox: c.x, oy: c.y, m: 0, h: [] }; b.setPointerCapture(e.pointerId); b.style.zIndex = ++front; b.focus({ preventScroll: true }) })
  desk.addEventListener('pointermove', (e) => { if (!held) return see(e); const d = held, dx = e.clientX - d.x, dy = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(dx, dy)); if (d.m < 6) return; look(null); d.c.b.classList.remove('go'); d.c.b.classList.add('held'); d.c.x = d.ox + dx; d.c.y = d.oy + dy; d.h.push([performance.now(), e.clientX, e.clientY]); if (d.h.length > 6) d.h.shift(); put(d.c, ' scale(1.08)') })
  const up = () => { if (!held) return; const { c, h, m } = held; held = null; c.b.classList.remove('held'); if (m < 6) return; c.moved = performance.now(); const a = h[0], z = h[h.length - 1], dt = Math.max(16, z[0] - a[0]), fresh = performance.now() - z[0] < 90, vx = fresh ? (z[1] - a[1]) / dt : 0, vy = fresh ? (z[2] - a[2]) / dt : 0; c.x = clamp(c.x + vx * 260, -c.w * .3, W - c.w * .7); c.y = clamp(c.y + vy * 260, 100, H - c.h * .6); c.r += clamp(vx * 14, -40, 40); c.b.classList.add('go'); c.b.style.setProperty('--w', '0s'); c.b.style.setProperty('--d', '.7s'); put(c) }
  desk.addEventListener('pointerup', up); desk.addEventListener('pointercancel', up)
  desk.addEventListener('click', (e) => { const b = e.target.closest('.clip'); if (!b) return; const c = C.find((k) => k.b === b); if (c.moved && performance.now() - c.moved < 250) return; open(c) })

  // the magnifying glass shows the full scan under the cursor
  let lc = null, wait = 0
  const look = (c) => { if (!c) { lens.classList.remove('on'); cap.classList.remove('on'); lc = null; clearTimeout(wait) } }
  const see = (e) => { if (!glassOn) return; const b = e.target.closest && e.target.closest('.clip'); if (!b) return look(null); const c = C.find((k) => k.b === b); if (!c.e.img) return look(null)
    const s = desk.getBoundingClientRect(), a = -c.r * Math.PI / 180, dx = e.clientX - s.left - c.x - c.w / 2, dy = e.clientY - s.top - c.y - c.h / 2, u = (dx * Math.cos(a) - dy * Math.sin(a)) / (c.w - 8) + .5, v = (dx * Math.sin(a) + dy * Math.cos(a)) / (c.h - 8) + .5
    if (lc !== c) { lc = c; glass.style.backgroundImage = `url("${thumb(c.e)}")`; cap.replaceChildren(el('b', '', c.e.paper), c.e.title); clearTimeout(wait); wait = setTimeout(() => { const f = new Image(); f.onload = () => { if (lc === c) glass.style.backgroundImage = `url("${c.e.img}")` }; f.src = c.e.img }, 120) }
    const zw = c.w * 5, zh = zw * c.ar; glass.style.backgroundSize = `${zw}px ${zh}px`; glass.style.backgroundPosition = `${(116 - clamp(u, 0, 1) * zw).toFixed(1)}px ${(116 - clamp(v, 0, 1) * zh).toFixed(1)}px`; glass.style.transform = `rotate(${c.r}deg)`
    const px = clamp(e.clientX, 150, innerWidth - 150), low = e.clientY > innerHeight - 230; lens.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cap.style.transform = `translate(${px}px,${low ? e.clientY - 350 : e.clientY}px)`; lens.classList.add('on'); cap.classList.add('on') }
  desk.addEventListener('pointerleave', () => look(null)); addEventListener('scroll', () => look(null), { passive: true })
  const gb = $('#glass'); if (!mouse) gb.remove(); else { const f = () => { gb.setAttribute('aria-pressed', glassOn) }; f(); gb.addEventListener('click', () => { glassOn = !glassOn; f(); look(null) }) }

  // reading one clipping
  let at = null
  const order = () => C.filter((c) => c.on).sort((a, b) => (b.e.date || '').localeCompare(a.e.date || ''))
  const open = (c) => { look(null); at = c; const e = c.e, s = story[e.ach], box = $('.read__pic', dlg), t = $('.read__body', dlg); box.classList.remove('big'); box.replaceChildren()
    if (e.img) { const i = el('img'); i.alt = `${e.paper}: ${e.title}`; i.src = e.img; i.onload = () => box.style.setProperty('--n', Math.max(i.naturalWidth, box.clientWidth * 1.7) + 'px'); i.onclick = (v) => { const r = i.getBoundingClientRect(), fx = (v.clientX - r.left) / r.width, fy = (v.clientY - r.top) / r.height; if (box.classList.toggle('big')) { box.scrollLeft = i.offsetWidth * fx - box.clientWidth / 2; box.scrollTop = i.offsetHeight * fy - box.clientHeight / 2 } }; box.append(i) } else box.append(el('p', 'read__none', 'No scan yet. You can read this one online.'))
    t.replaceChildren(el('p', 'read__paper', e.paper), el('h2', '', e.title)); if (e.orig) { const o = el('p', 'read__orig', e.orig); o.lang = 'hi'; t.append(o) } t.append(el('p', '', date(e.date) + (e.page ? `, page ${e.page}` : '') + (e.img ? `. ${mouse ? 'Click' : 'Tap'} the scan to zoom in.` : '')))
    if (e.url) { const a = el('a', 'read__go', 'Read it online'); a.href = e.url; a.target = '_blank'; a.rel = 'noopener'; t.append(a) }
    if (s) { const d = el('div', 'read__story'), same = C.filter((k) => k.e.ach === e.ach && k.e.img); d.append(el('h3', '', s.name), el('p', '', s.note)); if (same.length > 1) { const r = el('div', 'read__same'); same.forEach((k) => { const b = el('button', k === c ? 'now' : ''); b.type = 'button'; b.setAttribute('aria-label', `${k.e.paper}: ${k.e.title}`); b.append(pic(k.e)); b.onclick = () => open(k); r.append(b) }); d.append(r) } t.append(d) }
    $('.read__txt', dlg).scrollTop = 0; if (!dlg.open) { dlg.showModal(); dlg.focus(); document.documentElement.style.overflow = 'hidden' } }
  const step = (d) => { const o = order(); if (o.length) open(o[(o.indexOf(at) + d + o.length) % o.length]) }
  $('#prev').addEventListener('click', () => step(-1)); $('#next').addEventListener('click', () => step(1)); $('#shut').addEventListener('click', () => dlg.close())
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() }); dlg.addEventListener('close', () => { document.documentElement.style.overflow = '' }); dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) })

  // the written list under the desk
  const list = () => { const out = $('#out'); out.replaceChildren(); ACHIEVEMENTS.forEach((a) => { const on = C.filter((c) => c.on && c.e.ach === a.id).sort((x, y) => (y.e.date || '').localeCompare(x.e.date || '')); if (!on.length) return; const s = el('section'), h = el('div'), u = el('ul'); h.append(el('h3', '', a.name), el('p', '', a.note)); on.forEach((c) => { const l = el('li'), b = el('button', '', c.e.title); b.type = 'button'; b.onclick = () => open(c); l.append(b, el('br'), el('span', '', `${c.e.paper}, ${date(c.e.date)}${c.e.page ? `, page ${c.e.page}` : ''} `)); if (c.e.url) { const k = el('a', '', 'Read it online'); k.href = c.e.url; k.target = '_blank'; k.rel = 'noopener'; l.append(k) } u.append(l) }); s.append(h, u); out.append(s) }) }
  count(); list(); press(); if (still) arrange(false); else print()
  let ww = innerWidth; addEventListener('resize', () => { if (innerWidth !== ww) { ww = innerWidth; arrange(false) } })
})()
