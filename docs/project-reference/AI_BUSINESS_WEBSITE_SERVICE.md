# BIZAITO AI BUSINESS WEBSITE SERVICE

## 1. 문서 목적과 범위

`BIZAITO AI Business Website Service`는 BIZAITO 본 서비스 완성, 실제 운영과 안정화 이후 검토하는 별도 Business Phase다. 단순 홈페이지 납품이 아니라 고객의 사업 분석, 구축, 운영, 데이터 분석과 지속 개선을 연결하는 AI 기반 홈페이지 구축·운영 서비스를 목표로 한다.

이 문서는 사업 및 향후 개발 방향을 정의한다. 현재 BIZAITO 개발 범위에 고객용 코드, 범용 Website Builder, 고객 DB 또는 고객 배포 기능을 추가하지 않는다. 가격과 출시 시점도 현재 확정하지 않는다.

## 2. 본체와 고객 프로젝트 분리

BIZAITO Production 소스를 고객 홈페이지에 직접 복제하지 않는다. BIZAITO에서 충분히 검증된 일반 기술만 별도 경계에서 추출해 다음 구조로 발전시킨다.

```text
BIZAITO 본 서비스
  → 검증된 공통 기술 추출
  → Website Starter Architecture
  → 업종별 Vertical Template
  → 고객별 독립 Project
```

고객 프로젝트마다 Repository, Database, Environment, Domain, Secret, Storage, Deployment, Analytics와 Backup을 독립 관리한다. 고객 간 데이터·자격증명·배포 권한을 공유하지 않으며, BIZAITO 장애나 변경이 고객 Production에 직접 전파되지 않게 한다.

## 3. 모듈형 제작 상품

고객은 사업 목적에 필요한 기능만 선택할 수 있어야 한다.

- 회사·사업 소개, 상품·서비스, 콘텐츠와 게시판
- 회원가입·로그인, 소셜 로그인
- 문의, 상담, 예약과 CRM 연동
- 결제 및 거래 기능
- 고객 ADMIN
- SEO, GEO, AEO
- Consent 기반 Analytics, Pixel/Tag, Funnel 분석과 Retargeting 준비
- SNS 공유와 공식 공유카드
- AI 상담과 업무 자동화
- 약관·정책 페이지
- 모바일 최적화, 보안, Backup과 복구

각 모듈은 독립적으로 추가·교체·삭제·복구할 수 있게 설계하며, 특정 고객 요구를 공통 Starter에 성급하게 편입하지 않는다.

## 4. 업종별 패키지

반복 수요가 실제 고객 프로젝트에서 검증된 경우 강사·교육, 학원, 전문가, 컨설팅, 마케팅회사, 병원·의료기관, 음식점·카페, 쇼핑·판매, 부동산, 소상공인, 기업, 협회·단체와 콘텐츠 크리에이터용 Vertical Template을 검토한다.

업종별 법률, 광고, 개인정보, 결제와 표시 의무가 다르므로 하나의 약관·기능·데이터 구조를 무조건 재사용하지 않는다. 특히 의료, 교육, 부동산과 전자상거래는 출시 전 해당 업종의 최신 법률 및 전문가 검토를 거친다.

## 5. 표준 제작 Workflow

```text
상담 → 업종/사업 분석 → 요구사항 → 견적 → 계약 → 결제
→ Template 선택 → AI 초안 → 디자인 → 개발 → 고객 검수 → 수정
→ 테스트 → 배포 → 교육 → 유지관리
```

AI 결과물은 초안과 보조 수단으로 사용하며, 사실성·저작권·브랜드·법률·접근성·보안을 사람이 검수한다. 계약 범위, 수정 횟수, 검수 승인, 납품 기준과 유지관리 책임을 문서화한다.

## 6. 수익 및 유지관리 모델

수익원 후보는 초기 제작비, 기능 추가비, 월 유지관리비, 호스팅·운영관리비, 콘텐츠 관리, SEO/GEO/AEO 관리, Analytics/Funnel Report, 광고·Pixel 관리, AI 기능 구축, 자동화 구축, 리뉴얼과 추가 개발이다. 가격, 수수료와 결제 조건은 별도 정책에서 확정한다.

일회성 제작에 그치지 않고 `제작 → 운영 → 데이터 수집 → 이탈 분석 → 개선 → 콘텐츠 → 검색노출 → 광고 → 자동화 → 기능 확장`의 지속형 서비스를 지향한다. 월 구독 또는 관리 계약은 제공 범위, SLA, 데이터 책임과 해지·이관 조건을 명확히 한 뒤 도입한다.

## 7. 고객 ADMIN

고객이 개발자 없이 회사정보, 이미지, 상품·서비스, 게시물, 문의, 회원, SEO, SNS, Analytics, Popup·Banner, 약관과 기본 설정을 관리할 수 있는 공통 ADMIN 경계를 검토한다. 설정 가능한 사업 값을 코드에 하드코딩하지 않는다.

권한, 승인, 감사 로그와 민감 작업 보호를 기본으로 하며 모든 고객에게 동일한 ADMIN 기능을 강제하지 않는다. 업종과 계약 범위에 따라 최소 권한으로 제공한다.

## 8. Analytics와 개선 리포트

BIZAITO에서 검증된 동의 관리 및 분석 경험을 별도 제품 경계로 옮겨 방문자, 유입경로, 인기 페이지, CTA, Funnel, 이탈지점, 전환, 광고성과, Device와 재방문을 분석할 수 있게 한다.

리포트는 관측 사실, 추정 원인과 검증 방법을 구분한다. 고객 동의 없이 Pixel이나 광고 Tracker를 설치하지 않고, 고객별 Consent·보관·접근·삭제 정책을 적용한다.

## 9. 고객 프로젝트 관리

향후 BIZAITO 사업관리 또는 별도 내부 운영 시스템에서 다음 관계를 관리할 수 있다.

```text
Customer → Project → Contract → Domain → Deployment
         → Maintenance → Invoice → Support → Change History
```

이 구조를 BIZAITO 본 서비스에 연결할지는 Transaction 및 운영정책이 검증된 뒤 판단한다. 고객 데이터와 내부 운영 데이터의 접근 범위를 분리한다.

## 10. 변경·삭제·복구 원칙

- Git 기반 버전관리와 기능별 모듈화
- 요구사항, 코드, 계약 범위와 변경이력의 연결
- 환경별 배포이력과 승인 절차
- 고객별 환경 및 Production 권한 분리
- 정기 Backup과 실제 복구 검증
- 기능 및 배포 단위 Rollback
- 고객 인수인계와 서비스 종료 시 데이터 이관·삭제 절차

## 11. BIZAITO 생태계 연결

장기적으로 `홈페이지 제작 문의 → 검증된 PRO/제작팀 → PROJECTS → 계약 → 제작 → 검수 → 지급·정산 → 세무·거래 문서 → 포트폴리오 → 평가·리뷰` 흐름을 검토한다. 초기에는 이 연결을 구현하지 않고 BIZAITO 자체 안정화와 실제 거래·권한 정책 검증을 우선한다.

## 12. 단계별 발전 방향

```text
수작업 제작대행
  → 검증된 표준 패키지
  → Website Starter Architecture
  → 업종별 Vertical Template
  → 반자동 구축
  → AI Assisted Website Builder 검토
```

처음부터 범용 Website Builder를 만들지 않는다. 실제 고객 프로젝트에서 반복되는 요구, 유지보수 비용과 품질 기준이 충분히 검증된 기능만 제품화한다.

## 13. 우선순위와 진입 Gate

1. BIZAITO 본 서비스 완성
2. BIZAITO 실제 운영 및 안정화
3. 첫 홈페이지 제작대행 고객 확보
4. 반복 기능 표준화
5. 유지관리·구독 상품화
6. Starter Architecture 및 Vertical Template
7. AI Assisted Website Builder 검토

이 Business Phase의 시작 조건은 BIZAITO 핵심 서비스의 운영 안정성, 보안, Backup·복구, 고객 지원 여력과 사업 책임자의 명시적 승인이다. 현재 LESSON 로드맵과 Auth 개발 범위에는 영향을 주지 않는다.

