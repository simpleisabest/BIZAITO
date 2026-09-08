# BIZAITO Google-Inspired Experience Standard

## 공식 차별화

- 참고 원칙: 단순함, 중앙 Command, 빠른 서비스 접근, Launcher, Account 중심 일관성
- BIZAITO 흐름: `QUESTION → CAPABILITY → WORKFLOW → RESULT → NEXT ACTION`
- Google UI나 App icon dump를 복제하지 않는다. 첫 화면은 Master Logo, 질문, Command Input, 질문형 Quick Action으로 제한한다.

## 공식 Growth Flow

`외부 발견 → BIZAITO 질문 → 무료 사용 → 가치 경험 → 반복 사용 → 저장 → 무료 회원 → 실제 사업 활용 → 성과 → PRO → BUSINESS`

`VALUE BEFORE ACCOUNT`, `GROWTH BEFORE PAYMENT`를 유지한다. Auth는 Secondary이고 유효 Session에는 표시하지 않는다.

## 단일 소스

Question, Search, Smart Launcher와 Vertical entry point는 `src/config/capabilities.ts`를 사용한다. Navigation은 기존 Global IA와 Source Owner를 존중하며 중복 엔진을 만들지 않는다.

## 연관 표준

- `FOUNDER_PHILOSOPHY.md`
- `BIZAITO_PURPOSE_FIRST_UX_STANDARD.md`
- `BIZAITO_GLOBAL_INFORMATION_ARCHITECTURE_STANDARD.md`
- `BIZAITO_CAPABILITY_DISCOVERY_STANDARD.md`
- `BIZAITO_SMART_LAUNCHER_STANDARD.md`
- `BIZAITO_MEMBER_GROWTH_ACQUISITION_STANDARD.md`
