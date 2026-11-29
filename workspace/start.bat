@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 패키지를 설치하는 중입니다...
  call npm install
)
echo 개발 서버를 시작합니다. 브라우저가 자동으로 열립니다. 종료하려면 이 창을 닫으세요.
call npm run dev -- --open
pause
