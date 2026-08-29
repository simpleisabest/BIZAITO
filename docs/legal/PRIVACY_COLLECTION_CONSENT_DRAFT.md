# 개인정보 수집 및 이용 동의 — 운영용 초안

> STATUS: DRAFT · LEGAL REVIEW REQUIRED · NOT FOR PRODUCTION  
> VERSION: MISSING  
> EFFECTIVE DATE: MISSING  
> DB DOCUMENT TYPE: `privacy_required`  
> PROPOSED PUBLIC PATH: `/legal#privacy-consent`

`[운영 사업자명]`은 BIZAITO 회원가입과 계정 인증을 위해 아래 개인정보를 처리하는 구조를 검토한다. 현재 코드에서 확인된 Auth 가입 범위만 반영했으며 운영 설정과 법률 검토 후 확정해야 한다.

| 구분 | 운영용 초안 |
|---|---|
| 수집 목적 | 회원가입, 계정 인증, 로그인 세션 제공, 회원 상태 및 필수 동의 이력 관리 |
| 직접 입력 항목 | 이메일 주소 |
| 인증 처리 항목 | 비밀번호. BIZAITO public schema에 저장하지 않고 Supabase Auth가 인증 목적으로 처리함 |
| Social Provider 이용 시 | Provider 종류, Provider user identity, Provider가 허용한 범위의 이메일·기본 profile 정보 |
| Application 식별·상태 | Supabase Auth user ID, 연결 identity, Profile account status |
| 동의 증빙 | 문서 ID·유형·버전, 필수/선택, 동의 여부·시각, 가입 Provider, context |
| 보유 및 이용기간 | `MISSING` |
| 동의 거부 권리 | 이용자는 필수 개인정보 수집·이용 동의를 거부할 수 있음 |
| 거부 시 불이익 | 계정 인증 및 가입 완료에 필요한 범위이므로 거부 시 회원가입과 회원 전용 기능 이용이 제한될 수 있음 |

## 현재 가입 단계에서 수집하지 않는 항목

이름, 전화번호, 주소, 회사명, 직업, 관심분야, 경력, 사업자등록번호, 계좌·정산·세금정보, 주민등록번호는 Email 가입 입력항목이 아니다. 향후 필요한 경우 현재 동의에 임의 포함하지 않고 별도로 검토한다.

## Provider별 확인사항

- Email: 이메일 주소와 비밀번호
- Google: 코드상 `openid email profile`
- Kakao/Apple: 운영 scope와 실제 반환항목 `CURRENTLY NOT VERIFIED`
- Naver: provider user ID, display name, nickname, avatar URL을 Auth metadata에 저장할 수 있음. 운영 scope와 실제 저장 결과 `CURRENTLY NOT VERIFIED`

## 승인 필요

- 운영 사업자명: `[운영 사업자명]`
- 보유 및 이용기간: `MISSING`
- Supabase 운영 Region 및 국외이전 여부: `CURRENTLY NOT VERIFIED`
- Provider별 위탁·국외이전 관계: `CURRENTLY NOT VERIFIED`

