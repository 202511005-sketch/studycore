# STUDYCORE AI 사진 인식 서버

이 저장소의 worker.js는 교재 사진을 AI에 전달해 영어 지문만 추출하는 Cloudflare Worker 코드야.

## 주의
- 사진 인식 요청은 외부 AI 서비스로 전송되며 API 사용료가 발생할 수 있어.
- API 계정, 결제, 비밀 키 설정은 보호자와 함께 확인해야 해.
- API 키를 index.html이나 GitHub 저장소에 넣으면 안 돼.

## 배포 전 준비
1. 보호자와 함께 Cloudflare Worker를 생성하고 worker.js 내용을 배포해.
2. Worker의 Secret 변수에 OPENAI_API_KEY를 등록해. 일반 텍스트 변수나 코드에 넣지 마.
3. 선택적으로 OPENAI_MODEL을 지정할 수 있어. 기본 모델은 gpt-5.4-mini야.
4. 배포된 Worker 주소를 복사해.

## 앱 연결
앱의 영어 원문 탭에서 AI 서버 주소를 입력하고 저장한 뒤 사진을 업로드하도록 연결하면 돼.

## 개인정보
Worker 요청은 응답 저장을 요청하지 않도록 store=false로 설정돼 있어. 그래도 사진은 외부 AI 서비스로 전송되므로 개인정보나 사람 얼굴이 포함된 사진은 올리지 않는 게 좋아.

## 보안
Worker는 현재 GitHub Pages 주소에서 오는 요청만 허용해. 사이트 주소가 바뀌면 ALLOWED_ORIGIN 값도 함께 바꿔야 해.