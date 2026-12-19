(() => {
  'use strict';
  const C = window.WEDDING;
  const $ = s => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); };

  if (!C.supabaseUrl || !C.supabaseKey) {
    $('#login').innerHTML = '<p class="sub">js/config.js 에 Supabase 주소와 키를 먼저 넣어 주세요.</p>';
    return;
  }
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);
  let pw = sessionStorage.getItem('adminPw') || '';
  let rsvp = [], gb = [], tab = 'rsvp';

  const SIDE = { groom: '신랑측', bride: '신부측' };
  const MEAL = { yes: '식사 예정', no: '안 함', undecided: '미정' };
  const dt = iso => new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });

  async function load() {
    const [r, g] = await Promise.all([
      sb.rpc('admin_get_rsvp', { p_password: pw }),
      sb.from('guestbook').select('*').order('created_at', { ascending: false })
    ]);
    if (r.error) throw r.error;
    rsvp = r.data || [];
    gb = g.data || [];
    render();
  }

  function stats() {
    const box = $('#stats'); box.innerHTML = '';
    const yes = rsvp.filter(x => x.attend);
    const sum = arr => arr.reduce((a, x) => a + (x.count || 0), 0);
    const side = s => yes.filter(x => x.side === s);
    const meal = yes.filter(x => x.meal === 'yes');
    [
      ['전체 응답', rsvp.length, `참석 ${yes.length} · 불참 ${rsvp.length - yes.length}`],
      ['참석 인원', sum(yes), '본인 포함 합계'],
      ['신랑측', sum(side('groom')), `${side('groom').length}팀`],
      ['신부측', sum(side('bride')), `${side('bride').length}팀`],
      ['식사 예정', sum(meal), `미정 ${sum(yes.filter(x => x.meal === 'undecided'))}명`]
    ].forEach(([l, v, s]) => {
      const d = el('div', 'stat');
      d.append(el('span', null, l), el('b', null, String(v)), el('small', null, s));
      box.appendChild(d);
    });
  }

  function filtered() {
    const s = $('#fSide').value, a = $('#fAttend').value;
    return rsvp.filter(x => (!s || x.side === s) && (!a || (a === 'y') === x.attend));
  }

  function render() {
    stats();
    const t = $('#table'); t.innerHTML = '';
    const td = (txt, label, cls) => { const c = el('td', cls, txt); if (label) c.dataset.l = label; return c; };
    if (tab === 'rsvp') {
      const head = el('thead'); const hr = el('tr');
      ['구분', '성함', '참석', '인원', '식사', '남길 말', '등록', ''].forEach(h => hr.appendChild(el('th', null, h)));
      head.appendChild(hr); t.appendChild(head);
      const body = el('tbody');
      const list = filtered();
      if (!list.length) { const r = el('tr'); const c = el('td', 'empty', '아직 응답이 없어요'); c.colSpan = 8; r.appendChild(c); body.appendChild(r); }
      list.forEach(x => {
        const r = el('tr');
        const sideTd = td('', '구분'); sideTd.appendChild(el('span', 'tag ' + (x.side === 'groom' ? 'g' : 'b'), SIDE[x.side]));
        const del = el('button', 'del', '삭제');
        del.onclick = () => removeRsvp(x);
        const dc = el('td'); dc.appendChild(del);
        r.append(sideTd, td(x.name, '성함'), td(x.attend ? '참석' : '불참', '참석', x.attend ? '' : 'no'),
          td(x.attend ? `${x.count}명` : '-', '인원'), td(x.attend ? (MEAL[x.meal] || '-') : '-', '식사'),
          td(x.message || '', '남길 말', 'msg'), td(dt(x.created_at), '등록', 'mono'), dc);
        body.appendChild(r);
      });
      t.appendChild(body);
    } else {
      const head = el('thead'); const hr = el('tr');
      ['이름', '메시지', '등록', ''].forEach(h => hr.appendChild(el('th', null, h)));
      head.appendChild(hr); t.appendChild(head);
      const body = el('tbody');
      gb.forEach(x => {
        const r = el('tr');
        const del = el('button', 'del', '삭제');
        del.onclick = () => removeGb(x);
        const dc = el('td'); dc.appendChild(del);
        r.append(td(x.name, '이름'), td(x.message, '메시지', 'msg'), td(dt(x.created_at), '등록', 'mono'), dc);
        body.appendChild(r);
      });
      t.appendChild(body);
    }
  }

  async function removeRsvp(x) {
    if (!confirm(`${x.name} 님의 응답을 삭제할까요?`)) return;
    const { error } = await sb.rpc('admin_delete_rsvp', { p_password: pw, p_id: x.id });
    if (error) return toast('삭제 실패');
    rsvp = rsvp.filter(y => y.id !== x.id); render(); toast('삭제했어요');
  }
  async function removeGb(x) {
    if (!confirm(`${x.name} 님의 방명록을 삭제할까요?`)) return;
    const { error } = await sb.rpc('admin_delete_guestbook', { p_password: pw, p_id: x.id });
    if (error) return toast('삭제 실패');
    gb = gb.filter(y => y.id !== x.id); render(); toast('삭제했어요');
  }

  function csv() {
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['구분', '성함', '참석', '인원', '식사', '남길 말', '등록']]
      .concat(filtered().map(x => [SIDE[x.side], x.name, x.attend ? '참석' : '불참', x.attend ? x.count : 0, x.attend ? MEAL[x.meal] : '', x.message, dt(x.created_at)]));
    const blob = new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = `rsvp_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  }

  async function enter() {
    try {
      await load();
      sessionStorage.setItem('adminPw', pw);
      $('#login').hidden = true; $('#panel').hidden = false;
    } catch (e) {
      sessionStorage.removeItem('adminPw');
      toast('비밀번호가 맞지 않아요');
      console.error(e);
    }
  }

  $('#login').addEventListener('submit', e => { e.preventDefault(); pw = $('#pw').value; enter(); });
  $('#fSide').onchange = $('#fAttend').onchange = render;
  $('#csv').onclick = csv;
  $('#reload').onclick = () => load().then(() => toast('새로고침했어요'));
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    tab = b.dataset.tab; render();
  });
  if (pw) enter();
})();
