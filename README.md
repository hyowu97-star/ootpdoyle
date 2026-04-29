# KBO OOTP Lite Mobile PWA

모바일에서 앱처럼 실행할 수 있는 KBO 프랜차이즈 시뮬레이터 프로토타입입니다.

## 바로 확인하는 방법

### 1) 압축 풀기
다운로드한 ZIP 파일을 압축 해제합니다.

### 2) 설치
터미널에서 폴더로 이동 후 실행합니다.

```bash
npm install
npm run dev
```

브라우저에서 표시되는 주소를 열면 됩니다. 보통 `http://localhost:5173` 입니다.

## Vercel로 링크 만들기

### 가장 쉬운 방법
1. https://vercel.com 접속
2. GitHub 또는 Google로 로그인
3. Add New → Project
4. ZIP 압축 해제한 폴더를 GitHub에 올리거나, Vercel CLI를 사용합니다.

### Vercel CLI 방법
```bash
npm install -g vercel
vercel login
vercel
```

질문이 나오면 기본값으로 Enter를 눌러도 됩니다. 완료되면 `https://...vercel.app` 링크가 생깁니다.

## 모바일 앱처럼 설치하기

### iPhone Safari
1. 배포 링크 열기
2. 공유 버튼 누르기
3. 홈 화면에 추가

### Android Chrome
1. 배포 링크 열기
2. 우측 상단 메뉴
3. 홈 화면에 추가 또는 앱 설치

## 데이터 동작 방식

- 앱 실행 시 KBO 공식 선수 등록현황 페이지를 자동 로드합니다.
- 브라우저/CORS/프록시 제한으로 실패하면 내장 공식형 DB로 자동 전환합니다.
- 내장 DB는 KBO 공식 공시 총원/구단별 인원 구조를 반영하지만, 전체 621명 실명 100% DB는 아닙니다.

## 주의

KBO 공식 전체 소속선수 실명 100%는 공식 별첨 엑셀 또는 안정적인 서버 크롤러가 필요합니다. 이 ZIP은 프론트엔드 단독 버전이라 실시간 페이지 접근이 차단될 수 있습니다.
