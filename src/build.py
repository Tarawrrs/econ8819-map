#!/usr/bin/env python3
"""把 src/ 的檔案合成單一 index.html。改完 data.js 後執行：python3 src/build.py"""
from pathlib import Path
S = Path(__file__).resolve().parent
r = lambda n: (S / n).read_text(encoding='utf8')
html = f'''<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>ECON 8819 複習地圖</title><style>{r('katex.css')}</style><style>{r('style.css')}</style></head><body>
<nav id="bar"><a href="#" data-all="1">全圖</a><a class="gm" href="#gm">1 GMM</a><a class="ts" href="#ts">2 時間序列</a><a class="pd" href="#pd">3 Panel</a><span class="div"></span><a href="#clue">讀題線索</a><a href="#exam" data-q="1">2025 考古題</a><a href="panel.html">Panel 矩陣</a><a href="#notes">我的筆記</a><button id="sync"></button><span class="sp"></span><button id="quiz" aria-pressed="false">遮住箭頭自我測驗</button></nav>
<main id="view"><div id="world"></div></main>
<div id="leg"><span><i></i>卡住了，換下一招</span><span><i class="d"></i>別章的同一招</span><span><i class="b"></i>這裡會壞</span><span><i class="o"></i>這次不考</span></div>
<div id="zoom"><button id="out" aria-label="縮小">−</button><button id="in" aria-label="放大">＋</button></div>
<aside id="panel"><button id="x" aria-label="關閉說明">×</button><div id="pbody"></div></aside>
<script>{r('katex.js')}</script><script>{r('data.js')}</script><script>{r('notes.js')}</script><script>{r('app.js')}</script></body></html>'''
(S.parent / 'index.html').write_text(html, encoding='utf8')
page = f'''<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Panel 矩陣</title><style>{r('katex.css')}</style><style>{r('panel.css')}</style></head><body>
<div id="bar"><a href="index.html#pd">← 地圖</a><nav id="tabs" aria-label="單元"></nav></div><main id="main"></main>
<script>{r('katex.js')}</script><script>{r('panel.js')}</script></body></html>'''
(S.parent / 'panel.html').write_text(page, encoding='utf8')
print('index.html', len(html) // 1024, 'KB')
