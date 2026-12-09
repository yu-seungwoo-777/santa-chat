// 산타할아버지 채팅 — 시퀀스 엔진. 문구·설정은 js/data.js, 스타일은 css/style.css.
(() => {
  'use strict';

  const list = document.querySelector('#messages');
  const snowLayer = document.querySelector('#snow');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- 메시지 도착 소리 (브라우저 정책상 첫 터치 이후에만 재생) ----------
  let audio = null;
  window.addEventListener('pointerdown', () => {
    if (!audio) {
      try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* 무시 */ }
    }
  }, { once: true, passive: true });

  function pop() {
    if (!audio || reduced) return;
    try {
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    } catch { /* 무시 */ }
  }

  // ---------- 날짜·시각 ('auto' → 페이지를 연 실제 순간으로 표시) ----------
  const openedAt = new Date();  // 페이지를 연 순간 — 모든 'auto' 날짜·시각의 기준
  const koDate = (d) => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
  const koTime = (d) => {
    const h24 = d.getHours();
    const ampm = h24 < 12 ? '오전' : '오후';
    const h = h24 % 12 || 12;
    return `${ampm} ${h}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const resolveDate = () => (DATA.dateLabel === 'auto' ? koDate(openedAt) : DATA.dateLabel);
  const resolveTime = (t) => (t === 'auto' ? koTime(openedAt) : t);

  // ---------- DOM 헬퍼 ----------
  function make(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function avatarCol() {
    const col = make('div', 'avatar-col');
    const img = document.createElement('img');
    img.className = 'avatar';
    img.src = DATA.avatarSrc || DATA.posterSrc;
    img.alt = DATA.santaName;
    img.draggable = false;
    col.appendChild(img);
    return col;
  }

  const isSticker = (t) => /^[\s\p{Extended_Pictographic}\uFE0F\u200D]+$/u.test(t);

  function typingDuration(text) {
    const raw = 900 + (text || '').length * 45;
    return Math.max(DATA.typingMin, Math.min(DATA.typingMax, raw));
  }

  // ---------- 자동 스크롤 (사용자가 위로 올라 읽는 중이면 존중) ----------
  // scroll 이벤트만으론 프로그램 스크롤과 사용자 스크롤을 구분할 수 없다(스스로의
  // smooth 애니메이션 중간 위치가 가드를 해제하는 회귀). 대신 방향으로 판정한다:
  // 프로그램 스크롤(scrollToBottom)은 아래 방향뿐이므로, scrollTop이 '줄어드는'
  // 움직임만 사용자가 위로 읽으러 간 신호로 본다. 바닥 150px 안으로 내려오면 다시 따라간다.
  let followBottom = true;
  let lastTop = 0;
  list.addEventListener('scroll', () => {
    const goingUp = list.scrollTop < lastTop;
    lastTop = list.scrollTop;
    const distance = list.scrollHeight - list.scrollTop - list.clientHeight;
    if (goingUp) {
      followBottom = distance < 150;  // 살짝 올라 바닥 근처면 유지, 멀어지면 해제
    } else if (distance < 150) {
      followBottom = true;  // 바닥으로 돌아오면 따라가기 재개
    }
  }, { passive: true });

  function scrollToBottom() {
    if (!followBottom) return;
    // 숨김(백그라운드) 탭에선 smooth 스크롤이 rAF 정지로 멈춰 있으므로 즉시 이동
    const smooth = !reduced && !document.hidden;
    list.scrollTo({ top: list.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }

  // ---------- 말풍선 렌더링 ----------
  function addDateDivider() {
    const wrap = make('div', 'date-divider');
    wrap.appendChild(make('span', 'date-pill', resolveDate()));
    list.appendChild(wrap);
  }

  function showTyping(m) {
    const row = make('div', 'msg-row' + (m.newGroup ? ' group-start' : ''));
    if (m.newGroup) row.appendChild(avatarCol());
    const main = make('div', 'msg-main');
    if (m.newGroup) main.appendChild(make('div', 'sender-name', DATA.santaName));
    const bubble = make('div', 'bubble typing');
    bubble.setAttribute('aria-label', DATA.santaName + ' 입력 중');
    for (let i = 0; i < 3; i++) bubble.appendChild(make('span', 'dot'));
    const line = make('div', 'line');
    line.appendChild(bubble);
    main.appendChild(line);
    row.appendChild(main);
    list.appendChild(row);
    scrollToBottom();
    return row;
  }

  function videoCard() {
    const card = make('div', 'video-card');
    const v = document.createElement('video');
    v.src = DATA.videoSrc;
    v.poster = DATA.posterSrc;
    v.preload = 'metadata';
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');

    const play = make('button', 'video-play');
    play.type = 'button';
    play.setAttribute('aria-label', '영상 재생');
    const circle = make('span', 'circle');
    circle.appendChild(make('span', 'tri'));
    play.appendChild(circle);

    // 영상 길이 표시 (재생 전에만) — 유한한 길이를 확인한 뒤에만 채운다.
    // 일부 브라우저(iOS Safari 등)는 재생 전까지 메타데이터를 로드하지 않는다.
    const dur = make('span', 'video-dur');
    dur.hidden = true;
    v.addEventListener('loadedmetadata', () => {
      const d = v.duration;
      if (!Number.isFinite(d) || d <= 0) return;
      const s = Math.max(1, Math.round(d));
      dur.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      dur.hidden = false;
    });

    const markMissing = () => {
      if (card.classList.contains('missing')) return;
      card.classList.add('missing');
      v.removeAttribute('src');
      v.load();
      v.remove();
      play.remove();
      dur.remove();
      const miss = make('div', 'video-missing');
      miss.textContent = '🎅 아직 영상이 도착하지 않았어요.\n파일을 assets/santa-video.mp4 로 넣어주세요.';
      card.appendChild(miss);
    };

    play.addEventListener('click', () => {
      card.classList.add('playing');
      v.controls = true;
      v.play().catch(() => {});
    });
    v.addEventListener('play', () => {
      card.classList.add('playing');
      v.controls = true;
      if (ro) ro.disconnect();  // 재생 시작 후엔 사용자 스크롤을 존중
    });
    v.addEventListener('error', markMissing);

    // 선점검: 서버에 파일이 실제로 있는지 HEAD로 확인 (error 이벤트는 안 오는 경우 있음).
    // file:// 로 직접 연 페이지에서는 fetch가 항상 거부되므로 건너뛴다.
    if (location.protocol !== 'file:') {
      fetch(DATA.videoSrc, { method: 'HEAD' })
        .then((r) => { if (!r.ok) markMissing(); })
        .catch(() => {});
    }

    // 포스터·메타데이터가 늦게 로드되며 카드가 커지면 다시 바닥으로 스크롤
    let ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => scrollToBottom());
      ro.observe(card);
    }

    card.appendChild(v);
    card.appendChild(play);
    card.appendChild(dur);
    return card;
  }

  function renderMessage(m) {
    const row = make('div', 'msg-row' + (m.newGroup ? ' group-start' : ''));
    if (m.newGroup) row.appendChild(avatarCol());
    const main = make('div', 'msg-main');
    if (m.newGroup) main.appendChild(make('div', 'sender-name', DATA.santaName));

    if (m.type === 'video') {
      if (m.caption && isSticker(m.caption)) {
        const stickerLine = make('div', 'line');
        stickerLine.appendChild(make('div', 'bubble sticker', m.caption));
        main.appendChild(stickerLine);
      } else if (m.caption) {
        const capLine = make('div', 'line');
        capLine.appendChild(make('div', 'bubble', m.caption));
        main.appendChild(capLine);
      }
      const line = make('div', 'line');
      line.appendChild(videoCard());
      if (m.time) line.appendChild(make('span', 'meta', resolveTime(m.time)));
      main.appendChild(line);
    } else {
      const line = make('div', 'line');
      if (isSticker(m.text)) {
        line.appendChild(make('div', 'bubble sticker', m.text));
      } else {
        line.appendChild(make('div', 'bubble', m.text));
      }
      if (m.time) line.appendChild(make('span', 'meta', resolveTime(m.time)));
      main.appendChild(line);
    }

    row.appendChild(main);
    list.appendChild(row);
  }

  // ---------- 데스크톱 배경 눈 ----------
  function snow() {
    if (reduced || !snowLayer) return;
    if (!window.matchMedia('(min-width: 521px)').matches) return;
    for (let i = 0; i < 44; i++) {
      const f = make('i', 'flake');
      const size = 3 + Math.random() * 5;
      f.style.left = (Math.random() * 100).toFixed(2) + '%';
      f.style.width = f.style.height = size.toFixed(1) + 'px';
      f.style.opacity = (0.3 + Math.random() * 0.5).toFixed(2);
      f.style.animationDuration = (9 + Math.random() * 15).toFixed(1) + 's';
      f.style.animationDelay = (-Math.random() * 24).toFixed(1) + 's';
      snowLayer.appendChild(f);
    }
  }

  // ---------- 시퀀스 ----------
  async function run() {
    document.getElementById('tbName').textContent = DATA.santaName;
    document.title = DATA.santaName;  // 탭 제목도 산타 이름을 따라간다

    // 문구의 {name} 자리를 받는 분 호칭으로 치환 (없으면 '두 분') — caption도 포함
    for (const m of DATA.messages) {
      const target = m.type === 'video' ? m.caption : m.text;
      if (typeof target === 'string' && target.indexOf('{name}') !== -1) {
        const replaced = target.split('{name}').join(DATA.recipientName || '두 분');
        if (m.type === 'video') m.caption = replaced;
        else m.text = replaced;
      }
    }

    addDateDivider();
    scrollToBottom();
    await sleep(DATA.startDelay);

    for (const m of DATA.messages) {
      const text = m.type === 'video' ? m.caption : m.text;
      const typingRow = showTyping(m);
      await sleep(typingDuration(text));
      typingRow.remove();
      renderMessage(m);
      pop();
      scrollToBottom();
      await sleep(DATA.gap);
    }
    // 마지막 정착: 포스터 로드 등으로 레이아웃이 변해도 바닥 유지
    setTimeout(scrollToBottom, 400);
    setTimeout(scrollToBottom, 1500);
    setTimeout(scrollToBottom, 3000);
  }

  snow();
  run();
})();
