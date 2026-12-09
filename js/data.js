// js/data.js — 산타할아버지 채팅의 모든 문구와 설정. ★ 이 파일만 고르면 끝.
//
// ── 커스터마이징 체크리스트 ──────────────────────────────────────────
//  1) recipientName : 받는 분 호칭 (예: '어머니 아버지', '김 선생님')
//     문구의 {name} 자리가 이 호칭으로 바뀝니다. 빈 칸이면 '두 분'.
//  2) messages      : 산타가 보낼 문구. 아이 이름은 문구에 직접 넣으세요.
//     예: '지우와 하늘은 요즘도 말을 잘 듣나요?'
//  3) assets/santa-video.mp4 : 마지막에 도착할 영상으로 파일 교체.
// ────────────────────────────────────────────────────────────────────

const DATA = {
  santaName: '산타할아버지',       // 상단·말풍선에 표시되는 이름
  recipientName: '',               // 예: '어머니 아버지' (빈 칸이면 '두 분'으로 인사)

  // 날짜 표시: 'auto' → 페이지를 연 실제 날짜로 표시 (크리스마스 전 언제 열어도 그날 날짜).
  // 특정 날짜로 고정하려면 예: '2026년 12월 25일'
  dateLabel: 'auto',

  videoSrc: 'assets/santa-video.mp4',    // ★ 마지막 영상 메시지 (파일 경로)
  avatarSrc: 'assets/santa-avatar.svg',  // 프로필 아바타 이미지
  posterSrc: 'assets/santa-poster.jpg',  // 영상 썸네일 (재생 전 화면)

  startDelay: 900,   // 첫 메시지 전 대기(ms)
  gap: 700,          // 메시지 사이 간격(ms)
  typingMin: 1200,   // 타이핑 표시 최소 시간(ms)
  typingMax: 2800,   // 타이핑 표시 최대 시간(ms)

  // 메시지 시나리오
  //  - newGroup: true → 아바타·이름 새로 표시(말풍선 그룹 시작)
  //  - time: 'auto' → 말풍선 옆에 실제 연 시각 표시 (고정하려면 예: '오후 11:58')
  //  - text에 emoji만 넣으면 큰 스티커로 표시(말풍선 없이)
  //  - 마지막 메시지는 반드시 { type: 'video' } (테스트가 검증함)
  messages: [
    { type: 'text', newGroup: true, text: '호호… 🎅 안녕하세요, {name}!' },
    { type: 'text', text: '저는 산타할아버지라고 합니다.' },
    { type: 'text', text: '크리스마스에 찾아뵙고 선물을 전해드리려고 미리 연락드렸습니다.' },
    { type: 'text', text: '그런데 찾아가기 전에, 꼭 여쭙고 싶은 게 있답니다.', time: 'auto' },
    { type: 'text', newGroup: true, text: '아이들은 요즘도 말을 잘 듣고 있나요? 밤이면 일찍 잠자리에 들기도 하나요?' },
    { type: 'text', text: '어린 막내는 울지도 않고 편히 잘 자고는 있나요?', time: 'auto' },
    { type: 'text', newGroup: true, text: '호호, 혹시 아이들이 말을 안 듣거나 자꾸 울면… 언제든 저에게 연락 주세요.' },
    { type: 'text', text: '그럼 크리스마스 전에 다시 한번 들러서 이야기를 나눠보겠습니다.' },
    { type: 'text', text: '본 선물은 크리스마스에 직접 갖고 가겠습니다만, 오늘은 미리 드릴 특별한 것이 있지요.', time: 'auto' },
    { type: 'text', text: '이 영상, 끝까지 봐주세요 🎁' },
    { type: 'video', newGroup: true, caption: '🎅', time: 'auto' },
  ],
};
