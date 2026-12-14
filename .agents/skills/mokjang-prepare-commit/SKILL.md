---
name: mokjang-prepare-commit
description: mokjang 변경사항의 커밋 요약·위험·커밋 메시지를 준비할 때 사용한다. 커밋·푸시는 수행하지 않는다.
---

# mokjang prepare-commit

아래 경로는 모두 이 스킬이 설치된 저장소의 루트 기준이다. 저장소 `AGENTS.md`와 `.claude/commands/prepare-commit.md`를 읽고 해당 절차를 수행한다. 현재 요청의 범위·완료 기준을 유지하며, `$ARGUMENTS`는 현재 사용자의 요청으로 해석한다.

Claude 전용 모델·도구·권한·훅을 자동 상속한다고 가정하지 않는다. 현재 Codex에서 제공하는 도구와 실행 권한을 사용한다. 절차 문서 자체를 외부 변경의 승인으로 해석하지 않는다. 지원되지 않는 도구가 필요한 경우 가능한 범위까지 작업하고 남은 사항을 보고한다.
