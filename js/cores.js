// Cores do app: tema, cor de destaque e "Dar o tchan". Roda antes da página aparecer, para não piscar.
window.FontTime = (() => {
  const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const lum = (h) => [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
  const ctr = (x, y) => { const [p, q] = [lum(x), lum(y)].sort((u, w) => w - u); return (p + .05) / (q + .05); };
  function tons(a, on, dark) {
    const ink = '#16140f', claro = '#fbf8f2', c = (k) => mix(claro, a, k), e = (k) => mix(ink, a, k), luz = mix('#ffffff', a, .1);
    let k = .8; while (k > .2 && ctr(e(k), luz) < 4.8) k -= .02;
    const fixo = { rp: '#ffb3d1', ri: '#3d0b24', rg: '#f08fb8', vp: '#5b3fc4', vi: '#f2edff', vg: '#7a60dc', yp: '#f2c14e', yi: '#2e1d02', yg: '#d99b1e', tp: '#1f7a6d', ti: '#eafbf6', tg: '#2f9384', bp: '#214e9c', bi: '#f0f5ff', bg: '#3a6bc2', lp: '#b7e07a', li: '#17300b', lg: '#9acb55', up: '#8a2f5e', ui: '#ffffff', ug: '#a9497b', cp: '#7a3e12', ci: '#fff1e2', cg: '#9a5a2a' };
    const vivo = { rp: c(.17), ri: ink, rg: c(.34), vp: e(k * .7), vi: luz, vg: e(k * .92), yp: c(.34), yi: ink, yg: c(.54), tp: e(k * .42), ti: luz, tg: e(k * .64), bp: e(k), bi: luz, bg: mix(e(k), a, .5), lp: c(.5), li: ink, lg: c(.7), up: e(k * .85), ui: luz, ug: mix(e(k * .85), a, .4), cp: e(k * .28), ci: luz, cg: e(k * .48) };
    const base = dark ? { s: '#121617', c: '#222829', o: '#f2f4f3', v: '#b5bbba', b: '#333b3c', cb: '#6e7777', off: '#2b3234' } : { s: '#f4f0e8', c: '#ffffff', o: '#16140f', v: '#5a5548', b: '#d6cfbf', cb: '#9c9480', off: '#ece6da' };
    const v = on ? fixo : vivo;
    return { ...base, p: a, op: ctr(ink, a) >= ctr('#ffffff', a) ? ink : '#ffffff', pg: mix(a, ink, .1), at: dark ? mix('#ffffff', a, .55) : mix('#000000', a, .55), pc: dark ? mix('#121617', a, .26) : mix('#ffffff', a, .2), ...v, to: mix(v.tp, '#000000', .3), k: dark ? '#222829' : '#16140f', nb: dark ? '#8DB8FF' : '#1F5FE0', nt: dark ? '#14110F' : '#FFFFFF', mv: vivo.vp, my: vivo.yp, mb: vivo.bp, mr: vivo.rp, mt: vivo.tp, ml: vivo.lp };
  }
  const raiz = document.documentElement;
  const ler = (chave) => { try { return localStorage.getItem(chave); } catch { return null; } };
  const guardar = (chave, valor) => { try { localStorage.setItem(chave, valor); } catch { /* sem armazenamento, vale só nesta visita */ } };
  const estado = { cor: '#ff5b4a', tchan: ler('font-time-cores') !== 'menos', escuro: ler('font-time-tema') === 'escuro' };
  const pintar = () => {
    if (estado.escuro) raiz.dataset.temaPagina = 'escuro'; else delete raiz.dataset.temaPagina;
    raiz.style.colorScheme = estado.escuro ? 'dark' : 'light';
    Object.entries(tons(estado.cor, estado.tchan, estado.escuro)).forEach(([nome, valor]) => raiz.style.setProperty('--' + nome, valor));
  };
  pintar();
  return { estado, pintar, guardar };
})();
