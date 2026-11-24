# 배터리 알리미 프로젝트 계획

## 1. 문제 정의 (Pain Points)
- 스마트폰 사용 중 배터리 잔량이 급격히 줄어드는 것을 뒤늦게 인지함.
- 충전기를 연결하지 못해 중요한 순간(통화, 길 찾기 등)에 전원이 꺼지는 불편함 발생.

## 2. 해결 방법 (Solutions)
- **실시간 모니터링**: Battery Status API를 사용하여 브라우저 상에서 배터리 잔량을 지속적으로 확인.
- **사용자 맞춤 알림**: 사용자가 직접 설정한 임계값(10%, 20%, 30% 등)에 도달했을 때 시각적/청각적 알림 제공.
- **직관적인 UI**: 토스 스타일의 깔끔한 디자인을 통해 배터리 상태를 한눈에 파악 가능하게 함.
- **범용성 확보**: API 미지원 브라우저를 위해 수동 입력 기능을 제공하여 서비스 접근성 유지.

## 3. 1단계 구현 범위
- 모바일 중심 반응형 웹 UI 구현
- 배터리 상태(잔량, 충전 여부) 시각화
- 알림 임계값 설정 및 SQLite 저장
- 브라우저 Notification API 연동
- Battery API 미지원 시 수동 입력 모드 제공

## 4. 기술 스택
- Backend: Python Flask
- Database: SQLite
- Frontend: HTML5, CSS3 (Toss Style), JavaScript
- API: Battery Status API, Web Notification API