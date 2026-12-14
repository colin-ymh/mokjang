---
name: mokjang-plan-feature
description: mokjang 기능 기획·사용자 흐름·구현 계획을 정리할 때 사용한다.
---

# mokjang plan-feature

아래 경로는 모두 이 스킬이 설치된 저장소의 루트 기준이다. 저장소 `AGENTS.md`와 `.claude/commands/plan-feature.md`를 읽고 해당 절차를 수행한다. 현재 요청의 범위·완료 기준을 유지하며, `$ARGUMENTS`는 현재 사용자의 요청으로 해석한다.

기획은 `.claude/agents/product-agent.md`, 화면 사용성은 `uiux-agent.md`를 필요한 경우에만 읽는다. 역할 파일 존재를 기획·디자인 승인 완료로 간주하지 않는다.

Claude 전용 모델·도구·권한·훅을 자동 상속한다고 가정하지 않는다. 현재 Codex에서 제공하는 도구와 실행 권한을 사용한다. 절차 문서 자체를 외부 변경의 승인으로 해석하지 않는다. 지원되지 않는 도구가 필요한 경우 가능한 범위까지 작업하고 남은 사항을 보고한다.
