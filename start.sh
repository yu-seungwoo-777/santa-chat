#!/usr/bin/env bash
# 산타할아버지 채팅 — 로컬 서버 실행
# 사용법: ./start.sh [포트]   (기본 8125)
set -euo pipefail
cd "$(dirname "$0")"

PORT="${1:-8125}"
URL="http://localhost:${PORT}"

echo "🎅 산타할아버지 채팅: ${URL}"
IP="$(ipconfig getifaddr en0 2>/dev/null || true)"
if [ -n "${IP}" ]; then
  echo "📱 폰(같은 Wi-Fi): http://${IP}:${PORT}"
fi

if command -v open >/dev/null 2>&1; then
  ( sleep 1; open "${URL}" ) &
fi

exec python3 -m http.server "${PORT}"
