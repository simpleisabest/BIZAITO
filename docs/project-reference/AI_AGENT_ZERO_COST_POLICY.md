# BIZAITO AI Agent Zero-Cost Policy

기본 Agent 실행은 CODE, SQL, RULE ENGINE, EVENT, SCHEDULER, CACHE, 기존 내부 계산 결과를 우선한다.

- 기본 운영 Agent는 외부 유료 LLM을 호출하지 않는다.
- Agent별 API key를 발급하지 않는다.
- `estimated_cost > 0`이면 Cost Guard가 실행을 차단한다.
- 외부 AI 호출은 기본적으로 차단하며, 비용·범위·승인을 별도 확인한 뒤에만 후속 설계한다.
- 실행 기록은 `execution_id`, `agent_id`, `trigger`, `decision_path`, `rule_resolved`, `cache_used`, `external_ai_used`, `estimated_cost`를 남길 수 있어야 한다.
- 정상 목표는 `external_ai_used = false`, `estimated_cost = 0`이다.

이 문서는 로컬 foundation 정책이며 실제 AI provider나 Remote schema를 연결하지 않는다.
