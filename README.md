# 2027 수능 D-Day & AI 일일 메이트 웹앱

## 디렉토리 구조
- `index.html`: 상단 D-Day 계산 및 화이트/블루 톤 UI
- `api/generate.js`: Gemini 2.0 Flash 호출 서버리스 함수
- `package.json`: 의존성 정의 파일

## Vercel 배포 가이드
1. Vercel 프로젝트 생성 후 GitHub 저장소 연결
2. Environment Variables(환경변수) 설정:
   - Key: `GEMINI_API_KEY`
   - Value: 구글 AI 스튜디오 API 키
