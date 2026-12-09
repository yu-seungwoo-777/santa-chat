// js/data.js 의 데이터 계약을 검증한다. 실행: node --test
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

function load() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
  return new Function(`${src}; return DATA;`)();
}

test('messages: 비지 않은 배열이고 모두 text|video 타입', () => {
  const DATA = load();
  assert.ok(Array.isArray(DATA.messages), 'messages는 배열');
  assert.ok(DATA.messages.length >= 2, '메시지가 최소 2개는 있어야 함');
  for (const m of DATA.messages) {
    assert.ok(m.type === 'text' || m.type === 'video', `알 수 없는 타입: ${JSON.stringify(m)}`);
  }
});

test('text 메시지는 내용이 있고 video는 caption이 있다', () => {
  const DATA = load();
  for (const m of DATA.messages) {
    if (m.type === 'text') {
      assert.equal(typeof m.text, 'string', 'text는 문자열');
      assert.ok(m.text.trim().length > 0, '빈 text 메시지');
    } else {
      assert.equal(typeof m.caption, 'string', 'video는 caption 필수');
      assert.ok(m.caption.trim().length > 0, '빈 video caption');
    }
  }
});

test('마지막 메시지는 영상 메시지다', () => {
  const DATA = load();
  const last = DATA.messages[DATA.messages.length - 1];
  assert.equal(last.type, 'video', '마지막은 video여야 함');
});

test('산타 이름/날짜/영상 경로/포스터가 설정돼 있다', () => {
  const DATA = load();
  assert.ok(DATA.santaName.trim(), 'santaName');
  assert.ok(DATA.dateLabel.trim(), 'dateLabel');
  assert.ok(DATA.videoSrc.trim(), 'videoSrc');
  assert.ok(DATA.avatarSrc.trim(), 'avatarSrc');
  assert.ok(DATA.posterSrc.trim(), 'posterSrc');
  assert.equal(typeof DATA.recipientName, 'string', 'recipientName은 문자열(빈 문자열 허용)');
});

test('타이밍 수치는 양수다', () => {
  const DATA = load();
  for (const k of ['startDelay', 'gap', 'typingMin', 'typingMax']) {
    assert.ok(Number.isFinite(DATA[k]) && DATA[k] > 0, `${k}는 양수`);
  }
  assert.ok(DATA.typingMin <= DATA.typingMax, 'typingMin <= typingMax');
});

test('참조하는 자산 파일이 실제로 존재한다', () => {
  const DATA = load();
  const root = path.join(__dirname, '..');
  assert.ok(fs.existsSync(path.join(root, DATA.avatarSrc)), `avatarSrc 파일 없음: ${DATA.avatarSrc}`);
  assert.ok(fs.existsSync(path.join(root, DATA.posterSrc)), `posterSrc 파일 없음: ${DATA.posterSrc}`);
  assert.ok(fs.existsSync(path.join(root, DATA.videoSrc)), `videoSrc 파일 없음: ${DATA.videoSrc} — 경로 오타거나 파일 누락`);
});
