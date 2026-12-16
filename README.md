# IssueFace · 뉴스 탐험

같은 이슈를 두 나라의 언론은 어떻게 다룰까요? 세계 지도에서 두 나라를 고르고 주제를 입력하면 국가별 캐릭터와 함께 보도 표현, 감정 분포, 대표 기사를 비교할 수 있습니다.

> 기본 실행 모드에서는 예시 기사와 분석 결과(Mock)를 사용합니다. 아래 화면의 수치는 실시간 뉴스 분석 결과가 아닙니다.

![세계 지도에서 비교할 두 나라를 선택하는 뉴스 탐험 홈](explore-review/explore-home.png)

## 탐험 결과

| 두 나라의 반응과 대표 기사 | 감정 분포와 분석 신뢰도 |
| --- | --- |
| [![분석 결과 전체 화면](explore-review/restored-result.png)](explore-review/restored-result.png) | [![미국과 한국의 상세 비교 지표](explore-review/island-US.png)](explore-review/island-US.png) |

## 로컬 실행

Node.js와 npm을 설치한 뒤 저장소 최상위에서 실행하세요. 기본 모드에서는 API 키나 백엔드 서버가 필요 없습니다.

~~~sh
npm ci
npm start
~~~

[로컬 홈](http://localhost:3000)에서 국가 두 곳과 추천 이슈를 선택하세요. 배포용 파일은 `npm run build`로 `build/`에 생성합니다.

## 실제 API 연결 옵션

1. `.env.example`을 `.env`로 복사하고 서버용 `CURRENTS_API_KEY`와 `GOOGLE_NL_API_KEY`를 입력합니다. 키는 Git에 올리지 마세요.
2. `REACT_APP_USE_MOCK=false`와 `REACT_APP_API_BASE_URL=http://localhost:4000`을 설정합니다.
3. `npm run server`로 백엔드를 실행합니다. 별도 터미널에서 프론트엔드 포트가 3000이 되도록 PowerShell 기준 `$env:PORT=3000; npm start`를 실행합니다.

## 프로젝트 구성

- [src](src) — React 화면, 지도, Recharts 비교 차트와 분석 데이터 처리
- [public](public) — 정적 리소스
- [server](server) — Express 기반 뉴스 수집 및 감정 분석 API
- [explore-review](explore-review) — 화면별 미리보기
