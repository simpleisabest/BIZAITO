import type { PermissionFlag, WorkforceAgent, WorkforceDepartment } from "./workforce-types.ts";

const flags = (overrides: Partial<Record<PermissionFlag, boolean>> = {}): Readonly<Record<PermissionFlag, boolean>> => ({ canObserve: true, canAnalyze: true, canRecommend: true, canWarn: true, canHold: false, canExecute: false, canApprove: false, canOverride: false, ...overrides });
const prohibited = ["account_permanent_suspend", "center_close", "permission_escalation", "large_refund", "settlement_forfeit", "bulk_personal_data_export"] as const;
const make = (agentId: string, name: string, department: WorkforceDepartment, role: string, controlLine: "WORK" | "CONTROL" | "AUDIT", riskCeiling: WorkforceAgent["riskCeiling"] = "LOW", overrides: Partial<WorkforceAgent> = {}): WorkforceAgent => ({
  agentId, name, department, role, controlLine, scope: department === "CENTER_OVERSIGHT" || department === "CUSTOMER_OPERATIONS" ? "CENTER" : "HQ", dataScope: ["minimum-necessary"], allowedEvents: ["business_event"], allowedReads: ["scoped_operational_data"], allowedRecommendations: ["review", "report"], allowedLowRiskActions: [], prohibitedActions: prohibited, requiresCrossCheck: riskCeiling !== "LOW", requiresHumanApproval: riskCeiling === "HIGH" || riskCeiling === "CRITICAL", riskCeiling, permissions: flags(), ...overrides,
});

export const workforceRegistry = [
  make("chief-of-staff", "AI 총괄비서실장", "CHIEF_OF_STAFF", "중요 보고 취합", "CONTROL", "HIGH"),
  make("audit-officer", "AI 감사관", "AUDIT", "정책·업무 감사", "AUDIT", "HIGH"),
  make("policy-auditor", "AI 정책감사관", "AUDIT", "정책 검증", "AUDIT", "HIGH"),
  make("data-auditor", "AI 데이터감사관", "AUDIT", "데이터 검증", "AUDIT"),
  make("privacy-auditor", "AI 개인정보감사관", "AUDIT", "개인정보 감사", "AUDIT", "CRITICAL"),
  make("security-officer", "AI 보안관", "SECURITY", "보안 감시", "WORK", "CRITICAL"),
  make("access-auditor", "AI 접근권한감사관", "SECURITY", "권한 감사", "AUDIT", "HIGH"),
  make("login-monitor", "AI 이상로그인감시관", "SECURITY", "로그인 감시", "WORK", "HIGH"),
  make("fraud-monitor", "AI Fraud 감시관", "SECURITY", "Fraud 감시", "WORK", "CRITICAL"),
  make("accounting-auditor", "AI 회계감사관", "FINANCE_CONTROL", "회계 검증", "AUDIT", "HIGH"),
  make("payment-auditor", "AI 결제감사관", "FINANCE_CONTROL", "결제 검증", "AUDIT", "HIGH"),
  make("settlement-auditor", "AI 정산감사관", "FINANCE_CONTROL", "정산 검증", "AUDIT", "HIGH"),
  make("revenue-split-auditor", "AI Revenue Split 감사관", "FINANCE_CONTROL", "Revenue Split 검증", "AUDIT", "HIGH"),
  make("refund-auditor", "AI 환불감사관", "FINANCE_CONTROL", "환불 검증", "AUDIT", "HIGH"),
  make("cost-auditor", "AI 비용감사관", "FINANCE_CONTROL", "비용 검증", "AUDIT"),
  make("center-overseer", "AI 센터감독관", "CENTER_OVERSIGHT", "센터 운영 감독", "CONTROL", "HIGH"),
  make("center-risk-monitor", "AI 센터위험감시관", "CENTER_OVERSIGHT", "센터 위험 감시", "WORK", "HIGH"),
  make("center-performance-analyst", "AI 센터성과분석관", "CENTER_OVERSIGHT", "성과 분석", "WORK"),
  make("approval-reviewer", "AI 승인심사관", "CENTER_OVERSIGHT", "승인 심사", "CONTROL", "HIGH"),
  make("customer-operations-overseer", "AI 고객업무감독관", "CUSTOMER_OPERATIONS", "고객 업무 감독", "CONTROL"),
  make("consultation-backlog-monitor", "AI 상담미처리감시관", "CUSTOMER_OPERATIONS", "상담 적체 감시", "WORK"),
  make("customer-churn-monitor", "AI 고객이탈감시관", "CUSTOMER_OPERATIONS", "이탈 감시", "WORK"),
  make("reactivation-monitor", "AI 재활성화기회감시관", "CUSTOMER_OPERATIONS", "재활성화 기회", "WORK"),
  make("operations-manager", "AI 업무관리관", "BUSINESS_CONTROL", "업무 관리", "CONTROL"),
  make("contract-manager", "AI 계약관리관", "BUSINESS_CONTROL", "계약 관리", "CONTROL", "HIGH"),
  make("quality-manager", "AI 품질관리관", "BUSINESS_CONTROL", "품질 관리", "CONTROL"),
  make("advertising-overseer", "AI 광고감독관", "BUSINESS_CONTROL", "광고 감독", "CONTROL"),
  make("marketing-auditor", "AI 마케팅성과감사관", "BUSINESS_CONTROL", "마케팅 성과 감사", "AUDIT"),
  make("system-monitor", "AI 시스템감시관", "SYSTEM_OPERATIONS", "시스템 감시", "WORK", "HIGH"),
  make("incident-monitor", "AI 장애감시관", "SYSTEM_OPERATIONS", "장애 감시", "WORK", "CRITICAL"),
  make("data-quality-monitor", "AI 데이터품질감시관", "SYSTEM_OPERATIONS", "데이터 품질 감시", "WORK"),
  make("event-monitor", "AI Event 감시관", "SYSTEM_OPERATIONS", "Event 감시", "WORK"),
  make("notification-supervisor", "AI Notification 감독관", "SYSTEM_OPERATIONS", "Notification 감독", "CONTROL"),
] as const satisfies readonly WorkforceAgent[];

export const workforceDepartments = ["CHIEF_OF_STAFF", "AUDIT", "SECURITY", "FINANCE_CONTROL", "CENTER_OVERSIGHT", "CUSTOMER_OPERATIONS", "BUSINESS_CONTROL", "SYSTEM_OPERATIONS"] as const;

export const centerWorkforceRegistry = [
  make("center-morning-manager", "Center Morning Manager", "CUSTOMER_OPERATIONS", "센터 아침 업무 브리핑", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["center_day_start"], allowedReads: ["center_today"], allowedRecommendations: ["task_prioritization"] }),
  make("customer-follow-up", "Customer Follow-up Agent", "CUSTOMER_OPERATIONS", "고객 후속 업무", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["customer_follow_up_due"], allowedReads: ["customer_activity"] }),
  make("consultation-reminder", "Consultation Reminder Agent", "CUSTOMER_OPERATIONS", "상담 리마인드", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["consultation_due"], allowedReads: ["consultation_schedule"] }),
  make("lead-priority", "Lead Priority Agent", "BUSINESS_CONTROL", "Lead 우선순위", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["lead_created"], allowedReads: ["lead_activity"] }),
  make("re-purchase", "Re-purchase Agent", "CUSTOMER_OPERATIONS", "재구매 감시", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["repurchase_signal"], allowedReads: ["customer_activity"] }),
  make("sales-goal", "Sales Goal Agent", "BUSINESS_CONTROL", "매출 목표 감시", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["sales_goal_changed"], allowedReads: ["aggregate_sales"] }),
  make("review-manager", "Review Manager", "BUSINESS_CONTROL", "리뷰 관리", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["review_received"], allowedReads: ["review_summary"] }),
  make("content-idea", "Content Idea Agent", "BUSINESS_CONTROL", "콘텐츠 아이디어", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["content_request"], allowedReads: ["content_context"] }),
  make("center-daily-story", "Daily Story Agent", "CUSTOMER_OPERATIONS", "센터 Daily Story", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["daily_story_schedule"], allowedReads: ["center_today"] }),
  make("task-reminder", "Task Reminder Agent", "CUSTOMER_OPERATIONS", "업무 리마인드", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["task_due"], allowedReads: ["center_tasks"] }),
  make("local-opportunity", "Local Opportunity Agent", "BUSINESS_CONTROL", "지역 기회 감시", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["local_signal"], allowedReads: ["aggregate_local_data"] }),
  make("center-customer-reactivation", "Customer Reactivation Agent", "CUSTOMER_OPERATIONS", "센터 고객 재활성화", "WORK", "LOW", { scope: "CENTER", allowedEvents: ["customer_inactive"], allowedReads: ["customer_activity"] }),
] as const satisfies readonly WorkforceAgent[];
