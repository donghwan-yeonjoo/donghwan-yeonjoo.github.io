(() => {
  'use strict';
  const C = window.WEDDING;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const isSet = v => v && !/^【.*】$/.test(String(v).trim());

  /* ---------- Supabase ---------- */
  const sb = (C.supabaseUrl && C.supabaseKey && window.supabase)
    ? window.supabase.createClient(C.supabaseUrl, C.supabaseKey)
    : null;

  /* ---------- 토스트 / 복사 ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }
  async function copy(text, done = '복사되었어요') {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = el('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(done);
  }

  /* ---------- 설정값 채우기 ---------- */
  const getPath = p => p.split('.').reduce((o, k) => (o ? o[k] : ''), C);
  $$('[data-bind]').forEach(n => { n.textContent = getPath(n.dataset.bind) || ''; });

  $('#mainPhoto').src = C.mainPhoto;
  $('#groomPhoto').src = C.groom.photo;
  $('#bridePhoto').src = C.bride.photo;
  $('#gParents').textContent = `${C.groom.father} · ${C.groom.mother}`;
  $('#bParents').textContent = `${C.bride.father} · ${C.bride.mother}`;
  const gt = $('#greetingText');
  C.greeting.forEach(line => gt.appendChild(el('p', null, line || '\u00a0')));
  if (!$('#greetingTitle img')) $('#greetingTitle').textContent = C.greetingTitle || '';
  (C.greetingClosing || []).forEach(line => {
    const p = el('p');
    const k = line.indexOf('당신을');
    if (k < 0) p.textContent = line;
    else {
      // '당신을' 뒤에 은은한 노란 별빛
      const w = el('span', 'you-star', '당신을');
      w.insertAdjacentHTML('afterbegin', '<svg class="you-burst" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 L56 44 L100 50 L56 56 L50 100 L44 56 L0 50 L44 44 Z"/><path d="M50 50 L80 20 L55 50 L80 80 L50 50 L20 80 L45 50 L20 20 Z"/><path d="M50 50 L80 20 L50 45 L20 20 Z M50 50 L80 80 L50 55 L20 80 Z"/><circle cx="50" cy="50" r="9"/></svg>');
      p.append(line.slice(0, k), w, line.slice(k + 3));
    }
    $('#greetingClosing').appendChild(p);
  });
  $('#dateText').textContent = C.dateText;

  // 예식 날짜(한국 시간 기준)
  const target = new Date(C.date);
  const kst = d => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(d).map(x => [x.type, x.value]));
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, min: +p.minute };
  };
  const W = kst(target);
  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const wDow = new Date(Date.UTC(W.y, W.m - 1, W.d)).getUTCDay();
  const hd = $('#heroDate');
  if (hd) hd.textContent = `${W.y}. ${pad(W.m)}. ${pad(W.d)}`;

  /* ---------- 스크롤 애니메이션 ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px -22% 0px' });
  const observeReveal = () => $$('.reveal:not(.in):not(.hero-wait)').forEach(n => io.observe(n));

  /* ---------- 봉투 인트로 (스크롤로 편지지 꺼내기) ---------- */
  const to = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 20);
  if (to) { const t = $('#ienvTo'); t.hidden = false; t.textContent = 'To. ' + to; }
  observeReveal();
  (function intro() {
    let heroWait = $('.hero-wait');
    const sec = $('#intro'), card = $('#ienvCard'), cin = $('#ienvCardIn'), envEl = $('#ienv'), cue = $('#introCue');
    if (!sec) { if (heroWait) heroWait.classList.add('in'); return; }
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ease = t => 1 - Math.pow(1 - t, 3);
    let base = null, ticking = false;
    function measure() {
      card.style.transform = 'none';
      const r = card.getBoundingClientRect(), pin = sec.firstElementChild.getBoundingClientRect();
      base = { cx: r.left + r.width / 2 - pin.left, cy: r.top + r.height / 2 - pin.top, w: r.width, h: r.height, vw: pin.width, vh: pin.height, envH: envEl.offsetHeight };
      update();
    }
    function update() {
      ticking = false;
      if (!base) return;
      const total = sec.offsetHeight - base.vh;
      const p = clamp(-sec.getBoundingClientRect().top / total);
      const p1 = ease(clamp(p / 0.34));              // 편지지가 봉투에서 올라옴
      const p2 = ease(clamp((p - 0.3) / 0.42));      // 편지지가 커지며 화면을 채움
      const lift = base.envH * 0.42 * p1;
      const S = Math.max(base.vw / base.w, base.vh / base.h) * 1.4;
      const s = 1 + (S - 1) * p2;
      const dx = (base.vw / 2 - base.cx) * p2;
      const dy = (base.vh / 2 - (base.cy - lift)) * p2;
      card.style.transform = `translate(${dx}px, ${dy - lift - p2 * 120}px) scale(${s})`;
      card.classList.toggle('front', p1 > 0.98);
      cin.style.opacity = String(1 - clamp(p2 * 1.8));
      card.style.setProperty('--cardFill', String(clamp((p2 - 0.12) * 3.2)));
      card.style.opacity = String(1 - clamp((p - 0.68) / 0.22));
      envEl.style.setProperty('--envFade', String(1 - clamp(p2 * 1.6)));
      envEl.style.setProperty('--envDrop', (p2 * 120) + 'px');
      sec.style.setProperty('--bgMix', String(clamp((p - 0.68) / 0.22)));
      cue.style.visibility = p > 0.06 ? 'hidden' : '';
      sec.classList.toggle('live', p < 0.9);
      if (p > 0.66 && heroWait) { heroWait.classList.add('in'); heroWait.classList.remove('hero-wait'); heroWait = null; }
    }
    const onScroll = () => update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => requestAnimationFrame(measure));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  })();

  /* ---------- 폴라로이드 덱 ---------- */
  (function deck() {
    const box = $('#deck');
    if (!box) return;
    const list = C.polaroids;
    const n = list.length;
    const tilt = [-3, 2.5, -1.5, 3.5, -2.5, 1.5];
    const cards = list.map((p, i) => {
      const c = el('div', 'polaroid');
      const img = el('img'); img.src = p.src; img.alt = `사진 ${i + 1}`; img.loading = 'lazy';
      c.append(img, el('p', null, p.caption || ''));
      box.appendChild(c);
      return c;
    });
    let cur = 0;
    function layout() {
      cards.forEach((c, i) => {
        const p = (i - cur + n) % n;
        c.style.zIndex = n - p;
        const r = tilt[i % tilt.length];
        if (p === 0) c.style.transform = `rotate(${r * .4}deg)`;
        else if (p < 3) c.style.transform = `translateY(${p * 8}px) scale(${1 - p * .035}) rotate(${r}deg)`;
        else c.style.transform = `translateY(16px) scale(.93) rotate(${r}deg)`;
        c.style.opacity = p < 3 ? 1 : 0;
      });
      $('#deckCount').textContent = `${pad(cur + 1)} / ${pad(n)}`;
    }
    let busy = false;
    function go(dir) {
      if (busy) return;
      busy = true;
      if (dir > 0) {
        const top = cards[cur];
        top.style.transform = `translateX(130%) rotate(18deg)`;
        top.style.opacity = 0;
        setTimeout(() => { cur = (cur + 1) % n; layout(); busy = false; }, 320);
      } else {
        cur = (cur - 1 + n) % n;
        const c = cards[cur];
        c.style.transition = 'none';
        c.style.zIndex = n + 1;
        c.style.transform = 'translateX(-130%) rotate(-18deg)';
        c.style.opacity = 0;
        c.offsetWidth; // reflow
        c.style.transition = '';
        layout();
        setTimeout(() => { busy = false; }, 320);
      }
    }
    $('#deckNext').onclick = () => go(1);
    $('#deckPrev').onclick = () => go(-1);

    // 손가락으로 넘기기
    let sx = 0, dx = 0, dragging = false, active;
    box.addEventListener('pointerdown', e => {
      active = cards[cur];
      if (!active.contains(e.target)) return;
      dragging = true; sx = e.clientX; dx = 0;
      active.classList.add('dragging');
      active.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', e => {
      if (!dragging) return;
      dx = e.clientX - sx;
      active.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      active.classList.remove('dragging');
      if (Math.abs(dx) > 70) {
        if (dx > 0) { go(1); }
        else { // 왼쪽으로 밀어도 다음 장으로 (카드가 왼쪽으로 날아감)
          busy = true;
          active.style.transform = `translateX(-130%) rotate(-18deg)`;
          active.style.opacity = 0;
          setTimeout(() => { cur = (cur + 1) % n; layout(); busy = false; }, 320);
        }
      } else layout();
    };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    layout();
  })();

  /* ---------- 달력 + D-day ---------- */
  (function calendar() {
    const DOW = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const bd = $('#bigDate').querySelectorAll('span');
    bd[0].textContent = String(W.y); bd[1].textContent = pad(W.m); bd[2].textContent = pad(W.d);
    const dw = new Date(Date.UTC(W.y, W.m - 1, W.d)).getUTCDay();
    $('#bigDay').textContent = `${DOW[dw]} · ${W.h % 12 || 12}:${pad(W.min)} ${W.h < 12 ? 'AM' : 'PM'}`;

    // 달력 조각: 예식일 주변 3일 × 3주만 보여 주고 예식일에 손으로 그린 듯한 동그라미
    const frag = $('#calFrag');
    if (frag) {
      const DW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const c0 = Math.min(4, Math.max(0, dw - 1));
      const g = el('div', 'cf-grid');
      g.style.setProperty('--mx', ((dw - c0) * 33.3 + 16.7) + '%');
      for (let c = c0; c < c0 + 3; c++) g.appendChild(el('span', 'cf-dow', DW[c]));
      const base = new Date(Date.UTC(W.y, W.m - 1, W.d - dw)); // 예식 주의 일요일
      for (let r = -1; r <= 1; r++) for (let c = c0; c < c0 + 3; c++) {
        const d = new Date(base); d.setUTCDate(base.getUTCDate() + r * 7 + c);
        const on = r === 0 && c === dw;
        const cell = el('span', on ? 'cf-on' : '', String(d.getUTCDate()));
        if (on) cell.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M58 8C30 4 8 18 9 40c1 22 26 34 50 32 24-2 36-16 34-34C91 18 72 6 46 9 34 10 24 15 18 21"/></svg>');
        g.appendChild(cell);
      }
      frag.appendChild(g);
    }

    const ddayText = $('#ddayText');
    function tick() {
      const now = new Date();
      let diff = Math.max(0, target - now);
      const D = Math.floor(diff / 864e5); diff -= D * 864e5;
      const H = Math.floor(diff / 36e5); diff -= H * 36e5;
      const M = Math.floor(diff / 6e4); diff -= M * 6e4;
      const S = Math.floor(diff / 1e3);
      $('#cdD').textContent = D; $('#cdH').textContent = pad(H);
      $('#cdM').textContent = pad(M); $('#cdS').textContent = pad(S);

      const T = kst(now);
      const dd = Math.round((Date.UTC(W.y, W.m - 1, W.d) - Date.UTC(T.y, T.m - 1, T.d)) / 864e5);
      ddayText.textContent = '';
      if (dd > 0) ddayText.append('결혼식까지 ', el('b', null, String(dd)), '일 남았어요');
      else if (dd === 0) ddayText.append('오늘, ', el('b', null, 'D-DAY'), ' 결혼합니다');
      else ddayText.append('결혼한 지 ', el('b', null, String(-dd)), '일 되었어요');
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- 갤러리 ---------- */
  const lb = (function lightbox() {
    const box = $('#lightbox'), img = $('#lbImg');
    let idx = 0;
    const show = i => {
      idx = (i + C.gallery.length) % C.gallery.length;
      img.style.opacity = 0;
      setTimeout(() => { img.src = C.gallery[idx]; img.onload = () => (img.style.opacity = 1); }, 120);
      $('#lbCount').textContent = `${pad(idx + 1, 3)} / ${pad(C.gallery.length, 3)}`;
    };
    const open = i => { box.hidden = false; document.body.classList.add('lock'); show(i); gallery.pause(true); };
    const close = () => { box.hidden = true; document.body.classList.remove('lock'); gallery.pause(false); };
    $('#lbClose').onclick = close;
    $('#lbPrev').onclick = () => show(idx - 1);
    $('#lbNext').onclick = () => show(idx + 1);
    swipe($('#lbStage'), d => show(idx + d), close);
    document.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    return { open };
  })();

  function swipe(target, cb, tap) {
    let sx = 0, sy = 0, t0 = 0;
    target.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
    target.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) cb(dx < 0 ? 1 : -1);
      else if (tap && Math.abs(dx) < 8 && Math.abs(dy) < 8 && Date.now() - t0 < 300 && e.target === target) tap();
    });
    if (tap) target.addEventListener('click', e => { if (e.target === target) tap(); });
  }

  var gallery = (function () {
    const grid = $('#edGrid');
    // 배치: 위 5장(엇갈림) → 한 칸 띄움 → 3×3 9장 → 한 칸 띄움 → 나머지 3장씩
    const firstCols = [3, 4, 2, 3, 4];
    const gap = () => { const g = el('div', 'ed-gap'); g.setAttribute('aria-hidden', 'true'); grid.appendChild(g); };
    C.gallery.forEach((src, i) => {
      if (i === 5 || i === 14) gap();
      const b = el('button', 'ed');
      b.style.gridColumn = i < 5 ? firstCols[i] : 2 + ((i - 5) % 9) % 3;
      const im = el('img'); im.src = src; im.alt = `갤러리 ${i + 1}`;
      if (i > 3) im.loading = 'lazy';
      b.append(im);
      b.onclick = () => lb.open(i);
      grid.appendChild(b);
    });
    return { pause() {} };
  })();

  /* ---------- 오시는 길 ---------- */
  (function location_() {
    const v = C.venue, name = encodeURIComponent(v.name);
    $('#copyAddr').onclick = () => copy(v.address, '주소가 복사되었어요');
    if (!v.hall) $('.venue-hall').remove();
    if (isSet(v.tel)) { $('#venueTel').textContent = `TEL. ${v.tel}`; $('#venueTel').href = `tel:${v.tel.replace(/[^0-9+]/g, '')}`; }
    $('#navNaver').href = `https://map.naver.com/p/search/${name}`;
    $('#navKakao').href = `https://map.kakao.com/link/search/${name}`;
    $('#navTmap').addEventListener('click', e => {
      e.preventDefault();
      if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) { toast('티맵은 휴대폰에서 열 수 있어요'); return; }
      location.href = `tmap://search?name=${name}`;
      setTimeout(() => { if (!document.hidden) toast('티맵 앱이 설치되어 있어야 해요'); }, 1500);
    });
    const dl = $('#transport');
    C.transport.forEach(t => {
      const row = el('div');
      row.append(el('dt', null, t.label), el('dd', null, t.text));
      dl.appendChild(row);
    });

    // 카카오맵
    if (C.kakaoJsKey) {
      const s = document.createElement('script');
      s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(C.kakaoJsKey)}&libraries=services&autoload=false`;
      s.onload = () => kakao.maps.load(() => {
        const box = $('#map'); box.innerHTML = ''; box.classList.add('ready');
        const pos = new kakao.maps.LatLng(v.lat, v.lng);
        const map = new kakao.maps.Map(box, { center: pos, level: 4 });
        map.setZoomable(false);
        const marker = new kakao.maps.Marker({ position: pos, map });
        map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
        // 장소 이름으로 더베일리하우스 위치를 찾아 핀을 옮김 (못 찾으면 주소로)
        const moveTo = (y, x) => { const p = new kakao.maps.LatLng(+y, +x); marker.setPosition(p); map.setCenter(p); };
        try {
          new kakao.maps.services.Places().keywordSearch(v.name, (res, st) => {
            const hit = st === kakao.maps.services.Status.OK && (res.find(r => /베일리/.test(r.place_name)) || null);
            if (hit) return moveTo(hit.y, hit.x);
            new kakao.maps.services.Geocoder().addressSearch(v.address.replace(/\s*\(.*\)\s*$/, ''), (r2, s2) => {
              if (s2 === kakao.maps.services.Status.OK && r2[0]) moveTo(r2[0].y, r2[0].x);
            });
          });
        } catch (e) {}
      });
      document.head.appendChild(s);
    }
  })();

  /* ---------- 참석 의사 (RSVP) ---------- */
  const sheet = $('#rsvpSheet'), dim = $('#rsvpDim');
  function openSheet(manual) {
    sheet.classList.toggle('manual', !!manual);
    dim.hidden = false;
    requestAnimationFrame(() => { dim.classList.add('show'); sheet.classList.add('show'); });
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
  }
  function closeSheet() {
    dim.classList.remove('show'); sheet.classList.remove('show');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    setTimeout(() => (dim.hidden = true), 400);
  }
  function scheduleRsvp() {
    return; // 처음에 자동으로 띄우지 않음 (RSVP 섹션의 버튼으로만 열기)
    const hideUntil = +localStorage.getItem('rsvpHideUntil') || 0;
    if (localStorage.getItem('rsvpDone') || Date.now() < hideUntil) return;
    setTimeout(() => { if (!sheet.classList.contains('show') && $('#lightbox').hidden) openSheet(false); }, 2000);
  }
  if (!to) scheduleRsvp();
  $('#openRsvp').onclick = () => openSheet(true);
  $('#rsvpClose').onclick = closeSheet;
  dim.onclick = closeSheet;
  $('#rsvpHideToday').onclick = () => {
    const end = new Date(); end.setHours(23, 59, 59, 999);
    localStorage.setItem('rsvpHideUntil', end.getTime());
    closeSheet();
  };

  let count = 1;
  const setCount = n => { count = Math.min(10, Math.max(1, n)); $('#cnt').textContent = count; };
  $('#cntMinus').onclick = () => setCount(count - 1);
  $('#cntPlus').onclick = () => setCount(count + 1);
  const form = $('#rsvpForm');
  form.addEventListener('change', () => { $('#attendOnly').hidden = form.attend.value === 'no'; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const attend = form.attend.value === 'yes';
    const row = {
      side: form.side.value,
      name: form.name.value.trim(),
      attend,
      count: attend ? count : 0,
      meal: attend ? form.meal.value : null,
      message: form.message.value.trim() || null
    };
    if (!row.name) { toast('성함을 입력해 주세요'); return; }
    const btn = $('#rsvpSubmit');
    btn.disabled = true; btn.textContent = '전달 중…';
    try {
      if (!sb) throw new Error('nosb');
      const { error } = await sb.from('rsvp').insert(row);
      if (error) throw error;
      localStorage.setItem('rsvpDone', '1');
      form.reset(); setCount(1); $('#attendOnly').hidden = false;
      closeSheet();
      toast('소중한 마음 전달되었어요. 감사합니다!');
    } catch (err) {
      toast(err.message === 'nosb' ? '아직 저장소(Supabase)가 연결되지 않았어요' : '전달에 실패했어요. 잠시 후 다시 시도해 주세요');
      console.error(err);
    } finally {
      btn.disabled = false; btn.textContent = '전달하기';
    }
  });

  /* ---------- 마음 전하실 곳 ---------- */
  function buildAcc(box, title, list) {
    const head = el('button', 'acc-head');
    head.append(el('span', null, title), el('i'));
    const body = el('div', 'acc-body');
    const inner = el('div');
    list.forEach(a => {
      const row = el('div', 'acc-row');
      const p = el('p');
      p.append(el('span', null, a.role), a.name, el('br'), el('span', null, a.bank), el('span', 'mono', a.number));
      const b = el('button', null, '복사');
      b.onclick = () => copy(`${a.bank} ${a.number}`, '계좌번호가 복사되었어요');
      row.append(p, b);
      inner.appendChild(row);
    });
    body.appendChild(inner);
    box.append(head, body);
    head.onclick = () => box.classList.toggle('open');
  }
  buildAcc($('#accGroom'), '신랑측 계좌번호', C.accounts.groom);
  buildAcc($('#accBride'), '신부측 계좌번호', C.accounts.bride);

  /* ---------- 방명록 (채팅) ---------- */
  (function guestbook() {
    const body = $('#chatBody');
    const shown = new Map();
    // 내가 쓴 글: { id: 삭제용 비밀 토큰 } — 이 기기에만 저장돼요
    const tokens = JSON.parse(localStorage.getItem('gbTok') || '{}');
    const saveTokens = () => {
      const keys = Object.keys(tokens);
      keys.slice(0, Math.max(0, keys.length - 50)).forEach(k => delete tokens[k]);
      localStorage.setItem('gbTok', JSON.stringify(tokens));
    };
    const newToken = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));
    const sha256 = async t => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))), b => b.toString(16).padStart(2, '0')).join('');
    const fmt = iso => {
      const t = kst(new Date(iso));
      return `${pad(t.m)}.${pad(t.d)}`;
    };
    function add(m, scroll) {
      if (shown.has(m.id)) return;
      const me = String(m.id) in tokens;
      const w = el('p', 'gb-entry' + (me ? ' me' : ''));
      w.append(el('span', 'gb-msg', m.message), el('span', 'gb-by', '— ' + m.name));
      if (me) {
        const del = el('button', 'gb-del', '지우기');
        del.type = 'button';
        del.setAttribute('aria-label', '내가 남긴 글 지우기');
        del.addEventListener('click', () => askDelete(m, del));
        w.append(del);
      }
      body.appendChild(w);
      shown.set(m.id, w);
      { const c = $('#chatCount'); if (c) c.textContent = shown.size; }
      if (scroll) { w.classList.add('fresh'); w.addEventListener('animationend', () => w.classList.remove('fresh'), { once: true }); }
      const near = body.scrollHeight - body.scrollTop - body.clientHeight < 160;
      if (scroll || near || me) body.scrollTop = body.scrollHeight;
    }
    function remove(id) {
      const w = shown.get(id);
      if (w) { w.remove(); shown.delete(id); { const c = $('#chatCount'); if (c) c.textContent = shown.size; } }
    }

    // 내 글 지우기: 한 번 누르면 확인, 한 번 더 누르면 삭제 → 내용을 입력칸에 돌려놓아 고쳐 쓸 수 있게
    let armed = null;
    async function askDelete(m, btn) {
      if (armed !== btn) {
        if (armed) { armed.textContent = '지우기'; armed.classList.remove('armed'); }
        armed = btn; btn.textContent = '정말 지울까요?'; btn.classList.add('armed');
        clearTimeout(btn._t);
        btn._t = setTimeout(() => { if (armed === btn) { btn.textContent = '지우기'; btn.classList.remove('armed'); armed = null; } }, 3500);
        return;
      }
      armed = null; clearTimeout(btn._t);
      btn.disabled = true;
      try {
        if (sb) {
          const { data, error } = await sb.rpc('guestbook_delete_own', { p_id: m.id, p_token: tokens[String(m.id)] });
          if (error) throw error;
          if (data === false) throw new Error('not owner');
        }
        delete tokens[String(m.id)]; saveTokens();
        const w = shown.get(m.id);
        if (w) {
          w.classList.add('erasing');
          await new Promise(r => setTimeout(r, 600));
        }
        remove(m.id);
        $('#chatMsg').value = m.message;
        $('#chatName').value = m.name;
        toast('지웠어요. 고쳐서 다시 남겨 주세요');
      } catch (err) {
        console.error(err);
        btn.disabled = false; btn.textContent = '지우기'; btn.classList.remove('armed');
        toast('지우지 못했어요');
      }
    }

    $('#chatName').value = localStorage.getItem('gbName') || '';

    if (sb) {
      sb.from('guestbook').select('id,name,message,created_at')
        .order('created_at', { ascending: false }).limit(200)
        .then(({ data, error }) => {
          if (error) { console.error(error); return; }
          data.reverse().forEach(m => add(m));
          body.scrollTop = body.scrollHeight;
        });
      sb.channel('guestbook-live')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'guestbook' }, p => add(p.new))
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'guestbook' }, p => remove(p.old.id))
        .subscribe();
    } else {
      // 미리보기용 예시 (Supabase 연결 전)
      const now = Date.now();
      [
        { id: 'd1', name: '김하객', message: '결혼 진심으로 축하해! 두 사람 앞날에 좋은 일만 가득하길', created_at: new Date(now - 36e5 * 30).toISOString() },
        { id: 'd3', name: '박선배', message: '동환아 연주씨 정말 축하해요. 예쁘게 잘 살아!', created_at: new Date(now - 36e5 * 9).toISOString() },
        { id: 'd2', name: '이친구', message: '두 사람 너무 잘 어울려요. 행복하게 잘 살아야 해 ♡', created_at: new Date(now - 36e5 * 2).toISOString() }
      ].forEach(m => add(m));
    }

    // 남기기 → 빛이 날아가 별 속으로 들어가는 효과
    async function flyToStar(from) {
      const star = $('#gbStar');
      if (!star || !from || !from.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const st = star.getBoundingClientRect();
      if (st.top < 40) {
        scrollBy({ top: st.top - 90, behavior: 'smooth' });
        await new Promise(r => setTimeout(r, 650));
      }
      const a = from.getBoundingClientRect(), b = star.getBoundingClientRect();
      const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
      const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;           // 진행 방향의 수직
      const cx = (x0 + x1) / 2 - 80, cy = y0 + dy * .55;
      const N = 90, pts = [];
      for (let i = 0; i <= N; i++) {
        const s0 = i / N;
        // 머뭇거리듯 빨라졌다 느려지는 나비 속도
        const t = Math.min(1, Math.max(0, s0 - Math.sin(s0 * Math.PI * 8) / (Math.PI * 8) * .55));
        const u = 1 - t;
        let x = u * u * x0 + 2 * u * t * cx + t * t * x1;
        let y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        const env = Math.sin(Math.PI * t);
        const wob = Math.sin(t * Math.PI * 5.5) * 26 * env;   // 좌우로 하늘하늘
        const bob = Math.sin(t * Math.PI * 17) * 5 * env;     // 날갯짓 위아래
        x += nx * wob; y += ny * wob + bob;
        const flap = .55 + .45 * Math.abs(Math.cos(t * Math.PI * 17));
        const sc = (t < .08 ? .3 + t * 9 : 1.05 - Math.max(0, t - .82) * 4);
        pts.push({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${(sc * flap).toFixed(3)}, ${sc.toFixed(3)})`, opacity: t > .97 ? 0 : 1 });
      }
      const dots = [0, 1, 2, 3, 4].map(i => { const d = el('div', 'gb-spark' + (i ? ' trail' : '')); d.style.zIndex = 9999 - i; document.body.appendChild(d); return d; });
      const anims = dots.map((d, i) => d.animate(pts, { duration: 3200, delay: i * 110, easing: 'linear', fill: 'both' }));
      await anims[0].finished;
      Promise.all(anims.map(x => x.finished)).then(() => dots.forEach(d => d.remove()));
      star.classList.remove('glow'); void star.getBoundingClientRect(); star.classList.add('glow');
      await new Promise(r => setTimeout(r, 600));
    }

    $('#chatForm').addEventListener('submit', async e => {
      e.preventDefault();
      const name = $('#chatName').value.trim(), message = $('#chatMsg').value.trim();
      if (!name || !message) return;
      localStorage.setItem('gbName', name);
      const btn = e.target.querySelector('button');
      btn.disabled = true;
      try {
        let row;
        const token = newToken();
        if (sb) {
          const delete_hash = await sha256(token);
          const { data, error } = await sb.from('guestbook').insert({ name, message, delete_hash }).select('id,name,message,created_at').single();
          if (error) throw error;
          row = data;
        } else {
          row = { id: 'l' + Date.now(), name, message, created_at: new Date().toISOString() };
          toast('미리보기 모드라 저장되지 않아요');
        }
        tokens[String(row.id)] = token; saveTokens();
        $('#chatMsg').value = '';
        await flyToStar(btn);
        add(row, true);
        $('#chatMsg').value = '';
      } catch (err) {
        console.error(err);
        toast('메시지를 보내지 못했어요');
      } finally {
        btn.disabled = false;
      }
    });
  })();


  /* ---------- 고급 애니메이션 ---------- */
  (function fx() {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const once = (nodes, cb, opt) => {
      const ob = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { ob.unobserve(e.target); cb(e.target); }
      }), opt || { threshold: 0.35 });
      nodes.forEach(n => n && ob.observe(n));
    };

    // 1) 신랑·신부 이름: 타자기로 한 글자씩
    $$('.cp-name').forEach(n => {
      const txt = n.textContent;
      n.textContent = '';
      n.classList.add('tw');
      [...txt].forEach(ch => {
        const s = el('span', 'tw-ch', ch);
        s.style.setProperty('--r', (Math.random() * 3 - 1.5).toFixed(2) + 'deg');
        s.style.setProperty('--y', (Math.random() * 1.2 - .6).toFixed(2) + 'px');
        s.style.setProperty('--o', (0.82 + Math.random() * 0.18).toFixed(2));
        n.appendChild(s);
      });
    });
    once($$('.cp'), fig => {
      const name = fig.querySelector('.cp-name'); if (!name) return;
      const chs = [...name.querySelectorAll('.tw-ch')];
      if (reduce) { chs.forEach(c => c.classList.add('on')); fig.classList.add('memo-on'); return; }
      name.classList.add('typing');
      let i = 0;
      const step = () => {
        if (i > 0) chs[i - 1].classList.remove('cur');
        if (i >= chs.length) { setTimeout(() => name.classList.remove('typing'), 1400); setTimeout(() => fig.classList.add('memo-on'), 500); return; }
        chs[i].classList.add('on', 'cur'); i++;
        setTimeout(step, 95 + Math.random() * 110 + (chs[i - 1].textContent === ' ' ? 120 : 0));
      };
      setTimeout(step, 450);
    }, { threshold: 0, rootMargin: '0px 0px -38% 0px' });

    // 2) 큰 날짜: 숫자가 굴러 올라와 맞춰짐
    const bd = $('#bigDate');
    if (bd && !reduce) {
      let k = 0;
      bd.querySelectorAll('span').forEach(sp => {
        const digits = sp.textContent; sp.textContent = ''; sp.classList.add('roll-num');
        [...digits].forEach(dch => {
          const d = +dch, w = el('span', 'roll'), strip = el('span', 'roll-in');
          const turns = 1 + (k % 2);
          let html = '';
          for (let t = 0; t < turns; t++) for (let x = 0; x < 10; x++) html += `<b>${x}</b>`;
          for (let x = 0; x <= d; x++) html += `<b>${x}</b>`;
          strip.innerHTML = html;
          strip.style.setProperty('--n', String(turns * 10 + d));
          strip.style.transitionDelay = (0.08 * k) + 's';
          w.setAttribute('aria-hidden', 'true'); w.appendChild(strip); sp.appendChild(w); k++;
        });
        sp.setAttribute('aria-label', digits);
      });
      once([bd], n => n.classList.add('rolled'), { threshold: 0, rootMargin: '0px 0px -30% 0px' });
    }

    // 3) 섹션 사이 세로선이 위에서 아래로 그어짐
    once($$('.sec'), s => s.classList.add('seen'), { threshold: 0, rootMargin: '0px 0px -12% 0px' });

    // 4) 갤러리 사진이 순서대로 떠오름
    $$('#edGrid .ed').forEach((b, i) => { b.classList.add('reveal', 'ed-rise'); b.style.setProperty('--d', ((i % 3) * 0.09 + (i < 5 ? i * 0.04 : 0)).toFixed(2) + 's'); });
    observeReveal();
  })();

})();
