# BIZAITO Project Docs Integration Prompt

현재 프로젝트: C:\CodexProjects\bizaito

목표:
업로드된 BIZAITO 기준 문서를 현재 프로젝트에 안전하게 통합한다.

중요 원칙:
1. 현재 프로젝트 루트의 PROJECT_PLAN.md는 이미 실제 개발 히스토리와 LESSON 04~18 로드맵을 포함한 핵심 문서이므로 절대 덮어쓰지 않는다.
2. 새 문서 묶음은 docs/project-reference/ 아래에 보관한다.
3. docs/project-reference/PROJECT_PLAN_REFERENCE.md는 보조 기준 문서이며, 루트 PROJECT_PLAN.md보다 우선하지 않는다.
4. CODEX_MASTER_PROMPT.md의 개발 규칙, DATABASE_SCHEMA.md, COMPLIANCE_CHECKLIST.md, SEO_GEO_AEO.md, NEWS_AUTOMATION.md, ACADEMY_SPEC.md, MVP_ROADMAP.md를 향후 해당 기능 구현 시 참조한다.
5. 현재 코드 기능은 변경하지 않는다.
6. Supabase/DB migration, Auth, NEWS 자동화 등 실제 구현은 각 LESSON 범위에 맞춰 나중에 진행한다.
7. 문서 추가 후 TypeScript/ESLint/Production Build가 필요하지 않은 단순 문서 변경이더라도 git status와 민감정보를 확인한다.
8. 문서 통합 커밋은 별도 commit으로 남긴다.

권장 Git commit:
BIZAITO add project reference specifications

통합 후 보고:
- 추가된 문서 목록
- 현재 루트 PROJECT_PLAN.md 보존 여부
- 문서 간 역할/우선순위
- 향후 LESSON 06~18에 영향을 주는 핵심 항목
- git status
