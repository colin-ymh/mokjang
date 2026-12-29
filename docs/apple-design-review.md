# Apple 공식 디자인 자료 검토 · 목장 모바일 출석

2026-12-26 기준 1차 검토. Apple 공식 디자인 허브를 출발점으로 HIG, WWDC, 디자인 리소스, 접근성 지침, 디자인 어워드의 역할을 살펴봤다. 제품 적용 근거는 모바일 웹과 iPhone에 공통으로 쓰이는 출석 흐름에 집중했다. 역대 세션 전체, SDK별 구현 문서, 기기별 UI 키트의 개별 컴포넌트 검토는 남아 있다.

[Penpot에서 모바일 출석 개선안 열기](https://design.penpot.app/?screen=workspace&team-id=50c86e39-eb77-80af-8007-d67f4f270736&file-id=2f1e59c9-5fbe-811a-8009-19c2517762b9&page-id=5d4ff5c6-bffa-80e4-8009-274d1bccda88)

## 공식 자료와 목장에 적용할 판단

| 공식 자료 | 검토 결과 | 목장 적용 |
| --- | --- | --- |
| [Apple Design](https://developer.apple.com/design/) · [HIG 디자인 원칙](https://developer.apple.com/design/human-interface-guidelines/design-principles/) · [WWDC26 디자인 원칙](https://developer.apple.com/videos/play/wwdc2026/250/) | 작업 목적을 먼저 정하고 조작 위치와 동작을 예측할 수 있게 한다. 입력 방식과 기기에 맞춰 배치를 조정한다. | 예배·날짜·그룹 선택을 마친 뒤 명단에 집중한다. 각 교인 행의 출석·결석 순서를 일정하게 둔다. |
| [HIG 레이아웃](https://developer.apple.com/design/human-interface-guidelines/layout) · [타이포그래피](https://developer.apple.com/design/human-interface-guidelines/typography) | 콘텐츠의 중요도와 사용자가 선택한 글자 크기에 따라 정보와 조작 요소를 재배치한다. | Pretendard 30/20/17로 제목·섹션·본문 위계를 표시한다. 글자를 확대하면 이름 아래에 출결 버튼을 배치하는 동작을 구현 검증 기준으로 정한다. |
| [HIG 접근성](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [색상](https://developer.apple.com/design/human-interface-guidelines/color) | iPhone 기본 조작 크기 44×44pt 권장, 색 이외의 상태 단서, 글자 확대와 낭독 지원을 함께 다룬다. | 시안의 출결 버튼은 78×44이고 간격은 12다. 선택 상태에 체크와 레이블을 사용한다. 실제 구현에서 버튼의 선택 상태와 교인 이름을 보조 기술에 전달한다. |
| [HIG 소재](https://developer.apple.com/design/human-interface-guidelines/materials) · [WWDC25 디자인 시스템](https://developer.apple.com/videos/play/wwdc2025/356/) · [WWDC26 디자인 가이드](https://developer.apple.com/wwdc26/guides/design/) | Apple 플랫폼에서는 탐색 및 조작 계층이 콘텐츠와 구분된다. 최신 변경은 가독성과 창 크기 적응도 다룬다. | 웹·앱 공통 시안은 상단 탐색과 출석 명단을 표면·구분선으로 구별한다. |
| [Apple Design Resources](https://developer.apple.com/design/resources/) · [Apple Design Awards](https://developer.apple.com/design/awards/) | UI 키트·서체·아이콘 도구는 플랫폼 참고 자료다. 디자인 어워드는 포용성, 상호작용 등 관점별 구현 사례를 제공한다. | 목장 화면에는 팀에 등록된 Pretendard와 기존 브랜드 토큰을 사용한다. |

## 첫 검토안

- **범위 선택**에서는 예배·날짜·그룹을 순서대로 보여주고 하단에 출석 입력 시작을 둔다.
- **출석 명단**에서는 날짜와 그룹을 한 줄에 표시하고, 각 교인 행에서 두 상태를 고른다. 이전 기록이 비어 있으면 양쪽을 미선택으로 표시한다.
- **저장 실패**에서는 기존 출결을 표시하면서 방금 실패한 변경과 재시도를 해당 행 안에 보여준다.
- **공통 패턴** 보드에는 출결 버튼 상태, 글자 크기, 간격, 접근성 검증 항목을 적었다. 파일에 편집 가능한 도형과 텍스트로 저장했다.

Penpot 저장 후 4개 보드, 118개 레이어, Pretendard 적용과 보드 경계를 확인했다. 저장 실패 화면을 이미지로 내보내 계층과 재시도 버튼의 배치를 확인했다. 실제 웹·앱에서 200% 글자 확대, VoiceOver 읽기 순서, 키보드 포커스, 영문 레이아웃과 터치 영역을 확인하는 작업은 구현 단계에 남아 있다.
