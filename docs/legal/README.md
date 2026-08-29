# BIZAITO Legal Document Drafts

> STATUS: DRAFT · LEGAL REVIEW REQUIRED · NOT FOR PRODUCTION

이 디렉터리는 현재 Auth/Profile/Consent 코드와 migration을 근거로 작성한 운영 준비용 초안이다. 법률 검토, 사업자 정보, 버전 및 시행일 승인 전에는 Production 문서나 `legal_documents` seed로 사용하지 않는다.

## 미확정 사업자 정보

- 운영 사업자명: `[운영 사업자명]`
- 대표자: `[대표자명]`
- 사업자등록번호: `[사업자등록번호]`
- 통신판매업 신고번호: `[통신판매업 신고번호]`
- 사업장 주소: `[사업장 주소]`
- 고객센터 이메일: `[고객센터 이메일]`
- 고객센터 전화번호: `[고객센터 전화번호]`
- 개인정보 보호책임자: `[개인정보 보호책임자]`
- 정식 서비스 도메인: `[정식 서비스 도메인]`

## 문서 및 DB 매핑

| 문서 | DB document_type | 현재 UI 경로 | 상태 |
|---|---|---|---|
| BIZAITO 이용약관 | `terms` | `/legal#terms` | 초안 |
| 개인정보 수집 및 이용 동의 | `privacy_required` | `/legal#privacy-consent` | 초안 |
| 개인정보처리방침 | 해당 유형 없음 | `/legal#privacy-policy` | 공개정책 초안 |
| 이메일 광고성 정보 수신 동의 | `email_advertising` | `/legal#marketing-email` | 선택동의 초안 |
| 이메일 알림 수신 동의 | MISSING | 현재 UI `/legal#marketing-sms` | 매핑 보류 |

현재 DB의 두 번째 선택 유형은 `sms_advertising`이다. UI의 “이메일 알림 수신 동의”와 의미가 다르므로 허위 매핑하거나 새 document type을 만들지 않는다.

`public.legal_documents`에는 본문·제목 열이 없다. 승인된 본문은 공개 Route에서 제공하고 DB에는 `document_type`, `version`, `effective_date`, `reconsent_required`, `status`, `public_path`만 등록한다. 현재 운영용 `version`, `effective_date`, `reconsent_required`는 모두 `MISSING`이다.

## 현재 확인된 처리 범위

- Email 가입: 이메일 주소와 비밀번호를 Supabase Auth에 전달한다.
- Social 가입: Provider identity를 Supabase Auth에서 관리하며 Google scope는 `openid email profile`이다.
- Naver callback은 provider user ID, display name, nickname, avatar URL을 Auth metadata에 저장할 수 있다.
- Profile은 display name, username, avatar path, bio, account status 및 생성·수정 시각을 가진다.
- Consent evidence는 문서 ID·버전, 필수/선택, 동의 여부·시각, signup provider와 context를 저장한다.

