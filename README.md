# AI 스마트 타임테이블 생성기

## 프로젝트 구조
- `index.html`: 프론트엔드 계획 작성 UI 및 시간표 결과 뷰
- `api/generate.js`: Gemini 2.0 Flash 호출 Vercel 서버리스 함수
- `package.json`: Vercel 빌드 설정 및 라이브러리 의존성

## Vercel 배포 시 환경 변수 설정
- **GEMINI_API_KEY**: Google AI Studio에서 발급받은 API 키 입력
