const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const Y0 = 190, PITCH = 206, H = 100, OFF = 20
const MAC = {'\\b':'\\beta','\\bh':'\\hat{\\beta}','\\e':'\\varepsilon','\\tp':'^{\\top}','\\N':'\\mathcal{N}','\\pto':'\\xrightarrow{\\;p\\;}','\\dto':'\\xrightarrow{\\;d\\;}'}
const tex = (t, d) => katex.renderToString(t, { displayMode: d, macros: { ...MAC }, output: 'html', throwOnError: false })
const title = id => N[id] ? N[id].t : Q[id] ? '2025 ' + id : id
const no = id => SKIP.has(id) ? '<i class="no">不考</i>' : '', off = (...ids) => ids.some(i => SKIP.has(i)) ? ' off' : ''
// 內文格式：$$ $$、$ $、**粗體**、[[ID|文字]]
function fmt (s) {
  const keep = []
  const put = h => { keep.push(h); return '\u0001' + (keep.length - 1) + '\u0002' }
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => put(`<div class="math">${tex(t, true)}</div>`))
       .replace(/([（(「]?)\$([^$]+?)\$([，。、：；？！）)」]*)/g, (_, a, t, b) => a || b ? put(`<span class="nb">${a}${tex(t, false)}${b}</span>`) : put(tex(t, false)))
       .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
       .replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<a href="#${a}">${b || title(a)}</a>${no(a)}`)
  while (/\u0001/.test(s)) s = s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i])
  return s
}
const world = $('#world'), view = $('#view'), body = document.body
const pos = id => { const n = N[id]; return { x: CH[n.c].x + OFF + n.x, y: Y0 + n.r * PITCH, w: n.w } }
let ok = NB.known()

/* ── 畫圖 ── */
function rounded (p, r = 16) {
  let d = `M${p[0]}`
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], len = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1])
    const k = Math.min(r, len(a, b) / 2, len(b, c) / 2), to = (u, v) => { const l = len(u, v) || 1; return [u[0] + (v[0] - u[0]) * k / l, u[1] + (v[1] - u[1]) * k / l] }
    d += `L${to(b, a)}Q${b} ${to(b, c)}`
  }
  return d + `L${p[p.length - 1]}`
}
function build () {
  let h = '', svg = '<defs>'
  for (const c in CH) svg += `<marker id="a-${c}" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="17" markerHeight="17" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--${c})" stroke="none"/></marker>`
  svg += '<marker id="a-off" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="17" markerHeight="17" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--off)" stroke="none"/></marker></defs>'
  for (const c in CH) {
    h += `<div class="zone ${c}" style="left:${CH[c].x + 10}px"></div><a class="head ${c}" href="#${c}" style="left:${CH[c].x + 10}px"><b>${CH[c].n}　${CH[c].t}</b><span>${fmt(CH[c].q)}</span></a>`
  }
  for (const [a, b, why, o] of X) {
    if (!o) continue // 其餘關聯寫在右側說明，不畫線
    const A = pos(a), B = pos(b), right = B.x > A.x, gx = CH[right ? N[b].c : N[a].c].x - 20 + o.lane // 走章與章之間的空白
    const ty = B.y + (o.ty || H / 2), end = [B.x - (right ? 1 : -1) * (B.w / 2 + 4), ty], sy = A.y + (o.ty || H / 2)
    const st = o.drop ? [[A.x - 60, A.y + H + 2], [A.x - 60, A.y + H + 56], [gx, A.y + H + 56]] : [[A.x + (right ? 1 : -1) * A.w / 2, sy], [gx, sy]]
    const d = rounded([...st, [gx, ty], end].filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 1))
    h += `<a class="lab br${off(a, b)}" href="#${a}" data-a="${a}" data-b="${b}" style="left:${CH[N[b].c].x + OFF + o.lx}px;top:${ty}px">${fmt(o.t)}${no(a)}</a>`
    svg += `<g class="x${off(a, b)}" data-a="${a}" data-b="${b}"><path d="${d}"/></g>`
  }
  for (const [a, b, o] of E) {
    const A = pos(a), B = pos(b), c = N[a].c; let p, lx, ly, lw, cls = ''
    if (o.h) {
      const y = A.y + H / 2; p = [[A.x + A.w / 2 + 3, y], [B.x - B.w / 2 - 3, y]]
      lx = (p[0][0] + p[1][0]) / 2; ly = y - 7; lw = Math.min(p[1][0] - p[0][0] - 6, 330); cls = ' h'
    } else if (o.up) {
      p = [[A.x + A.w / 2 + 3, A.y + H / 2], [B.x, A.y + H / 2], [B.x, B.y + H + 4]]; lx = B.x; ly = B.y + H + 62; lw = 210
    } else {
      const bus = A.y + H + 22; p = A.x === B.x ? [[A.x, A.y + H + 1], [B.x, B.y - 4]] : [[A.x, A.y + H + 1], [A.x, bus], [B.x, bus], [B.x, B.y - 4]]
      lx = B.x; ly = A.x === B.x ? (A.y + H + B.y) / 2 - 4 : (bus + B.y) / 2 - 5; lw = Math.min(B.w + 14, 300)
    }
    const id = a + '>' + b
    svg += `<g class="e ${c}${off(a, b)}" data-id="${id}" data-a="${a}" data-b="${b}"><path d="${rounded(p)}" marker-end="url(#a-${off(a, b) ? 'off' : c})" ${o.both ? `marker-start="url(#a-${c})"` : ''}/></g>`
    if (o.q) h += `<a class="lab ${c}${cls}${off(a, b)}" href="#${id}" data-id="${id}" data-a="${a}" data-b="${b}" style="left:${lx}px;top:${ly}px;width:max-content;max-width:${lw}px"><span class="s">${fmt(o.s)}</span><span class="q">${fmt(o.q)}</span></a>`
  }
  for (const id in N) {
    const n = N[id], P = pos(id)
    h += `<a class="node ${n.c}${/^(MOM|TS0|POOL)$/.test(id) ? ' root' : ''}${n.k ? ' ' + n.k : ''}${ok.has(id) ? ' ok' : ''}${off(id)}" id="n-${id}" href="#${id}" style="left:${P.x}px;top:${P.y}px;width:${P.w}px"><span class="t"><span class="n">${n.t}</span><span class="o">${n.o || n.t}</span></span><span class="f">${fmt(n.f)}</span>${no(id)}</a>`
  }
  world.innerHTML = `<svg>${svg}</svg>` + h
  fitTitles()
}
function fitTitles () { // 全圖字級下，太長的名稱自動縮到框內
  world.classList.add('far')
  for (const n of $$('.node')) { const o = n.querySelector('.o'); const k = (n.offsetWidth - 22) / o.offsetWidth; if (k < 1) o.style.fontSize = Math.floor(35 * k) + 'px' }
  world.classList.remove('far')
}

/* ── 視角 ── */
let v = { x: 0, y: 0, k: 1 }, boot = true
const room = () => { const W = innerWidth, Hh = innerHeight - 52, open = body.classList.contains('open'); return innerWidth > 820 ? { w: W - (open ? 480 : 0), h: Hh } : { w: W, h: Hh - (open ? innerHeight * .58 : 0) } }
function draw (fly) {
  const r = room(), c = (t, size, w) => Math.min(w * .55, Math.max(t, w * .45 - size * v.k)) // 不讓地圖整個滑出畫面
  v.x = c(v.x, 3560, r.w); v.y = c(v.y, 1540, r.h)
  world.classList.toggle('fly', !!fly && !boot); world.classList.toggle('far', v.k < .6)
  world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.k})`
}
function zoomAt (k, cx, cy, fly) { k = Math.min(2.2, Math.max(.16, k)); v.x = cx - (cx - v.x) * k / v.k; v.y = cy - (cy - v.y) * k / v.k; v.k = k; draw(fly) }
function fitBox (x, y, w, h, max = 1.05, top) {
  const r = room(), k = Math.min(max, r.w / w, top ? 9 : r.h / h)
  v = { k, x: (r.w - w * k) / 2 - x * k, y: (top ? 0 : (r.h - h * k) / 2) - y * k }; draw(true)
}
const fitAll = () => fitBox(-10, -10, 3580, 1590)
const fitCh = c => fitBox(CH[c].x - 4, 0, 1168, 1640, .86, true)
function look (x, y) { // 讓點落在可視範圍的中間偏上，已經看得到就不動
  const r = room(); if (v.k < .6) v.k = Math.min(.92, Math.max(.62, r.w / 1100))
  const sx = v.x + x * v.k, sy = v.y + y * v.k, m = 150 * v.k
  if (sx < m || sx > r.w - m || sy < 90 || sy > r.h - 110 || world.classList.contains('far')) { v.x = r.w / 2 - x * v.k; v.y = r.h * .42 - y * v.k }
  v.x = Math.min(0, Math.max(v.x, r.w - 3560 * v.k)); v.y = Math.min(0, Math.max(v.y, r.h - 1570 * v.k))
  draw(true)
}

/* ── 右側說明 ── */
const panel = $('#pbody')
// 課程 PDF 只留在自己電腦，不放上網；線上版只顯示頁碼
const LOCAL = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)
const pdf = (k, p, t) => LOCAL ? `<a href="pdf/${k}.pdf#page=${p}" target="_blank" rel="noopener">${t}</a>` : `<span class="pg">${t}</span>`
const srcs = a => `<div class="src">${a.map(([k, p, t]) => `${pdf(k, p, `${PDF[k]} p.${p}${t ? '　' + t : ''}`)}`).join('')}</div>`
const hop = (id, href, name, why) => `<a class="hop ${N[id].c}" href="#${href}"><b>${name}</b>${no(id)}<span class="w">${fmt(why)}</span></a>`
function nodeHTML (id) {
  const n = N[id], inn = E.filter(e => e[1] === id && e[2].q), out = E.filter(e => e[0] === id && e[2].q), xs = X.filter(x => x[0] === id || x[1] === id)
  let h = `<div class="${n.c} ${n.k || ''}"><h1>${n.t}</h1>${SKIP.has(id) ? `<p class="skip">這次不考，屬於 Panel 講義 II。${id === 'EXO' ? '但 strict exogeneity 在講義 I，FE 會用到，仍要會。' : ''}</p>` : ''}`
  if (n.ex) h += n.ex.map(q => `<a class="tag" href="#${q}">2025 考過：第 ${q[1]} 題</a>${no(q)}`).join('　')
  h += `<p class="lead">${fmt(n.lead)}</p>`
  h += n.s.map(([a, b]) => `<h2>${fmt(a)}</h2><div>${fmt(b)}</div>`).join('')
  if (n.trap) h += `<div class="trap"><b class="k">容易錯</b>${fmt(n.trap)}</div>`
  if (n.more) h += `<details><summary>${fmt(n.more[0])}</summary><div>${fmt(n.more[1])}</div></details>`
  if (inn.length) h += `<h2>從哪裡走到這裡</h2>` + inn.map(e => hop(e[0], e[0] + '>' + id, '← ' + N[e[0]].t, e[2].q)).join('')
  if (out.length) h += `<h2>接下去會遇到什麼</h2>` + out.map(e => hop(e[1], id + '>' + e[1], '→ ' + N[e[1]].t, e[2].q)).join('')
  if (xs.length) h += `<h2>和其他地方的關聯</h2>` + xs.map(x => { const o = x[0] === id ? x[1] : x[0]; return hop(o, o, N[o].t, x[2]) }).join('')
  return h + `<h2>原始講義</h2>${srcs(n.src)}<button class="done${ok.has(id) ? ' y' : ''}" data-ok="${id}">${ok.has(id) ? '✓ 已經會了' : '標成會了'}</button></div>`
}
function edgeHTML (a, b, o) {
  return `<div class="${N[b].c}"><h1>${N[a].t} ${o.both ? '⇄' : '→'} ${N[b].t}</h1><h2>${o.both ? '關係' : '卡在哪'}</h2><p class="lead">${fmt(o.q)}</p><h2>為什麼</h2><p>${fmt(o.y)}</p>
  <h2>看兩端</h2>${hop(a, a, N[a].t, N[a].lead)}${hop(b, b, N[b].t, N[b].lead)}</div>`
}
const clueHTML = () => `<div><h1>讀題線索</h1><p class="lead">題目出現這些字眼時，從下面標的那個點開始寫。</p>${CLUE.map(([a, id, w]) => `<a class="hop ${N[id].c}" href="#${id}">${fmt(a)}<span class="w"><b>${N[id].t}</b>${no(id)}　${fmt(w)}</span></a>`).join('')}</div>`
const examHTML = () => `<div><h1>2025 期末考</h1><p class="lead">選一題，地圖會標出作答會經過的點，順序就是寫答案的順序。</p>${Object.entries(Q).map(([k, q]) => `<a class="hop" href="#${k}"><b>第 ${k[1]} 題　${q.t}</b>${no(k)}　<span class="mut">${q.p}</span><span class="w">${fmt(q.ask)}</span></a>`).join('')}<p class="mut">題目來自課程檔案裡的 2025 考卷。檔案沒有附官方解答，這裡的作答是另外推導的。</p></div>`
function qHTML (k) {
  const q = Q[k], i = +k[1]
  return `<div><p class="mut"><a href="#exam">2025 期末考</a></p><h1>第 ${i} 題　${q.t}</h1>${SKIP.has(k) ? '<p class="skip">這次不考，屬於 Panel 講義 II。</p>' : ''}<div class="ask">${fmt(q.ask)}<br>${pdf('final', q.pg, LOCAL ? "看原題" : `原題：考卷 p.${q.pg}`)}</div>
  ${q.steps.map(([id, t, b], j) => `<div class="step"><i>${j + 1}</i><div><h2>${fmt(t)}<a class="${N[id].c}" href="#${id}" style="color:var(--c)">${N[id].t}</a></h2><div>${fmt(b)}</div></div></div>`).join('')}
  <p class="mut" style="margin-top:28px">自行推導，非官方解答。${i < 5 ? `<a href="#Q${i + 1}">下一題</a>` : ''}</p></div>`
}

/* ── 路由：每個畫面都有網址，上一頁可用 ── */
function clear () { world.classList.remove('dim'); $$('.sel,.hit').forEach(e => e.classList.remove('sel', 'hit')); $$('.num').forEach(e => e.remove()) }
// 有矩陣互動展示的點
const MX = { POOL: 'stack', CLUS: 'var', EC: 're', RE: 're', FE: 'fe', FD: 'fd', TW: 'tw', Q3: 'tw' }
function show (html, key) {
  const was = body.classList.contains('open'); body.classList.add('open'); panel.innerHTML = html
  if (key) (panel.querySelector('.lead,.ask') || panel.querySelector('h1')).insertAdjacentHTML('afterend', (MX[key] ? `<a class="mxl" href="panel.html#${MX[key]}">看矩陣怎麼運作 →</a>` : '') + NB.box(key)) // 筆記欄放在重點下面
  NB.status(); $('#panel').scrollTop = 0; return was
}
const span = a => a.reduce((g, n) => { const l = g[g.length - 1]; l && l[1] === n - 1 ? l[1] = n : g.push([n, n]); return g }, []).map(([a, b]) => a === b ? a : a + '–' + b).join('、')
function hitNode (id) { $('#n-' + id).classList.add('hit') }
function route () {
  const h = decodeURIComponent(location.hash.slice(1)); clear()
  $$('#bar a').forEach(a => a.classList.toggle('on', h ? a.getAttribute('href') === '#' + h || (!!a.dataset.q && /^Q\d/.test(h)) : !!a.dataset.all))
  if (N[h]) {
    show(nodeHTML(h), h); const el = $('#n-' + h); el.classList.add('sel', 'hit'); world.classList.add('dim')
    X.forEach(x => { if (x[0] === h || x[1] === h) { hitNode(x[0]); hitNode(x[1]) } })
    $$('.e,.x,.lab').forEach(e => { if (e.dataset.a === h || e.dataset.b === h) { e.classList.add('hit'); hitNode(e.dataset.a); hitNode(e.dataset.b) } })
    const p = pos(h); look(p.x, p.y + 50)
  } else if (h.includes('>')) {
    const [a, b] = h.split('>'), e = E.find(e => e[0] === a && e[1] === b); if (!e) return
    show(edgeHTML(a, b, e[2]), h); world.classList.add('dim'); $$(`[data-id="${h}"]`).forEach(x => x.classList.add('hit', 'sel')); hitNode(a); hitNode(b)
    const A = pos(a), B = pos(b); look((A.x + B.x) / 2, (A.y + B.y) / 2 + 50)
  } else if (Q[h]) {
    show(qHTML(h), h); world.classList.add('dim'); const r = Q[h].route
    r.forEach(id => { // 標號就是右側的步驟編號
      hitNode(id); const at = Q[h].steps.map((x, i) => x[0] === id ? i + 1 : 0).filter(Boolean)
      if (at.length) $('#n-' + id).insertAdjacentHTML('beforeend', `<span class="num">${span(at)}</span>`)
    })
    $$('.e,.lab').forEach(e => { if (r.includes(e.dataset.a) && r.includes(e.dataset.b)) e.classList.add('hit') })
    const ps = r.map(pos), x0 = Math.min(...ps.map(p => p.x - p.w / 2)) - 60, x1 = Math.max(...ps.map(p => p.x + p.w / 2)) + 60, y0 = Math.min(...ps.map(p => p.y)) - 60, y1 = Math.max(...ps.map(p => p.y)) + 160
    fitBox(x0, y0, x1 - x0, y1 - y0, .95)
  } else if (h === 'clue' || h === 'exam' || h === 'notes') { if (boot) fitAll(); show(h === 'clue' ? clueHTML() : h === 'exam' ? examHTML() : NB.page()) } // 地圖不動，免得縮到看不清
  else if (h === 'map') { body.classList.remove('open'); draw(true) } // 關掉說明，地圖留在原位
  else { body.classList.remove('open'); CH[h] ? fitCh(h) : fitAll() }
}
addEventListener('hashchange', route); let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; route() } else draw() }) // 手機網址列收合只改高度，不重設視角
NB.reload = () => { panel.innerHTML = NB.page() }
NB.onKnown = () => { ok = NB.known(); for (const id in N) $('#n-' + id).classList.toggle('ok', ok.has(id)); const b = $('[data-ok]'); if (b) { const y = ok.has(b.dataset.ok); b.classList.toggle('y', y); b.textContent = y ? '✓ 已經會了' : '標成會了' } }
const go = h => { if (location.hash === '#' + h || (!h && !location.hash)) route(); else location.hash = h }

/* ── 操作 ── */
$('#x').onclick = () => { location.hash = 'map' }
addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) $('#x').click() })
$('#quiz').onclick = e => { const on = body.classList.toggle('quiz'); e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-pressed', on); $$('.shown').forEach(x => x.classList.remove('shown')) }
$('#in').onclick = () => { const r = room(); zoomAt(v.k * 1.3, r.w / 2, r.h / 2, true) }
$('#out').onclick = () => { const r = room(); zoomAt(v.k / 1.3, r.w / 2, r.h / 2, true) }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ok]'); if (b) {
    const id = b.dataset.ok; ok.has(id) ? ok.delete(id) : ok.add(id); NB.setKnown(id, ok.has(id))
    b.classList.toggle('y', ok.has(id)); b.textContent = ok.has(id) ? '✓ 已經會了' : '標成會了'; $('#n-' + id).classList.toggle('ok', ok.has(id)); return
  }
  const a = e.target.closest('a[href^="#"]'); if (!a) return
  if (moved && view.contains(a)) { e.preventDefault(); return } // 只擋地圖上拖動後誤觸的點，工具列照常
  if (body.classList.contains('quiz') && a.classList.contains('lab') && !a.classList.contains('br') && !a.classList.contains('shown')) { e.preventDefault(); a.classList.add('shown'); return }
  e.preventDefault(); go(decodeURIComponent(a.getAttribute('href').slice(1)))
})
let moved = false; const pts = new Map(); let pinch = 0
view.addEventListener('dragstart', e => e.preventDefault())
const drop = id => { id === undefined ? pts.clear() : pts.delete(id); pinch = 0; if (!pts.size) view.classList.remove('drag') }
addEventListener('pointerdown', e => { if (e.isPrimary) { drop(); moved = false } }, true) // 新的一次按下，先清掉上次可能沒收到「放開」的殘留
view.addEventListener('pointerdown', e => { if (e.button) return; pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0 })
addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return
  if (e.pointerType === 'mouse' && !e.buttons) return drop()
  const [px, py] = pts.get(e.pointerId), dx = e.clientX - px, dy = e.clientY - py
  if (!moved && Math.hypot(dx, dy) < 5) return
  if (!moved) { moved = true; view.classList.add('drag') }
  pts.set(e.pointerId, [e.clientX, e.clientY])
  if (pts.size === 1) { v.x += dx; v.y += dy; draw() } else {
    const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomAt(v.k * d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 52); pinch = d
  }
})
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => drop(e.pointerId), true)
addEventListener('blur', () => drop())
// Mac 的 Safari：觸控板兩指縮放走 gesture 事件，不是 wheel
let gk = 1
view.addEventListener('gesturestart', e => { e.preventDefault(); gk = v.k })
view.addEventListener('gesturechange', e => { e.preventDefault(); if (!pts.size) zoomAt(gk * e.scale, e.clientX, e.clientY - 52) })
view.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) zoomAt(v.k * Math.exp(-e.deltaY * .01), e.clientX, e.clientY - 52); else { v.x -= e.deltaX; v.y -= e.deltaY; draw() } }, { passive: false })
view.addEventListener('focusin', () => { view.scrollLeft = view.scrollTop = 0 })

document.fonts.load('18px KaTeX_Main').finally(() => { body.classList.add('boot'); build(); route(); boot = false; NB.start(); requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove('boot'))) })
