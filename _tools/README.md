# 折扣和名單各只有一個來源（2026-12-29 起）

**折扣**：只改活動速查頁
- 巧克力：`chocolatepromo/index.html`、`chocolatepromo/jan.html` 的 `#CMP`
- 酒類：`promotion/index.html` 的 `DATA.tiles`
- 其他頁用 `promotion/deals.js` 去讀：巧克力百科、巧克力挑選頁、酒類百科會直接換成新的；折扣小卡、負責人折扣圖是圖，會寫出哪幾項不同。
- 重做負責人折扣圖時，把新圖的折扣也記進 `promotion/poster-deals.json`（鍵是圖檔網址 `?v=` 後面那段；沒記就不會提醒，不會出錯）。

**名單和管貨分配**：只改 `rollcall/staff.js`
- 讀它的頁面：`promotion/owner.html`、`rollcall/expday.js`、`quest/app.js`（別名）。
- 每天的班表仍在當月點名檔的 R1／R2，戰報和今晚直接讀那裡。

重做頁面時要從線上最新檔開始，並保留 `deals.js`、`staff.js` 這兩行。
