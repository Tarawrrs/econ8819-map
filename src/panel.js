'use strict'
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], R = String.raw
const MAC = { '\\b': '\\beta', '\\bh': '\\hat{\\beta}', '\\e': '\\varepsilon', '\\tp': '^{\\top}', '\\one': '\\mathbf{1}' }
const tex = (t, d) => katex.renderToString(t, { displayMode: !!d, macros: { ...MAC }, output: 'html', throwOnError: false })
const fmt = s => s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => tex(t, true)).replace(/\$([^$]+?)\$([，。、：；？）]*)/g, (_, t, p) => `<span class="nb">${tex(t)}${p}</span>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')

/* ── 矩陣運算 ── */
const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)))
const tr = A => A[0].map((_, j) => A.map(r => r[j])), add = (A, B, k = 1) => A.map((r, i) => r.map((x, j) => x + k * B[i][j])), scale = (A, k) => A.map(r => r.map(x => x * k))
const I = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j))), J = (n, m = n) => Array.from({ length: n }, () => Array(m).fill(1))
const inv = A => { // Gauss–Jordan；不可逆就回傳 null
  const n = A.length, M = A.map((r, i) => [...r, ...I(n)[i]])
  for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (Math.abs(M[p][c]) < 1e-9) return null;[M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; M[c] = M[c].map(x => x / d); for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; M[r] = M[r].map((x, j) => x - f * M[c][j]) } }
  return M.map(r => r.slice(n))
}
const kron = (A, B) => A.flatMap(a => B.map(b => a.flatMap(x => b.map(y => x * y)))), sum = L => L.reduce((a, b) => add(a, b)), avg = a => a.reduce((p, q) => p + q, 0) / a.length
const Mat = { M: T => add(I(T), J(T), -1 / T), P: T => scale(J(T), 1 / T), D: T => Array.from({ length: T - 1 }, (_, i) => Array.from({ length: T }, (_, j) => j === i ? -1 : j === i + 1 ? 1 : 0)) }

/* ── 資料：3 個人、最多 4 期、2 個變數；真正的 β = (2, 1) ── */
const N = 3, BETA = [[2], [1]], X1 = [[1, 2, 4, 3], [3, 5, 4, 6], [6, 7, 9, 8]], X2 = [[3, 0, 4, 3], [0, 3, 3, 1], [0, 0, 4, 4]], W = [1, 0, 1], EPS = [[-1, -1, 0, 1], [1, 1, 1, 1], [1, 1, 0, 0]], U = [-2, 1, 4], V = [0, 3, -2, 3]
const S = { T: 3, i: 0, u: 1, su: 1, kind: 'cl', est: 'pool', w: 0, tw: 0 }
function data (o = {}) {
  const T = S.T, w = o.w, X = X1.map((r, i) => r.slice(0, T).map((x, t) => [x, w ? W[i] : X2[i][t]])), u = U.map(x => x * S.u)
  const E = EPS.map(r => r.slice(0, T).map(x => [x])), Y = X.map((Xi, i) => Xi.map((x, t) => [2 * x[0] + x[1] + u[i] + E[i][t][0] + (o.v ? V[t] : 0)]))
  return { X, Y, E, u, T }
}
function ols (X, Y) { // Σ X'X、Σ X'Y、β̂
  const XX = sum(X.map(x => mul(tr(x), x))), XY = sum(X.map((x, i) => mul(tr(x), Y[i]))), iv = inv(XX); return { XX, XY, iv, b: iv && mul(iv, XY) }
}
const apply = (A, L) => L.map(m => mul(A, m))
const est = (k, d) => { const A = k === 'fe' ? Mat.M(d.T) : k === 'fd' ? Mat.D(d.T) : I(d.T), X = apply(A, d.X), Y = apply(A, d.Y); return { X, Y, A, ...ols(X, Y) } }
const gls = (d, lam) => { const A = add(I(d.T), Mat.P(d.T), -lam); return ols(apply(A, d.X), apply(A, d.Y)) }
const lambda = (T, su, se = 1) => 1 - Math.sqrt(se / (se + T * su))
const twoway = (d, st = 3) => { // st：0 原始、1 減個人、2 再減時間、3 加回總平均
  const one = L => { const K = L[0][0].length, o = L.map(r => r.map(c => [...c])); for (let k = 0; k < K; k++) { const ri = L.map(r => avg(r.map(c => c[k]))), ct = L[0].map((_, t) => avg(L.map(r => r[t][k]))), g = avg(ri); o.forEach((r, i) => r.forEach((c, t) => { c[k] = L[i][t][k] - (st > 0 ? ri[i] : 0) - (st > 1 ? ct[t] : 0) + (st > 2 ? g : 0) })) } return o }
  return { X: one(d.X), Y: one(d.Y) }
}

/* ── 顯示 ── */
const frac = (x, max = 20) => { for (let d = 1; d <= max; d++) { const n = x * d; if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? String(Math.round(n) + 0) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(Math.round(n))}}{${d}}` } return Math.abs(x) < .1 ? x.toFixed(Math.min(6, 1 - Math.floor(Math.log10(Math.abs(x))))) : x.toFixed(2) } // 很小的數留兩位有效數字
const cellTxt = x => { const f = frac(x); return f.includes('frac') ? tex(f) : f.replace('-', '−') }
const par = x => x < 0 ? `(${frac(x)})` : frac(x)
let prods = [], mats = 0
// kind: op 運算矩陣（依正負上色）、data 資料（依人上色）、n 數字
function mx (A, name, dim, o = {}) {
  const m = mats++, kind = o.kind || 'n', hi = Math.max(...A.flat().map(Math.abs), 1e-9)
  const cells = A.map((r, i) => r.map((x, j) => {
    const p = o.rp ? o.rp(i, j) : o.p, bg = kind === 'op' ? (x ? `--a:${(.16 + .5 * Math.abs(x) / hi).toFixed(2)}` : '') : ''
    const cl = `c${kind === 'op' ? x > 0 ? ' pos' : x < 0 ? ' neg' : ' z' : ''}${p != null && p >= 0 ? ' p' + p : ''}${Math.abs(x) < 1e-9 ? ' zero' : ''}${o.mark && o.mark(i, j) ? ' mark' : ''}${o.top && o.top(i) ? ' top' : ''}${o.left && o.left(j) ? ' left' : ''}`
    const t = o.mini ? '' : cellTxt(x), tag = o.click || o.res ? 'button' : 'span'
    return `<${tag} class="${cl}" data-r="${i}" data-c="${j}"${bg ? ` style="${bg}"` : ''}${o.res ? ' aria-label="看這一格怎麼算"' : ''}>${t}</${tag}>`
  }).join('')).join('')
  return { m, A, html: `<figure class="mx ${kind}${o.mini ? ' mini mini' + o.mini : ''}${o.res ? ' res' : ''}" data-m="${m}"${o.act ? ` data-act="${o.act}"` : ''}><div class="g" style="grid-template-columns:repeat(${A[0].length},auto)">${cells}</div><figcaption><span>${tex(name)}</span>${dim ? `<small>${dim.split('=').map((t, i) => `<span>${tex((i ? '=' : '') + t)}</span>`).join('')}</small>` : ''}</figcaption></figure>` }
}
const op = t => `<span class="sign">${tex(t)}</span>`
const eq = (...a) => `<div class="eq">${a.map(x => typeof x === 'string' ? (x.startsWith('<') ? x : op(x)) : x.html).join('')}</div>`
function prod (A, B, C, names, pick = [0, 0]) { prods.push({ A, B, C, names, pick }); return `<div class="calc" data-k="${prods.length - 1}" aria-live="polite"></div>` }
function choose (k, r, c) {
  const p = prods[k]; $$('.hl').forEach(e => { if ([p.A.m, p.B.m, p.C.m].includes(+e.closest('.mx').dataset.m)) e.classList.remove('hl') })
  const on = (M, f) => $$(`.mx[data-m="${M.m}"] .c`).forEach(e => { if (f(+e.dataset.r, +e.dataset.c)) e.classList.add('hl') })
  on(p.A, i => i === r); on(p.B, (_, j) => j === c); on(p.C, (i, j) => i === r && j === c)
  const terms = p.A.A[r].map((a, k) => [a, p.B.A[k][c]]).filter(x => Math.abs(x[0]) > 1e-9 && Math.abs(x[1]) > 1e-9)
  const s = terms.map(([a, b], i) => { const t = `${par(Math.abs(a))}\\cdot ${par(b)}`; return (a < 0 ? '-' : i ? '+' : '') + t }).join('')
  $(`.calc[data-k="${k}"]`).innerHTML = `<span>第 ${r + 1} 列乘第 ${c + 1} 行</span>${tex(`${s || '0'}${terms.length ? '=' + frac(p.C.A[r][c]) : ''}`)}`
}
const TT = () => `T\\times T=${S.T}\\times${S.T}`, Tk = () => `T\\times k=${S.T}\\times2`, T1 = () => `T\\times1=${S.T}\\times1`, kk = `k\\times k=2\\times2`, k1 = `k\\times1=2\\times1`, nn = () => `n\\times n=${N * S.T}\\times${N * S.T}`
const name = i => `第 ${i + 1} 人`, per = r => Math.floor(r / S.T), sep = r => r && r % S.T === 0
const rows = (L, lo, hi) => `<div class="axis" role="img" aria-label="${L.map(x => `${x[0].replace(/<[^>]+>/g, '')} ${x[1] == null ? '算不出來' : x[1].toFixed(2)}`).join('，')}">${L.map(([n, v, c]) => `<div class="ar"><span class="al">${n}</span><span class="at"><i class="tr" style="left:${(2 - lo) / (hi - lo) * 100}%"></i>${v == null ? '' : `<i class="dot ${c || ''}" style="left:${Math.min(100, Math.max(0, (v - lo) / (hi - lo) * 100))}%"></i>`}</span><span class="av">${v == null ? '—' : v.toFixed(2)}</span></div>`).join('')}<div class="an">${fmt('直線是真正的 $\\b_1=2$')}</div></div>`

/* ── 控制 ── */
const seg = (k, opts) => `<span class="seg" role="group">${opts.map(([v, t]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(S[k]) === String(v)}">${t}</button>`).join('')}</span>`
const CTL = {
  T: () => `<label>${fmt('期數 $T$')}${seg('T', [[2, 2], [3, 3], [4, 4]])}</label>`,
  i: () => `<label>看誰${seg('i', [0, 1, 2].map(i => [i, name(i)]))}</label>`,
  u: () => `<label>${fmt('$u_i$ 的大小')}<input type="range" min="0" max="3" step="1" data-k="u" value="${S.u}"><output>${fmt(`$u=(${U.map(x => x * S.u).join(',\\,')})$`)}</output></label>`,
  su: () => `<label>${fmt('$\\sigma_u^2$')}<input type="range" min="0" max="8" step="1" data-k="su" value="${S.su}"><output>${fmt(`$\\sigma_u^2=${S.su},\\ \\sigma_\\e^2=1$`)}</output></label>`,
  kind: () => `<label>假設${seg('kind', [['iid', '同質、不相關'], ['het', '異質、不相關'], ['cl', '同一人內隨便相關']])}</label>`,
  est: () => `<label>用在${seg('est', [['pool', 'Pooled'], ['fe', 'FE'], ['fd', 'FD']])}</label>`,
  w: () => `<label>第二個變數${seg('w', [[0, '會隨時間變'], [1, '不隨時間變']])}</label>`,
  tw: () => `<label>做到哪${seg('tw', [[0, '原始'], [1, '減個人平均'], [2, '再減時間平均'], [3, '加回總平均']])}</label>`
}

/* ── 七個單元，每個單元分幾步 ── */
const TABS = [
  { id: 'stack', t: '堆疊', node: 'POOL', sub: R`先看懂 $Y_i$、$X_i$ 是什麼形狀，後面全部都靠它。`, f: R`\bh_{pool}=\Big(\sum_{i=1}^N X_i\tp X_i\Big)^{-1}\sum_{i=1}^N X_i\tp Y_i`, steps: [
    { t: '一個人一塊', ctl: ['T', 'i'], say: R`每個人的 $T$ 期先疊成一塊，再把 $N$ 塊往下疊。一種顏色是一個人。點任何一列，看它屬於誰。`, draw () {
      const d = data(), X = d.X.flat(), Y = d.Y.flat(), e = d.X.flatMap((x, i) => x.map((_, t) => [d.u[i] + d.E[i][t][0]])), o = { kind: 'data', rp: per, mark: r => per(r) === S.i, top: sep, click: 1, act: 'person' }
      return eq(mx(Y, 'Y', R`n\times1=${N * S.T}\times1`, o), '=', mx(X, 'X', R`n\times k=${N * S.T}\times2`, o), mx(BETA, R`\b`, k1), '+', mx(e, 'e', R`n\times1=${N * S.T}\times1`, o)) +
        `<h3>${fmt(`框起來的就是${name(S.i)}：$Y_${S.i + 1}=X_${S.i + 1}\\b+e_${S.i + 1}$`)}</h3>` + eq(mx(d.Y[S.i], `Y_${S.i + 1}`, T1(), { kind: 'data', p: S.i }), '=', mx(d.X[S.i], `X_${S.i + 1}`, Tk(), { kind: 'data', p: S.i }), mx(BETA, R`\b`, k1), '+', mx(d.X[S.i].map((_, t) => [d.u[S.i] + d.E[S.i][t][0]]), `e_${S.i + 1}`, T1(), { kind: 'data', p: S.i }))
    } },
    { t: '為什麼能寫成加總', ctl: ['T', 'i'], say: R`$X\tp$ 乘 $X$ 時，同一個人的塊只會碰到自己的塊，圖上亮著的就是選到的人。所以整個大乘法，就是每個人各算一個 $k\times k$，再加起來。`, draw () {
      const d = data(), i = S.i, Xi = d.X[i], a = mx(tr(Xi), `X_${i + 1}\\tp`, R`k\times T=2\times${S.T}`, { kind: 'data', p: i }), b = mx(Xi, `X_${i + 1}`, Tk(), { kind: 'data', p: i }), c = mx(mul(tr(Xi), Xi), `X_${i + 1}\\tp X_${i + 1}`, kk, { kind: 'data', p: i, res: 1 })
      const X = d.X.flat(), big = eq(mx(tr(X), R`X\tp`, R`k\times n`, { kind: 'data', rp: (r, c) => per(c), mark: (r, c) => per(c) === i, left: sep, mini: 1 }), mx(X, 'X', R`n\times k`, { kind: 'data', rp: per, mark: per2 => per(per2) === i, top: sep, mini: 1 }), '=', R`\sum_i X_i\tp X_i`)
      return big + `<h3>${name(i)}的那一塊。點結果的任一格，看它怎麼算</h3>` + eq(a, b, '=', c) + prod(a, b, c) + `<h3>三個人加起來</h3>` + eq(...d.X.flatMap((x, j) => [...(j ? ['+'] : []), mx(mul(tr(x), x), `X_${j + 1}\\tp X_${j + 1}`, '', { kind: 'data', p: j, mark: () => j === i })]), '=', mx(ols(d.X, d.Y).XX, R`X\tp X`, kk))
    } }] },

  { id: 'var', t: '變異數三明治', node: 'CLUS', sub: R`標準誤對不對，只看中間那塊 $E[ee\tp\mid X]$ 你准許它長什麼樣子。`, f: R`\hat V=\Big(\sum_iX_i\tp X_i\Big)^{-1}\Big(\sum_iX_i\tp\hat e_i\hat e_i\tp X_i\Big)\Big(\sum_iX_i\tp X_i\Big)^{-1}`, steps: [
    { t: '誤差矩陣長怎樣', ctl: ['kind', 'T'], say: R`每一格是兩筆誤差的共變異數。有顏色的是准許不為零的格子，空白的是你假設為零。`, draw () {
      const T = S.T, n = N * T, A = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => per(r) !== per(c) ? 0 : S.kind === 'cl' ? (r === c ? 1 : .55) : r === c ? 1 : 0))
      const F = { iid: [R`\sigma^2(X\tp X)^{-1}`, '每格一樣大，中間和外面約掉，剩古典公式。panel 幾乎不會成立。'], het: [R`(X\tp X)^{-1}\Big(\sum_i\sum_t\hat e_{it}^2X_{it}X_{it}\tp\Big)(X\tp X)^{-1}`, 'White（robust）。對角線可以不一樣大，但仍假設同一個人跨期不相關。'], cl: [R`(X\tp X)^{-1}\Big(\sum_iX_i\tp\hat e_i\hat e_i\tp X_i\Big)(X\tp X)^{-1}`, 'Cluster-robust。每個人自己的 $T\\times T$ 方塊想怎樣都行，只要求不同人之間獨立。']}[S.kind]
      return eq(mx(A, R`E[ee\tp\mid X]`, nn(), { kind: 'data', rp: (r, c) => A[r][c] ? (S.kind === 'iid' ? 9 : per(r)) : -1, mini: 2, top: sep, left: sep, mark: (r, c) => !!A[r][c] && r !== c })) + `<div class="note">${tex(F[0], true)}<p>${fmt(F[1])}</p></div>`
    } },
    { t: '中間那塊怎麼來', ctl: ['est', 'i', 'T'], say: R`一個人先壓成一個 $k\times1$ 向量 $s_i$，再和自己相乘。$T$ 期之間怎麼相關都已經包在 $s_i$ 裡，所以一個人只算一份獨立資訊。`, draw () {
      const d = data(), m = est(S.est, d), i = S.i, n = { pool: ['X', R`\hat e`], fe: [R`\dot X`, R`\hat\e`], fd: [R`\Delta X`, R`\Delta\hat\e`] }[S.est], r = m.Y.map((y, j) => add(y, mul(m.X[j], m.b), -1)), Tq = S.est === 'fd' ? S.T - 1 : S.T, tn = S.est === 'fd' ? '(T-1)' : 'T'
      const a = mx(tr(m.X[i]), `${n[0]}_${i + 1}\\tp`, `k\\times ${tn}=2\\times${Tq}`, { kind: 'data', p: i }), b = mx(r[i], `${n[1]}_${i + 1}`, `${tn}\\times1=${Tq}\\times1`, { kind: 'data', p: i }), s = mx(mul(tr(m.X[i]), r[i]), `s_${i + 1}`, k1, { kind: 'data', p: i, res: 1 })
      const ss = m.X.map((x, j) => { const v = mul(tr(x), r[j]); return mul(v, tr(v)) }), meat = sum(ss)
      return eq(a, b, '=', s) + prod(a, b, s) + `<h3>${fmt(`$s_i s_i\\tp$ 就是 $${n[0]}_i\\tp${n[1]}_i${n[1]}_i\\tp ${n[0]}_i$，三個人加起來是中間那塊`)}</h3>` + eq(...ss.flatMap((x, j) => [...(j ? ['+'] : []), mx(x, `s_${j + 1}s_${j + 1}\\tp`, '', { kind: 'data', p: j, mark: () => j === i })]), '=', mx(meat, R`\sum_is_is_i\tp`, kk))
    } },
    { t: '夾起來', ctl: ['est', 'T'], say: R`外面兩片一樣，中間是剛剛加總的那塊。相鄰的維度要對得上：$k\times k$、$k\times k$、$k\times k$。`, draw () {
      const d = data(), m = est(S.est, d), r = m.Y.map((y, j) => add(y, mul(m.X[j], m.b), -1)), ss = m.X.map((x, j) => { const v = mul(tr(x), r[j]); return mul(v, tr(v)) }), meat = sum(ss), V = mul(mul(m.iv, meat), m.iv), x = { pool: 'X_i', fe: R`\dot X_i`, fd: R`\Delta X_i` }[S.est]
      return eq(mx(m.iv, `\\Big(\\sum_i${x}\\tp ${x}\\Big)^{-1}`, kk), mx(meat, R`\sum_is_is_i\tp`, kk), mx(m.iv, `\\Big(\\sum_i${x}\\tp ${x}\\Big)^{-1}`, kk), '=', mx(V, R`\hat V`, kk, { mark: (a, b) => a === b })) + `<div class="note"><p>${fmt(`框起來的對角線開根號，就是標準誤：$\\sqrt{${frac(V[0][0])}}=${Math.sqrt(V[0][0]).toFixed(2)}$ 和 $\\sqrt{${frac(V[1][1])}}=${Math.sqrt(V[1][1]).toFixed(2)}$。`)}</p><p>${fmt('這裡只有 $N=3$，是為了看清楚形狀。真的要用，$N$ 必須很大，因為 LLN 是對「人」平均。')}</p></div>`
    } }] },

  { id: 're', t: 'Random effects', node: 'RE', sub: R`$u_i$ 和 $X$ 無關，所以留著。它只是讓同一個人的誤差相關，用 $\Omega_i^{-1}$ 把這件事算進去。`, f: R`\bh_{gls}=\Big(\sum_iX_i\tp\Omega_i^{-1}X_i\Big)^{-1}\sum_iX_i\tp\Omega_i^{-1}Y_i`, steps: [
    { t: 'Ω 從哪來', ctl: ['su', 'T'], say: R`$u_i$ 每一期都一樣，所以 $\one_i\one_i\tp$ 整塊都有它。$\e_{it}$ 只和自己相關，所以只在對角線。`, draw () {
      const T = S.T, a = mx(scale(J(T), S.su), R`\sigma_u^2\one_i\one_i\tp`, TT(), { kind: 'op' }), b = mx(I(T), R`\sigma_\e^2I_i`, TT(), { kind: 'op' }), c = mx(add(scale(J(T), S.su), I(T)), R`E[e_ie_i\tp\mid X_i]=\sigma_\e^2\Omega_i`, TT(), { kind: 'op' })
      return eq(a, '+', b, '=', c) + `<div class="note"><p>${fmt(`對角線是 $\\sigma_u^2+\\sigma_\\e^2=${S.su + 1}$，其他格都是 $\\sigma_u^2=${S.su}$。同一個人任兩期的相關係數都一樣：$$\\rho=\\frac{\\sigma_u^2}{\\sigma_u^2+\\sigma_\\e^2}=${frac(S.su / (S.su + 1))}$$`)}</p></div>`
    } },
    { t: 'Ω 的反矩陣', ctl: ['su', 'T'], say: R`把 $\Omega_i$ 拆成兩個互不干擾的部分：$M_i$ 管離均差，$P_i$ 管平均。取反矩陣只要把 $P_i$ 前面的係數倒過來。`, draw () {
      const T = S.T, psi = 1 / (1 + T * S.su), M = Mat.M(T), P = Mat.P(T)
      return eq(mx(add(M, P, 1 / psi), R`\Omega_i`, TT(), { kind: 'op' }), '=', mx(M, 'M_i', '', { kind: 'op' }), '+', frac(1 / psi), mx(P, 'P_i', '', { kind: 'op' })) + eq(mx(add(M, P, psi), R`\Omega_i^{-1}`, TT(), { kind: 'op' }), '=', mx(M, 'M_i', '', { kind: 'op' }), '+', frac(psi, 40), mx(P, 'P_i', '', { kind: 'op' })) + `<div class="note">${tex(`\\Omega_i=M_i+\\frac{1}{\\psi}P_i,\\quad\\Omega_i^{-1}=M_i+\\psi P_i,\\quad\\psi=\\frac{\\sigma_\\e^2}{\\sigma_\\e^2+T\\sigma_u^2}=${frac(psi, 40)}`, true)}<p>${fmt('能這樣做，是因為 $M_iP_i=0$ 而且 $M_i+P_i=I_i$。')}</p></div>`
    } },
    { t: '只減掉一部分平均', ctl: ['su', 'u', 'T'], say: R`$\Omega_i^{-\frac12}=I_i-\lambda P_i$，乘上去就是減掉 $\lambda$ 倍的個人平均。拉 $\sigma_u^2$，看 RE 在 pooled 和 FE 之間移動。`, draw () {
      const d = data(), T = S.T, l = lambda(T, S.su), A = add(I(T), Mat.P(T), -l), a = mx(A, R`I_i-\lambda P_i`, TT(), { kind: 'op' }), y = mx(d.Y[0], 'Y_1', T1(), { kind: 'data', p: 0 }), r = mx(mul(A, d.Y[0]), R`Y_1-\lambda\one_1\bar Y_1`, T1(), { kind: 'data', p: 0, res: 1 })
      const p = est('pool', d).b[0][0], f = est('fe', d).b[0][0], g = gls(d, l).b[0][0]
      return eq(a, y, '=', r) + prod(a, y, r) + `<h3>${fmt(`$\\lambda=1-\\sqrt{\\psi}=${l.toFixed(2)}$ 時，$\\bh_1$ 落在哪`)}</h3>` + rows([['Pooled', p, 'd0'], ['RE', g, 'd1'], ['FE', f, 'd2']], 1.5, 4.5) + `<div class="note"><p>${fmt(S.su === 0 ? '$\\sigma_u^2=0$，$\\lambda=0$，什麼都沒減，RE 就是 pooled。' : '$\\sigma_u^2$ 或 $T$ 越大，$\\lambda$ 越接近 $1$，RE 越像 FE。')}${fmt('這組資料的 $u_i$ 其實和 $X$ 有關，所以 RE 只減一部分，仍然偏掉。')}</p></div>`
    } }] },

  { id: 'fe', t: 'Fixed effects', node: 'FE', sub: R`$u_i$ 和 $X$ 有關又看不到，就找一個矩陣把它乘成零。`, f: R`\bh_{fe}=\Big(\sum_iX_i\tp M_iX_i\Big)^{-1}\sum_iX_i\tp M_iY_i||M_i=I_i-\one_i(\one_i\tp\one_i)^{-1}\one_i\tp`, steps: [
    { t: 'M 長什麼樣', ctl: ['T'], say: R`$P_i$ 每一格都是 $\frac1T$，乘上去就是取平均。$I_i$ 減掉它，就是「自己減平均」。`, draw () {
      const T = S.T, o = { kind: 'op' }, one = J(T, 1), a = mx(Mat.M(T), 'M_i', TT(), o), b = mx(one, R`\one_i`, T1()), c = mx(one.map(() => [0]), '0', T1(), { res: 1 })
      return eq(mx(I(T), 'I_i', TT(), o), '-', mx(Mat.P(T), R`P_i=\one_i(\one_i\tp\one_i)^{-1}\one_i\tp`, TT(), o), '=', mx(Mat.M(T), 'M_i', TT(), o)) + `<h3>${fmt('每一列加起來都是零，所以 $M_i\\one_i=0$')}</h3>` + eq(a, b, '=', c) + prod(a, b, c) + `<div class="note"><p>${fmt('再乘一次不會變：$M_iM_i=M_i$，而且對稱 $M_i\\tp=M_i$。所以 $\\dot X_i\\tp\\dot X_i=X_i\\tp M_i\\tp M_iX_i=X_i\\tp M_iX_i$，公式裡只剩一個 $M_i$。')}</p></div>`
    } },
    { t: '乘上去', ctl: ['i', 'u', 'T'], say: R`點 $\dot Y_i$ 的任一格看計算。再拉 $u_i$ 的大小：$Y_i$ 一直變，$\dot Y_i$ 完全不動。`, draw () {
      const d = data(), i = S.i, M = Mat.M(S.T), a = mx(M, `M_${i + 1}`, TT(), { kind: 'op' }), b = mx(d.Y[i], `Y_${i + 1}`, T1(), { kind: 'data', p: i }), c = mx(mul(M, d.Y[i]), `\\dot Y_${i + 1}`, T1(), { kind: 'data', p: i, res: 1 })
      return eq(a, b, '=', c) + prod(a, b, c)
    } },
    { t: 'u 怎麼消失', ctl: ['i', 'u', 'T'], say: R`把 $Y_i$ 拆成三塊，每塊都乘 $M_i$。$\one_iu_i$ 這塊每期一樣，減掉平均就是零。`, draw () {
      const d = data(), i = S.i, M = Mat.M(S.T), o = { kind: 'data', p: i }, j = i + 1, xb = mul(d.X[i], BETA), u = d.E[i].map(() => [d.u[i]])
      return eq(mx(d.Y[i], `Y_${j}`, T1(), o), '=', mx(xb, `X_${j}\\b`, T1(), o), '+', mx(u, `\\one_${j}u_${j}`, T1(), { ...o, mark: () => true }), '+', mx(d.E[i], `\\e_${j}`, T1(), o)) + `<div class="down">${fmt(`全部左乘 $M_${j}$`)}</div>` +
        eq(mx(mul(M, d.Y[i]), `\\dot Y_${j}`, T1(), o), '=', mx(mul(M, xb), `\\dot X_${j}\\b`, T1(), o), '+', mx(mul(M, u), `M_${j}\\one_${j}u_${j}`, T1(), { ...o, mark: () => true }), '+', mx(mul(M, d.E[i]), `\\dot\\e_${j}`, T1(), o)) + `<div class="note"><p>${fmt(`但 $\\dot\\e_{it}=\\e_{it}-\\bar\\e_i$ 混進了每一期的 $\\e$，所以 FE 需要 **strict exogeneity**：$E[X_{is}\\e_{it}]=0$，對所有 $s,t$。`)}</p></div>`
    } },
    { t: '算出 β', ctl: ['w', 'u', 'T'], say: R`對離均差跑 OLS。把第二個變數換成不隨時間變的，看看會發生什麼事。`, draw () {
      const d = data({ w: +S.w }), m = est('fe', d), p = est('pool', d), bad = !m.iv, i = S.i
      const top = eq(mx(d.X[i], `X_${i + 1}`, Tk(), { kind: 'data', p: i, mark: (r, c) => +S.w && c === 1 }), R`\xrightarrow{\ M_${i + 1}\ }`, mx(m.X[i], `\\dot X_${i + 1}`, Tk(), { kind: 'data', p: i, mark: (r, c) => +S.w && c === 1 })) + eq(mx(m.XX, R`\sum_i\dot X_i\tp\dot X_i`, kk), mx(m.XY, R`\sum_i\dot X_i\tp\dot Y_i`, k1), ...(bad ? [] : [R`\Rightarrow`, mx(m.b, R`\bh_{fe}`, k1)]))
      return top + (bad ? `<div class="note warn"><p>${fmt('不隨時間變的那一行，減平均後整行是零。$\\sum_i\\dot X_i\\tp\\dot X_i$ 有一列一行都是零，**不可逆**，所以它的係數估不出來。它和 $u_i$ 長得一模一樣，資料分不開。')}</p></div>` : rows([['Pooled', p.b[0][0], 'd0'], ['FE', m.b[0][0], 'd2']], 1.5, 4.5) + `<div class="note"><p>${fmt('拉 $u_i$ 的大小：pooled 跟著跑掉，FE 停在原地。')}</p></div>`)
    } }] },

  { id: 'fd', t: 'First difference', node: 'FD', sub: R`另一個能把 $\one_i$ 乘成零的矩陣。它只看相鄰兩期。`, f: R`\bh_\Delta=\Big(\sum_iX_i\tp D_i\tp D_iX_i\Big)^{-1}\sum_iX_i\tp D_i\tp D_iY_i`, steps: [
    { t: '相鄰兩期相減', ctl: ['i', 'u', 'T'], say: R`$D_i$ 的每一列是一個 $-1$ 接一個 $1$。$T$ 期只剩 $T-1$ 期。拉 $u_i$，$\Delta Y_i$ 一樣不動。`, draw () {
      const d = data(), i = S.i, T = S.T, D = Mat.D(T), a = mx(D, `D_${i + 1}`, `(T-1)\\times T=${T - 1}\\times${T}`, { kind: 'op' }), b = mx(d.Y[i], `Y_${i + 1}`, T1(), { kind: 'data', p: i }), c = mx(mul(D, d.Y[i]), `\\Delta Y_${i + 1}`, `(T-1)\\times1=${T - 1}\\times1`, { kind: 'data', p: i, res: 1 })
      return eq(a, b, '=', c) + prod(a, b, c) + `<div class="note"><p>${fmt('每一列加起來是零，所以 $D_i\\one_i=0$，$u_i$ 就消失了。')}</p></div>`
    } },
    { t: '和 FE 差在哪', ctl: ['T'], say: R`兩個估計量只差中間夾的矩陣：FD 夾 $D_i\tp D_i$，FE 夾 $M_i$。切換 $T$ 比比看。`, draw () {
      const T = S.T, D = Mat.D(T), d = data(), f = est('fe', d).b[0][0], g = est('fd', d).b[0][0]
      return eq(mx(mul(tr(D), D), R`D_i\tp D_i`, TT(), { kind: 'op', mark: (r, c) => T > 2 && Math.abs(r - c) > 1 }), T === 2 ? R`=\;2\times` : R`\ne\;c\times`, mx(Mat.M(T), 'M_i', TT(), { kind: 'op', mark: (r, c) => T > 2 && Math.abs(r - c) > 1 })) + `<div class="note"><p>${fmt(T === 2 ? '$T=2$ 時 $D_i\\tp D_i=2M_i$。$2$ 在反矩陣和後面互相約掉，所以 $\\bh_\\Delta=\\bh_{fe}$，完全相同。' : '看框起來、離對角線兩格以上的位置：$D_i\\tp D_i$ 是 $0$，$M_i$ 是 $-\\frac{1}{' + T + '}$。FD 只用相鄰兩期，FE 用到所有配對，所以乘任何常數都不會相等。')}</p></div>` + rows([['FD', g, 'd1'], ['FE', f, 'd2']], 1.5, 2.5)
    } },
    { t: '差分後的誤差', ctl: ['T'], say: R`就算 $\e_{it}$ 原本互不相關，$\Delta\e_{it}$ 和 $\Delta\e_{i,t+1}$ 也共用同一個 $\e_{it}$，所以相鄰的會負相關。`, draw () {
      const T = S.T, D = Mat.D(T), q = `(T-1)\\times(T-1)`, DD = mul(D, tr(D)), a = mx(D, 'D_i', `(T-1)\\times T`, { kind: 'op' }), b = mx(tr(D), R`D_i\tp`, `T\\times(T-1)`, { kind: 'op' }), c = mx(DD, R`D_iD_i\tp`, q, { kind: 'op', res: 1 })
      return eq(a, b, '=', c) + prod(a, b, c, 0, T > 2 ? [0, 1] : [0, 0]) + `<div class="note">${tex(R`\operatorname{var}(\Delta\e_i\mid X_i)=\sigma_\e^2D_iD_i\tp,\qquad\rho(1)=\frac{-1}{2}`, true)}<p>${fmt('這就是 $\\theta=-1$ 的 MA(1)。FD 沒處理這個相關，所以 $\\e_{it}$ iid 而且 $T>2$ 時，FE 較有效率。把它處理掉剛好就回到 FE：')}</p>${tex(R`D_i\tp(D_iD_i\tp)^{-1}D_i=M_i`, true)}<p>${fmt('反過來，$\\e_{it}$ 是 random walk 時，$\\Delta\\e_{it}$ 才是 iid，換 FD 較有效率。')}</p></div>`
    } }] },

  { id: 'dummy', t: 'Dummy 與 FWL', node: 'FE', sub: R`每個人放一個 dummy，和減平均是同一件事。`, f: R`Y=X\b+Du+\e||D=\operatorname{diag}(\one_{T_1},\dots,\one_{T_N})`, steps: [
    { t: 'D 長什麼樣', ctl: ['u', 'T'], say: R`$D$ 一行是一個人。乘上 $u$，就是把每個人的 $u_i$ 複製 $T$ 次。這個 $D$ 是 dummy，和差分用的 $D_i$ 不同。`, draw () {
      const d = data(), D = kron(I(N), J(S.T, 1)), a = mx(D, 'D', R`n\times N=${N * S.T}\times3`, { kind: 'data', rp: (r, c) => D[r][c] ? c : -1, top: sep }), b = mx(d.u.map(x => [x]), 'u', R`N\times1=3\times1`, { kind: 'data', rp: r => r }), c = mx(mul(D, d.u.map(x => [x])), 'Du', R`n\times1=${N * S.T}\times1`, { kind: 'data', rp: per, top: sep, res: 1 })
      return eq(a, b, '=', c) + prod(a, b, c)
    } },
    { t: '為什麼等於減平均', ctl: ['T'], say: R`FWL：先把 $X$、$Y$ 對 $D$ 跑回歸，拿殘差。做這件事的矩陣 $M_D$，對角線上剛好排著每個人的 $M_i$。`, draw () {
      const T = S.T, n = N * T, D = kron(I(N), J(T, 1)), PD = kron(I(N), Mat.P(T)), o = { kind: 'op', top: sep, left: sep, small: 1 }
      return `<div class="sm">` + eq(mx(PD, R`P_D=D(D\tp D)^{-1}D\tp`, nn(), o)) + eq(mx(add(I(n), PD, -1), R`M_D=I_n-P_D=\operatorname{diag}(M_i)`, nn(), o)) + `</div><div class="note"><p>${fmt(`$D\\tp D=TI_N$，反矩陣就是除以 $T$，所以 $P_D$ 在每個人的方塊裡都是 $\\frac{1}{${T}}$，也就是換成個人平均。$M_DY$ 留下的殘差就是 $\\dot Y$。`)}</p></div>`
    } },
    { t: '兩種算法同一個答案', ctl: ['u', 'T'], say: R`左邊是把 dummy 全放進去一起估，右邊是先減平均再估。`, draw () {
      const d = data(), X = d.X.flat(), D = kron(I(N), J(S.T, 1)), Z = X.map((r, i) => [...r, ...D[i]]), full = mul(inv(mul(tr(Z), Z)), mul(tr(Z), d.Y.flat())), fe = est('fe', d).b
      return eq(mx(Z, R`[\,X\;\;D\,]`, R`n\times(k+N)=${N * S.T}\times5`, { kind: 'data', rp: (r, c) => c < 2 ? per(r) : Z[r][c] ? c - 2 : -1, top: sep, left: c => c === 2 }), R`\xrightarrow{\text{OLS}}`, mx(full, R`(\bh\tp,\hat u\tp)\tp`, R`5\times1`, { mark: r => r < 2, rp: r => r - 2 }), R`\text{vs}`, mx(fe, R`\bh_{fe}`, k1, { mark: () => true })) + `<div class="note"><p>${fmt('框起來的兩格一模一樣。下面三格是 $\\hat u_i=\\bar Y_i-\\bar X_i\\tp\\bh_{fe}$。每個 $\\hat u_i$ 只靠自己的 $T$ 筆，所以 $T$ 固定時不一致，$\\bh_{fe}$ 則沒有這個問題。')}</p></div>`
    } }] },

  { id: 'tw', t: 'Two-way FE', node: 'TW', sub: R`除了 $u_i$，每一期還有大家共同的 $v_t$。橫的、直的平均都要減。這是 2025 第 3 題。`, f: R`\ddot Y_{it}=Y_{it}-\bar Y_{i\cdot}-\bar Y_{\cdot t}+\bar Y_{\cdot\cdot}`, steps: [
    { t: '橫的減、直的減', ctl: ['tw', 'T', 'u'], say: R`這裡把 $Y$ 排成表：一列一個人，一行一期。按按鈕一步一步做，看 $u_i$、$v_t$ 各剩下什麼。`, draw () {
      const d = data({ v: 1 }), T = S.T, st = +S.tw, g = L => L.map(r => r.map(c => c[0])), wrap = A => A.map(r => r.map(x => [x])), f = A => g(twoway({ X: wrap(A), Y: wrap(A) }, st).Y)
      const uA = d.u.map(u => Array(T).fill(u)), vA = d.u.map(() => V.slice(0, T)), o = { kind: 'data', rp: r => r }, dim = `N\\times T=3\\times${T}`
      const say = [R`$Y_{it}=X_{it}\tp\b+u_i+v_t+\e_{it}$。框起來的兩張表是混在裡面的 $u_i$ 和 $v_t$。`, R`每列減自己的平均。$u_i$ 沒了，$v_t$ 還在。`, R`每行再減那一期的平均。$v_t$ 的起伏沒了，但整張表多減了一次總平均，留下同一個常數。`, R`把總平均加回來，框起來的兩張表都變成零，只剩 $\ddot X_{it}\tp\b+\ddot\e_{it}$。`][st], nm = ['Y_{it}', R`Y_{it}-\bar Y_{i\cdot}`, R`Y_{it}-\bar Y_{i\cdot}-\bar Y_{\cdot t}`, R`\ddot Y_{it}`][st]
      const xe = d.X.map((x, i) => x.map((z, t) => 2 * z[0] + z[1] + d.E[i][t][0])), L = t => st ? `${t}\\text{ 剩下的}` : t, hot = k => ({ mark: () => !!k })
      return eq(mx(f(g(d.Y)), nm, dim, o), '=', mx(f(uA), L('u_i'), dim, { ...o, ...hot(1) }), '+', mx(f(vA), L('v_t'), dim, { kind: 'n', ...hot(1) }), '+', mx(f(xe), L(R`(X_{it}\tp\b+\e_{it})`), dim, o)) + `<div class="note"><p>${fmt(say)}</p></div>`
    } },
    { t: '寫成矩陣', ctl: ['T'], say: R`$Y$ 先排人再排期。$M_T$ 在一個人裡面減平均，$M_N$ 在人和人之間減平均，兩個合起來就是 two-way。`, draw () {
      const T = S.T, o = { kind: 'op' }
      return eq(mx(Mat.M(N), R`M_N`, R`N\times N=3\times3`, o), R`\otimes`, mx(Mat.M(T), 'M_T', TT(), o)) + `<div class="sm">` + eq('=', mx(kron(Mat.M(N), Mat.M(T)), R`M_N\otimes M_T`, nn(), { ...o, top: sep, left: sep })) + `</div><div class="note"><p>${fmt('每個人的位置放一個 $M_T$，前面乘上 $M_N$ 對應的數字。和 one-way 的 $\\operatorname{diag}(M_i)$ 比，多了人和人之間的格子，那些就是在減時間平均。')}</p></div>`
    } },
    { t: '只減一邊會怎樣', ctl: ['u', 'T'], say: R`資料裡真的有 $v_t$。看看只做 one-way FE，和兩邊都減，估出來差多少。`, draw () {
      const d = data({ v: 1 }), w = twoway(d), m = ols(w.X, w.Y), p = est('pool', d).b[0][0], f = est('fe', d).b[0][0]
      return eq(mx(m.XX, R`\sum_i\ddot X_i\tp\ddot X_i`, kk), mx(m.XY, R`\sum_i\ddot X_i\tp\ddot Y_i`, k1), R`\Rightarrow`, mx(m.b, R`\bh`, k1)) + rows([['Pooled', p, 'd0'], ['One-way FE', f, 'd1'], ['Two-way FE', m.b[0][0], 'd2']], 1.5, 5) + `<div class="note"><p>${fmt('標準誤一樣夾三明治，把 $\\dot X_i$ 換成 $\\ddot X_i$，對 $i$ cluster。完整作答在 <a href="index.html#Q3">2025 第 3 題</a>。')}</p></div>`
    } }] }
]

/* ── 畫面 ── */
let tab = 0, step = 0
const cur = () => TABS[tab].steps[step]
function stage () {
  prods = []; mats = 0; $('#stage').innerHTML = cur().draw(); prods.forEach((p, k) => choose(k, ...p.pick))
  $$('#ctl label').forEach((l, i) => { const o = l.querySelector('output'); if (o) { const t = document.createElement('div'); t.innerHTML = CTL[cur().ctl[i]](); o.innerHTML = t.querySelector('output').innerHTML } l.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(S[b.dataset.set]) === b.dataset.v)) })
}
function render () {
  const t = TABS[tab], c = cur(), last = step === t.steps.length - 1, nx = last ? TABS[tab + 1] : null
  $$('#tabs a').forEach((a, i) => { a.classList.toggle('on', i === tab); i === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') })
  const on = $('#tabs .on'); on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.clientWidth / 2 + on.offsetWidth / 2
  $('#main').innerHTML = `<header><h1>${t.t}</h1><p class="sub">${fmt(t.sub)}</p><div class="big">${t.f.split("||").map(x => tex(x, true)).join("")}</div></header>
  <nav class="steps" aria-label="步驟">${t.steps.map((s, i) => `<a href="#${t.id}/${i + 1}"${i === step ? ' class="on" aria-current="step"' : ''}><i>${i + 1}</i>${s.t}</a>`).join('')}</nav>
  <p class="say">${fmt(c.say)}</p><div id="ctl">${c.ctl.map(k => CTL[k]()).join('')}</div><div id="stage"></div>
  <footer>${last && !nx ? '<span></span>' : `<a class="next" href="#${last ? nx.id + '/1' : t.id + '/' + (step + 2)}">下一步：${last ? nx.t : t.steps[step + 1].t}</a>`}<a href="index.html#${t.node}">回地圖看「${t.t}」的推導</a></footer>`
  document.title = t.t + '｜Panel 矩陣'; stage()
}
function route () {
  const [a, b] = location.hash.slice(1).split('/'), i = TABS.findIndex(t => t.id === a); const same = i === tab
  tab = i < 0 ? 0 : i; step = Math.min(TABS[tab].steps.length, Math.max(1, +b || 1)) - 1; render(); if (!same) scrollTo(0, 0)
}
$('#tabs').innerHTML = TABS.map(t => `<a href="#${t.id}">${t.t}</a>`).join('')
document.addEventListener('click', e => {
  const b = e.target.closest('[data-set]'); if (b) { S[b.dataset.set] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; return stage() }
  const c = e.target.closest('#stage .c'); if (!c) return; const f = c.closest('.mx'), m = +f.dataset.m
  if (f.dataset.act === 'person') { S.i = per(+c.dataset.r); return stage() }
  const k = prods.findIndex(p => p.C.m === m); if (k >= 0) choose(k, +c.dataset.r, +c.dataset.c)
})
for (const ev of ['mouseover', 'focusin']) document.addEventListener(ev, e => { const c = e.target.closest?.('.mx.res .c'); if (!c) return; const k = prods.findIndex(p => p.C.m === +c.closest('.mx').dataset.m); if (k >= 0) choose(k, +c.dataset.r, +c.dataset.c) })
document.addEventListener('input', e => { if (e.target.dataset.k) { S[e.target.dataset.k] = +e.target.value; stage() } })
addEventListener('hashchange', route); route()
