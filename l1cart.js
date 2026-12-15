/* L1rik shared cart (2026-11-30, worker v54). Cart = localStorage "l1cart2" {items:[{r,p}], vps:bool}.
   r: falcon | strix | combo (Falcon + Strix bundle); p: m3 | m6 | m12 | life.
   Rules (same as the server): one plan per product; Falcon + Strix with the same plan = bundle price;
   bundle replaces separate Falcon/Strix; any lifetime plan includes free VPS setup + VPS alerts. */
(function () {
  const PL = { falcon: { m3: 249, m6: 449, m12: 749, life: 1499 }, strix: { m3: 199, m6: 349, m12: 599, life: 1199 }, combo: { m3: 379, m6: 679, m12: 1149, life: 2299 } };
  const C = { plans: PL, vps: 49, live: false };   // fallback = worker v54 PLANS; live = server answered with v:2
  const NM = { falcon: 'L1rik Falcon', strix: 'L1rik Strix', combo: 'L1rik Falcon + Strix' };
  const PN = { en: { m3: '3 months', m6: '6 months', m12: '12 months', life: 'Lifetime' }, ru: { m3: '3 месяца', m6: '6 месяцев', m12: '12 месяцев', life: 'Навсегда' } };
  function norm(c) {
    const o = {}; for (const x of (c.items || [])) if (PL[x.r] && PL[x.r][x.p]) o[x.r] = x.p;
    if (o.falcon && o.falcon === o.strix) { o.combo = o.falcon; delete o.falcon; delete o.strix; }
    return { items: Object.keys(o).map(r => ({ r, p: o[r] })), vps: !!c.vps };
  }
  function get() {
    let c = null; try { c = JSON.parse(localStorage.getItem('l1cart2') || 'null'); } catch (e) {}
    if (!c) { let old = []; try { old = JSON.parse(localStorage.getItem('l1cart') || '[]'); } catch (e) {}   // migrate old cart
      c = { items: (Array.isArray(old) ? old : []).filter(r => PL[r]).map(r => ({ r, p: 'm3' })), vps: false }; }
    return norm(c);
  }
  function put(c) { c = norm(c); try { localStorage.setItem('l1cart2', JSON.stringify(c)); localStorage.removeItem('l1cart'); } catch (e) {} return c; }
  function add(r, p) {   // returns the new cart
    const c = get(); let it = c.items.filter(x => x.r !== r);
    if (r === 'combo') it = it.filter(x => x.r === 'combo');
    else it = it.filter(x => x.r !== 'combo');
    it.push({ r, p }); return put({ items: it, vps: c.vps });
  }
  const life = c => c.items.some(x => x.p === 'life');
  function total(c) { let t = c.items.reduce((a, x) => a + C.plans[x.r][x.p], 0); if (c.vps && !life(c)) t += C.vps; return t; }
  const usd = x => '$' + Math.round(x).toLocaleString('en-US');   // one price format everywhere: $1,149
  const count = c => c.items.length + (c.vps && !life(c) ? 1 : 0);
  function badge() { const e = document.getElementById('cartn'); if (!e) return; const n = count(get()); e.textContent = n; e.hidden = !n; }
  function load(cb) {
    fetch('https://api.l1rik.com/api/pay/prices', { cache: 'no-store' }).then(r => r.json()).then(j => {
      if (j && j.v === 2 && j.plans) { C.plans = j.plans; C.vps = j.vps || C.vps; C.live = true; } cb && cb(C);
    }).catch(() => cb && cb(C));
  }
  window.L1C = { C, NM, PN, get, put, add, life, total, usd, count, badge, load };
  badge();
})();
