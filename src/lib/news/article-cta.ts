import type { MagazineArticle, MagazineBlock, MagazineCtaId } from "./magazine";

/**
 * 글마다 다른 전환 카드 문구 (3단계 · 2026-12-16).
 *
 * - 카드 위치는 글마다 본문 분량의 45% 지점(중간)과 글 끝(마무리) 두 곳이다.
 * - 문구는 그 글의 주제·수치를 그대로 인용한 질문형 후크로 쓴다. 같은 문장을 두 글에
 *   돌려쓰지 않는다(템플릿 돌려쓰기 금지).
 * - `summary`는 '내 조건 1줄 요약'의 기본값이다. 방문자가 자기 조건으로 고쳐서
 *   복사·카톡·문자로 보낼 수 있게 순수 텍스트 한 줄로만 쓴다(마크다운 기호 금지).
 * - 수익·보장 문구는 쓰지 않는다. 연결 주소는 `magazineCtas`에 있는 실제 페이지만 쓴다.
 */
export type ArticleCtaPart = Readonly<{
  /** 질문형 후크 — 그 글의 수치·주제를 인용한다. */
  hook: string;
  /** 한 줄 설명 — 무엇을 해 주는지. */
  body: string;
  /** 버튼 문구 */
  label: string;
  /** 연결할 CTA(기본값은 글의 primaryCta) */
  cta?: MagazineCtaId;
}>;

export type ArticleCtaCopy = Readonly<{
  mid: ArticleCtaPart;
  end: ArticleCtaPart;
  /** '내 조건 1줄 요약' 기본값 — 방문자가 고쳐 쓴다. */
  summary: string;
}>;

export const articleCtaCopy: Readonly<Record<string, ArticleCtaCopy>> = {
  "ai-customer-reply-24h": {
    mid: {
      hook: "마감 후에 온 문의, 첫 답이 없어 상담을 놓치고 있지 않으세요?",
      body: "접수 → 자동 응답 3문장 → 사람 확인, 이 세 단을 내 채널에 그대로 세웁니다.",
      label: "3단 응답 구조 세팅 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "24시간 응대는 도구가 아니라 순서입니다. 오늘 정할 문장은 세 개뿐입니다",
      body: "접수 확인·영업시간·다음 행동, 이 세 문장을 먼저 만들고 자동 발송에 붙입니다.",
      label: "폼·자동 발송 세팅 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: 카톡·문자·폼 문의 / 답이 늦는 시간대는 마감 후·주말 / 자동 응답 3문장 + 가격·환불은 사람 확인",
  },
  "small-shop-review-marketing": {
    mid: {
      hook: "결제 후 3일, 리뷰 요청을 보내는 시점을 정해 두셨나요?",
      body: "결제 직후·3일·재방문 때, 세 번의 요청 시점과 짧은 문장 하나를 정리합니다.",
      label: "재구매 퍼널 설계 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "리뷰는 검색과 재방문을 동시에 만듭니다. 요청 문장 하나부터",
      body: "선택지를 하나로 줄인 요청 문장과 보낼 시점 3개를 그대로 쓰실 수 있게 정리했습니다.",
      label: "전자책에서 문장 그대로 쓰기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 월 방문 300명 안팎 가게 / 리뷰 요청은 결제 직후·3일·재방문 3회 / 문장은 한 줄, 선택지는 하나",
  },
  "saas-stack-under-30k": {
    mid: {
      hook: "월 3만 원으로 버티는 스택, 지금 쓰는 도구부터 정리해 볼까요?",
      body: "역할을 먼저 나누고, 무료 플랜 한도를 확인한 뒤 돈은 한 곳에만 쓰는 순서입니다.",
      label: "구독 감사 4단계 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "안 쓰는 구독 하나가 월 3만 원 스택 전체보다 비쌉니다",
      body: "청구서에서 찾는 순서와 해지 전 확인 세 가지를 체크리스트로 정리했습니다.",
      label: "비용 점검 체크리스트 보기",
      cta: "store-all",
    },
    summary:
      "내 조건 1줄: 1인 사업 / 도구 예산 월 3만 원 이하 / 무료 플랜으로 역할 분담, 유료는 한 곳만",
  },
  "ai-search-aeo-writing": {
    mid: {
      hook: "AI가 인용하는 글의 7가지 구조, 우리 사이트 글에는 몇 개나 있나요?",
      body: "첫 문단 결론·소제목 질문형·수치 표 등 7개를 글 템플릿으로 바꿔 드립니다.",
      label: "인용되는 글 구조 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "검색 결과가 '문장'으로 바뀌면, 인용되는 글이 곧 노출입니다",
      body: "AEO·GEO 7가지 체크를 실제 글 한 편에 적용하는 순서로 정리했습니다.",
      label: "글 구조 템플릿 보기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 네이버·구글·AI 검색 동시 노출 / 글 1편에 7가지 구조 적용 / 첫 문단은 결론부터",
  },
  "lead-magnet-ebook-30pages": {
    mid: {
      hook: "30쪽 전자책, 만들기 전에 '배포 동선' 네 단계를 정하셨나요?",
      body: "신청 폼 → 즉시 발송 → 1·3·7일 후속 → 재방문, 배포 순서를 먼저 그립니다.",
      label: "리드 마그넷 배포 순서 보기",
      cta: "store-coach",
    },
    end: {
      hook: "책을 만들어도 배포 동선이 없으면 파일만 남습니다",
      body: "30쪽 목차와 배포 4단계, 폼 5칸까지 한 번에 잡는 순서입니다.",
      label: "전자책+30분 진단 보기",
      cta: "store-coach",
    },
    summary:
      "내 조건 1줄: 30쪽 리드 마그넷 / 목적은 DB 수집 / 배포는 폼→즉시 발송→1·3·7일 후속",
  },
  "local-store-naver-place": {
    mid: {
      hook: "플레이스 사진·정보·리뷰 3축 중, 지금 가장 약한 축은 어디인가요?",
      body: "기본정보 정확도, 최신 사진, 리뷰 요청 문장을 순서대로 점검합니다.",
      label: "플레이스 점검 순서 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "동네 손님은 플레이스를 간판처럼 봅니다. 세 축만 맞으면 됩니다",
      body: "사진은 최신이 많음보다 중요하고, 정보는 정확도가 전부입니다.",
      label: "매장 마케팅 체크리스트 보기",
      cta: "store-all",
    },
    summary:
      "내 조건 1줄: 동네 매장 / 플레이스 사진 최신 10장 / 정보 칸 전부 채움 / 리뷰 요청은 결제 후 3일",
  },
  "ai-invoice-quote-automation": {
    mid: {
      hook: "견적서·세금계산서에 매달 30분씩 다시 입력하고 계신가요?",
      body: "폼 → 템플릿 → 자동 발송, 세 단만 이어도 다시 입력이 사라집니다.",
      label: "문서 자동 발송 세팅 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "시간은 문서 작성이 아니라 '다시 입력'에서 사라집니다",
      body: "견적서 템플릿 다섯 칸과 발송 자동화 순서를 그대로 정리했습니다.",
      label: "퍼널·DB 세팅 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: 월 견적 10~30건 / 반복 입력 항목 5칸 / 폼→템플릿→자동 발송으로 30분 절약",
  },
  "saas-subscription-audit": {
    mid: {
      hook: "안 쓰는 SaaS 하나, 지난달에도 결제되고 있지 않았나요?",
      body: "30분 감사 4단계로 카드 명세서에서 구독을 찾아 정리합니다.",
      label: "30분 구독 감사 순서 보기",
      cta: "store-coach",
    },
    end: {
      hook: "월 10만 원을 찾는 일은 새로 버는 일보다 빠릅니다",
      body: "해지 전에 확인할 세 가지까지, 순서대로 점검하는 체크리스트입니다.",
      label: "비용 감사 진단 보기",
      cta: "store-coach",
    },
    summary:
      "내 조건 1줄: 구독 5~10개 / 월 결제액 10만 원 안팎 / 30분 감사 후 3개만 유지",
  },
  "ai-product-photo": {
    mid: {
      hook: "상세페이지 첫 사진, 빛·배경·각도 중 무엇부터 바꿀까요?",
      body: "AI로 해도 되는 보정과 안 되는 보정을 나눠, 촬영 3요소부터 정리합니다.",
      label: "상품 사진 보정 순서 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "사진이 첫 문장입니다. 보정 전에 촬영 3요소를 먼저 봅니다",
      body: "스마트폰 촬영 세팅과 보정 세 가지만으로 상세를 만드는 순서입니다.",
      label: "상세페이지 제작 순서 보기",
      cta: "store-all",
    },
    summary:
      "내 조건 1줄: 스마트폰 촬영 / 상품 10~30개 / 창가 자연광 + 보정 3가지 / AI는 배경·크기만",
  },
  "small-business-automation-checklist": {
    mid: {
      hook: "자동화 12개 항목 중, 이번 4주에 할 3개를 정하셨나요?",
      body: "문의·예약·리뷰·재구매 12개를 난이도순으로 놓고 4주 실행 순서로 자릅니다.",
      label: "12개 체크리스트 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "자동화는 도구가 아니라 순서입니다. 4주 안에 3개면 충분합니다",
      body: "12개 항목과 난이도, 4주 실행 순서를 한 장으로 정리했습니다.",
      label: "자동화 실행표 보기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 혼자 운영 / 12개 중 이번 달 3개 / 문의·리뷰·재구매부터",
  },
  "ai-search-clicks-console-recalc": {
    mid: {
      hook: "AI 클릭 +1%, 일반 검색 -14% — 내 사이트 숫자도 확인해 보셨나요?",
      body: "서치콘솔 새 보고서에서 볼 숫자 세 개와 다시 계산하는 순서입니다.",
      label: "유입 재계산 순서 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "총 클릭이 같아도 안에서 구성이 바뀌면 대응도 바뀝니다",
      body: "내 사이트에서 확인할 세 숫자와, 그 숫자로 다음 글을 정하는 방법입니다.",
      label: "검색 유입 점검 보기",
      cta: "store-all",
    },
    summary:
      "내 조건 1줄: 월 검색 클릭 1,000~5,000 / AI 클릭 비중 확인 / 일반 검색 하락분은 글 구조로 대응",
  },
  "agent-context-portable-assets": {
    mid: {
      hook: "AI 비서를 갈아탈 때 '다시 가르치는 시간'이 몇 시간이었나요?",
      body: "따라오는 자산과 남는 자산을 나눠, 업무 자산을 파일로 남기는 순서입니다.",
      label: "업무 자산 정리 순서 보기",
      cta: "store-coach",
    },
    end: {
      hook: "도구를 바꿔도 일이 남으려면, 지시문이 내 파일에 있어야 합니다",
      body: "상호운용 컨텍스트 4가지와 1인 사업자용 자산 정리법입니다.",
      label: "지시문·자산 정리 진단 보기",
      cta: "store-coach",
    },
    summary:
      "내 조건 1줄: AI 비서 2개 이상 사용 / 자주 쓰는 지시문 10개 / 도구와 무관한 파일로 보관",
  },
  "group-mall-100-operators-cost": {
    mid: {
      hook: "본사 홈페이지 1개 + 사업자 사이트 4개, 비용이 어디에 붙는지 아시나요?",
      body: "1인 사업자·그룹 본사·프랜차이즈 세 갈래를 같은 표로 비교합니다.",
      label: "세 갈래 비용표 보기",
      cta: "store-franchise",
    },
    end: {
      hook: "지점이 늘수록 본사 블로그만 바빠지는 구조라면, 순서가 반대입니다",
      body: "본사 1개·지점 복제 구조와 비용 3단계를 실제 숫자로 정리했습니다.",
      label: "네트워크 상품 보기",
      cta: "store-franchise",
    },
    summary:
      "내 조건 1줄: 본사 1곳 + 지점 10곳 이상 / 발행은 시스템, 확인만 사람 / 비용은 3단계로 비교",
  },
  "free-online-tools-no-install": {
    mid: {
      hook: "PDF·이미지·글자수, 설치 없이 5분에 끝내는 순서가 있으신가요?",
      body: "무료 도구를 고르는 5가지 기준과 서류 한 건 정리 루틴입니다.",
      label: "무료 도구 5분 루틴 보기",
      cta: "site-neostools",
    },
    end: {
      hook: "도구는 많은데 매번 검색해서 고르고 있지는 않으세요?",
      body: "설치·회원가입 없이 쓰는 도구를 용도별로 고정해 두면 5분이 1분이 됩니다.",
      label: "네오스 툴즈에서 바로 쓰기",
      cta: "site-neostools",
    },
    summary:
      "내 조건 1줄: 설치 금지 / PDF 합치기·이미지 변환·글자수 월 20회 / 도구는 북마크 3개로 고정",
  },
  "gov-grant-notice-5-lines": {
    mid: {
      hook: "공고문에서 다섯 줄만 먼저 보면, 신청 가능한지 3분에 갈립니다",
      body: "지원 대상·제외 업종·자부담·마감·제출 서류, 이 다섯 줄 확인 순서입니다.",
      label: "내 지원금 조건 조회",
      cta: "site-fund365",
    },
    end: {
      hook: "요약 블로그보다 공고문 원문 다섯 줄이 먼저입니다",
      body: "지원금365에서 내 조건에 맞는 공고를 먼저 추린 뒤 원문을 확인하세요.",
      label: "지원금365에서 찾기",
      cta: "site-fund365",
    },
    summary:
      "내 조건 1줄: 소상공인·개인사업자 / 확인할 다섯 줄은 대상·제외업종·자부담·마감·서류 / 신청 전 원문 확인",
  },
  "appliance-buy-or-rent-total-cost": {
    mid: {
      hook: "월 렌탈료만 보고 계약했다가 3년 총액에서 뒤집히지 않았나요?",
      body: "약정·관리조건·설치비·반납 기준을 넣어 총액 5단계로 비교합니다.",
      label: "총액 비교 5단계 보기",
      cta: "site-rental",
    },
    end: {
      hook: "살까 빌릴까는 월 요금이 아니라 3년 총액에서 갈립니다",
      body: "오마이렌탈에서 제휴카드 할인 없이 실제 납입 총액으로 비교해 보세요.",
      label: "오마이렌탈에서 비교하기",
      cta: "site-rental",
    },
    summary:
      "내 조건 1줄: 정수기·공기청정기 2대 / 3년 사용 / 월 요금보다 총액, 관리 조건 3가지 포함",
  },
  "printer-scanner-fix-5min": {
    mid: {
      hook: "프린터가 오프라인일 때, 가장 먼저 볼 것은 프린터가 아닙니다",
      body: "증상을 네 가지로 나누고 같은 네트워크·대기열·드라이버 순으로 확인합니다.",
      label: "증상별 해결 순서 보기",
      cta: "site-fixworld",
    },
    end: {
      hook: "5분 안에 안 되면 순서가 틀린 것이지, 기계가 고장 난 게 아닙니다",
      body: "증상별로 5분 안에 확인하는 순서를 FIX-WORLD에 정리해 두었습니다.",
      label: "FIX-WORLD에서 증상 찾기",
      cta: "site-fixworld",
    },
    summary:
      "내 조건 1줄: 가정용 복합기 / 무선 연결 / 증상은 오프라인·대기열 멈춤 / 5분 점검 순서",
  },
  "ai-copywriting-3hours": {
    mid: {
      hook: "상세페이지 문구, 3시간 안에 끝내는 순서가 정해져 있으신가요?",
      body: "사실 5개 뽑기 40분 → 초안 3번 90분 → 다듬기, 시간을 먼저 나눕니다.",
      label: "3시간 문구 순서 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "프롬프트보다 먼저 할 일은 '사실 5개'를 뽑는 것입니다",
      body: "AI로 문구를 쓰되 사실·수치·후기를 먼저 고정하는 순서입니다.",
      label: "문구 템플릿 보기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 상세페이지 1건 / 작업 시간 3시간 / 사실 5개 → 초안 3번 → 다듬기",
  },
  "phone-scan-contract-pdf": {
    mid: {
      hook: "3년 전 계약서를 오늘 찾아야 한다면, 5분 안에 찾으시겠어요?",
      body: "찍고·펴고·합치고·이름 붙이고·한 곳에, 다섯 단계로 남깁니다.",
      label: "계약서 PDF 5단계 보기",
      cta: "site-neostools",
    },
    end: {
      hook: "파일 이름이 검색의 전부입니다. 오늘 찍은 계약서부터",
      body: "휴대폰 촬영 → PDF 변환 → 이름 규칙까지 설치 없이 하는 방법입니다.",
      label: "PDF 도구로 바로 하기",
      cta: "site-neostools",
    },
    summary:
      "내 조건 1줄: 종이 계약서 월 3~5건 / 파일 이름 규칙 연도-거래처-품목 / PDF로 한 곳에 보관",
  },
  "local-year-end-promotion-3weeks": {
    mid: {
      hook: "12월 셋째 주, 아직 프로모션을 시작하지 않았다면 순서가 있습니다",
      body: "1주차 알리기 → 2주차 증명 → 3주차 닫기, 3주 캘린더로 자릅니다.",
      label: "3주 프로모션 캘린더 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "연말 프로모션은 아이디어가 아니라 3주 일정표에서 갈립니다",
      body: "알리고·증명하고·닫는 3주 캘린더와 발송 문장을 그대로 쓰실 수 있습니다.",
      label: "퍼널·발송 세팅 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: 12월 15일 시작 / 3주 캘린더 / 1주 알리기·2주 증명·3주 마감 / 문자·카톡 발송 포함",
  },
  "one-person-business-3m-revenue": {
    mid: {
      hook: "매출 300만 원일 때 통장에 남는 돈, 계산해 보셨나요?",
      body: "매출·비용·시간 세 줄로 나눠 부업과 본업의 경계를 숫자로 긋습니다.",
      label: "300만 원 계산 순서 보기",
      cta: "store-coach",
    },
    end: {
      hook: "부업과 본업을 가르는 선은 의지가 아니라 시간당 남는 돈입니다",
      body: "세 줄 계산과 시간을 넣은 판단 기준을 30분 진단에서 같이 봅니다.",
      label: "30분 진단 보기",
      cta: "store-coach",
    },
    summary:
      "내 조건 1줄: 월 매출 300만 원 목표 / 비용·시간 포함 계산 / 시간당 남는 돈으로 본업 여부 판단",
  },
  "winter-electricity-bill-order": {
    mid: {
      hook: "작년 12월 고지서, 올해는 보기 전에 줄일 수 있습니다",
      body: "내 구간 확인 → 난방 설정 → 대기전력 → 계약 종류, 네 단계입니다.",
      label: "전기요금 줄이는 순서 보기",
      cta: "site-fund365",
    },
    end: {
      hook: "전기요금은 고지서를 받은 뒤가 아니라 받기 전에 정해집니다",
      body: "구간·난방·대기전력·계약 확인 순서와 함께 볼 지원 제도까지 정리했습니다.",
      label: "지원금365에서 제도 확인",
      cta: "site-fund365",
    },
    summary:
      "내 조건 1줄: 겨울 월 20만~30만 원 / 난방 시간 설정 / 대기전력 차단 / 계약 종류 확인",
  },
  "online-salesman-365-franchise": {
    mid: {
      hook: "본사는 바쁜데 지점은 검색에 안 보이는 구조, 왜 그럴까요?",
      body: "본사·지점·사원이 각자 주소를 갖는 구조와 비용 3단계를 비교합니다.",
      label: "온라인 세일즈맨 구조 보기",
      cta: "store-franchise",
    },
    end: {
      hook: "지점이 10곳을 넘으면 본사 블로그 한 개로는 감당이 안 됩니다",
      body: "본사 1개·지점 복제 구조와 비용 3단계입니다.",
      label: "프랜차이즈 상품 보기",
      cta: "store-franchise",
    },
    summary:
      "내 조건 1줄: 청소·에어컨·인테리어 / 지점 10곳 이상 / 본사 1개 + 지점 사이트 / 발행은 시스템",
  },
  "product-photo-window-light-30min": {
    mid: {
      hook: "카메라를 바꿨는데 사진이 그대로라면, 창가 30분을 먼저 쓰세요",
      body: "창가 세팅 10분 → 촬영 10분 → 보정 세 가지 10분, 이 순서입니다.",
      label: "창가 촬영 30분 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "사진이 안 예쁜 이유는 대개 카메라가 아니라 빛입니다",
      body: "창가 한 곳에서 바뀌는 30분과 보정 세 가지만 정리했습니다.",
      label: "사진 제작 순서 보기",
      cta: "store-all",
    },
    summary:
      "내 조건 1줄: 스마트폰 촬영 / 상품 10개 이하 / 창가 자연광 + 흰 배경 / 보정은 밝기·색·자르기만",
  },
  "sms-alimtalk-cost-3-lines": {
    mid: {
      hook: "지난달과 똑같이 보냈는데 발송비가 달라진 이유, 아시나요?",
      body: "청구서에서 볼 세 줄 — 성공 건수·채널 단가·실패 사유를 확인합니다.",
      label: "청구서 3줄 확인법 보기",
      cta: "store-all",
    },
    end: {
      hook: "문자·알림톡 단가는 섞는 순간 흐려집니다",
      body: "실패 사유와 채널 단가를 분리해 보는 세 줄 점검법입니다.",
      label: "발송비 점검 보기",
      cta: "store-all",
    },
    summary:
      "내 조건 1줄: 월 문자·알림톡 1,000~5,000건 / 채널 2개 혼용 / 청구서 세 줄로 단가 확인",
  },
  "december-search-ad-budget-leak": {
    mid: {
      hook: "12월 검색광고, 예산이 새는 두 자리를 확인하셨나요?",
      body: "정보성 검색어와 마감일 이후 캠페인, 이 두 곳에서 먼저 새기 시작합니다.",
      label: "예산 누수 점검 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "작년 12월엔 됐는데, 올해는 같지 않습니다",
      body: "검색어·기간·랜딩 세 축으로 예산 누수를 막는 순서입니다.",
      label: "퍼널 점검 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: 월 광고비 30만~100만 원 / 판매 캠페인 / 정보성 검색어 제외 + 마감 후 일시중지",
  },
  "salesman365-network-dealer-2026": {
    mid: {
      hook: "전국 대리점을 두고도 검색에 나오는 주소는 본사 하나뿐인가요?",
      body: "본사는 한 번, 지점은 복제 — 대리점마다 자기 주소를 갖는 구조입니다.",
      label: "지점 사이트 구조 보기",
      cta: "store-franchise",
    },
    end: {
      hook: "지점 이름으로 검색했을 때 안 나오면, 그 문의는 경쟁사로 갑니다",
      body: "본사·지점·사원 주소를 나누는 구조와 비용 3단계입니다.",
      label: "네트워크 상품 보기",
      cta: "store-franchise",
    },
    summary:
      "내 조건 1줄: 전국 대리점 20곳 / 본사 1개 + 지점 사이트 / 지점명 검색 노출 / 발행은 본사에서 한 번",
  },
  "dryer-aircon-rental-contract-4lines": {
    mid: {
      hook: "계약서 네 줄만 보면 3년 총액이 보인다는 말, 확인해 보셨나요?",
      body: "약정기간·월 요금·관리 조건·반납 기준, 이 네 줄을 같이 봅니다.",
      label: "계약서 4줄 점검 보기",
      cta: "site-rental",
    },
    end: {
      hook: "월 3만 원대라는 말에는 약정과 반납 조건이 숨어 있습니다",
      body: "네 줄로 3년 총액을 계산하고 오마이렌탈에서 총액으로 비교하세요.",
      label: "오마이렌탈 총액 비교",
      cta: "site-rental",
    },
    summary:
      "내 조건 1줄: 건조기·에어컨 렌탈 / 3년 약정 / 네 줄(약정·월요금·관리·반납)로 총액 계산",
  },
  "ai-agent-what-not-to-delegate": {
    mid: {
      hook: "AI 비서에게 맡기면 안 되는 다섯 가지, 기준을 정해 두셨나요?",
      body: "고객 정보·계약서·단가·권한·로그, 다섯 경계를 먼저 긋습니다.",
      label: "위임 경계 5가지 보기",
      cta: "store-coach",
    },
    end: {
      hook: "맡기는 일보다 남기는 일을 먼저 정해야 사고가 없습니다",
      body: "경계 5가지와 지시문에 넣을 문장을 진단에서 함께 정리합니다.",
      label: "위임 설계 진단 보기",
      cta: "store-coach",
    },
    summary:
      "내 조건 1줄: AI 비서 1~2개 / 고객 정보는 지운 사본만 / 계약서·단가는 사람 확인 / 권한은 최소",
  },
  "email-attachment-25mb-split": {
    mid: {
      hook: "25MB에서 막히는 메일, 원인은 대개 해상도입니다",
      body: "보내는 사람 3분 → 장 단위 분할 → 링크 발송, 세 단계로 해결합니다.",
      label: "첨부 분할 순서 보기",
      cta: "site-neostools",
    },
    end: {
      hook: "큰 파일은 나누는 것보다 링크로 바꾸는 편이 빠릅니다",
      body: "PDF 합치기·압축·링크 공유까지 설치 없이 하는 방법입니다.",
      label: "PDF 도구로 해결하기",
      cta: "site-neostools",
    },
    summary:
      "내 조건 1줄: 메일 첨부 25MB 초과 / 월 5~10건 / 장 단위 분할 + 링크 발송",
  },
  "receipt-three-lines-revisit": {
    mid: {
      hook: "한 번 오고 안 오는 이유, 영수증 세 줄로 잡을 수 있습니다",
      body: "무엇을 샀는지·언제 다시 올지·누가 챙길지, 세 줄을 남깁니다.",
      label: "재방문 3줄 설계 보기",
      cta: "site-dbtalk",
    },
    end: {
      hook: "재방문은 기억이 아니라 기록에서 시작됩니다",
      body: "영수증 3줄과 1·3·7일 연락을 DB로 관리하는 구조입니다.",
      label: "디비톡에서 구조 보기",
      cta: "site-dbtalk",
    },
    summary:
      "내 조건 1줄: 월 방문 200~500명 / 영수증 3줄 기록 / 1·3·7일 연락 / 연락처 동의 문구 포함",
  },
  "salesman365-interior-remodel-branch": {
    mid: {
      hook: "인테리어 상담, 지점별 시공 사례가 본사 사이트에 섞여 있지 않나요?",
      body: "본사 1개·지점 여러 개 구조로 사례와 문의를 지역별로 나눕니다.",
      label: "지점별 사례 구조 보기",
      cta: "store-franchise",
    },
    end: {
      hook: "지역명으로 검색했을 때 지점이 안 나오면 그 견적은 다른 곳으로 갑니다",
      body: "본사·지점 구조와 비용 3단계를 실제 숫자로 비교했습니다.",
      label: "프랜차이즈 상품 보기",
      cta: "store-franchise",
    },
    summary:
      "내 조건 1줄: 인테리어·리모델링 / 지점 5곳 이상 / 지역별 사례 발행 / 본사 1개 + 지점 사이트",
  },
  "gas-boiler-bill-winter-check": {
    mid: {
      hook: "가스비가 갑자기 올랐을 때, 고지서보다 먼저 볼 것이 있습니다",
      body: "계량기 → 난방 방식 → 외출 모드, 세 가지만 순서로 확인합니다.",
      label: "보일러 점검 순서 보기",
      cta: "site-fixworld",
    },
    end: {
      hook: "외출 모드는 '끄기'가 아닙니다. 설정 하나로 다음 달이 달라집니다",
      body: "세 가지 설정과 함께 볼 요금 지원 제도까지 정리했습니다.",
      label: "FIX-WORLD에서 점검하기",
      cta: "site-fixworld",
    },
    summary:
      "내 조건 1줄: 도시가스 보일러 / 겨울 월 10만 원대 / 난방 방식·외출 모드·계량기 확인",
  },
  "humanoid-line-8hours-hbm4": {
    mid: {
      hook: "휴머노이드가 라인에서 8시간 — 우리 공장은 무엇부터 바뀔까요?",
      body: "확인된 사례 네 건과 시뮬레이션·온디바이스 칩의 의미를 정리했습니다.",
      label: "현장 적용 순서 보기",
      cta: "store-all",
    },
    end: {
      hook: "로봇 뉴스보다 먼저 볼 것은 우리 라인의 반복 작업 목록입니다",
      body: "자동화 전에 정리할 업무 목록과 순서를 함께 봅니다.",
      label: "자동화 체크리스트 보기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 제조·물류 현장 / 반복 작업 8시간 이상 / 시뮬레이션·온디바이스 칩 동향 확인",
  },
  "smart-glasses-650k-delivery": {
    mid: {
      hook: "65만 원 AI 안경, 지금 사면 3월 도착 — 기다릴까요?",
      body: "확인된 스펙과 실제로 되는 것·안 되는 것을 숫자로만 정리했습니다.",
      label: "사기 전 확인 순서 보기",
      cta: "store-all",
    },
    end: {
      hook: "신제품은 스펙보다 '지금 되는 일'이 중요합니다",
      body: "되는 것과 안 되는 것을 나눠 보고, 대체 도구로 먼저 해 보는 순서입니다.",
      label: "대체 도구 먼저 보기",
      cta: "site-neostools",
    },
    summary:
      "내 조건 1줄: 1인 사업 / 예산 65만 원 / 3월 수령 가능 / 지금 되는 기능만으로 판단",
  },
  "astra-persistent-24h-supervision": {
    mid: {
      hook: "AI가 24시간 혼자 일할 때, 감독은 몇 단으로 남길까요?",
      body: "지속 모드에서 승인을 건너뛴 비율까지, 남길 감독 3단을 정리합니다.",
      label: "감독 3단 설계 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "자동화가 길어질수록 확인 지점은 짧고 정확해야 합니다",
      body: "지속 모드의 안전성 숫자와 1인 사업자용 감독 3단입니다.",
      label: "자동화 감독 점검 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: AI 24시간 작업 / 승인 없이 실행되는 구간 있음 / 감독 3단(로그·승인·알림) 설정",
  },
  "ai-photo-c2pa-check-order": {
    mid: {
      hook: "상세페이지 사진이 AI가 만든 것인지 구분되나요? 표식은 두 갈래입니다",
      body: "워터마크와 제작 이력(C2PA)을 확인하는 5단계 점검 순서입니다.",
      label: "사진 점검 5단계 보기",
      cta: "site-neostools",
    },
    end: {
      hook: "AI 사진을 쓸 때는 표식을 지우는 게 아니라 밝히는 쪽이 안전합니다",
      body: "제작 이력 확인과 표기 문구까지 5단계로 정리했습니다.",
      label: "사진 도구로 확인하기",
      cta: "site-neostools",
    },
    summary:
      "내 조건 1줄: 상세페이지 사진 20장 / AI 생성 일부 사용 / C2PA 이력 확인 + 표기 문구",
  },
  "search-live-voice-nearby-store": {
    mid: {
      hook: "손님이 말로 물으면 화면에 가게가 뜹니다 — 정보 일곱 칸이 준비됐나요?",
      body: "상호·주소·영업시간·메뉴·가격·사진·예약, 일곱 칸을 한 곳에서 관리합니다.",
      label: "가게 정보 7칸 점검",
      cta: "site-backlink",
    },
    end: {
      hook: "말로 하는 검색에서는 '정확한 정보'가 곧 노출입니다",
      body: "서치 라이브 시대에 준비할 세 가지를 점검해 보세요.",
      label: "백링크 시그널에서 점검",
      cta: "site-backlink",
    },
    summary:
      "내 조건 1줄: 동네 매장 / 네이버·구글 정보 일곱 칸 / 최신 사진·영업시간 유지 / 예약 링크 연결",
  },
  "salesman365-tax-office-branch": {
    mid: {
      hook: "세무사무소 연말정산 문의, 본사 사이트 하나로 다 받고 있나요?",
      body: "본사 하나·지점 여러 개, 발행은 시스템이 하는 구조입니다.",
      label: "사무소 지점 구조 보기",
      cta: "store-franchise",
    },
    end: {
      hook: "지역명 + 세무사로 검색했을 때 우리 사무소가 나와야 합니다",
      body: "지점별 주소와 발행 구조, 비용 3단계를 정리했습니다.",
      label: "프랜차이즈 상품 보기",
      cta: "store-franchise",
    },
    summary:
      "내 조건 1줄: 세무·회계 사무소 / 지점 3곳 이상 / 지역명 검색 노출 / 발행은 시스템",
  },
  "energy-cashback-december-last-reading": {
    mid: {
      hook: "12월 검침분이 마지막입니다 — 내 검침일부터 확인하셨나요?",
      body: "검침일·구간 단가·한도까지, 신청 전에 볼 숫자를 정리했습니다.",
      label: "내 조건으로 확인하기",
      cta: "site-fund365",
    },
    end: {
      hook: "1월 요금은 12월 검침분에서 이미 정해집니다",
      body: "마감일과 1월 계산 순서, 관련 지원 제도까지 확인하세요.",
      label: "지원금365에서 제도 보기",
      cta: "site-fund365",
    },
    summary:
      "내 조건 1줄: 에너지캐시백 / 12월 검침분까지 / 검침일·구간 단가·한도 확인",
  },
  "ad-300k-3step-funnel": {
    mid: {
      hook: "광고 30만 원, 퍼널이 끊기는 곳은 딱 세 군데입니다",
      body: "랜딩 한 문장 → DB 5칸 → 결제 한 줄, 세 지점을 이어 봅니다.",
      label: "3단 퍼널 설계 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "예산을 늘리기 전에 끊긴 곳부터 잇습니다",
      body: "클릭·DB·결제를 한 줄로 잇는 3단 퍼널 설계입니다.",
      label: "퍼널 세팅 상품 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: 월 광고비 30만 원 / 랜딩 1개 / DB 5칸 / 1·3·7일 자동 발송",
  },
  "landing-form-5-fields": {
    mid: {
      hook: "문의는 오는데 연락처가 안 남는다면, 폼 칸 수부터 보세요",
      body: "이름·연락처·지역·항목·동의, 다섯 칸만 받는 폼 설계입니다.",
      label: "DB 폼 5칸 보기",
      cta: "store-funnel",
    },
    end: {
      hook: "칸이 많을수록 DB는 줄고, 동의 문구가 흐리면 연락은 못 합니다",
      body: "5칸 폼과 1·3·7일 자동 발송 설계를 한 번에 정리합니다.",
      label: "폼·자동 발송 세팅 보기",
      cta: "store-funnel",
    },
    summary:
      "내 조건 1줄: 월 문의 30~100건 / 폼 5칸 / 1·3·7일 자동 발송 / 동의 문구 필수",
  },
  "ebook-first-30-days": {
    mid: {
      hook: "전자책 첫 30일, 목차부터 판매까지 역산해 보셨나요?",
      body: "1주 목차 → 2주 집필 → 3주 편집 → 4주 판매, 주 단위로 자릅니다.",
      label: "30일 역산 일정 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "전자책은 책이 아니라 '다음 행동'을 파는 상품입니다",
      body: "39,000원 판매까지의 역산 일정과 목차 구성을 정리했습니다.",
      label: "전자책 상품 구성 보기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 1인 사업 / 전자책 30쪽 / 4주 일정 / 가격 39,000원대",
  },
  "cloudtem-first-week": {
    mid: {
      hook: "직원 없이 쇼핑몰을 돌린다면, 첫 주에 무엇을 자동화할까요?",
      body: "자동화가 대신하는 일과 내가 남겨야 하는 일을 먼저 나눕니다.",
      label: "0원 체험으로 시작하기",
      cta: "cloudtem",
    },
    end: {
      hook: "첫 주에 상품 3개만 고르면 다음 주가 가벼워집니다",
      body: "상품 선정 3기준과 첫 주 세팅 순서를 정리했습니다.",
      label: "클라우드템 무료 체험",
      cta: "cloudtem",
    },
    summary:
      "내 조건 1줄: 1인 쇼핑몰 / 첫 주 상품 3개 / 자동화는 발주·문의·리뷰부터",
  },
  "kakao-channel-repurchase": {
    mid: {
      hook: "카카오 채널 자동응답 3개, 지금 몇 개나 설정돼 있나요?",
      body: "환영·1일·3일·7일·14일, 메시지 다섯 개로 재구매 창구를 만듭니다.",
      label: "채널 자동화 설계 보기",
      cta: "store-coach",
    },
    end: {
      hook: "채널은 광고판이 아니라 다시 찾아오는 창구입니다",
      body: "자동응답 3개와 메시지 5개를 내 상품에 맞춰 정리합니다.",
      label: "채널 세팅 진단 보기",
      cta: "store-coach",
    },
    summary:
      "내 조건 1줄: 카카오 채널 1개 / 자동응답 3개 / 메시지 5개(환영·1·3·7·14일)",
  },
  "ai-content-30-days": {
    mid: {
      hook: "AI 글 30일치, 주제 1개를 7개 글로 쪼개 보셨나요?",
      body: "주제 1개 → 7개 글 → 30일 캘린더, 고정 구조로 만들면 안 걸립니다.",
      label: "30일 콘텐츠 구조 보기",
      cta: "store-ebook",
    },
    end: {
      hook: "AI 글이 안 걸리는 이유는 세 가지뿐입니다",
      body: "검색과 AI 인용에 걸리는 글 구조와 30일 캘린더를 정리했습니다.",
      label: "글 구조 템플릿 보기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 월 20편 발행 / 주제 1개를 7개 글로 / 글 1편 고정 구조 사용",
  },
  "legal-risk-zero-checklist": {
    mid: {
      hook: "광고·DB·전자책에서 실제로 걸리는 곳은 네 군데입니다",
      body: "광고성 정보·개인정보·표시광고·환불, 네 곳을 순서대로 점검합니다.",
      label: "법적 리스크 점검표 보기",
      cta: "store-all",
    },
    end: {
      hook: "고지 한 줄이 없어서 생기는 일은 대개 되돌릴 수 없습니다",
      body: "동의·표시·수신거부·야간 발송까지 체크리스트로 정리했습니다.",
      label: "체크리스트로 점검하기",
      cta: "store-ebook",
    },
    summary:
      "내 조건 1줄: 1인 사업 / 광고성 문자 발송 / DB 수집 / 전자책 판매 — 네 곳 점검",
  },
};

function blockLength(block: MagazineBlock): number {
  switch (block.type) {
    case "paragraph":
      return block.text.length;
    case "list":
      return block.items.join("").length;
    case "checklist":
      return (block.title?.length ?? 0) + block.items.join("").length;
    case "table":
      return [block.caption ?? "", ...block.head, ...block.rows.flat()].join("").length;
    case "callout":
      return block.title.length + block.text.length;
    case "image":
      return block.caption?.length ?? 0;
    default:
      return 0;
  }
}

/**
 * 중간 CTA를 넣을 섹션 index — 본문 글자수의 45% 지점.
 *
 * 글마다 섹션 수·분량이 달라서, 섹션 개수가 아니라 '읽은 분량'을 기준으로 잡는다.
 * (예: 5섹션 글에서 3번째 섹션 앞 = 45%)
 */
export function articleMidSectionIndex(article: MagazineArticle): number {
  const lengths = article.sections.map((section) =>
    section.heading.length + section.body.reduce((sum, block) => sum + blockLength(block), 0),
  );
  const total = lengths.reduce((sum, n) => sum + n, 0);
  if (lengths.length === 0 || total === 0) return 0;
  let read = 0;
  for (let index = 0; index < lengths.length; index += 1) {
    read += lengths[index];
    if (read >= total * 0.45) return index;
  }
  return lengths.length - 1;
}

/** 글에 맞는 CTA 문구를 돌려준다(없으면 글 제목을 인용한 기본 카드). */
export function resolveArticleCta(article: MagazineArticle): ArticleCtaCopy {
  return articleCtaCopy[article.slug] ?? fallbackArticleCta(article);
}

/** 문구가 아직 없는 글(셀러 상품 자동 글 등)에 붙는 기본 카드. 글 제목을 그대로 인용한다. */
export function fallbackArticleCta(article: MagazineArticle): ArticleCtaCopy {
  const subject = article.title.split(/[—?:]/)[0].trim();
  return {
    mid: {
      hook: `“${subject}”, 읽고 나서 오늘 하나만 한다면 무엇일까요?`,
      body: "이 글의 순서를 내 상황에 대입해 보는 30분 진단입니다.",
      label: "30분 진단 보기",
      cta: "store-coach",
    },
    end: {
      hook: `“${subject}” — 순서는 정리됐습니다. 남은 것은 실행 하나입니다`,
      body: "이 글의 단계를 내 계정에 그대로 옮기는 방법입니다.",
      label: "퍼널·DB 세팅 보기",
      cta: "store-funnel",
    },
    summary: `내 조건 1줄: ${subject} / 지금 상태 / 이번 주에 할 한 가지`,
  };
}
