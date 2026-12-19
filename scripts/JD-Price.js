// Surge iOS · 京东图文详情。查询由另一条规则引用的 linnux-x/surge 脚本完成。
// 这里仅处理京东返回的页面，不访问 Surge 的登录数据或修改响应头。
(function () {
  const match = /^https:\/\/in\.m\.jd\.com\/product\/graphext\/(\d{1,20})\.html(?:\?(?!gs_history=1$).*)?$/.exec($request.url);
  const body = $response.body;
  if (!match || $request.method !== 'GET' || Number($response.status) !== 200 ||
      typeof body !== 'string' || body.includes('id="gs-jd-history"')) return $done({});
  const start = /<body\b[^>]*>/i.exec(body);
  if (!start) return $done({});
  const tail = body.slice(start.index + start[0].length);
  const moduleTag = /<div\b[^>]*\bid=["']IntroductionModule["'][^>]*>/i;
  const panel = `<section id="gs-jd-history" style="margin:12px;padding:12px;background:#fff6f4;color:#2c2020;border-radius:12px;font:14px/1.6 -apple-system,sans-serif;text-align:left">
<strong style="font-size:16px">京东历史价</strong>
<span style="font-size:12px;color:#875644"> · 慢慢买</span>
<div aria-live="polite">当前页面未运行比价脚本</div>
<button type="button" hidden style="border:0;background:transparent;color:#b42120;padding:4px 0">重新查询</button>
</section><script>(${showHistory.toString()})("${match[1]}");</script>`;
  const head = body.slice(0, start.index + start[0].length);
  const result = moduleTag.test(tail) ? tail.replace(moduleTag, tag => tag + panel) : panel + tail;
  return $done({body: head + result});

  // 仅此函数在京东页面中运行。不要把整个响应、脚本或任意 HTML 放入 DOM。
  function showHistory(sku) {
    'use strict';
    const root = document.getElementById('gs-jd-history');
    const view = root.querySelector('div');
    const retry = root.querySelector('button');
    const key = 'gs.jd.price.v1';
    const ttl = 10 * 60 * 1000;
    const labels = ['当前到手价', '历史最低价', '30天最低价', '60天最低价', '180天最低价', '618价格', '双11价格'];

    function valid(rows) {
      return Array.isArray(rows) && rows.length > 0 && rows.length <= labels.length &&
        rows.every(row => Array.isArray(row) && row.length === 4 && labels.includes(row[0]) &&
          row.every(cell => typeof cell === 'string' && cell.length <= 48) && /\d/.test(row[2]));
    }

    function cached() {
      try {
        const list = JSON.parse(sessionStorage.getItem(key));
        const now = Date.now();
        return Array.isArray(list) ? list.filter(x => x && /^\d{1,20}$/.test(x.sku) &&
          Number.isFinite(x.time) && now >= x.time && now - x.time < ttl && valid(x.rows)).slice(0, 12) : [];
      } catch (_) { return []; }
    }

    function display(entry) {
      const time = new Date(entry.time);
      const stamp = [time.getHours(), time.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
      view.textContent = '';
      const table = document.createElement('table');
      table.style.cssText = 'width:100%;border-collapse:collapse;font:12px/1.6 -apple-system,sans-serif;color:#372727';
      for (const [i, row] of [['类型', '日期', '价格', '差价'], ...entry.rows].entries()) {
        const tr = table.insertRow();
        for (const [j, value] of row.entries()) {
          const td = tr.insertCell();
          td.style.cssText = 'padding:5px 1px;border-bottom:1px solid #f4deda;text-align:' + (j > 1 ? 'right' : 'left');
          if (i === 0 || j === 2) td.style.fontWeight = 'bold';
          if (i && j === 2) td.style.color = '#be201a';
          td.textContent = value;
        }
      }
      view.appendChild(table);
      const note = document.createElement('small');
      note.textContent = stamp + ' 查询 · 仅供参考，以结算价为准';
      view.appendChild(note);
      retry.textContent = '刷新价格';
      retry.hidden = false;
    }

    function extract(text) {
      const first = text.match(/<body\b[^>]*>\s*<div class="price-container"><table class="price-table">[\s\S]{0,8000}?<tbody>([\s\S]{1,12000}?)<\/tbody>/i);
      if (!first) return [];
      const entities = {'&amp;':'&', '&lt;':'<', '&gt;':'>', '&quot;':'"', '&#39;':"'"};
      return (first[1].match(/<tr>[^]*?<\/tr>/gi) || []).map(line =>
        Array.from(line.matchAll(/<td(?:\s[^>]*)?>([^<]*)<\/td>/gi), m =>
          m[1].trim().replace(/&(?:amp|lt|gt|quot|#39);/g, ch => entities[ch]))
      ).filter(row => valid([row])).slice(0, labels.length);
    }

    function reason(text) {
      const error = text.match(/<body\b[^>]*>\s*<div[^>]*>京东比价：([^<]{1,200})<\/div>/i);
      if (!error) return '未收到比价结果，请检查查询脚本是否已加载，并停用其他京东比价模块。';
      const info = error[1];
      if (/请先打开|\bck\b/i.test(info)) return '请在本模块参数中临时设置 MMB_SETUP 为 1，打开慢慢买「我的」完成初始化，成功后改回 0。';
      if (/登录状态/.test(info)) return '请确认慢慢买仍已登录。若稍后仍无法查询，请在本模块重新初始化。';
      if (/超时|网络|HTTP/.test(info)) return '慢慢买暂时连接失败，请稍后重试。';
      if (/暂无历史价格/.test(info)) return '这件商品暂无历史价。';
      return '慢慢买未返回可用的历史价。';
    }

    async function load() {
      retry.hidden = true;
      view.textContent = '正在查询历史价…';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch('https://in.m.jd.com/product/graphext/' + sku + '.html?gs_history=1', {
          credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error', signal: controller.signal
        });
        if (!response.ok) throw new Error();
        const text = await response.text();
        const rows = extract(text);
        if (!rows.length) { view.textContent = reason(text); return; }
        const entry = {sku, time: Date.now(), rows};
        try {
          const rest = cached().filter(x => x.sku !== sku).slice(0, 11);
          sessionStorage.setItem(key, JSON.stringify([entry, ...rest]));
        } catch (_) { /* WebView 可禁用会话存储。 */ }
        display(entry);
      } catch (_) {
        view.textContent = controller.signal.aborted ? '查询超过 15 秒，请稍后重试。' : '无法连接比价页面，请稍后重试。';
      } finally {
        clearTimeout(timer);
        retry.hidden = false;
      }
    }
    retry.addEventListener('click', load);
    const hit = cached().find(x => x.sku === sku);
    if (hit) display(hit);
    else load();
  }
})();
