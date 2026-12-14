# mokjang — Claude 작업 지침

@AGENTS.md

프로젝트 공통 규칙은 `AGENTS.md` 한 곳에서 관리한다. 이 파일에 같은 규칙을 복제하지 않는다. 사용자 지시와 실행 환경의 상위 지침을 우선한다.

## 필요한 문서만 읽기

- 현재 목표와 미검증 사항: `docs/mobile-release-checklist.md`.
- 기획/디자인: `.claude/agents/product-agent.md`, `uiux-agent.md`.
- 구현: 해당하는 `frontend-agent.md` 또는 `backend-agent.md`.
- 검토: `qa-agent.md`. 여러 역할을 모두 호출하는 것을 기본 절차로 삼지 않는다.
- 반복 작업: `.claude/commands/`의 해당 명령만 읽는다. Codex는 `.agents/skills/`의 대응 스킬을 사용한다.

## Claude 전용 동작

- `.claude/settings.json`의 실제 권한·훅을 확인한다. 도구 허용 목록은 커밋·푸시·배포에 대한 사용자 승인과 다르다.
- 기존 편집 후 훅은 advisory typecheck와 Prettier를 실행한다. 훅 성공이 전체 품질 검사 통과를 뜻하지 않는다.
- 역할 정의의 도구·모델 메타데이터는 Claude용이다. Codex에서 자동 적용된다고 가정하지 않는다.
- 개인 전역 설정의 내용을 프로젝트 문서에 복제하거나 다른 사용자 환경에서도 존재한다고 가정하지 않는다.
