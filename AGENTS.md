# mokjang — Agent / Codex Instructions

## Language

- 기본 한국어로 응답. 명시적 요청 시에만 다른 언어 사용.

## Project

- 교회 목장(소그룹) 관리 서비스. 주요 사용자는 교회 스태프/리더.
- 도메인: members, managers, worship, education, calendar/schedule, visitations, tasks, reports, church-event, notification, permissions, subscription.

## Monorepo

- turbo + npm workspaces. Apps: `@mokjang/app`(포트 3001), `@mokjang/landing`. 공유 패키지: `@mokjang/{components,constants,models,utils,assets}`.
- 루트에서 `npm run dev|build|lint|typecheck|format` (turbo, `--filter=@mokjang/*`). 단일: `npm --workspace @mokjang/app run <script>`.

## Execution / Context

- 시작 시 현재 브랜치와 변경 파일을 확인하고 사용자 변경을 보존한다. 필요한 경로부터 `rg`로 좁혀 읽고 관련 없는 문서·로그·생성물을 일괄 로드하지 않는다.
- 단순 수정은 직접 처리한다. 멀티스텝 작업만 목적·범위·완료 기준을 짧게 정리하고 지속 작업의 결정·검증·다음 단계는 관련 문서에 남긴다.
- 확인된 사실·가정·미검증 사항을 구분한다. 과거 리뷰나 파일 존재를 실행·승인 완료로 해석하지 않는다.
- 이미 합의된 범위와 승인 안에서는 계속 진행한다. 독립적인 조회는 묶어서 실행하고, 의존하는 변경과 검증은 순서대로 수행한다.
- 요청과 무관한 리팩터링·새 라이브러리·규칙 추가는 피한다. 복잡도는 실제 문제를 해결하는 데 필요한 만큼만 늘린다.

## Core Rules

- TypeScript. Next.js 14 App Router.
- Atomic Design + MVVM. 컴포넌트 폴더는 소문자 kebab-case.
- 전역 상태는 Redux Toolkit. 스타일은 styled-components v6 (다른 스타일 시스템 혼용 금지).
- i18n는 next-international (ko/en, 기본 한국어), 라우트는 `[locale]` scoped.
- 데이터는 기존 Supabase/Postgres 구조를 따른다.
- Redux는 화면 간 공유되는 상태에만 사용하고, 화면 내부 상태는 로컬로 유지한다.
- 공용 컴포넌트는 `packages/components`, 도메인 전용은 `apps/app/src/components/{atoms,molecules,organisms}`에 둔다.
- 사용자 노출 문구는 `apps/app/locales`의 ko/en 번역을 사용한다.
- 데이터 흐름은 `apps/app/src/api/<domain>/`과 `apps/app/src/app/api/**/route.ts`에서 확인한다. Supabase 클라이언트는 `apps/app/src/lib/supabaseClient.ts`, 파일 업로드는 기존 AWS S3/presigned 흐름을 따른다.

## Barrel Rule (중요)

- 모든 `index.ts` 배럴은 `scripts/make-barrels.mjs`로 자동 생성된다.
- `index.ts`를 손으로 수정하지 말 것. 소스 추가 후 `npm run barrels`(또는 `barrels:*`).

## Color / Constants Rule

- 색상 값 하드코딩 금지. `packages/constants/src/color.ts` 또는 `apps/app/src/utils/color.ts`에서 import.
- enum/상수는 별도 파일에 두고 import. 공유 타입은 `@mokjang/models`.

## Middleware

- 표준 Next.js 컨벤션 사용: `middleware.ts` + export `middleware` (`apps/app/src/middleware.ts`, `apps/landing/src/middleware.ts`).

## Safety

- `.env`, secrets, 배포 설정, 프로덕션/DB 스키마는 조용히 변경하지 말 것. 변경 전 설명하고 확인받는다.
- 파일 삭제, 대량 치환, 데이터 삭제 등 파괴적 변경 전 경고.
- 자동 커밋하지 말 것. 먼저 보고.
- `.env*`, `secrets/`의 내용을 임의로 읽거나 검색하거나 출력하지 않는다. 필요한 경우 먼저 목적을 설명하고 확인받는다.
- `.next`, `dist`, `.turbo`, `node_modules`, 잠금 파일의 대량 출력은 피하고 필요한 파일·범위만 조회한다.

## Testing

- 자동화된 테스트 러너 없음. 머지 전 게이트는 `npm run typecheck` + `npm run lint`.
- TS/TSX 변경 후 해당 워크스페이스의 typecheck를 실행하고, 작업 마감 시 전체 게이트를 실행한다. 문서만 변경했다면 링크·차이·포맷을 확인한다.
- 변경 파일만 Prettier로 포맷한다. 포맷을 위해 전체 저장소를 일괄 수정하지 않는다.
- 검토 시 기존 동작 회귀, ko/en, 로딩·빈 화면·오류 상태, 권한, 색상 상수, 배럴 규칙을 확인한다.

## Codex / Claude Workflow

- Codex의 기본 규칙은 이 파일이다. `CLAUDE.md`는 프로젝트 상세 참고이며, `~/.claude/CLAUDE.md`를 Codex에서 자동 상속한다고 가정하지 않는다.
- 역할별 업무 기준은 `.claude/agents/*.md`를 함께 사용한다. 메인 세션에서 해당 역할로 검토할 때도 관련 파일만 읽는다. Claude 전용 `model`, `tools`, 팀 API는 Codex 설정으로 복사하지 않는다.
- 계획: `.agents/skills/mokjang-plan-feature/SKILL.md` (`$mokjang-plan-feature`).
- 커밋 준비: `.agents/skills/mokjang-prepare-commit/SKILL.md` (`$mokjang-prepare-commit`).
- PR 작업: `.agents/skills/mokjang-ship-pr/SKILL.md` (`$mokjang-ship-pr`).
- 개발 환경 초기화: `.agents/skills/mokjang-fresh-dev/SKILL.md` (`$mokjang-fresh-dev`).
- `.claude/settings.json`의 권한·모델·토큰·훅은 Codex에서 자동 적용되지 않는다. 위 검증·포맷·민감 파일 규칙은 작업 절차로 수행하며, 자동 차단 훅이 설치된 것으로 보고하지 않는다. 실행 권한은 현재 Codex의 승인·샌드박스 설정을 따른다.

## Current Delivery Scope

- 웹은 로그인과 교인·예배/출석·심방의 기존 모바일 기능을 사용할 수 있는 최소 대응으로 마감한다. 홈·교육·업무·관리의 모바일 기능 확장은 이번 범위에 포함하지 않는다.
- 이후 `../mokjang-mobile`에서 인증·교인·출석·심방을 완성하고 출시 검증한다. 웹 전용 Next.js·styled-components 규칙을 React Native에 그대로 적용하지 않는다.
- 현재 근거, 미검증 사항, 완료 기준은 `docs/mobile-release-checklist.md`를 확인한다. 과거 코드 리뷰 완료를 기획·디자인 승인 또는 실기기 검증 완료로 간주하지 않는다.

## Subagent / Delegation Rule

- 메인 세션이 멀티스텝 작업의 코디네이터다. Claude Code 에이전트 정의는 `.claude/agents/`에 있다.
- 단일 세션을 기본으로 한다. 독립적인 검토나 소유 파일이 겹치지 않는 구현처럼 조정 비용보다 이점이 명확한 작업만 위임한다. 에이전트 전원 호출·관리 에이전트 생성은 필수가 아니다.
- Codex 서브에이전트는 그 파일을 자동 상속하지 않는다. 위임 시 메인 세션이 해당 `.claude/agents/<agent>.md`의 역할·범위·제약·보고 형식을 읽어 프롬프트에 포함한다.
- 경계가 명확한 작업만 위임. 스키마 위험·secret 의존·조정이 무거운 작업은 메인 세션이 직접 처리.
- 에이전트 매핑:
  - `product-agent`: 기능 목적, 범위, 사용자 흐름, 화면 단위 기획.
  - `uiux-agent`: 화면 구조, 정보 위계, 모바일/데스크탑 사용성.
  - `frontend-agent`: UI 구현, Atomic Design, MVVM, Redux Toolkit, styled-components, next-international.
  - `backend-agent`: Supabase, API route, 응답 계약, 안전한 데이터 흐름.
  - `qa-agent`: 구현 후 검토, 회귀, i18n, 상태, 스타일, 누락 상태.
  - `manager-agent`: 작업 분해/결과 취합. 메인 세션이 이미 코디네이터이므로 절제해서 사용.

## Subagent Reporting Rule

- 위임된 구현 에이전트는 다음으로 보고를 마친다:

```text
- Changed files: <file list>
- Reason: <reason>
- Risks: <risks or confirmation needed>
- Suggested commit message: <commit message>
```

## Change Report

코드 변경 후에는 다음만 보고:

- Changed files
- Reason for the changes
- Risks or items that still need confirmation
- Suggested commit message
