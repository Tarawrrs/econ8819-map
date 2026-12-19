// 內容檔：節點、箭頭、考古題。公式用 $...$ 與 $$...$$，分數一律 \frac。
const R = String.raw

const CH = {
  ts: { x: 0,    n: '2', t: '時間序列', q: '只有一條路徑，前後期又相依，怎麼估？' },
  gm: { x: 1200, n: '1', t: 'GMM',      q: '把「誰和誤差無關」寫成方程，再解出 $\\b$' },
  pd: { x: 2400, n: '3', t: 'Panel',    q: '看不到的個人特質 $u_i$ 混在誤差裡，怎麼辦？' }
}

const PDF = {
  gmm: 'GMM 講義', ts1: 'Time Series 講義 I', ts2: 'Time Series 講義 II', pd1: 'Panel 講義 I', pd2: 'Panel 講義 II',
  hw1: 'HW1 題解', hw2: 'HW2 題目', hw3: 'HW3 題解', ta1: 'TA 1', ta2: 'TA 2', ta3: 'TA 3', ta4: 'TA 4', final: '2025 期末考'
}

// x 是該章內的中心座標，r 是第幾列
const N = {
/* ───────────── GMM ───────────── */
MOM: { c:'gm', x:530, r:0, w:270, t:'矩條件', f:R`$E[g_i(\b_0)]=0$`,
  lead:R`整門課的估計量都從一句「誰和誤差無關」開始。把它寫成期望值等於零，再用樣本平均代替期望值。`,
  s:[
    ['寫法', R`$$g_i(\b)=Z_i(Y_i-X_i\tp\b)$$ $$\bar g_n(\b)=\frac1n\sum_{i=1}^n g_i(\b)=\frac1n\left(Z\tp Y-Z\tp X\b\right)$$`],
    ['什麼時候只有一個解（識別）', R`令 $Q=E[Z_iX_i\tp]$，大小是 $\ell\times k$。唯一解的條件是 $$\operatorname{rank}(Q)=k.$$ $\ell\ge k$ 只是必要條件。工具和 $X$ 無關時，工具再多 rank 還是不夠。`],
    [R`數一數 $\ell$ 和 $k$`, R`<ul><li>$\ell<k$　方程不夠，無法識別。</li><li>$\ell=k$　剛好，直接解。→ [[OLS]]、[[IV]]</li><li>$\ell>k$　配不平，改成讓它最小。→ [[GMM]]</li></ul>`]
  ],
  src:[['gmm',4],['gmm',5,'識別'],['gmm',18,'假設 GMM 1'],['hw1',2,'Problem 1']] },

OLS: { c:'gm', x:530, r:1, w:270, t:'OLS', f:R`$E[X_i\e_i]=0$`,
  lead:R`$X$ 自己就和誤差無關，所以拿 $X$ 當自己的工具，$Z_i=X_i$。`,
  s:[
    ['估計量', R`$$\bh_{OLS}=\left(X\tp X\right)^{-1}X\tp Y$$`],
    ['為什麼一致', R`$$\bh-\b_0=\Big(\frac1n\sum_i X_iX_i\tp\Big)^{-1}\frac1n\sum_i X_i\e_i\pto E[X_iX_i\tp]^{-1}\cdot 0$$`],
    ['什麼時候壞掉', R`$E[X_i\e_i]\ne0$ 時，上式右邊不會歸零。常見原因是遺漏變數、測量誤差、價格和數量同時決定。`],
    ['同一條式子還會再出現', R`[[ARP]] 把 $X_t$ 換成自己的 lag，[[POOL]] 把觀察值換成「人 × 期」，[[FE]] 先減掉個人平均。都是 OLS。`]
  ],
  src:[['gmm',8],['ta1',5]] },

IV: { c:'gm', x:530, r:2, w:270, t:'IV', f:R`$E[Z_i\e_i]=0,\;\ell=k$`,
  lead:R`$X$ 有一部分和誤差一起動。找一個 $Z$，它會推動 $X$，卻和誤差無關，只用這部分的變化來估。`,
  s:[
    ['估計量', R`$Z\tp X$ 是 $k\times k$ 方陣，可以直接求逆。$$\bh_{IV}=\left(Z\tp X\right)^{-1}Z\tp Y$$`],
    ['兩個條件', R`<ul><li>Exogeneity　$E[Z_i\e_i]=0$</li><li>Relevance　$\operatorname{rank}E[Z_iX_i\tp]=k$</li></ul>`],
    ['有控制變數時的單一係數', R`先用 FWL 把常數項和控制變數掃掉，記成 $\tilde Z,\tilde P,\tilde Y$，得到 $$\hat\delta=\frac{\sum_i\tilde Z_i\tilde Y_i}{\sum_i\tilde Z_i\tilde P_i}.$$ 分母就是 relevance：它的期望值不能是零。`],
    ['分配', R`$$\sqrt n(\bh_{IV}-\b_0)\dto\N\!\left(0,\;Q^{-1}\Omega\,(Q^{-1})\tp\right)$$ 這是 [[VAR]] 在 $\ell=k$ 的特例，$W$ 會消掉。`]
  ],
  trap:R`外生的控制變數和常數項也是自己的工具，$\ell$ 和 $k$ 都要把它們算進去。兩邊加一樣多，所以 $\ell-k$ 不變。`,
  src:[['gmm',9],['gmm',16,'ℓ = k 的化簡'],['hw1',2,'Problem 1(c)']], ex:['Q5'] },

GMM: { c:'gm', x:400, r:3, w:250, t:'GMM', f:R`$\min_\b\; n\,\bar g_n\tp W\bar g_n$`,
  lead:R`方程比未知數多，通常沒有一個 $\b$ 能讓所有樣本 moments 同時為零。退一步，讓它們「加權後離零最近」。`,
  s:[
    ['目標函數', R`$$J(\b)=n\,\bar g_n(\b)\tp W\,\bar g_n(\b),\qquad W\succ0$$`],
    ['FOC', R`$$\hat Q\tp W\,\bar g_n(\bh)=0,\qquad \hat Q=\frac1n Z\tp X$$ 剩下的 moment 誤差，和參數能推動的方向加權垂直。`],
    ['估計量', R`$$\bh_{GMM}=\left(X\tp ZWZ\tp X\right)^{-1}X\tp ZWZ\tp Y$$`],
    [R`怎麼選 $W$，決定你得到誰`, R`<ul><li>$W=\big(\frac1n Z\tp Z\big)^{-1}$　→ [[TSLS]]</li><li>$W=\Omega^{-1}$　→ [[EFF]]</li><li>$\ell=k$　→ $W$ 消掉，回到 [[IV]]</li></ul>`]
  ],
  trap:R`把 $W$ 乘上常數 $c>0$，$\bh$ 不變，但 $J$ 的數值會跟著乘 $c$。做 [[J]] 時不能隨便縮放。`,
  more:['把它看成投影', R`$\hat q=\frac1n Z\tp Y$ 是 $\mathbb R^\ell$ 裡的一個點，$\hat Q\b$ 只能走遍 $k$ 維的 $\operatorname{col}(\hat Q)$。GMM 就是在這個子空間裡找離 $\hat q$ 最近的點，距離用 $W$ 量。等於拿 $\hat q$ 對 $\hat Q$ 做 WLS。`],
  src:[['gmm',12,'criterion'],['gmm',15,'FOC 與解'],['hw1',3,'Problem 2']], ex:['Q5'] },

VAR: { c:'gm', x:860, r:3, w:250, t:'漸近分配', f:R`$\sqrt n(\bh-\b_0)\dto\N(0,V)$`,
  lead:R`題目說「derive its asymptotic distribution」就是在考這裡。五行，每一章都一樣，只有第 2 和第 4 行的定理要換。`,
  s:[
    ['五行模板', R`<ol>
      <li>代入模型　$$\bh-\b_0=A_n\,\bar g_n(\b_0),\quad A_n=(\hat Q\tp W_n\hat Q)^{-1}\hat Q\tp W_n$$</li>
      <li>LLN　$\hat Q\pto Q$、$W_n\pto W$，由 CMT 得 $A_n\pto A=(Q\tp WQ)^{-1}Q\tp W$</li>
      <li>$\bar g_n(\b_0)\pto0$，所以 $\bh\pto\b_0$</li>
      <li>CLT　$\sqrt n\,\bar g_n(\b_0)\dto\N(0,\Omega)$，$\Omega=E[\e_i^2Z_iZ_i\tp]$</li>
      <li>Slutsky　$\sqrt n(\bh-\b_0)\dto\N(0,A\Omega A\tp)$</li></ol>`],
    ['Sandwich', R`$$V=(Q\tp WQ)^{-1}\,Q\tp W\Omega WQ\,(Q\tp WQ)^{-1}$$ 估計時換成 $\hat Q$ 和 $\hat\Omega=\frac1n\sum_i\hat\e_i^2Z_iZ_i\tp$。`],
    ['換章時換哪兩行', R`<table><tr><th></th><th>第 2 行</th><th>第 4 行</th></tr>
      <tr><td>iid</td><td>Kolmogorov LLN</td><td>Lindeberg–Lévy</td></tr>
      <tr><td>時間序列</td><td>[[ERG|Ergodic theorem]]</td><td>[[MDS|MDS CLT]]</td></tr>
      <tr><td>Panel</td><td>對 $i$ 平均，$N\to\infty$</td><td>每個人的 $X_i\tp\e_i$ 當一筆</td></tr></table>`]
  ],
  trap:R`$V$ 是放大 $\sqrt n$ 之後的變異數。報標準誤要除回來：$\widehat{SE}_j=\sqrt{\frac{\hat V_{jj}}{n}}$。`,
  more:['為什麼假設突然變成四階動差', R`LLN 要 $E|Z_{ij}X_{ir}|<\infty$，二階動差就夠。CLT 要 $\operatorname{var}(Z_i\e_i)$ 有限，也就是 $$E[\e_i^2\|Z_i\|^2]\le\left(E\e_i^4\right)^{\frac12}\left(E\|Z_i\|^4\right)^{\frac12}.$$ 四階動差是方便的充分條件。`],
  src:[['gmm',24],['ta1',18,'三步推導'],['hw1',4,'Problem 3']], ex:['Q3','Q5'] },

TSLS: { c:'gm', x:215, r:4, w:250, t:'2SLS', f:R`$W=\left(\frac1n Z\tp Z\right)^{-1}$`,
  lead:R`不用先知道任何參數就能算的一組權重。因為一定一致，也常拿來當 two-step 的第一步。`,
  s:[
    ['估計量', R`$$\bh_{2SLS}=\left(X\tp P_ZX\right)^{-1}X\tp P_ZY$$ $$P_Z=Z(Z\tp Z)^{-1}Z\tp$$`],
    ['兩階段的意思', R`第一階段 $\hat X=P_ZX$，留下 $X$ 中能被工具解釋的部分。第二階段拿 $Y$ 對 $\hat X$ 做 OLS。`],
    ['什麼時候已經最有效率', R`若 $E[\e_i^2\mid Z_i]=\sigma^2$，由 LIE 得 $$\Omega=E\big[Z_iZ_i\tp E(\e_i^2\mid Z_i)\big]=\sigma^2E[Z_iZ_i\tp].$$ 它的權重和 $\Omega^{-1}$ 只差一個常數。`],
    ['異質變異時', R`依然一致，標準誤改用 sandwich。只是通常比 [[EFF]] 抖。`]
  ],
  trap:R`只有 $E[\e_i^2]=\sigma^2$ 不夠，要的是**給定 $Z_i$ 之後**還是常數。`,
  src:[['gmm',17],['gmm',31,'2SLS 何時有效率'],['ta1',23],['hw1',6,'Problem 4(a)']], ex:['Q5'] },

EFF: { c:'gm', x:860, r:4, w:250, t:'Efficient GMM', o:'Efficient', f:R`$W=\Omega^{-1}$`,
  lead:R`噪音大的 moment，偏離一點沒什麼；噪音小的，偏離一點就很可疑。所以權重用變異數的倒數。`,
  s:[
    ['結果', R`Sandwich 中間消掉，剩下 $$V_0=\left(Q\tp\Omega^{-1}Q\right)^{-1}$$ $$V(W)-V_0\succeq0\quad\text{對任何 }W\succ0$$`],
    ['考場上怎麼說明「比 2SLS 有效率」', R`兩者用同一組 moments，都一致。2SLS 的權重不一定是 $\Omega^{-1}$，所以漸近變異數不會比較小。若 $E[\e_i^2\mid Z_i]=\sigma^2$，兩者打平。`],
    ['和 RE 的關係', R`[[RE]] 用 $\Omega_i^{-1}$ 加權殘差，這裡用 $\Omega^{-1}$ 加權 moments，是同一個道理。`]
  ],
  trap:R`講義 p.29 寫「$W\ne\Omega^{-1}$ 時差矩陣就 positive definite」，這句不成立，你在 HW1 的 5(c) 證過。正確的打平條件是 $WQ=\Omega^{-1}QC$，$C$ 可逆。`,
  more:['效率證明（HW1 Problem 5）', R`令 $A_0=V_0Q\tp\Omega^{-1}$、$D=A-A_0$。<br>因為 $AQ=A_0Q=I_k$，所以 $DQ=0$。<br>又 $\Omega A_0\tp=QV_0$，交叉項 $D\Omega A_0\tp=DQV_0=0$。$$V(W)=(A_0+D)\,\Omega\,(A_0+D)\tp=V_0+D\Omega D\tp\succeq V_0$$`],
  src:[['gmm',28],['gmm',30,'「efficient」的範圍'],['hw1',8,'Problem 5']], ex:['Q5'] },

TWO: { c:'gm', x:530, r:5, w:270, t:'Two-step GMM', o:'Two-step', f:R`$\hat W=\hat\Omega^{-1}$`,
  lead:R`$\Omega$ 裡有看不到的 $\e_i$。先隨便用一個一致的估計量算殘差，估出 $\Omega$，再重估一次。`,
  s:[
    ['步驟', R`<ol><li>用 [[TSLS]] 得 $\tilde\b$，殘差 $\tilde\e_i=Y_i-X_i\tp\tilde\b$</li>
      <li>$$\hat\Omega=\frac1n\sum_{i=1}^n\tilde\e_i^2\,Z_iZ_i\tp$$</li>
      <li>$$\bh=\left(X\tp Z\hat\Omega^{-1}Z\tp X\right)^{-1}X\tp Z\hat\Omega^{-1}Z\tp Y$$</li></ol>`],
    ['分配', R`$$\sqrt n(\bh-\b_0)\dto\N\!\left(0,\left(Q\tp\Omega^{-1}Q\right)^{-1}\right)$$ $$\hat V=\left(\hat Q\tp\hat\Omega^{-1}\hat Q\right)^{-1}$$`],
    ['為什麼第一步只要一致就好', R`$\tilde\b\pto\b_0$ 就有 $\hat\Omega\pto\Omega$，再由 CMT 得 $\hat\Omega^{-1}\pto\Omega^{-1}$。權重的估計誤差不影響一階分配。`]
  ],
  more:['Iterated 與 CU-GMM', R`Iterated GMM：拿新的 $\bh$ 再更新權重，重複到收斂。<br>CU-GMM：讓 $\hat\Omega(\b)$ 跟著 $\b$ 一起動，目標函數不再是二次式，只能數值求解。<br>三者漸近效率相同，有限樣本的數值不同。`],
  src:[['gmm',33],['gmm',36,'定理'],['gmm',37,'Iterated'],['ta1',26],['hw1',6,'Problem 4(b)']], ex:['Q5'] },

WALD: { c:'gm', x:325, r:6, w:250, t:'Wald test', f:R`$H_0:\;r(\b_0)=\theta_0$`,
  lead:R`估完之後想檢定的是**參數**，例如某個係數是不是零。`,
  s:[
    ['統計量', R`$\hat\theta=r(\bh)$，$R$ 是 $r$ 對 $\b$ 的偏微分，排成 $k\times q$。由 delta method $$V_\theta=R\tp V_\b R$$ $$\mathcal W=n\,(\hat\theta-\theta_0)\tp\hat V_\theta^{-1}(\hat\theta-\theta_0)\dto\chi^2_q$$`],
    [R`$q$ 是什麼`, R`$q$ 是限制的個數。只檢定一個係數時，$\mathcal W$ 就是 $t$ 值的平方。`]
  ],
  trap:R`Wald 問「參數等不等於某個值」，[[J]] 問「這組工具彼此矛不矛盾」。自由度一個是 $q$，一個是 $\ell-k$。`,
  src:[['gmm',40]] },

J: { c:'gm', x:735, r:6, w:270, t:'Hansen J test', o:'J test', f:R`$J\dto\chi^2_{\ell-k}$`,
  lead:R`估 $k$ 個參數只用掉 $k$ 個方向，還剩 $\ell-k$ 個方向的 moment 沒被迫歸零。如果工具都有效，它們也該很接近零。`,
  s:[
    ['寫法', R`$$H_0:E[Z_i\e_i]=0\qquad H_1:E[Z_i\e_i]\ne0$$ $$J=n\,\bar g_n(\bh)\tp\,\hat\Omega^{-1}\,\bar g_n(\bh)\dto\chi^2_{\ell-k}$$ $J$ 大於臨界值就拒絕。`],
    [R`已知 $H_t$ 有效，只懷疑 $S_t$`, R`維持 $E[H_t\e_t]=0$，虛無改成 $E[S_t\e_t]=0$。一個內生變數、兩個工具，$\ell-k=1$，統計量用 $\chi^2_1$。<br>只用 $H_t$ 時剛好識別，$J=0$，所以差額就是 $J$ 本身。`],
    ['限制', R`<ul><li>$\ell=k$ 時 $J=0$，沒有東西可檢定。</li><li>拒絕只說「有人不合」，沒說是誰。</li><li>沒拒絕也不等於全部有效。</li></ul>`]
  ],
  trap:R`權重一定要用 $\hat\Omega^{-1}$。用 2SLS 的權重，只有在同質變異並除以 $\hat\sigma^2$ 時才會是 $\chi^2$。`,
  more:[R`為什麼是 $\ell-k$（推導）`, R`令 $S_n=\sqrt n\,\bar g_n(\b_0)$、$U_n=\Omega^{-\frac12}S_n\dto\N(0,I_\ell)$、$H=\Omega^{-\frac12}Q$。$$\sqrt n\,\bar g_n(\bh)=(I-QA_0)S_n+o_p(1)$$ 左乘 $\Omega^{-\frac12}$，得到 $(I-P_H)U_n+o_p(1)$，$P_H$ 是投影到 $k$ 維空間的矩陣。$$J=U_n\tp(I-P_H)U_n+o_p(1)\dto\chi^2_{\ell-k}$$ $I-P_H$ 對稱且 idempotent，rank 是 $\ell-k$。`],
  src:[['gmm',41],['gmm',42,'定理'],['gmm',48,'模擬'],['hw1',7,'Problem 4(c)']], ex:['Q5'] },

/* ───────────── Time Series ───────────── */
TS0: { c:'ts', x:540, r:0, w:290, t:'時間序列資料', f:R`$\{Y_1,\dots,Y_T\}$ 彼此相依`,
  lead:R`GMM 那套推導靠 iid 版的 LLN 和 CLT。現在觀察值前後相依，兩個定理都要找替代品。`,
  s:[
    ['這一章分兩條線', R`<ul><li>**推論**　把 LLN 和 CLT 補回來。[[STAT]] → [[ERG]] → [[MDS]]</li><li>**模型**　用 shocks 描述相依。[[WOLD]] → [[MA]]、[[AR]]</li></ul>`],
    ['最後會合', R`[[ARP]] 用 OLS 估 AR，需要左線的 ergodic theorem 和 MDS CLT。`]
  ],
  src:[['ts1',4],['ts1',10]] },

STAT: { c:'ts', x:540, r:1, w:290, t:'Stationarity', f:R`$\operatorname{cov}(Y_t,Y_{t-k})=\gamma(k)$`,
  lead:R`只看得到一條路徑，所以至少要讓「分配的特徵」不隨時間改變，才有東西可以估。`,
  s:[
    ['兩種定義', R`<ul><li>**Covariance (weak)**　$E(Y_t)=\mu$、變異數有限，$\gamma(k)$ 只看間隔 $k$，不看 $t$。</li><li>**Strict**　任意一段的 joint distribution 平移後不變。</li></ul>`],
    ['互相推得出來嗎', R`Strict 加上有限變異數，可推出 weak。反過來不行。Strict 但變異數無限的序列不是 weak。`],
    ['五個例子一次記', R`<table><tr><th></th><th>weak</th><th>strict</th><th>ergodic</th></tr>
      <tr><td>$Y_t=Z$</td><td>✓</td><td>✓</td><td>✗</td></tr>
      <tr><td>MA(1)，$\e_t$ iid</td><td>✓</td><td>✓</td><td>✓</td></tr>
      <tr><td>$Y_t=t$</td><td>✗</td><td>✗</td><td>—</td></tr>
      <tr><td>$Y_t=\sqrt t\,\e_t$</td><td>✗</td><td>✗</td><td>—</td></tr>
      <tr><td>$Y_t=Y_{t-1}+\e_t$</td><td>✗</td><td>✗</td><td>—</td></tr></table>`],
    ['最好用的性質', R`對 strict stationary 的序列，每期都套同一個函數 $X_t=\phi(Y_t,Y_{t-1},\dots)$，$X_t$ 仍然 strict stationary。`]
  ],
  src:[['ts1',12,'weak'],['ts1',15,'strict'],['ts1',16,'例子'],['ts1',17,'transformation'],['hw2',1,'Problem 1']] },

ERG: { c:'ts', x:140, r:2, w:250, t:'Ergodicity', f:R`$\bar Y_T\pto\mu$`,
  lead:R`一條很長的路徑，能不能代表整個母體？Ergodic 就是保證它會走遍各種狀態，不會卡住。`,
  s:[
    ['為什麼平穩還不夠', R`令每一期 $Y_t=Z$，同一次抽出的隨機變數。它平穩，但看一萬期還是只看到一個 $Z$，$\bar Y_T=Z\not\to\mu$。`],
    ['Ergodic theorem', R`若 $Y_t$ strict stationary、ergodic、$E|Y_t|<\infty$，則 $$\bar Y_T=\frac1T\sum_{t=1}^TY_t\pto E(Y_t).$$ 這就是時間序列版的 LLN。`],
    [R`怎麼用在 $\hat\gamma(k)$`, R`$X_t=Y_tY_{t-k}$ 是同一個 transformation，所以也 stationary、ergodic。$E|X_t|\le E[Y_t^2]<\infty$，於是 $\hat\gamma(k)\pto\gamma(k)$。`],
    ['樣本平均的變異數', R`$$\operatorname{var}(\bar Y_T)=\frac{\gamma(0)}{T}+\frac2T\sum_{\ell=1}^{T-1}\left(1-\frac{\ell}{T}\right)\gamma(\ell)$$ 第二項是相依的代價，iid 時為零。`]
  ],
  trap:R`Ergodic 只推得出 $\gamma(k)$ 的**平均**趨零，推不出每個 $\gamma(k)\to0$。`,
  src:[['ts1',19],['ts1',23,'定理'],['ts1',24,'證明'],['ta2',30,'變異數怎麼數'],['hw2',1,'Problem 1(c)(d)']], ex:['Q1'] },

MDS: { c:'ts', x:140, r:3, w:250, t:'MDS 與 CLT', f:R`$E[\e_t\mid\mathcal F_{t-1}]=0$`,
  lead:R`平均會收斂了，還缺分配。只要「用過去完全猜不到這期的平均」，就有 CLT 可用，不必 iid。`,
  s:[
    ['MDS CLT', R`$u_t$ 是 strict stationary、ergodic 的 MDS，且 $E[u_tu_t\tp]=\Sigma<\infty$，則 $$\frac1{\sqrt T}\sum_{t=1}^Tu_t\dto\N(0,\Sigma).$$`],
    ['四種 shock，由強到弱', R`$$\text{iid}\Rightarrow\text{同質變異 MDS}\Rightarrow\text{MDS}\Rightarrow\text{white noise}$$ 每一步都假設均值零、變異數有限，而且反過來都不成立。`],
    ['兩個必背反例（$u_t$ iid $\\N(0,1)$）', R`<ul><li>$\e_t=u_tu_{t-1}$　是 MDS，但不是 iid。$E[\e_t^2\mid\mathcal F_{t-1}]=u_{t-1}^2$，波動可以預測。</li><li>$\e_t=u_t+u_{t-1}u_{t-2}$　是 white noise，但不是 MDS。條件期望是 $u_{t-1}u_{t-2}$。</li></ul>`],
    ['接回 GMM', R`$X_t$ 在 $t-1$ 期已知時，$E[X_t\e_t\mid\mathcal F_{t-1}]=X_tE[\e_t\mid\mathcal F_{t-1}]=0$，所以 $X_t\e_t$ 也是 MDS。[[ARP]] 的 CLT 就從這裡來。`]
  ],
  trap:R`$E[\e_t]=0$ 推不出 MDS。一定要寫出相對哪個資訊集 $\mathcal F_{t-1}$ 算條件期望。`,
  src:[['ts1',30,'定義'],['ts1',33,'反例 1'],['ts1',35,'反例 2'],['ts1',40,'CLT'],['hw2',2,'Problem 2']] },

WOLD: { c:'ts', x:640, r:2, w:290, t:'Wold 分解', f:R`$Y_t=\mu+\sum_{j\ge0}b_j\e_{t-j}$`,
  lead:R`任何 covariance stationary 的序列，扣掉可完全預測的部分，都能寫成「現在和過去 shocks 的加總」。`,
  s:[
    ['怎麼來的', R`把 $Y_t$ 投影到自己的全部過去，剩下的 projection error 就是 $\e_t$。它均值零、彼此不相關，也就是 white noise。`],
    ['條件', R`$b_0=1$，$\sum_jb_j^2<\infty$。平方可和才能保證變異數有限。`],
    ['用 lag operator 寫', R`$LY_t=Y_{t-1}$，所以 $Y_t=\mu+b(L)\e_t$。之後的 MA、AR、ARMA 都只是在替 $b(L)$ 選一個簡單的形狀。`],
    ['能反過來寫成 AR(∞) 嗎', R`要 $b(z)=0$ 的根都在單位圓外。這叫 invertibility，見 [[MAID]]。`]
  ],
  src:[['ts2',3,'projection'],['ts2',5,'white noise'],['ts2',6,'定理'],['ts2',9,'lag operator'],['ta3',23]] },

MA: { c:'ts', x:440, r:3, w:250, t:'MA(1)', f:R`$Y_t=\mu+\e_t+\theta\e_{t-1}$`,
  lead:R`一次 shock 只影響當期和下一期。相鄰兩期因為共用 $\e_{t-1}$ 而相關，隔兩期就沒有共同的 shock。`,
  s:[
    ['動差', R`$$\gamma(k)=\begin{cases}(1+\theta^2)\sigma^2&k=0\\\theta\sigma^2&|k|=1\\0&|k|\ge2\end{cases}$$ $$\rho(1)=\frac{\theta}{1+\theta^2},\qquad|\rho(1)|\le\frac12$$`],
    ['平穩嗎', R`$\theta$ 是任何有限值都 covariance stationary。均值、變異數、$\gamma(k)$ 都和 $t$ 無關。`],
    ['IRF', R`$1,\;\theta,\;0,\;0,\dots$　見 [[IRF]]`],
    ['和 AR(1) 對照', R`MA 的 ACF 會截斷，AR 的 ACF 拖長尾。$|\theta|<1$ 時 MA(1) 可寫成 AR(∞)，$|\alpha_1|<1$ 時 AR(1) 可寫成 MA(∞)。`]
  ],
  trap:R`$|\theta|<1$ 是 **invertibility**，不是平穩條件。平穩條件 $|\alpha_1|<1$ 是 AR 的。`,
  src:[['ts2',13],['ts2',14,'MA(q)'],['ta4',3],['hw2',3,'Problem 4']], ex:['Q1'] },

AR: { c:'ts', x:855, r:3, w:250, t:'AR(1)', f:R`$Y_t=\alpha_0+\alpha_1Y_{t-1}+\e_t$`,
  lead:R`昨天的 $Y$ 直接影響今天，所以 shock 會一期一期傳下去，每傳一次乘上 $\alpha_1$。`,
  s:[
    ['往回代，什麼時候收斂', R`$$Y_t=\alpha_1^mY_{t-m}+\sum_{j=0}^{m-1}\alpha_1^j(\alpha_0+\e_{t-j})$$ $|\alpha_1|<1$ 時初始值的影響消失，得到 $$Y_t=\frac{\alpha_0}{1-\alpha_1}+\sum_{j=0}^\infty\alpha_1^j\e_{t-j}.$$`],
    ['動差', R`$$E(Y_t)=\frac{\alpha_0}{1-\alpha_1},\qquad\gamma(0)=\frac{\sigma^2}{1-\alpha_1^2}$$ $$\gamma(k)=\alpha_1\gamma(k-1)\;\Rightarrow\;\rho(k)=\alpha_1^k$$`],
    ['快速算法', R`先減掉均值，兩邊乘 $Y_{t-k}-\mu$ 再取期望。$k\ge1$ 時 $\e_t$ 和過去不相關，交叉項為零。`]
  ],
  trap:R`$\alpha_1<0$ 時 ACF 正負交替，但絕對值照樣遞減，一樣平穩。`,
  src:[['ts2',15],['ts2',17,'動差'],['ts2',19,'lag operator'],['ta3',10],['hw2',2,'Problem 3(a)']] },

MAID: { c:'ts', x:205, r:4, w:240, t:'Invertibility', f:R`$|\theta|<1$`,
  lead:R`看 ACF 分不出 $\theta$ 和 $\frac1\theta$。選 $|\theta|<1$ 的那個，因為只有它能用「現在和過去的 $Y$」還原出 shock。`,
  s:[
    ['為什麼分不出來', R`$$\frac{\frac1\theta}{1+\frac1{\theta^2}}=\frac{\theta}{1+\theta^2}$$ 而且 $(\theta,\sigma^2)$ 和 $\left(\frac1\theta,\theta^2\sigma^2\right)$ 的 $\gamma(0)$、$\gamma(1)$ 完全相同。`],
    [R`為什麼選 $|\theta|<1$`, R`$$\e_t=\sum_{j=0}^\infty(-\theta)^j(Y_{t-j}-\mu)$$ 只有 $|\theta|<1$ 時右邊收斂。這時 $\e_t$ 才是 Wold 分解裡的 projection error。`],
    ['用根來說', R`$1+\theta z=0$ 的根是 $z=-\frac1\theta$。$|\theta|<1$ 等於根在單位圓外。`]
  ],
  src:[['ts2',26],['ts2',27,'例子'],['ta4',10,'0.5 與 2'],['hw2',3,'Problem 4(b)(c)']], ex:['Q1'] },

MAEST: { c:'ts', x:205, r:5, w:240, t:'估 MA(1)', f:R`$\hat\rho(1)=\frac{\hat\theta}{1+\hat\theta^2}$`,
  lead:R`$\e_{t-1}$ 看不到，所以不能拿它當 regressor 跑 OLS。改用動差反解，或用 likelihood。`,
  s:[
    ['方法一：動差', R`<ol><li>$\hat\mu=\bar Y_T$</li><li>$\hat\rho(1)=\frac{\hat\gamma(1)}{\hat\gamma(0)}$</li><li>解 $\hat\rho\,\theta^2-\theta+\hat\rho=0$，取 $|\theta|<1$ 的根 $$\hat\theta=\frac{1-\sqrt{1-4\hat\rho(1)^2}}{2\hat\rho(1)}$$</li><li>$\hat\sigma^2=\frac{\hat\gamma(0)}{1+\hat\theta^2}$</li></ol> $\hat\rho(1)=0$ 時取 $\hat\theta=0$。`],
    ['為什麼一致', R`$\hat\gamma(k)\pto\gamma(k)$ 來自 [[ERG]]，再用 CMT。反解函數在 $|\rho|<\frac12$ 連續。`],
    ['方法二：conditional likelihood', R`設 $\e_0=0$，遞迴 $$\e_t(\mu,\theta)=Y_t-\mu-\theta\e_{t-1}(\mu,\theta).$$ 常態 shock 下最大化 likelihood，等於最小化 $\sum_t\e_t(\mu,\theta)^2$。對 $\theta$ 非線性，要數值求解。`]
  ],
  trap:R`$|\hat\rho(1)|>\frac12$ 時根號裡是負的，沒有實數解。小樣本會遇到，這時改用 likelihood。`,
  src:[['ts2',30,'likelihood'],['hw2',4,'Problem 5']], ex:['Q1'] },

ARMA: { c:'ts', x:480, r:4, w:220, t:'ARMA(p,q)', o:'ARMA', f:R`$\alpha(L)Y_t=\alpha_0+\theta(L)\e_t$`,
  lead:R`長尾用 AR 處理，前幾期的特殊形狀用 MA 處理，用較少的參數逼近 $b(L)$。`,
  s:[
    ['平穩只看 AR 那邊', R`$\alpha(z)=0$ 的根都在單位圓外，就有 $$Y_t=\mu+b(L)\e_t,\qquad b(L)=\alpha(L)^{-1}\theta(L).$$ 可逆則看 $\theta(z)$ 的根。`],
    ['更嚴重的識別失敗', R`ARMA(1,1) 當 $\alpha=-\theta$ 時，兩邊的 $(1-\alpha L)$ 消掉，變成 $Y_t=\e_t$。整條線上的參數都給出同一個模型，資料分不出來。`]
  ],
  src:[['ts2',24],['ts2',28,'共同根'],['hw2',3,'Problem 4(e)']] },

AR2: { c:'ts', x:742, r:4, w:240, t:'AR(2)', f:R`$\lambda^2-\alpha_1\lambda-\alpha_2=0$`,
  lead:R`多一個 lag，光看 $|\alpha_1|<1$ 不夠了。把兩期疊成向量，又變回「一階遞迴」，這次看矩陣的 eigenvalues。`,
  s:[
    ['疊成 VAR(1)', R`$$\begin{pmatrix}Y_t\\Y_{t-1}\end{pmatrix}=\underbrace{\begin{pmatrix}\alpha_1&\alpha_2\\1&0\end{pmatrix}}_{A}\begin{pmatrix}Y_{t-1}\\Y_{t-2}\end{pmatrix}+\begin{pmatrix}\alpha_0+\e_t\\0\end{pmatrix}$$ AR(1) 靠 $\alpha_1^m\to0$，這裡靠 $A^m\to0$，也就是 $|\lambda_1|,|\lambda_2|<1$。`],
    ['平穩三角形', R`$$\alpha_1+\alpha_2<1,\quad\alpha_2-\alpha_1<1,\quad\alpha_2>-1$$ $\alpha_0$ 是任何有限值都行，只影響均值 $\frac{\alpha_0}{1-\alpha_1-\alpha_2}$。`],
    ['圓內還是圓外？', R`eigenvalue $\lambda$ 要在單位圓**內**。多項式 $\alpha(z)=1-\alpha_1z-\alpha_2z^2$ 的根 $z=\frac1\lambda$ 要在單位圓**外**。同一件事。`]
  ],
  trap:R`題目若問 strictly stationary and ergodic，補一句「設 $\e_t$ iid（或本身 strict stationary 且 ergodic）」。只有 white noise 只能得到 covariance stationary。`,
  more:['三角形怎麼證', R`令 $f(\lambda)=\lambda^2-\alpha_1\lambda-\alpha_2$，兩根滿足 $\lambda_1+\lambda_2=\alpha_1$、$\lambda_1\lambda_2=-\alpha_2$。<br><br>**複數根**　$|\lambda|^2=\lambda\bar\lambda=-\alpha_2$，所以 $|\lambda|<1\iff\alpha_2>-1$。此時 $-\alpha_2>\frac{\alpha_1^2}4$，故 $1-\alpha_2>1+\frac{\alpha_1^2}4\ge|\alpha_1|$，另外兩條自動成立。<br><br>**實根，必要**　兩根都在 $(-1,1)$，則 $f(1)>0$、$f(-1)>0$，且 $-\alpha_2=\lambda_1\lambda_2<1$。<br><br>**實根，充分**　$f(1)>0$ 表示兩根在 $1$ 的同一側，$f(-1)>0$ 表示兩根在 $-1$ 的同一側。若都大於 $1$ 或都小於 $-1$，乘積會大於 $1$，和 $-\alpha_2<1$ 矛盾。所以都在中間。`],
  src:[['ts2',21],['ts2',23,'三角形'],['ta4',20,'companion matrix'],['hw2',2,'Problem 3(c)']], ex:['Q2'] },

UR: { c:'ts', x:1002, r:4, w:230, t:'Unit root', k:'bad', f:R`$\operatorname{var}(Y_t)=t\,\sigma^2$`,
  lead:R`$\alpha_1=1$ 時，每次 shock 都永遠留著，變異數跟著 $t$ 一直長大，不再平穩。`,
  s:[
    ['看一下發生什麼', R`$Y_0=0$ 時 $Y_t=\sum_{j=1}^t\e_j$，所以 $\operatorname{var}(Y_t)=t\sigma^2$，而且 $$\operatorname{corr}(Y_t,Y_{t-k})=\sqrt{\frac{t-k}{t}}\to1.$$`],
    ['最直接的處理', R`取差分 $\Delta Y_t=\e_t$，又回到平穩。`],
    ['範圍提醒', R`課綱 12/17 是 Nonstationary Time Series，但你給的檔案裡沒有這週的講義，所以這裡只整理到 Time Series I 和 HW2 有出現的部分。`]
  ],
  src:[['ts1',16],['ta2',20],['ta3',32],['hw2',2,'Problem 3(b)']] },

IRF: { c:'ts', x:480, r:5, w:220, t:'IRF', f:R`$\frac{\partial Y_{t+j}}{\partial\e_t}=b_j$`,
  lead:R`今天多一單位 shock，$j$ 期後 $Y$ 會差多少？答案就是 MA(∞) 寫法裡的第 $j$ 個係數。`,
  s:[
    ['三個模型對照', R`<table><tr><th></th><th>$b_0$</th><th>$b_1$</th><th>$b_2$</th><th>$b_j$</th></tr>
      <tr><td>MA(1)</td><td>$1$</td><td>$\theta$</td><td>$0$</td><td>$0$</td></tr>
      <tr><td>AR(1)</td><td>$1$</td><td>$\alpha_1$</td><td>$\alpha_1^2$</td><td>$\alpha_1^j$</td></tr>
      <tr><td>AR(2)</td><td>$1$</td><td>$\alpha_1$</td><td>$\alpha_1^2+\alpha_2$</td><td>$\alpha_1b_{j-1}+\alpha_2b_{j-2}$</td></tr></table>`],
    ['一般算法', R`AR(p) 用 companion matrix，$b_j=[A^j]_{11}$，也就是 $A^j$ 左上角那一格。`]
  ],
  src:[['ts2',25],['ta4',28],['ta4',36,'companion 算法'],['hw2',3,'Problem 3(d)、4(d)']], ex:['Q1'] },

ARP: { c:'ts', x:742, r:5, w:240, t:'用 OLS 估 AR(p)', o:'AR 的 OLS', f:R`$E[X_t\e_t]=0$`,
  lead:R`右手邊全是看得到的過去值，而且和當期 shock 不相關，直接跑 OLS。`,
  s:[
    ['估計量', R`$X_t=(1,Y_{t-1},\dots,Y_{t-p})\tp$ $$\hat\alpha=\Big(\sum_tX_tX_t\tp\Big)^{-1}\sum_tX_tY_t$$`],
    ['一致與分配', R`一致性用 [[ERG|Ergodic theorem]]。分配再加 $\e_t$ 是 MDS，用 [[MDS|MDS CLT]]： $$\sqrt T(\hat\alpha-\alpha)\dto\N(0,\;Q^{-1}\Omega Q^{-1})$$ $$Q=E[X_tX_t\tp],\quad\Omega=E[\e_t^2X_tX_t\tp]$$`],
    ['為什麼 MA 不能這樣做', R`MA 的右手邊是看不到的 $\e_{t-1}$。見 [[MAEST]]。`]
  ],
  trap:R`一到 panel 就不同了。多了 $u_i$，同樣的 lag 會讓 FE 不一致。見 [[NICK]]。`,
  src:[['ts2',29],['ta4',26]] },

/* ───────────── Panel ───────────── */
POOL: { c:'pd', x:570, r:0, w:270, t:'Pooled OLS', f:R`$Y_{it}=X_{it}\tp\b+e_{it}$`,
  lead:R`先假裝所有「人 × 期」都是普通觀察值，全部丟進同一條 OLS。`,
  s:[
    ['估計量', R`$$\bh_{pool}=\Big(\sum_iX_i\tp X_i\Big)^{-1}\sum_iX_i\tp Y_i$$ $X_i$ 是第 $i$ 個人的 $T\times k$ 矩陣。`],
    ['什麼時候可以', R`$E[X_{it}e_{it}]=0$ 就一致。講義用更強的 $E[e_{it}\mid X_i]=0$，可再得到不偏。`],
    ['兩種出事，要分開', R`<ul><li>$e_{it}$ 同一個人跨期相關　→ 點估計沒事，**標準誤**錯。→ [[CLUS]]</li><li>$e_{it}$ 裡有和 $X$ 相關的東西　→ **點估計**就錯了。→ [[EC]]</li></ul>`]
  ],
  src:[['pd1',9],['pd1',10,'strict mean independence'],['hw3',1,'Problem 1']] },

CLUS: { c:'pd', x:985, r:0, w:250, t:'Cluster SE', f:R`$\sum_iX_i\tp\hat e_i\hat e_i\tp X_i$`,
  lead:R`同一個人的 $T$ 筆不是 $T$ 份獨立資訊。把一個人當成一筆，中間的相關形狀隨便它。`,
  s:[
    ['公式', R`$$\hat V=\Big(\sum_iX_i\tp X_i\Big)^{-1}\Big(\sum_iX_i\tp\hat e_i\hat e_i\tp X_i\Big)\Big(\sum_iX_i\tp X_i\Big)^{-1}$$ 用在 FE 就把 $X_i$ 換成 $\dot X_i$，用在 FD 就換成 $\Delta X_i$。`],
    ['為什麼可行', R`$X_i\tp e_i$ 跨 $i$ 獨立，對 $N$ 個人用 LLN。所以要 $N\to\infty$，$T$ 固定沒關係。$N$ 太小就不可靠。`],
    ['不做會差多少', R`$X$ 不隨時間變時，真正的變異數是古典公式的 $1+(T-1)\rho$ 倍。$T=10$、$\rho=0.5$ 時是 $5.5$ 倍。`]
  ],
  src:[['pd1',12],['pd1',31,'FE 版'],['hw3',1,'Problem 1(c)(d)']], ex:['Q3'] },

EC: { c:'pd', x:570, r:1, w:270, t:'拆出個人效果', f:R`$e_{it}=u_i+\e_{it}$`,
  lead:R`同一個人的誤差為什麼會一起動？因為裡面有一塊不隨時間變的東西，例如能力。把它單獨寫出來。`,
  s:[
    ['接下來只問一件事', R`$$E[X_{it}u_i]=0\text{ 嗎？}$$ <ul><li>是　→ [[RE]]，利用相關結構，比較有效率</li><li>否或不確定　→ [[FE]]，把 $u_i$ 整個消掉</li></ul>`],
    ['答題時常用的判斷', R`題目寫「$X_{it}$ 對 $u_i$ 不外生」，或 $u_i$ 可解釋成能力、偏好、地區特色，就往 FE 走。`]
  ],
  src:[['pd1',13],['pd1',17,'為什麼會相關']], ex:['Q3'] },

RE: { c:'pd', x:165, r:2, w:250, t:'Random effects', o:'RE', f:R`$E[u_i\mid X_i]=0$`,
  lead:R`$u_i$ 和 $X$ 無關，不必消掉。它只讓同一個人的誤差相關，用 GLS 把這個結構吃進去，估得更準。`,
  s:[
    ['誤差結構', R`$$E[e_ie_i\tp\mid X_i]=\sigma_u^2\mathbf 1\mathbf 1\tp+\sigma_\e^2I=\sigma_\e^2\Omega_i$$`],
    ['估計量', R`$$\bh_{gls}=\Big(\sum_iX_i\tp\Omega_i^{-1}X_i\Big)^{-1}\sum_iX_i\tp\Omega_i^{-1}Y_i$$ $\sigma_u^2,\sigma_\e^2$ 換成估計值就是 feasible GLS。`],
    ['等價寫法：只減掉一部分平均', R`對 $Y_{it}-\lambda\bar Y_i$ 和 $X_{it}-\lambda\bar X_i$ 跑 OLS， $$\lambda=1-\sqrt{\frac{\sigma_\e^2}{\sigma_\e^2+T\sigma_u^2}}$$ <ul><li>$\lambda=0$　沒有 $u_i$，就是 pooled OLS</li><li>$\lambda\to1$　$T$ 或 $\sigma_u^2$ 很大，趨近 [[FE]]</li></ul>`],
    ['優點與代價', R`估得到不隨時間變的變數，FE 不行。但 $u_i$ 一旦和 $X$ 相關就不一致。`]
  ],
  src:[['pd1',14],['pd1',16,'GLS'],['hw3',2,'Problem 2']] },

FE: { c:'pd', x:570, r:2, w:250, t:'Fixed effects', o:'FE', f:R`$\dot Y_{it}=\dot X_{it}\tp\b+\dot\e_{it}$`,
  lead:R`$u_i$ 和 $X$ 有關又看不到。每個人減掉自己的平均，$u_i$ 不隨時間變，就整個消失。`,
  s:[
    ['Within transformation', R`$$\dot Y_{it}=Y_{it}-\bar Y_i\qquad\dot Y_i=M_iY_i,\quad M_i\mathbf 1=0$$ $$\bh_{fe}=\Big(\sum_i\dot X_i\tp\dot X_i\Big)^{-1}\sum_i\dot X_i\tp\dot Y_i$$`],
    ['要什麼假設', R`**Strict exogeneity**　$E[X_{is}\e_{it}]=0$，對所有 $s,t$。因為減平均會把每一期的 $\e$ 都混進來。對 $u_i$ 則完全不設限。`],
    [R`等於加 $N$ 個 dummy`, R`由 FWL，$Y$ 對 $X$ 和每人一個 dummy 跑 OLS，$\b$ 的估計值完全相同。dummy 回歸的殘差就是 within transformation。`],
    ['分配', R`$$\sqrt N(\bh_{fe}-\b)\dto\N(0,Q^{-1}\Omega Q^{-1})$$ $$Q=E[\dot X_i\tp\dot X_i],\quad\Omega=E[\dot X_i\tp\e_i\e_i\tp\dot X_i]$$ 用 [[CLUS|cluster SE]] 估。`]
  ],
  trap:R`用古典公式估 $\sigma_\e^2$ 時，自由度是 $n-N-k$，因為 $N$ 個平均也被估掉了。`,
  more:[R`估出來的 $\hat u_i$ 能信嗎`, R`$\hat u_i=\bar Y_i-\bar X_i\tp\bh_{fe}$ 不偏，但 $T$ 固定時不一致，因為每個 $u_i$ 只有 $T$ 筆資料。$\bh_{fe}$ 不受影響。`],
  src:[['pd1',18,'strict exogeneity'],['pd1',20,'within'],['pd1',24,'估計量'],['pd1',28,'dummy 與 FWL'],['hw3',3,'Problem 3']], ex:['Q3'] },

FD: { c:'pd', x:985, r:2, w:250, t:'First difference', o:'FD', f:R`$\Delta Y_{it}=\Delta X_{it}\tp\b+\Delta\e_{it}$`,
  lead:R`另一種消掉 $u_i$ 的方法：拿這期減上期。只牽涉相鄰兩期的 $\e$，比減平均乾淨，所以動態 panel 都從這裡出發。`,
  s:[
    ['估計量', R`$$\bh_\Delta=\Big(\sum_i\Delta X_i\tp\Delta X_i\Big)^{-1}\sum_i\Delta X_i\tp\Delta Y_i$$`],
    ['和 FE 比', R`<ul><li>$T=2$　兩者完全相同。</li><li>$T>2$，$\e_{it}$ iid　FE 較有效率。此時 $\Delta\e_{it}$ 是 $\theta=-1$ 的 MA(1)，$\rho(1)=-\frac12$。</li><li>$\e_{it}$ 是 random walk　$\Delta\e_{it}$ 反而是 iid，FD 較有效率。</li></ul>`]
  ],
  src:[['pd1',26],['pd1',27,'T = 2'],['hw3',4,'Problem 4']], ex:['Q4'] },

TW: { c:'pd', x:130, r:3, w:235, t:'Two-way FE', f:R`$u_i+v_t+\e_{it}$`,
  lead:R`除了個人特質，每一年也有大家共同的衝擊 $v_t$。兩邊的平均都要減。`,
  s:[
    ['Two-way within', R`$$\ddot Y_{it}=Y_{it}-\bar Y_{i\cdot}-\bar Y_{\cdot t}+\bar Y_{\cdot\cdot}$$ $$\bh=\Big(\sum_i\ddot X_i\tp\ddot X_i\Big)^{-1}\sum_i\ddot X_i\tp\ddot Y_i$$ 加回總平均，是因為它被減了兩次。`],
    ['等價做法', R`$T$ 固定時，也可以放 $T-1$ 個時間 dummy，再做一般的 FE。`],
    ['分配', R`$N\to\infty$、$T$ 固定，完整寫法見 [[Q3|2025 第 3 題]]。`]
  ],
  trap:R`對所有人都一樣的變數（例如全國利率）會和 $v_t$ 一起消掉，估不出來。`,
  src:[['final',1,'Question 3'],['pd1',28,'一維版的 dummy']], ex:['Q3'] },

HT: { c:'pd', x:392, r:3, w:235, t:'Hausman–Taylor', o:'HT', f:R`$X_{it}\tp\b+Z_i\tp\gamma$`,
  lead:R`FE 把不隨時間變的變數（如教育年數）也一起消掉了。想估它，就得多假設「有些變數和 $u_i$ 無關」，拿來當工具。`,
  s:[
    ['四類變數', R`<table><tr><th></th><th>和 $u_i$ 無關</th><th>和 $u_i$ 有關</th></tr>
      <tr><td>隨時間變</td><td>$X_{1,it}$（$k_1$ 個）</td><td>$X_{2,it}$（$k_2$ 個）</td></tr>
      <tr><td>不隨時間變</td><td>$Z_{1,i}$（$\ell_1$ 個）</td><td>$Z_{2,i}$（$\ell_2$ 個）</td></tr></table>`],
    ['工具從哪來', R`留在 level 的方程，用 $$(\dot X_1,\;\dot X_2,\;\bar X_1,\;Z_1)$$ 做 2SLS。$\dot X_2$ 已去掉平均，和 $u_i$ 無關。$\bar X_1$ 是多出來的工具，用來救 $Z_2$。`],
    ['識別條件', R`工具 $2k_1+k_2+\ell_1$ 個，參數 $k_1+k_2+\ell_1+\ell_2$ 個，所以要 $$k_1\ge\ell_2.$$`]
  ],
  src:[['pd2',9],['pd2',12,'模型'],['pd2',14,'估計']] },

FEIV: { c:'pd', x:655, r:3, w:235, t:'FE-2SLS', f:R`$E[\dot Z_i\tp\e_i]=0$`,
  lead:R`FE 只解決 $X$ 和 $u_i$ 相關。若 $X$ 連 $\e_{it}$ 也相關，減完平均之後還是需要工具。`,
  s:[
    ['做法', R`$Y,X,Z$ 全部先減個人平均，再照做 2SLS： $$\bh=\left(\dot X\tp P_{\dot Z}\dot X\right)^{-1}\dot X\tp P_{\dot Z}\dot Y$$`],
    ['識別', R`$E[\dot Z_i\tp\dot Z_i]$ 正定，且 $$\operatorname{rank}E[\dot Z_i\tp\dot X_i]=k.$$ 工具不隨時間變的話，減完就是零，不能用。`],
    ['再往前一步', R`用 $\hat\Omega=\frac1N\sum_i\dot Z_i\tp\hat\e_i\hat\e_i\tp\dot Z_i$ 的反矩陣當權重，就是 FE 版的 [[TWO]]。`]
  ],
  src:[['pd2',3],['pd2',5,'公式'],['pd2',7,'識別'],['pd2',8,'GMM']] },

NICK: { c:'pd', x:945, r:3, w:250, t:'Nickell bias', k:'bad', f:R`$E[\dot Y_{i,t-1}\dot\e_{it}]\ne0$`,
  lead:R`右手邊有 $Y_{i,t-1}$ 時，FE 會壞。減平均把過去的 $\e$ 混進誤差，而 $Y_{i,t-1}$ 正好含有它。`,
  s:[
    ['模型', R`$$Y_{it}=\alpha Y_{i,t-1}+u_i+\e_{it}$$`],
    ['偏多少（$T=3$，只有兩條方程）', R`這時 FE 等於 FD。regressor 是 $\Delta Y_{i2}$，誤差是 $\e_{i3}-\e_{i2}$，共同含有 $\e_{i2}$： $$E[\Delta Y_{i2}\Delta\e_{i3}]=-\sigma_\e^2,\quad E[(\Delta Y_{i2})^2]=\frac{2\sigma_\e^2}{1+\alpha}$$ $$\operatorname{plim}(\hat\alpha_{fe}-\alpha)=-\frac{1+\alpha}2$$`],
    [R`$T$ 大一點就沒事？`, R`偏誤是 $O\!\left(\frac1T\right)$，會變小。但推論還要 $\frac NT\to0$，$N$ 很大時仍然不行。`]
  ],
  trap:R`講義 II p.19 的 $T>3$ 公式印的似乎有誤：代 $T=3$ 得不出上面的 $-\frac{1+\alpha}2$。我用逐項展開驗算的版本在下方。`,
  more:[R`$T>3$ 的公式`, R`令 $m=T-1$ 為可用的方程數， $$B=1-\frac{1-\alpha^m}{m(1-\alpha)}$$ $$\operatorname{plim}(\hat\alpha_{fe}-\alpha)=-\frac{(1+\alpha)}{\dfrac{m-1}{B}-\dfrac{2\alpha}{1-\alpha}}$$ $m=2$ 時 $B=\frac{1-\alpha}2$，化簡後正是 $-\frac{1+\alpha}2$。假設過程已平穩。`],
  src:[['pd2',15,'模型'],['pd2',17,'T = 3'],['pd2',19,'T > 3'],['pd2',20,'N 與 T']], ex:['Q4'] },

EXO: { c:'pd', x:610, r:4, w:260, t:'外生性分三級', o:'外生性三級', f:R`$E[X_{is}\e_{it}]=0$，哪些 $s$？`,
  lead:R`「外生」要說清楚是對哪幾期的誤差。$Y_{i,t-1}$ 過不了 FE 要的那一關，但過得了較寬的那一關。`,
  s:[
    ['由弱到強', R`<table><tr><th></th><th>條件</th><th>誰只需要它</th></tr>
      <tr><td>同期</td><td>$s=t$</td><td>沒有 $u_i$ 時的 [[POOL|Pooled OLS]]</td></tr>
      <tr><td>Predetermined</td><td>$s\le t$</td><td>差分後配 lag 工具，[[AH]]、[[AB]]</td></tr>
      <tr><td>Strict</td><td>所有 $s$</td><td>[[FE]]</td></tr></table>`],
    [R`為什麼 $Y_{i,t-1}$ 不是 strict`, R`把它記成 $X_{it}$。下一期的 $X_{i,t+1}=Y_{it}$ 含有 $\e_{it}$，所以 $E[X_{i,t+1}\e_{it}]=\sigma_\e^2\ne0$。`],
    [R`$X$ 只有 predetermined 時`, R`差分後 $\Delta X_{it}$ 含 $X_{it}$，$\Delta\e_{it}$ 含 $\e_{i,t-1}$，兩者可能相關。改用 $X_{i,t-1}$ 當工具就行，因為它早於這兩期的 $\e$。`]
  ],
  src:[['pd1',18,'strict'],['pd2',27,'predetermined'],['pd2',28,'工具怎麼選'],['hw3',1,'Problem 1(a) 反例']], ex:['Q4'] },

AH: { c:'pd', x:945, r:4, w:250, t:'Anderson–Hsiao', f:R`$E[Y_{i,t-2}\,\Delta\e_{it}]=0$`,
  lead:R`先差分消掉 $u_i$。$\Delta Y_{i,t-1}$ 和 $\Delta\e_{it}$ 都含 $\e_{i,t-1}$，所以內生。再往前一期的 $Y_{i,t-2}$ 就乾淨了，拿來當 IV。`,
  s:[
    ['估計量', R`$$\Delta Y_{it}=\alpha\,\Delta Y_{i,t-1}+\Delta\e_{it}$$ $$\hat\alpha_{AH}=\frac{\sum_i\sum_tY_{i,t-2}\,\Delta Y_{it}}{\sum_i\sum_tY_{i,t-2}\,\Delta Y_{i,t-1}}$$`],
    ['證一致', R`$$\hat\alpha_{AH}-\alpha\pto\frac{E[\sum_tY_{i,t-2}\Delta\e_{it}]}{E[\sum_tY_{i,t-2}\Delta Y_{i,t-1}]}=0$$ <ul><li>分子為零：$Y_{i,t-2}$ 只含 $t-2$ 以前的 $\e$，且 $\e_{it}$ 跨期不相關。</li><li>分母不為零：relevance。</li></ul>`],
    ['什麼時候失效', R`$\e_{it}$ 跨期相關，或真正的模型是 AR(2)（誤差裡就藏著 $\Delta Y_{i,t-2}$），$Y_{i,t-2}$ 都不再外生。`]
  ],
  trap:R`講義 p.21 寫 $E(\Delta Y_{it}\Delta\e_{it})=-\sigma_\e^2$，下標應該是 $\Delta Y_{i,t-1}$，那才是 regressor。`,
  src:[['pd2',21],['pd2',22,'一致性'],['pd2',23,'兩個關鍵假設']], ex:['Q4'] },

AB: { c:'pd', x:945, r:5, w:250, t:'Arellano–Bond', f:R`$E[Z_i\tp\Delta\e_i]=0$`,
  lead:R`$Y_{i,t-2}$ 能用，$Y_{i,t-3},Y_{i,t-4},\dots$ 當然也能用。工具比參數多，就進入 efficient GMM。`,
  s:[
    ['每一期能用的工具不同', R`$$Z_i=\begin{pmatrix}Y_{i1}&&&\\&(Y_{i1},Y_{i2})&&\\&&\ddots&\\&&&(Y_{i1},\dots,Y_{i,T-2})\end{pmatrix}$$ $$\ell=1+2+\cdots+(T-2)=\frac{(T-1)(T-2)}2$$`],
    ['估計', R`對 $\Delta Y_i=\Delta X_i\alpha+\Delta\e_i$ 做 [[TWO]]，權重為 $$\hat\Omega=\frac1N\sum_iZ_i\tp\Delta\hat\e_i\Delta\hat\e_i\tp Z_i.$$ 多出來的條件可以用 [[J]] 檢查，自由度 $\ell-1$。`],
    ['代價', R`$T$ 一大，工具數目暴增，變成 many weak instruments。通常只取最近幾期的 lag。`]
  ],
  src:[['pd2',24],['pd2',25,'工具矩陣'],['pd2',26,'優缺點']], ex:['Q4'] },

BB: { c:'pd', x:945, r:6, w:250, t:'Blundell–Bond', f:R`$E[\Delta Y_{i,t-1}(u_i+\e_{it})]=0$`,
  lead:R`$\alpha$ 接近 1 時，$Y$ 像 random walk，過去的水準值幾乎預測不了下一期的變化，AB 的工具變弱。反過來：方程留在 level，用差分當工具。`,
  s:[
    ['為什麼 AB 的工具會弱', R`$$\Delta Y_{i,t-1}=(\alpha-1)\,Y_{i,t-2}+u_i+\e_{i,t-1}$$ $\alpha\to1$ 時係數趨近零，relevance 幾乎消失。`],
    ['新的 moment', R`$$E\big[\Delta Y_{i,t-1}(Y_{it}-\alpha Y_{i,t-1})\big]=0$$ 和 AB 的 moments 疊在一起做 GMM，就是常說的 system GMM。`],
    ['多付的假設', R`差分工具要和 $u_i$ 無關。充分條件是初始值偏離長期平均的部分和 $u_i$ 無關： $$E\left[\left(Y_{i1}-\frac{u_i}{1-\alpha}\right)u_i\right]=0$$ 過程平穩就會成立。`]
  ],
  src:[['pd2',29,'weak instruments'],['pd2',30],['pd2',31,'條件'],['pd2',34,'加入 X']] }
}

// 這次不考：Panel 講義 II。要恢復就把代號從這裡刪掉
const SKIP = new Set(['HT', 'FEIV', 'NICK', 'EXO', 'AH', 'AB', 'BB', 'Q4'])

// 箭頭：s 全圖用的短標，q 放大後的問題，y 點開後的理由
const E = [
 ['MOM','OLS', { s:R`取 $Z=X$`, q:R`$X$ 本身和誤差無關`, y:R`最簡單的情況。$\ell=k$，moments 直接配成零，解出來就是熟悉的 OLS。` }],
 ['OLS','IV',  { s:R`$X$ 內生`, q:R`$E[X_i\e_i]\ne0$，$X$ 不能再當自己的工具`, y:R`OLS 的一致性只靠 $E[X_i\e_i]=0$。這句不成立，樣本再大也修不好，只能換一組成立的 moments，也就是找外部的 $Z$。` }],
 ['IV','GMM',  { s:R`$\dim Z>\dim X$`, q:R`工具比參數多：$\ell>k$，沒有 $\b$ 能讓每條都等於零`, y:R`$Z\tp X$ 變成 $\ell\times k$，不是方陣，$(Z\tp X)^{-1}$ 根本不存在。丟掉多的工具很浪費，所以改成「全部留著，讓加權後的偏離最小」。` , pts:'elbow' }],
 ['GMM','VAR', { h:1, s:'多準？', q:R`$\bh$ 找到了，它會抖多大？`, y:R`換不同的 $W$，估計量都一致，差別只在變異數。所以要先求出一般 $W$ 的分配，才談得上比較。` }],
 ['GMM','TSLS',{ s:'先挑好算的', q:R`要先選一個 $W$，挑不含未知數的`, y:R`$\left(\frac1n Z\tp Z\right)^{-1}$ 只用到資料，而且剛好能寫成「兩階段 OLS」。` }],
 ['VAR','EFF', { s:'挑最準的', q:R`$V$ 裡有 $W$，哪個 $W$ 讓它最小？`, y:R`把 $W=\Omega^{-1}$ 代進 sandwich，中間兩片互相抵消，剩 $(Q\tp\Omega^{-1}Q)^{-1}$，其他 $W$ 都不會更小。` }],
 ['TSLS','EFF',{ h:1, both:1, s:'同質變異就打平', q:R`$E[\e_i^2\mid Z_i]=\sigma^2$ 時，兩者一樣有效率`, y:R`此時 $\Omega=\sigma^2E[Z_iZ_i\tp]$，$\Omega^{-1}$ 和 2SLS 的權重只差常數倍，而常數倍不影響 $\bh$。` }],
 ['TSLS','TWO',{ s:R`$\Omega$ 未知`, q:R`$\Omega$ 裡有看不到的 $\e_i$，先用 2SLS 殘差估`, y:R`$\Omega=E[\e_i^2Z_iZ_i\tp]$，而 $\e_i$ 要有 $\b_0$ 才算得出來。2SLS 已經一致，用它的殘差代替就夠了。` }],
 ['TWO','EFF', { up:1, s:'漸近打平', q:R`$\hat\Omega^{-1}\pto\Omega^{-1}$，和已知 $\Omega$ 一樣好`, y:R`權重只要機率收斂到 $\Omega^{-1}$，由 Slutsky 就得到同一個極限分配。這是大樣本的說法，小樣本仍有差。` }],
 ['TWO','WALD',{ s:'檢定參數', q:R`想知道 $\b$ 等不等於某個值`, y:R`有了 $\bh$ 和 $\hat V$，用 delta method 就能檢定任何連續可微的 $r(\b)$。` }],
 ['TWO','J',   { s:'檢定工具', q:R`還多出 $\ell-k$ 條沒用完，拿來檢查工具`, y:R`估計用掉 $k$ 個自由度。剩下的 $\ell-k$ 條若明顯不為零，表示這組 moments 彼此矛盾，模型或工具有問題。` }],

 ['TS0','STAT', { s:'先要穩定', q:'只有一條路徑，分配若一直變就無從估起', y:R`橫斷面每筆都來自同一個母體。時間序列沒有這個保證，所以要先假設「平移時間，特徵不變」。` }],
 ['STAT','ERG', { s:'平均會收斂？', q:R`$Y_t=Z$ 也平穩，平均卻學不到 $\mu$`, y:R`平穩只說每一期的分配一樣，沒說一條路徑會走過各種狀態。要讓時間平均等於母體平均，還要 ergodicity。` }],
 ['STAT','WOLD',{ s:'相依長怎樣', q:R`平穩了，怎麼描述前後期的關係？`, y:R`Covariance stationary 就能把 $Y_t$ 投影到過去。反覆剝掉可預測的部分，剩下一串不相關的 shocks。` }],
 ['ERG','MDS',  { s:'分配呢？', q:'LLN 有了，還缺 CLT', y:R`iid 的 CLT 用不上。只要 $\e_t$ 用過去猜不到平均，跨期的交叉項都是零，變異數不會亂長，MDS CLT 就保證常態極限。` }],
 ['WOLD','MA',  { s:R`只留前 $q$ 個`, q:R`$b_j$ 有無限多個，估不完：砍到剩 $q$ 個`, y:R`樣本只有 $T$ 筆，不可能估無限多個 $b_j$。最直接的做法是設 $b_j=0$（$j>q$），$q=1$ 就是 MA(1)。` }],
 ['WOLD','AR',  { s:R`令 $b_j=\alpha_1^j$`, q:R`或讓 $b_j=\alpha_1^j$，一個參數管全部`, y:R`不想硬切斷，就讓係數按固定比例遞減。$\sum_j\alpha_1^j\e_{t-j}$ 寫成遞迴就是 AR(1)。` }],
 ['MA','AR',    { h:1, both:1, s:'可互換', q:'滿足根的條件就能互相改寫', y:R`$|\alpha_1|<1$：AR(1) → MA(∞)，這是平穩。<br>$|\theta|<1$：MA(1) → AR(∞)，這是可逆。<br>兩邊用的都是等比級數 $(1-x)^{-1}=\sum_jx^j$。` }],
 ['MA','MAID',  { s:R`$\theta$ 還是 $\frac1\theta$`, q:R`$\theta$ 和 $\frac1\theta$ 的 ACF 一樣，選哪個？`, y:R`$\rho(1)=\frac{\theta}{1+\theta^2}$ 對 $\theta$ 是二次方程，有兩個根。資料分不出來，要靠額外的規則選一個。` }],
 ['MAID','MAEST',{ s:'開始估', q:R`$\e_{t-1}$ 看不到，OLS 跑不了`, y:R`先用 $|\theta|<1$ 確定唯一解，才有辦法從 $\hat\rho(1)$ 反推 $\hat\theta$，或讓 likelihood 的遞迴收斂。` }],
 ['MA','ARMA',  { s:'', q:'', y:R`把 MA 的部分放進右邊的 $\theta(L)\e_t$。` }],
 ['AR','ARMA',  { s:'合併', q:'短期形狀用 MA，長尾用 AR', y:R`純 MA 要很多項才有長尾，純 AR 要很多項才有特殊的短期形狀。合起來用較少參數。` }],
 ['AR','AR2',   { s:'再加一期', q:R`加上 $Y_{t-2}$，$|\alpha_1|<1$ 不夠判斷了`, y:R`兩個 lag 會互相影響，單看一個係數沒有意義。疊成向量後又是一階遞迴，判斷方式從 $\alpha_1^m\to0$ 變成 $A^m\to0$。` }],
 ['AR','UR',    { s:R`$\alpha_1=1$`, q:R`剛好 $\alpha_1=1$：影響永遠不消失`, y:R`$\sum_j\alpha_1^{2j}$ 不收斂，變異數有限的前提就沒了。` }],
 ['ARMA','IRF', { s:'影響多久', q:'一次 shock 會影響幾期？', y:R`全部改寫成 MA(∞)，$\e_{t-j}$ 前面的係數就是答案。` }],
 ['AR2','ARP',  { s:'開始估', q:R`右邊全看得到，$E[X_t\e_t]=0$`, y:R`平穩的 causal 解裡，過去的 $Y$ 只含過去的 shocks，和 $\e_t$ 不相關，所以 OLS 的 moment 成立。` }],

 ['POOL','CLUS',{ h:1, s:'只改 SE', q:'同一個人的誤差會一起動', y:R`只要 $E[X_{it}e_{it}]=0$，$\bh$ 還是一致。壞掉的只有變異數公式，所以只改標準誤就好。` }],
 ['POOL','EC',  { s:'相關從哪來', q:R`誤差裡藏了固定的個人特質`, y:R`最常見的來源是不隨時間變的 $u_i$。把它寫出來，才能問它和 $X$ 有沒有關係。` }],
 ['EC','RE',    { s:R`$u_i$ 和 $X$ 無關`, q:R`$E[u_i\mid X_i]=0$：留著，用來提高效率`, y:R`$u_i$ 不造成偏誤，只讓誤差相關。已知相關的形狀，就用 GLS。` }],
 ['EC','FE',    { s:R`和 $X$ 有關`, q:R`$E[X_{it}u_i]\ne0$：一定要消掉`, y:R`$u_i$ 是遺漏變數，pooled 和 RE 都會偏。它不隨時間變，減掉個人平均就沒了。` }],
 ['RE','FE',    { h:1, both:1, s:R`$\lambda\to1$`, q:R`$\lambda\to1$ 時，RE 就變成 FE`, y:R`Pooled、RE、FE 是同一條線上的三點，差別在減掉多少平均：$\lambda=0$、$0<\lambda<1$、$\lambda=1$。` }],
 ['FE','FD',    { h:1, both:1, s:R`$T=2$`, q:R`也能消掉 $u_i$，$T=2$ 時完全相同`, y:R`$T=2$ 時 $D\tp D=2M$，常數 2 在估計量裡上下抵消。$T>2$ 就不同，誰較有效率看 $\e_{it}$ 的跨期相關。` }],
 ['FE','TW',    { s:R`還有 $v_t$`, q:R`還有大家共同的時間衝擊 $v_t$`, y:R`減個人平均只消掉 $u_i$。$v_t$ 對同一期的每個人都一樣，再減掉當期平均才會消失。` }],
 ['FE','HT',    { s:R`$Z_i$ 也消了`, q:R`不隨時間變的 $Z_i$ 也被消掉了`, y:R`$\dot Z_i=0$。這不是 FE 算法的問題，而是 $Z_i\tp\gamma$ 和 $u_i$ 本來就分不開，必須多加假設。` }],
 ['FE','FEIV',  { s:R`$X$ 和 $\e$ 有關`, q:R`$X_{it}$ 連 $\e_{it}$ 也相關`, y:R`FE 只處理 $u_i$ 這個來源。剩下的內生性和橫斷面一樣，要靠工具。` }],
 ['FE','NICK',  { s:R`右邊有 $Y_{t-1}$`, q:R`$X$ 裡放了 $Y_{i,t-1}$`, y:R`FE 要 strict exogeneity，而 $Y_{it}$ 一定含 $\e_{it}$，下一期它又變成 regressor，所以必然違反。` }],
 ['NICK','EXO', { s:'為什麼壞', q:R`$Y_{i,t-1}$ 到底違反了什麼？`, y:R`它和**過去**的 $\e$ 相關，和**現在、未來**的不相關。所以選一種只碰相鄰兩期的轉換，就有路可走。` }],
 ['NICK','AH',  { s:'差分 ＋ IV', q:R`改用差分，再拿 $Y_{i,t-2}$ 當工具`, y:R`減平均會碰到所有期的 $\e$，找不到乾淨的工具。差分只碰 $\e_{it}$ 和 $\e_{i,t-1}$，更早的 $Y$ 就安全了。` }],
 ['AH','AB',    { s:'工具更多', q:R`更早的 lag 也都能用，$\ell>k$`, y:R`只用一個 lag 浪費資訊。全部用上就是 overidentified，正好用 efficient GMM 加權。` }],
 ['AB','BB',    { s:'工具太弱', q:R`$\alpha$ 接近 1：水準值預測不了變化`, y:R`工具外生但不 relevant，估計值會很不穩。改用差分去解釋水準值，相關性就回來了。` }]
]

// 跨章：同一招再用一次
const X = [
 ['ARP','OLS', R`同一條 OLS，$X_t$ 換成自己的 lag`, { lane: 0, lx: 200, t: 'AR(p) 也用它' }],
 ['RE','EFF', R`都用 $\Omega^{-1}$ 加權：GLS 加權殘差，GMM 加權 moments`, { lane: 16, lx: 1068, t: 'RE 同理' }],
 ['FEIV','TSLS', R`減掉個人平均之後，照做 2SLS`],
 ['AH','IV', R`一個內生變數配一個工具，就是 $\ell=k$ 的 IV`, { lane: -14, drop: 1, lx: 900, t: 'Anderson–Hsiao 也是它' }],
 ['AB','TWO', R`工具比參數多，就是 two-step GMM`, { lane: 0, ty: 78, lx: 1000, t: 'Arellano–Bond' }],
 ['MDS','VAR', R`把五行模板裡的 CLT 換成 MDS CLT`],
 ['ERG','VAR', R`把五行模板裡的 LLN 換成 ergodic theorem`],
 ['CLUS','VAR', R`同一個 sandwich，一個人算一筆`],
 ['AR','NICK', R`AR(1) 加上 $u_i$，就是 dynamic panel`],
 ['MA','FD', R`$\e_{it}$ iid 時，$\Delta\e_{it}$ 是 $\theta=-1$ 的 MA(1)`],
 ['AB','J', R`多出來的 lag 工具，用 J test 檢查`],
 ['ERG','MAEST', R`$\hat\gamma(k)\pto\gamma(k)$ 靠 ergodic theorem`],
 ['MDS','ARP', R`$X_t\e_t$ 是 MDS，OLS 的分配由此而來`],
 ['RE','HT', R`HT 介於 RE 和 FE：只假設部分變數和 $u_i$ 無關`],
 ['UR','BB', R`$\alpha\to1$ 就接近 unit root，所以工具變弱`]
]

// 讀題線索
const CLUE = [
 ['「derive its asymptotic distribution」', 'VAR', '五行模板，每章通用'],
 [R`「$X$ is endogenous」「價格」「測量誤差」`, 'IV', R`先找工具，再數 $\ell$ 和 $k$`],
 ['一個內生變數，給你兩個工具', 'TWO', R`先 2SLS，再用 $\hat\Omega^{-1}$ 加權`],
 ['「explain why it is more efficient」', 'EFF', '比較權重，別忘了說何時打平'],
 ['「unsure whether the instrument is exogenous」', 'J', R`$\chi^2_{\ell-k}$`],
 [R`「determine $\gamma(k)$, $\rho(k)$, IRF」`, 'MA', '先寫共同的 shock，再取期望'],
 [R`「how would you estimate $\theta$」`, 'MAEST', R`反解 $\rho(1)$，選 $|\theta|<1$`],
 ['「conditions for stationary and ergodic」', 'AR2', 'companion matrix，三角形'],
 [R`「$X_{it}$ is not exogenous for $u_i$」`, 'FE', '減掉個人平均'],
 [R`模型裡同時有 $u_i$ 和 $v_t$`, 'TW', '兩個方向都減'],
 [R`「$N\to\infty$ but $T$ is fixed」`, 'CLUS', R`對 $i$ 用 LLN 和 CLT，一個人一筆`],
 [R`右邊出現 $Y$ 的 lag，又有 $u_i$`, 'NICK', R`先列 shock 有沒有重疊，再決定用不用 IV`]
]

// 2025 期末考
const Q = {
Q1:{ t:'MA(1)', p:'20%', pg:1, route:['MA','IRF','MAID','MAEST'],
  ask:R`$Y_t=\mu+e_t+\theta e_{t-1}$，$e_t$ 是 white noise。求 $\gamma(k)$、$\rho(k)$、IRF。平穩嗎？怎麼一致地估 $\mu$ 和 $\theta$？`,
  steps:[
   ['MA','求動差', R`$E(Y_t)=\mu$。兩期相乘，只有共同的 shock 留下來： $$\gamma(0)=(1+\theta^2)\sigma^2,\quad\gamma(\pm1)=\theta\sigma^2$$ $$\gamma(k)=0\quad(|k|\ge2)$$ $$\rho(1)=\frac{\theta}{1+\theta^2},\quad\rho(k)=0\;(|k|\ge2)$$`],
   ['MA','平穩', R`均值、變異數有限且固定，$\gamma(k)$ 只看 $k$。所以對任何有限的 $\theta$ 都 covariance stationary。`],
   ['IRF','IRF', R`$$IRF(0)=1,\quad IRF(1)=\theta,\quad IRF(k)=0\;(k\ge2)$$`],
   ['MAEST',R`估 $\mu$`, R`$\hat\mu=\bar Y_T$。 $$\operatorname{var}(\bar Y_T)=\frac{\gamma(0)}T+\frac2T\left(1-\frac1T\right)\gamma(1)\to0$$ 由 Chebyshev，$\hat\mu\pto\mu$。`],
   ['MAID','選哪個根', R`$\rho(1)$ 對應 $\theta$ 和 $\frac1\theta$ 兩個解，加上 invertibility $|\theta|<1$ 才唯一。`],
   ['MAEST',R`估 $\theta$`, R`$$\hat\theta=\frac{1-\sqrt{1-4\hat\rho(1)^2}}{2\hat\rho(1)},\qquad\hat\rho(1)=\frac{\hat\gamma(1)}{\hat\gamma(0)}$$ $\hat\rho(1)=0$ 時取 $\hat\theta=0$。再補一句：設 $e_t$ iid（或 strict stationary 且 ergodic），則 $\hat\gamma(k)\pto\gamma(k)$，由 CMT 得 $\hat\theta\pto\theta$。`]
  ] },
Q2:{ t:'AR(2) 的平穩條件', p:'10%', pg:1, route:['AR2'],
  ask:R`$Y_t=\alpha_0+\alpha_1Y_{t-1}+\alpha_2Y_{t-2}+e_t$。推導 strictly stationary and ergodic 的條件。`,
  steps:[
   ['AR2','改寫成一階', R`$\mathbf Y_t=A\mathbf Y_{t-1}+\mathbf e_t$，$A=\begin{pmatrix}\alpha_1&\alpha_2\\1&0\end{pmatrix}$。往回代，舊狀態前面是 $A^m$，要 $A^m\to0$，也就是 $|\lambda_1|,|\lambda_2|<1$。`],
   ['AR2','特徵方程', R`$$\lambda^2-\alpha_1\lambda-\alpha_2=0,\quad\lambda_1+\lambda_2=\alpha_1,\quad\lambda_1\lambda_2=-\alpha_2$$`],
   ['AR2','化成係數條件', R`$$\alpha_1+\alpha_2<1,\quad\alpha_2-\alpha_1<1,\quad\alpha_2>-1$$ 證明分複數根和實根兩種，完整寫法在 AR(2) 的推導裡。`],
   ['AR2','收尾兩句', R`$\alpha_0$ 沒有限制，只要有限。<br>$e_t$ iid（或 strict stationary 且 ergodic）時，$Y_t$ 是它的絕對可和 MA(∞)，transformation 保留 strict stationarity 和 ergodicity。`]
  ] },
Q3:{ t:'Two-way fixed effects', p:'20%', pg:1, route:['EC','FE','TW','CLUS'],
  ask:R`$Y_{it}=X_{it}\b+u_i+v_t+\e_{it}$，$X$ 對 $\e$ strictly exogenous，對 $u_i$、$v_t$ 都不是。$N\to\infty$、$T$ 固定。寫估計量、漸近分配、變異數估計。`,
  steps:[
   ['TW','消掉兩種效果', R`$$\ddot Y_{it}=Y_{it}-\bar Y_{i\cdot}-\bar Y_{\cdot t}+\bar Y_{\cdot\cdot}$$ $X$、$\e$ 同樣處理，$u_i$ 和 $v_t$ 都消失：$\ddot Y_{it}=\ddot X_{it}\b+\ddot\e_{it}$。`],
   ['TW','估計量', R`$$\bh=\Big(\sum_i\ddot X_i\tp\ddot X_i\Big)^{-1}\sum_i\ddot X_i\tp\ddot Y_i$$`],
   ['FE','一致', R`$$\bh-\b=\Big(\frac1N\sum_i\ddot X_i\tp\ddot X_i\Big)^{-1}\frac1N\sum_i\ddot X_i\tp\e_i$$ 設各人 iid、動差有限。由 strict exogeneity，第二項 $\pto0$。`],
   ['TW',R`極限用的 $X$`, R`減掉的當期平均 $\frac1N\sum_iX_i\pto E[X_i]$。令 $$\tilde X_i=M(X_i-E[X_i]),\quad M=I_T-\frac1T\mathbf 1\mathbf 1\tp.$$ 用樣本平均代替 $E[X_i]$ 只造成 $o_p(1)$ 的差。`],
   ['VAR','漸近分配', R`$$\sqrt N(\bh-\b)\dto\N(0,Q^{-1}\Omega Q^{-1})$$ $$Q=E[\tilde X_i\tp\tilde X_i]\succ0,\quad\Omega=E[\tilde X_i\tp\e_i\e_i\tp\tilde X_i]$$`],
   ['CLUS','變異數估計', R`$\hat\e_i=\ddot Y_i-\ddot X_i\bh$， $$\hat Q=\frac1N\sum_i\ddot X_i\tp\ddot X_i,\quad\hat\Omega=\frac1N\sum_i\ddot X_i\tp\hat\e_i\hat\e_i\tp\ddot X_i$$ $$\widehat{\operatorname{var}}(\bh)=\frac1N\hat Q^{-1}\hat\Omega\hat Q^{-1}$$ 若再假設給定 $X$ 同質變異且跨期不相關，可簡化成 $\frac1N\hat\sigma_\e^2\hat Q^{-1}$。`]
  ] },
Q4:{ t:'Dynamic panel，lag 是 2', p:'20%', pg:2, route:['NICK','EXO','FD','AH'],
  ask:R`$Y_{it}=\alpha Y_{i,t-2}+u_i+\e_{it}$，$t=2,\dots,T$，$T=4$。求 FE 的 plim，它一致嗎？提出一個一致的估計量並證明。`,
  steps:[
   ['NICK','先寫清楚用到哪幾期', R`題目從 $t=2$ 開始，所以有 $Y_{i0}$，共三條方程。regressor 是 $Y_0,Y_1,Y_2$，誤差是 $\e_2,\e_3,\e_4$。`],
   ['NICK','分子：找重疊的 shock', R`減平均後，交叉項只剩 $E[Y_{i2}\e_{i2}]=\sigma_\e^2$ 這一組： $$E\Big[\sum_t\dot Y_{i,t-2}\dot\e_{it}\Big]=-\frac13\sigma_\e^2$$`],
   ['NICK','分母', R`設已平穩且 $|\alpha|<1$。扣掉 $u_i$ 後 $\gamma(0)=\frac{\sigma_\e^2}{1-\alpha^2}$、$\gamma(1)=0$、$\gamma(2)=\alpha\gamma(0)$。 $$E\Big[\sum_t\dot Y_{i,t-2}^2\Big]=2\gamma(0)-\frac23\alpha\gamma(0)=\frac{2(3-\alpha)}{3}\cdot\frac{\sigma_\e^2}{1-\alpha^2}$$`],
   ['NICK','結論', R`$$\operatorname{plim}\hat\alpha_{fe}=\alpha-\frac{1-\alpha^2}{2(3-\alpha)}$$ 所以 FE 不一致。注意這和 lag 1 的 $-\frac{1+\alpha}2$ 不同，不能直接套。`],
   ['FD','一致的估計量', R`差分就夠了，不需要 IV： $$\Delta Y_{it}=\alpha\,\Delta Y_{i,t-2}+\Delta\e_{it},\quad t=3,4$$ $$\hat\alpha=\frac{\sum_i\sum_{t=3}^4\Delta Y_{i,t-2}\Delta Y_{it}}{\sum_i\sum_{t=3}^4(\Delta Y_{i,t-2})^2}$$`],
   ['EXO','證一致', R`$\Delta Y_{i,t-2}$ 只含 $t-2$ 以前的 shocks，$\Delta\e_{it}$ 只含 $\e_{it},\e_{i,t-1}$，沒有重疊，所以 $E[\Delta Y_{i,t-2}\Delta\e_{it}]=0$。分母的期望值大於零，由 LLN 得 $\hat\alpha\pto\alpha$。<br>用 $Y_{i,t-2}$ 當工具的 IV 也可以。`],
   ['NICK',R`如果把題目讀成只有 $Y_{i1}$ 到 $Y_{i4}$`, R`那只剩 $t=3,4$ 兩條方程，FE 等於 FD，由上一步它反而是**一致**的。題目的起點有模糊空間，考卷上第一句先寫明你用的是哪些期。`]
  ] },
Q5:{ t:'Fulton 魚市場：IV、GMM、J', p:'30%', pg:2, route:['IV','TSLS','VAR','TWO','EFF','J'],
  ask:R`$Q_t=\alpha+\delta P_t+X_t\tp\gamma+\e_t$，$\e_t$ iid。(1) 用浪高 $H_t$ 當 IV。(2) 再加風速 $S_t$，用 GMM，並說明為何比 2SLS 有效率。(3) 懷疑 $S_t$ 不外生，怎麼檢定？`,
  steps:[
   ['IV','(1) 為什麼要 IV', R`價格和數量由供需同時決定，$P_t$ 和需求 shock $\e_t$ 相關。浪高影響捕魚供給，合理假設不直接影響需求。`],
   ['TSLS','(1) 估計量與條件', R`令所有 regressors $D_t=(1,P_t,X_t\tp)\tp$、$Z_t=(1,H_t,X_t\tp)\tp$，$\ell=k$。用 FWL 掃掉常數和 $X_t$： $$\hat\delta=\frac{\sum_t\tilde H_t\tilde Q_t}{\sum_t\tilde H_t\tilde P_t}$$ 一致要：$E[Z_t\e_t]=0$、$E[\tilde H_t\tilde P_t]\ne0$，以及掃掉趨勢後的序列 stationary、ergodic、動差有限。`],
   ['VAR','(1) 分配', R`設 $E[\e_t\mid Z_t,\mathcal F_{t-1}]=0$，用 MDS CLT： $$\sqrt T(\hat\delta-\delta)\dto\N\!\left(0,\frac{E[\tilde H_t^2\e_t^2]}{(E[\tilde H_t\tilde P_t])^2}\right)$$ $$\hat V=\frac{\frac1T\sum_t\tilde H_t^2\hat\e_t^2}{\left(\frac1T\sum_t\tilde H_t\tilde P_t\right)^2}$$`],
   ['TWO','(2) 兩個工具', R`$Z_t=(1,H_t,S_t,X_t\tp)\tp$，$\ell-k=1$。先 2SLS 取殘差，再 $$\hat\Omega=\frac1T\sum_t\tilde\e_t^2Z_tZ_t\tp$$ $$\hat\theta=\left(D\tp Z\hat\Omega^{-1}Z\tp D\right)^{-1}D\tp Z\hat\Omega^{-1}Z\tp Q$$ $$\sqrt T(\hat\theta-\theta)\dto\N\!\left(0,(G\tp\Omega^{-1}G)^{-1}\right),\quad G=E[Z_tD_t\tp]$$ $\hat\delta$ 是第二個元素，變異數取矩陣的 $(2,2)$ 格，用 $\hat G=\frac1TZ\tp D$ 和 $\hat\Omega$ 代入。條件：兩個工具都外生，$\operatorname{rank}(G)=k$。`],
   ['EFF','(2) 為什麼比 2SLS 有效率', R`同一組 moments 下，$\Omega^{-1}$ 是最佳權重，$V(W)-V_0\succeq0$。2SLS 的權重只在 $E[\e_t^2\mid Z_t]=\sigma^2$ 時和它成比例，那時兩者打平。`],
   ['J',R`(3) 檢定 $S_t$`, R`維持 $E[H_t\e_t]=0$。 $$H_0:E[S_t\e_t]=0\qquad H_1:E[S_t\e_t]\ne0$$ $$J=T\,\bar g_T(\hat\theta)\tp\hat\Omega^{-1}\bar g_T(\hat\theta)\dto\chi^2_1$$ 5% 水準下 $J>3.84$ 就拒絕。只用 $H_t$ 時剛好識別、$J=0$，所以這個統計量針對的就是多出來的 $S_t$。`],
   ['J','(3) 推導分配', R`令 $U_T=\Omega^{-\frac12}\sqrt T\,\bar g_T(\theta)\dto\N(0,I_\ell)$，$H=\Omega^{-\frac12}G$。 $$J=U_T\tp(I-P_H)U_T+o_p(1)$$ $I-P_H$ 是 rank 為 $\ell-k=1$ 的投影，所以極限是 $\chi^2_1$。`]
  ] }
}
