/* ── 筆記：先存在這台瀏覽器，再同步到私人 repo 的 notes.md ── */
const GH = { repo: 'Tarawrrs/econ8819-notes', path: 'notes.md' }
const NB = (() => {
  const KEY = 'econ8819-notes', TOK = 'econ8819-ghtoken', HEAD = '<!-- econ8819-notes v1 -->'
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  // n 目前的筆記、b 上次和 GitHub 一致時的樣子、p 正要送出的版本。「會了」也存在這裡，代號前面加 ok:
  let S = { n: {}, b: {}, p: {}, last: 0 }, editing = null, full = false
  const get = k => localStorage.getItem(k), load = () => { try { const s = JSON.parse(get(KEY)); if (s && s.n) { S = { b: {}, p: {}, last: 0, ...s }; return true } } catch {} }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); full = false } catch { full = true } }
  if (!load()) { try { for (const id of JSON.parse(get('econ8819-ok') || '[]')) S.n['ok:' + id] = '1' } catch {} }
  let tok = ''; try { tok = get(TOK) || '' } catch {}
  const at = (o, k) => Object.hasOwn(o, k) ? o[k] : '', keys = (...o) => new Set(o.flatMap(x => Object.keys(x)))
  const differ = (a, b) => [...keys(a, b)].some(k => at(a, k) !== at(b, k)), dirty = () => differ(S.n, S.b)
  const known = () => new Set(Object.keys(S.n).filter(k => k.startsWith('ok:') && S.n[k]).map(k => k.slice(3)))

  /* 顯示：$ $、$$ $$、\( \)、\[ \]、\begin…\end、**粗體** */
  function html (s) {
    const keep = [], put = (t, d) => { keep.push(d ? `<div class="math">${katex.renderToString(t, { displayMode: true, output: 'html', throwOnError: false })}</div>` : katex.renderToString(t, { output: 'html', throwOnError: false })); return '\u0001' + (keep.length - 1) + '\u0002' }
    s = s.replace(/[\u0001\u0002]/g, '').replace(/\n?(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|(\\begin\{([a-z]+\*?)\}[\s\S]+?\\end\{\4\}))\n?/g, (_, a, b, c) => put(a || b || c, true))
      .replace(/\\\((.+?)\\\)|\$((?:\\.|[^$\\\n])+?)\$/g, (_, a, b) => put(a || b, false))
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i])
  }
  const name = k => CH[k] ? CH[k].t + ' 整章' : N[k] ? N[k].t : Q[k] ? `2025 第 ${k[1]} 題` : k.split('>').map(x => N[x] ? N[x].t : x).join(' → ')
  const chap = k => CH[k] ? k : N[k.split('>')[0]] ? N[k.split('>')[0]].c : 'q'

  /* 筆記欄 */
  function inner (k, label = '我的筆記') {
    const t = at(S.n, k)
    if (editing === k) return `<div class="nh"><b>${label}</b><button data-nb="done">完成</button></div><textarea rows="5" aria-label="${label}" placeholder="公式用 $ 包起來，例如 $\\frac{1}{n}\\sum_i Z_i\\varepsilon_i$；獨立一行用 $$">${esc(t)}</textarea><div class="nv">${html(t)}</div><div class="nf"><span data-st></span><button data-nb="sync">立即同步</button></div>`
    return t ? `<div class="nh"><b>${label}</b><button data-nb="edit">編輯</button></div><div class="nv">${html(t)}</div>` : `<button class="add" data-nb="edit">＋ ${label === '我的筆記' ? '寫筆記' : label}</button>`
  }
  const box = (k, label) => `<section class="note" data-k="${esc(k)}" data-l="${label || '我的筆記'}">${inner(k, label)}</section>`
  function paint (el) { el.innerHTML = inner(el.dataset.k, el.dataset.l); status() }
  const marks = () => { for (const id in N) { const e = $('#n-' + id); if (e) e.classList.toggle('noted', !!at(S.n, id)) } }
  function page () {
    const ks = Object.keys(S.n).filter(k => S.n[k] && !k.startsWith('ok:') && !CH[k]), ord = [...Object.keys(N), ...Object.keys(Q)], rank = k => ord.indexOf(k.split('>')[0]) + (k.includes('>') ? .5 : 0)
    const list = c => ks.filter(k => chap(k) === c).sort((a, b) => rank(a) - rank(b)).map(k => `<div class="nl"><a href="#${esc(k)}">${esc(name(k))}</a><div class="nv">${html(S.n[k])}</div></div>`).join('')
    return `<div><h1>我的筆記</h1><p class="lead">點地圖上任何一個框、箭頭或考古題，都可以寫。寫過的會收在這裡。</p>
    <div class="set"><span data-st></span><button data-nb="sync">立即同步</button><button data-nb="set">同步設定</button></div>
    ${Object.entries(CH).sort((a, b) => a[1].n - b[1].n).map(([c, x]) => `<div class="${c}"><h2 class="big">${x.n}　${x.t}</h2>${box(c, '整章筆記')}${list(c)}</div>`).join('')}${list('q') ? `<h2 class="big">2025 考古題</h2>${list('q')}` : ''}</div>`
  }

  /* 同步 */
  const line = k => k.startsWith('ok:') ? 0 : 1
  function write (n) {
    const ok = Object.keys(n).filter(k => !line(k) && n[k]).map(k => k.slice(3)).sort(), ks = Object.keys(n).filter(k => line(k) && n[k])
    const ord = [...Object.keys(CH), ...Object.keys(N), ...E.map(e => e[0] + '>' + e[1]), ...Object.keys(Q)]; ks.sort((a, b) => ord.indexOf(a) - ord.indexOf(b) || (a < b ? -1 : 1))
    return `${HEAD}\n# ECON 8819 筆記\n\n<!-- known:${ok.join(',')} -->\n` + ks.map(k => `\n## ${name(k)}\n\n<!-- note:${k} -->\n${n[k]}\n<!-- /note -->\n`).join('')
  }
  function read (s) {
    s = s.replace(/\r\n/g, '\n'); if (!s.includes(HEAD)) throw 'notes.md 格式不對，先不覆蓋'
    const n = {}; for (const m of s.matchAll(/^<!-- note:(\S+) -->\n([\s\S]*?)\n<!-- \/note -->$/gm)) n[m[1]] = m[2]
    for (const id of (s.match(/^<!-- known:(.*) -->$/m)?.[1] || '').split(',')) if (id) n['ok:' + id] = '1'
    return n
  }
  function merge (R) { // 三方比對：只有一邊改就用那邊；兩邊都改就兩份都留
    const before = { ...S.n }
    for (const k of keys(S.n, S.b, R)) {
      const L = at(S.n, k), r = at(R, k), B = at(S.b, k); let t = L
      if (L !== r) {
        if (L === B) t = r
        else if (r === B || r === at(S.p, k) && Object.hasOwn(S.p, k) || L.includes(r)) t = L
        else if (r.includes(L)) t = r
        else t = L + '\n\n【另一台裝置的版本】\n' + r
      }
      if (t) S.n[k] = t; else delete S.n[k]
    }
    S.b = { ...R }; S.p = {}; save(); return differ(before, S.n)
  }
  const enc = s => { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o) }, dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)))
  const api = (method, body) => fetch(`https://api.github.com/repos/${GH.repo}/contents/${GH.path}`, { method, cache: 'no-store', headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) })
  const why = s => s === 401 ? 'token 無效或過期' : s === 403 ? 'token 沒有寫入權限' : s === 404 ? 'token 沒選到 econ8819-notes' : 'GitHub 回應 ' + s
  let busy = false, again = false, err = '', timer = 0, tried = 0
  const later = ms => { clearTimeout(timer); if (tok) timer = setTimeout(sync, ms) }
  async function sync () {
    if (!tok) return; if (busy) { again = true; return }
    clearTimeout(timer); busy = true; tried = Date.now(); status(); let changed = false
    try {
      for (let i = 0; ; i++) {
        const r = await api('GET'); let sha, R = {}
        if (r.ok) { const j = await r.json(); sha = j.sha; R = read(dec(j.content)) } else if (r.status !== 404) throw why(r.status)
        else S.b = {} // 檔案不見了：當成還沒上傳，不刪這台的筆記
        changed = merge(R) || changed
        if (!dirty()) break
        const snap = { ...S.n }; S.p = snap; save()
        const w = await api('PUT', { message: '更新筆記', content: enc(write(snap)), ...(sha && { sha }) })
        if (w.ok) { S.b = snap; S.p = {}; break }
        if ((w.status === 409 || w.status === 422) && i < 3) continue // 別台剛好先寫入：重新抓、合併、再送
        throw why(w.status)
      }
      err = ''; S.last = Date.now(); save()
    } catch (e) { err = typeof e === 'string' ? e : navigator.onLine ? '連不上 GitHub，先存在這台' : '離線，先存在這台' }
    busy = false; if (changed) refresh(); status()
    if (again || (!err && dirty())) { again = false; later(3000) } else if (err && !/token|格式/.test(err) && document.visibilityState === 'visible') later(30000)
  }
  function refresh () { // 別台的更新進來了：更新畫面，正在打的字不動
    marks(); NB.onKnown && NB.onKnown()
    for (const el of $$('.note')) {
      const a = el.querySelector('textarea'), t = at(S.n, el.dataset.k)
      if (!a) paint(el); else if (a.value !== t) { const p = a.selectionStart; a.value = t; a.setSelectionRange(p, p); el.querySelector('.nv').innerHTML = html(t) }
    }
    if (location.hash === '#notes' && !editing) NB.reload()
  }
  const hm = t => { const d = new Date(t), p = x => String(x).padStart(2, '0'); return (d.toDateString() === new Date().toDateString() ? '' : `${d.getMonth() + 1}/${d.getDate()} `) + p(d.getHours()) + ':' + p(d.getMinutes()) }
  function status () {
    const long = full ? '瀏覽器存不下，請先複製筆記' : !tok ? '只存在這台，還沒設定同步' : busy ? '同步中…' : err ? err : dirty() ? '已存在這台，等一下自動同步' : S.last ? '已同步 ' + hm(S.last) : '還沒同步'
    $$('[data-st]').forEach(e => { e.textContent = long }); const b = $('#sync')
    b.textContent = !tok ? '設定同步' : busy ? '同步中…' : err ? '同步失敗' : dirty() ? '同步' : S.last ? '已同步 ' + hm(S.last) : '同步'
    b.title = long + (tok ? '。點一下立即同步' : ''); b.classList.toggle('err', !!(tok && err) || full)
    $$('[data-nb=sync]').forEach(e => { e.textContent = tok ? '立即同步' : '設定同步' })
  }
  const manual = () => !tok || /token/.test(err) ? setup() : sync()

  function setup () {
    const d = document.createElement('dialog'); d.id = 'gh'
    d.innerHTML = `<form method="dialog"><h1>同步到 GitHub</h1><p>筆記會存進你的私人 repo <b>${GH.repo}</b>。每台裝置設定一次，之後自動同步。</p>
    <ol><li>開 <a href="https://github.com/settings/personal-access-tokens/new?name=econ8819-notes&target_name=Tarawrrs&expires_in=90&contents=write" target="_blank" rel="noopener">GitHub 新增 token</a></li><li>Repository access 選 <b>Only select repositories</b>，再選 <b>econ8819-notes</b></li><li>Permissions 裡的 Contents 要是 <b>Read and write</b></li><li>按 Generate token，複製後貼在下面</li></ol>
    <input type="password" autocomplete="off" spellcheck="false" aria-label="GitHub token" placeholder="github_pat_…"><p class="mut" role="status">${tok ? '這台已經設定過，貼新的會取代舊的。' : 'token 只存在這台裝置的瀏覽器裡。'}</p>
    <div class="row">${tok ? '<button type="button" data-rm>移除這台的 token</button>' : ''}<span></span><button type="button" data-no>取消</button><button class="pri">儲存並同步</button></div></form>`
    document.body.append(d); d.showModal(); const close = () => { d.close(); d.remove() }; d.onclose = () => d.remove()
    const msg = t => { d.querySelector('[role=status]').textContent = t }
    d.querySelector('[data-no]').onclick = close
    if (tok) d.querySelector('[data-rm]').onclick = () => { tok = ''; err = ''; clearTimeout(timer); localStorage.removeItem(TOK); status(); close() }
    d.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const t = d.querySelector('input').value.trim()
      if (!/^github_pat_\w{20,}$/.test(t)) return msg('這不像 fine-grained token，開頭應該是 github_pat_')
      if (busy) return msg('正在同步，請稍等再按一次')
      tok = t; msg('同步中…'); await sync()
      if (/token/.test(err)) { msg(err + '，請檢查上面第 2、3 步'); try { tok = get(TOK) || '' } catch { tok = '' } return status() }
      try { localStorage.setItem(TOK, t) } catch {} close()
    }
  }

  function start () {
    const open = el => { editing = el.dataset.k; $$('.note textarea').forEach(a => { const o = a.closest('.note'); if (o !== el) paint(o) }); paint(el); const a = el.querySelector('textarea'); a.focus({ preventScroll: true }); a.setSelectionRange(a.value.length, a.value.length); el.scrollIntoView({ block: 'nearest' }) }
    const done = el => { editing = null; paint(el); later(300); el.querySelector('[data-nb=edit]').focus({ preventScroll: true }) }
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-nb]'); if (!b) return
      const el = b.closest('.note'); ({ edit: () => open(el), done: () => done(el), sync: manual, set: setup })[b.dataset.nb]()
    })
    document.addEventListener('input', e => {
      const el = e.target.closest('.note'); if (!el) return
      const t = e.target.value.replace(/^<!-- \/?note.*$/gm, ''), k = el.dataset.k; if (t.trim()) S.n[k] = t; else delete S.n[k]
      save(); el.querySelector('.nv').innerHTML = html(t); marks(); status(); later(4000)
    })
    addEventListener('keydown', e => { if (e.key === 'Escape' && !e.isComposing && e.target.matches('.note textarea')) { e.stopImmediatePropagation(); done(e.target.closest('.note')) } }, true)
    $('#sync').onclick = manual
    addEventListener('online', () => later(500)); addEventListener('focus', () => { if (Date.now() - tried > 15000) later(200) })
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' ? dirty() : Date.now() - tried > 15000) sync() })
    addEventListener('storage', e => { if (e.key === KEY) { load(); refresh(); status() } else if (e.key === TOK) { tok = e.newValue || ''; status() } })
    marks(); status(); sync()
  }
  const setKnown = (id, on) => { if (on) S.n['ok:' + id] = '1'; else delete S.n['ok:' + id]; save(); status(); later(4000) }
  return { known, setKnown, box, page, start, marks, status, html, reload: () => {} }
})()
