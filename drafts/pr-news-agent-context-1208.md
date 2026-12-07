## 📰 2026-12-08 매거진 발행 — AI 에이전트 '상호운용 컨텍스트' 서한과 1인 사업자의 업무 자산 정리

매일 1편 발행 파이프라인(`📰 비자이토 news 매일 IT·AI 매거진 발행`)의 12월 8일자 글입니다.

### 글
- **제목**: AI 비서를 갈아타도 일이 남는 구조 — 12월 8일 '상호운용 컨텍스트' 연합이 밝힌 4가지와 내 업무 자산 정리법
- **슬러그**: `/news/agent-context-portable-assets` · 카테고리 **AI 자동화** · 9분
- **구성**: 핵심 요약 3줄 · 본문 7개 섹션(표 5개·체크리스트 1개) · FAQ 3개 · 회색 해시태그 칩 6개 · 신규 썸네일 SVG
- **패밀리 카드**: `play`(CHALLENZIA) · `dbtalk` — 주제 순환에 따라 CHALLENZIA를 포함했습니다.
- **CTA**: 대표 `store-coach` → 중간 `store-funnel` → 보조 `cloudtem`(제휴 고지 유지)

### 취재 근거 (사실 관계만 참고, 문장은 전부 새로 작성)
- 2026-12-07(현지) 오픈AI·마이크로소프트·엔비디아·노션 '상호운용 컨텍스트(Interoperable Context)' 서한 — 더 버지·블룸버그·PYMNTS·i10X 보도, 연합뉴스 12-08 정리
- 서한이 든 기반 표준 4가지(MCP·AGENTS.md·에이전트 스킬·에이전트 플러그인), 이동 대상/비공개 유지 대상 구분, 앤트로픽·구글 미서명
- 앤트로픽 12-07 엔지니어 블로그(5국면·13단계), 카카오·네이버·오픈AI 닷츠·메타 뮤즈·이스트소프트 알비서·피클 국내 동향(12-07~08 보도)

### 함께 바꾼 것 (지시 반영)
- `magazineFamilyExcludedIds`(`["ohmyrental"]`)를 추가하고 `FamilyNetworkGrid`에 `excludeIds` prop을 넣어, **매거진 글 하단 패밀리 추천 카드에서 오마이렌탈을 제외**했습니다. 푸터 등 다른 지면의 패밀리 목록은 그대로입니다.
- `test:news-magazine`에 "추천 카드에 오마이렌탈을 넣지 않는다" 검사 추가 (13/13 통과).

### 검증
- `test:news-magazine` 13/13 통과
- `tsc --noEmit` 0 · eslint 0
- `next build` 성공
- 로컬 렌더 확인: `/news/agent-context-portable-assets` 200, H1·Article/BreadcrumbList/FAQPage JSON-LD·해시태그 6개·패밀리 카드(CHALLENZIA 포함, 오마이렌탈 없음) 확인, `/news` 목록 최상단 노출, `/sitemap.xml` 38개 URL에 신규 URL 포함
