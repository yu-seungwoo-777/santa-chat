# 🎅 Santa Chat — 산타할아버지 채팅

**카카오톡 스타일 산타 채팅 페이지.** 산타할아버지가 진짜 메신저처럼 말을 걸어오고 —
타이핑 표시, 말풍선, 시간 표시 — 마지막에 **영상 메시지**를 보냅니다.
빌드 도구 없음. 정적 HTML/CSS/JS 하나뿐이라 어떤 정적 서버로든 돌아갑니다.

> **English TL;DR** — A KakaoTalk-style chat page where Santa messages you
> in sequence and ends with a video message. Zero build tools, pure static
> files. Personalize **one file (`js/data.js`) + one video
> (`assets/santa-video.mp4`)**, run `./start.sh`, and hand someone a phone.
> Live demo: <https://yu-seungwoo-777.github.io/santa-chat/>

![mobile](docs/screenshot-mobile.png)

## 누구나 3단계면 끝

1. **`js/data.js`** — 받는 분 호칭(`recipientName`, 문구의 `{name}` 자리에 들어감),
   산타가 보낼 문구(`messages`), 타이밍. 아이 이름은 문구에 직접 넣으면 됩니다.
2. **`assets/santa-video.mp4`** — 마지막에 도착할 영상으로 파일 교체.
   (기본 동봉된 영상은 자리표시용입니다. 없으면 안내 카드로 대체 표시됨)
3. **`./start.sh`** — `http://localhost:8125` 서버 실행 + 브라우저 자동 열기.
   폰은 같은 Wi-Fi에서 출력되는 `http://<Mac IP>:8125` 로 접속.

## 특징

- 카카오톡 룩 — 흰 받은 말풍선, 노란 전송 버튼, 날짜 pill, 말풍선 옆 시각
- 타이핑 표시 → 말풍선 순차 등장(팝 애니메이션) → 자동 스크롤(위로 올라 과거 메시지를
  읽는 중이면 끌어내리지 않음), 메시지 도착 효과음
- 날짜·시각 `'auto'` — **페이지를 연 실제 날짜·시각**으로 표시
  (크리스마스 전에 열어도 그날 기준, 당일에 열면 그날 날짜. 고정 문자열도 가능)
- 영상 메시지 — 썸네일 + 길이(예: `0:10`) 표시, 탭하면 인라인 재생(소리 포함).
  동봉된 자리표시 영상은 무음입니다 — 실제 영상으로 교체하면 소리가 납니다
- 영상 파일이 없으면 안내 카드로 우아하게 폴백(파일만 넣으면 끝)
- emoji-only 메시지는 말풍선 없는 큰 스티커로 렌더링
- 데스크톱에선 밤 하늘 + 내리는 눈 위에 폰 폭의 채팅창
- `node --test` — data.js 구조 계약 테스트(마지막 메시지가 영상인지 등)

## 실행

```bash
./start.sh                 # 기본 8125 포트 + 브라우저 자동 열기
./start.sh 9000            # 포트 지정
# 또는 그냥
python3 -m http.server 8125
```

폰에서 보려면 같은 Wi-Fi에서 `http://<컴퓨터 IP>:8125` 접속
(`start.sh` 실행 시 IP가 안내로 출력됩니다).

## 커스터마이징 — `js/data.js`

| 필드 | 설명 |
|---|---|
| `recipientName` | 받는 분 호칭. 문구의 `{name}` 자리가 이 호칭으로 바뀜 (기본 '두 분') |
| `messages` | 문구 배열. `{ type: 'text', text: '...' }` 추가/수정 |
| `newGroup: true` | 아바타·이름 새로 표시(말풍선 그룹 시작) |
| `time: 'auto'` | 말풍선 옆 실제 시각 (고정 값도 가능) |
| `videoSrc` / `posterSrc` / `avatarSrc` | 영상·썸네일·아바타 파일 경로 |
| `startDelay` / `gap` / `typingMin` / `typingMax` | 재생 타이밍 (ms) |

- text에 emoji만 넣으면 큰 스티커로 표시됩니다.
- 마지막 메시지는 반드시 `{ type: 'video' }` 여야 합니다(`node --test`가 검증).

### 영상 교체

`assets/santa-video.mp4` 파일을 갈아 끼우면 끝. 썸네일(`assets/santa-poster.jpg`)은
영상 첫 장면에서 추출한 것 — 새 영상에 맞추고 싶으면:

```bash
ffmpeg -ss 1.5 -i assets/santa-video.mp4 -frames:v 1 -vf scale=540:-2 assets/santa-poster.jpg
```

아바타(`assets/santa-avatar.svg`)도 이미지 파일 교체로 바꿀 수 있습니다.

## 개인 정보 알림

GitHub Pages 같은 공개 URL에 올리면 **링크를 아는 누구나** 볼 수 있습니다.
실제 선물 용도로 쓸 때는 공개 배포 대신 **로컬 서버(같은 Wi-Fi)** 로만
사용하세요. 문구에 아이 실명을 넣었다면 더더욱요.

## 테스트

```bash
node --test    # data.js 데이터 계약 검증
```

## 구조

```
index.html       화면 뼈대(상단바/메시지/입력창)
js/data.js       ★ 모든 문구·설정 (이 파일만 고치면 됨)
js/app.js        시퀀스 엔진 (타이핑 → 말풍선 → 자동 스크롤, 눈·효과음)
css/style.css    카카오톡 스타일
assets/          santa-video.mp4 · santa-poster.jpg · santa-avatar.svg
docs/            스크린샷
```

## 라이선스

[MIT](LICENSE) — 자유롭게 포크해서 쓰세요. 멋진 변형을 만들었다면 이슈로 알려주세요 🎄
