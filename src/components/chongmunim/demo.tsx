"use client";

/**
 * 「최고예요 총무님」 체험 대시보드 — 브라우저 안에서만 도는 인터랙티브 시연.
 *
 *  1) 이번 달 수입 · 지출 · 잔액 · 미납 핵심 숫자 카드 (납부 토글·영수증 추가 때마다 재계산)
 *  2) 영수증·서류 촬영 → 샘플 자동 인식 → ‘누구와·왜’ 한 줄 메모 → 1탭 장부 추가
 *  3) 회비 납부 현황표 — 납부/미납 1탭 토글
 *  4) 멀티 지회·지사 전환 (tenant_id → branch_id, 본사 통합 ↔ 개별 지회)
 *  5) 정산·내보내기 — 무료 기능과 본사 플랜(기업·단체) 기능을 단추로 분리
 *     · [세무사 전달용 CSV] → 기업·단체 전용 안내 → 체험용 샘플 CSV(UTF-8 BOM) 실제 내려받기
 *     · [세무사님께 바로 보내기] → 세무사 이메일 1회 저장 → 발송 미리보기(실제 발송 없음)
 *
 * 실제 외부 전송은 하지 않는다. 입력값은 이 브라우저(localStorage)에만 남는다.
 */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { copyText } from "./clipboard";
import { CM_PRIVACY_PROMISE } from "./content";
import {
  LEDGER_MONTH_END,
  LEDGER_MONTH_LABEL,
  LEDGER_MONTH_START,
  RECEIPT_MEMO_CHIPS,
  TENANTS,
  buildLedgerCsv,
  cloneEntries,
  cloneMembers,
  csvRowCount,
  formatWon,
  ledgerCsvFileName,
  pickReceiptPreset,
  summarize,
  type DuesMember,
  type LedgerEntry,
  type ReceiptPreset,
} from "./data";

const TAX_EMAIL_KEY = "chongmunim.tax-email";
const DEFAULT_SCOPE = "T-1001::ALL";

type ReceiptDraft = {
  fileName: string;
  previewUrl: string | null;
  docKind: "image" | "pdf" | "file";
  status: "reading" | "ready";
  preset: ReceiptPreset;
};

type ModalState =
  | { kind: "paid"; feature: string }
  | { kind: "csv" }
  | { kind: "tax" }
  | null;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function ChongmunimDemo() {
  const [members, setMembers] = useState<DuesMember[]>(cloneMembers);
  const [entries, setEntries] = useState<LedgerEntry[]>(cloneEntries);
  const [scope, setScope] = useState<string>(DEFAULT_SCOPE);
  const [receipt, setReceipt] = useState<ReceiptDraft | null>(null);
  const [memo, setMemo] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [taxEmail, setTaxEmail] = useState("");
  const [taxTouched, setTaxTouched] = useState(false);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const memoRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [tenantId, branchScope] = scope.split("::");
  const tenant = useMemo(
    () => TENANTS.find((item) => item.tenantId === tenantId) ?? TENANTS[0],
    [tenantId],
  );
  const isBranchView = branchScope !== "ALL";
  const branchName = isBranchView
    ? (tenant.branches.find((branch) => branch.branchId === branchScope)?.name ?? "지회")
    : "";
  const scopeName =
    branchScope === "ALL" ? (tenant.kind === "본사" ? "본사 통합" : tenant.branches[0].name) : branchName;
  const showBranchColumn = branchScope === "ALL" && tenant.branches.length > 1;

  const summary = useMemo(
    () => summarize(tenant, branchScope, members, entries),
    [tenant, branchScope, members, entries],
  );

  const sortedEntries = useMemo(
    () =>
      [...summary.entries].sort((a, b) =>
        a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date),
      ),
    [summary.entries],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  // 저장해 둔 세무사 이메일 불러오기 (1회 입력 → 다음 달에도 그대로)
  // 브라우저 저장소(외부 시스템)에서 한 번만 읽어 들이는 일이라 effect 안에서 상태를 맞춘다.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TAX_EMAIL_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setTaxEmail(saved);
    } catch {
      /* 저장소를 못 쓰는 브라우저에서는 이번 화면에서만 쓴다. */
    }
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (readTimer.current) clearTimeout(readTimer.current);
    },
    [],
  );

  // 안내 창: Esc 닫기 · 뒤 화면 스크롤 잠금 · 열리면 안내 창으로 초점
  useEffect(() => {
    if (!modal) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setModal(null);
    }
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [modal]);

  function updateTaxEmail(value: string) {
    setTaxEmail(value);
    if (taxTouched) setTaxTouched(false);
    try {
      window.localStorage.setItem(TAX_EMAIL_KEY, value.trim());
    } catch {
      /* 저장 실패는 무시한다. */
    }
  }

  function toggleMember(memberId: string) {
    setMembers((previous) =>
      previous.map((member) =>
        member.id === memberId ? { ...member, paid: !member.paid } : member,
      ),
    );
  }

  function handleFile(file: File | null | undefined) {
    if (!file) return;
    const preset = pickReceiptPreset(file);
    if (readTimer.current) clearTimeout(readTimer.current);
    setReceipt((previous) => {
      if (previous?.previewUrl) URL.revokeObjectURL(previous.previewUrl);
      const docKind: ReceiptDraft["docKind"] = file.type.startsWith("image/")
        ? "image"
        : file.type === "application/pdf"
          ? "pdf"
          : "file";
      return {
        fileName: file.name,
        previewUrl: docKind === "image" ? URL.createObjectURL(file) : null,
        docKind,
        status: "reading",
        preset,
      };
    });
    readTimer.current = setTimeout(() => {
      setReceipt((previous) => (previous ? { ...previous, status: "ready" } : previous));
      setMemo((current) => (current.trim().length > 0 ? current : preset.memo));
    }, 800);
  }

  function clearReceipt() {
    if (readTimer.current) clearTimeout(readTimer.current);
    setReceipt((previous) => {
      if (previous?.previewUrl) URL.revokeObjectURL(previous.previewUrl);
      return null;
    });
    setMemo("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function addReceiptToLedger() {
    if (!receipt || receipt.status !== "ready") return;
    const targetBranch =
      branchScope === "ALL"
        ? tenant.branches[0]
        : (tenant.branches.find((branch) => branch.branchId === branchScope) ?? tenant.branches[0]);
    const preset = receipt.preset;
    const newEntry: LedgerEntry = {
      id: `r-${Date.now()}`,
      tenantId: tenant.tenantId,
      branchId: targetBranch.branchId,
      branchName: targetBranch.name,
      date: LEDGER_MONTH_START,
      kind: "expense",
      category: preset.category,
      merchant: preset.merchant,
      memo: memo.trim() || "누구와·왜 미기록",
      method: preset.method,
      amount: preset.amount,
      evidence: `영수증 사진 (${receipt.fileName})`,
    };
    setEntries((previous) => [newEntry, ...previous]);
    clearReceipt();
    showToast("장부에 추가했습니다 · 수입·지출·잔액을 다시 계산했어요");
  }

  function resetDemo() {
    setMembers(cloneMembers());
    setEntries(cloneEntries());
    clearReceipt();
    showToast("처음 샘플 상태로 되돌렸습니다");
  }

  function downloadCsv() {
    const csv = buildLedgerCsv(summary);
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = ledgerCsvFileName(tenant.name, scopeName);
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("CSV 파일을 내려받았습니다 · 엑셀에서 바로 열립니다");
  }

  async function shareSummary() {
    const text = [
      `[최고예요 총무님] ${tenant.name} · ${scopeName} ${LEDGER_MONTH_LABEL} 결산`,
      `수입 ${formatWon(summary.income)} · 지출 ${formatWon(summary.expense)} · 잔액 ${formatWon(summary.balance)} · 미납 ${formatWon(summary.duesUnpaid)}`,
      `회비 납부 ${summary.paidCount}/${summary.members.length}명`,
    ].join("\n");
    const url = `${window.location.origin}/chongmunim`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "최고예요 총무님 모임 결산", text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    const ok = await copyText(`${text}\n${url}`);
    showToast(
      ok
        ? "모임 결산 요약을 복사했습니다 · 돌피니 단체방에 붙여 넣어 공유하세요"
        : "복사하지 못했습니다. 화면의 금액을 길게 눌러 직접 복사해 주세요",
    );
  }

  function handleTaxSend() {
    const email = taxEmail.trim();
    if (!isValidEmail(email)) {
      setTaxTouched(true);
      showToast("세무사님 이메일을 먼저 적어 주세요 · 예: tax@example.com");
      emailRef.current?.focus();
      return;
    }
    try {
      window.localStorage.setItem(TAX_EMAIL_KEY, email);
    } catch {
      /* 저장 실패는 무시한다. */
    }
    setModal({ kind: "tax" });
  }

  function buildMailBody(): string {
    return [
      "안녕하세요, 세무사님.",
      `${tenant.name} ${scopeName}의 ${LEDGER_MONTH_LABEL} 장부와 영수증 정산 자료를 보내 드립니다.`,
      "",
      `- 기간: ${LEDGER_MONTH_START} ~ ${LEDGER_MONTH_END}`,
      `- 수입: ${formatWon(summary.income)} / 지출: ${formatWon(summary.expense)} / 잔액: ${formatWon(summary.balance)}`,
      `- 미납 회비: ${formatWon(summary.duesUnpaid)} (${summary.unpaidCount}명)`,
      `- 첨부: 장부 CSV 1개 (${csvRowCount(summary)}건, 엑셀에서 바로 열리는 UTF-8 형식)`,
      "",
      "확인 부탁드립니다. 감사합니다.",
    ].join("\n");
  }

  const emailInvalid = taxTouched && !isValidEmail(taxEmail);
  const csvName = ledgerCsvFileName(tenant.name, scopeName);
  const csvCount = csvRowCount(summary);

  return (
    <div className="cm-demo">
      <div className="cm-demo__head">
        <div>
          <h2 className="cm-demo__h2" id="cm-demo-title">
            무료 모임 장부 — 체험 대시보드
          </h2>
          <p className="cm-demo__note">
            샘플 데이터로 실제 화면처럼 동작합니다 · 입력한 내용은 이 브라우저에만 남습니다
          </p>
        </div>
        <button className="cm-btn cm-btn--quiet" onClick={resetDemo} type="button">
          샘플로 되돌리기
        </button>
      </div>

      {/* 1. 멀티 지회·지사 전환 (tenant_id → branch_id) */}
      <div className="cm-scope">
        <div className="cm-field">
          <label htmlFor="cm-scope-select">본사·지회 선택</label>
          <select
            className="cm-select"
            id="cm-scope-select"
            onChange={(event) => setScope(event.target.value)}
            value={scope}
          >
            {TENANTS.map((item) => (
              <optgroup
                key={item.tenantId}
                label={item.kind === "본사" ? `${item.name} · 본사` : `${item.name} · 단일 모임`}
              >
                <option value={`${item.tenantId}::ALL`}>
                  {item.kind === "본사" ? `${item.name} — 본사 통합 조회` : `${item.name} — 전체 보기`}
                </option>
                {item.branches.map((branch) => (
                  <option key={branch.branchId} value={`${item.tenantId}::${branch.branchId}`}>
                    {branch.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <p className="cm-scope__hint">
          {branchScope === "ALL"
            ? tenant.kind === "본사"
              ? "본사 통합 조회 — 모든 지회의 수입·지출·회비를 합쳐 보여 줍니다."
              : "단일 모임 전체 보기입니다. 모임 하나는 무료로 쓰실 수 있습니다."
            : `${tenant.name} · ${branchName}만 따로 보고 있습니다.`}
        </p>
      </div>

      {/* 2. 핵심 숫자 카드 */}
      <div className="cm-stats">
        <div className="cm-card cm-stat cm-stat--income">
          <p className="cm-stat__label">이번 달 수입</p>
          <p className="cm-stat__value" id="cm-stat-income">
            {formatWon(summary.income)}
          </p>
          <p className="cm-stat__sub">
            회비 {formatWon(summary.duesPaid)} + 기타 {formatWon(summary.incomeEntries)}
          </p>
        </div>
        <div className="cm-card cm-stat cm-stat--expense">
          <p className="cm-stat__label">이번 달 지출</p>
          <p className="cm-stat__value" id="cm-stat-expense">
            {formatWon(summary.expense)}
          </p>
          <p className="cm-stat__sub">
            지출 {summary.entries.filter((entry) => entry.kind === "expense").length}건
          </p>
        </div>
        <div className="cm-card cm-stat cm-stat--balance">
          <p className="cm-stat__label">잔액</p>
          <p className="cm-stat__value" id="cm-stat-balance">
            {formatWon(summary.balance)}
          </p>
          <p className="cm-stat__sub">수입 − 지출</p>
        </div>
        <div
          className={`cm-card cm-stat cm-stat--unpaid${summary.duesUnpaid === 0 ? " is-zero" : ""}`}
        >
          <p className="cm-stat__label">미납 회비</p>
          <p className="cm-stat__value" id="cm-stat-unpaid">
            {formatWon(summary.duesUnpaid)}
          </p>
          <p className="cm-stat__sub">
            납부 {summary.paidCount}명 · 미납 {summary.unpaidCount}명
          </p>
        </div>
      </div>
      <p aria-live="polite" className="cm-sr">
        이번 달 수입 {formatWon(summary.income)}, 지출 {formatWon(summary.expense)}, 잔액{" "}
        {formatWon(summary.balance)}, 미납 {formatWon(summary.duesUnpaid)}.
      </p>

      {/* 3. 영수증 촬영 + 장부 내역 */}
      <div className="cm-demo__grid">
        <article className="cm-card">
          <h3 className="cm-card__title">📷 영수증·서류 촬영</h3>
          <p className="cm-card__sub">
            사진을 찍거나 파일을 고르면 사용처·날짜·금액을 자동으로 읽어 장부 초안을 만듭니다.
            (체험용 샘플 인식)
          </p>

          <div className="cm-receipt__drop">
            <button
              className="cm-btn cm-btn--primary"
              onClick={() => fileRef.current?.click()}
              type="button"
            >
              📷 영수증·서류 촬영 / 첨부
            </button>
            <input
              accept="image/*,application/pdf"
              aria-label="영수증 사진 또는 PDF 파일 고르기"
              className="cm-file-input"
              id="cm-receipt-input"
              onChange={(event) => {
                handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
              ref={fileRef}
              type="file"
            />
            <p className="cm-receipt__drop-sub">
              휴대폰에서는 카메라로 바로 찍고, PC에서는 사진·PDF 파일을 고릅니다.
            </p>
          </div>

          {receipt ? (
            receipt.status === "reading" ? (
              <p className="cm-receipt__reading" role="status">
                영수증을 읽고 있습니다… 사용처·날짜·금액을 확인해 장부 초안을 만드는 중
              </p>
            ) : (
              <>
                <div className="cm-receipt__preview">
                  <div
                    className={`cm-receipt__thumb${receipt.docKind === "image" ? "" : " cm-receipt__thumb--doc"}`}
                  >
                    {receipt.previewUrl ? (
                      // blob 미리보기라 next/image 최적화를 쓰지 않는다.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt={`첨부한 영수증 미리보기: ${receipt.fileName}`} src={receipt.previewUrl} />
                    ) : receipt.docKind === "pdf" ? (
                      "📄 PDF"
                    ) : (
                      "📎 파일"
                    )}
                  </div>
                  <div>
                    <p className="cm-receipt__tag">자동 인식 결과 · 체험 샘플</p>
                    <dl className="cm-receipt__list">
                      <div>
                        <dt>사용처</dt>
                        <dd>{receipt.preset.merchant}</dd>
                      </div>
                      <div>
                        <dt>날짜</dt>
                        <dd>{LEDGER_MONTH_START}</dd>
                      </div>
                      <div>
                        <dt>금액</dt>
                        <dd>{formatWon(receipt.preset.amount)}</dd>
                      </div>
                      <div>
                        <dt>분류</dt>
                        <dd>{receipt.preset.category}</dd>
                      </div>
                      <div>
                        <dt>결제</dt>
                        <dd>{receipt.preset.method}</dd>
                      </div>
                    </dl>
                    <p className="cm-hint">
                      {receipt.preset.note} · {receipt.fileName}
                    </p>
                  </div>
                </div>

                <div className="cm-receipt__form">
                  <div className="cm-field">
                    <label htmlFor="cm-receipt-memo">누구와·왜 (한 줄 메모)</label>
                    <input
                      autoComplete="off"
                      className="cm-input"
                      id="cm-receipt-memo"
                      maxLength={80}
                      onChange={(event) => setMemo(event.target.value)}
                      placeholder="예: 정기모임 뒤 다과, 회원 12명"
                      ref={memoRef}
                      type="text"
                      value={memo}
                    />
                  </div>
                  <div aria-label="자주 쓰는 메모 한 줄" className="cm-chips">
                    {RECEIPT_MEMO_CHIPS.map((chip) => (
                      <button
                        className="cm-chip"
                        key={chip}
                        onClick={() => setMemo(chip)}
                        type="button"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                  <div className="cm-row-actions">
                    <button className="cm-btn cm-btn--primary" onClick={addReceiptToLedger} type="button">
                      장부에 추가
                    </button>
                    <button className="cm-btn cm-btn--ghost" onClick={clearReceipt} type="button">
                      취소
                    </button>
                  </div>
                  {branchScope === "ALL" && tenant.branches.length > 1 ? (
                    <p className="cm-hint">
                      본사 통합 조회 중에는 새 영수증이 ‘{tenant.branches[0].name}’에 기록됩니다.
                    </p>
                  ) : null}
                </div>
              </>
            )
          ) : null}
        </article>

        <article className="cm-card">
          <h3 className="cm-card__title">장부 내역</h3>
          <p className="cm-card__sub">
            {tenant.name} · {scopeName} · {LEDGER_MONTH_LABEL}
          </p>
          {sortedEntries.length === 0 ? (
            <p className="cm-ledger__empty">
              이 범위에는 아직 장부 내역이 없습니다. 영수증을 추가해 보세요.
            </p>
          ) : (
            <ul className="cm-ledger" id="cm-ledger-list">
              {sortedEntries.map((entry) => (
                <li className="cm-ledger__item" key={entry.id}>
                  <div className="cm-ledger__top">
                    <span className="cm-ledger__cat">{entry.category}</span>
                    <span
                      className={`cm-ledger__amount${entry.kind === "income" ? " is-plus" : ""}`}
                    >
                      {entry.kind === "income" ? "+" : "−"}
                      {formatWon(entry.amount)}
                    </span>
                  </div>
                  <p className="cm-ledger__line">
                    {entry.merchant} · {entry.method}
                    {showBranchColumn ? ` · ${entry.branchName}` : ""}
                  </p>
                  <p className="cm-ledger__memo">
                    <b>누구와·왜</b> · {entry.memo}
                  </p>
                  <p className="cm-ledger__meta">
                    {entry.date} · 증빙: {entry.evidence}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      {/* 4. 회비 납부 현황 */}
      <article className="cm-card cm-demo__full">
        <h3 className="cm-card__title">회비 납부 현황</h3>
        <p className="cm-card__sub">
          이름 옆 버튼을 한 번 누르면 납부 ↔ 미납이 바뀌고, 수입·잔액·미납이 곧바로 다시 계산됩니다.
        </p>
        <ul className="cm-dues-summary">
          <li className="is-ok">
            납부 <b>{summary.paidCount}명</b> · {formatWon(summary.duesPaid)}
          </li>
          <li className="is-warn">
            미납 <b>{summary.unpaidCount}명</b> · {formatWon(summary.duesUnpaid)}
          </li>
          <li>
            이번 달 회비 합계 <b>{formatWon(summary.duesPaid + summary.duesUnpaid)}</b>
          </li>
        </ul>
        <div className="cm-dues-wrap">
          <table className="cm-dues-table">
            <caption className="cm-sr">
              회비 납부 현황 — 버튼 한 번으로 납부·미납을 바꿉니다.
            </caption>
            <thead>
              <tr>
                <th scope="col">회원</th>
                {showBranchColumn ? <th scope="col">지회</th> : null}
                <th scope="col">회비</th>
                <th className="cm-dues__act" scope="col">
                  납부 상태 (1탭 변경)
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.members.map((member) => (
                <tr key={member.id}>
                  <td className="cm-dues__who">
                    {member.name}
                    {showBranchColumn ? (
                      <span className="cm-dues__branch-inline">{member.branchName}</span>
                    ) : null}
                  </td>
                  {showBranchColumn ? (
                    <td className="cm-dues__branch cm-dues__branch-cell">{member.branchName}</td>
                  ) : null}
                  <td className="cm-dues__amount">{formatWon(member.dues)}</td>
                  <td className="cm-dues__act">
                    <button
                      aria-label={`${member.name} 회비 납부 상태 바꾸기 (지금 ${member.paid ? "납부" : "미납"})`}
                      aria-pressed={member.paid}
                      className="cm-dues__toggle"
                      data-member-id={member.id}
                      data-state={member.paid ? "paid" : "unpaid"}
                      onClick={() => toggleMember(member.id)}
                      type="button"
                    >
                      {member.paid ? "납부 완료" : "미납 · 누르면 납부"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {/* 5. 정산·내보내기 (무료 / 본사 플랜 기능 분리) */}
      <article className="cm-card cm-demo__full">
        <h3 className="cm-card__title">정산 · 내보내기</h3>
        <p className="cm-promise">
          <span aria-hidden="true">🔒</span>
          <span>{CM_PRIVACY_PROMISE}</span>
        </p>

        <div className="cm-tier">
          <div className="cm-tier__head">
            <span className="cm-badge cm-badge--free">무료</span>
            <strong>단일 모임·동호회</strong>
          </div>
          <p className="cm-tier__desc">
            회비 납부 현황, 일반 영수증 정리, 모임 결산 공유까지 무료로 쓰실 수 있습니다.
          </p>
          <div className="cm-tier__actions">
            <button
              className="cm-btn cm-btn--ghost"
              id="cm-share-summary"
              onClick={() => void shareSummary()}
              type="button"
            >
              모임 결산 요약 공유
            </button>
          </div>
        </div>

        <div className="cm-tier">
          <div className="cm-tier__head">
            <span className="cm-badge cm-badge--pro">본사 플랜</span>
            <strong>사업자·법인·지회 운영</strong>
          </div>
          <p className="cm-tier__desc">
            아래 버튼은 기업·단체 전용 기능입니다. 누르면 안내와 함께 체험용 샘플을 보여 드립니다.
          </p>
          <div className="cm-paid-btns">
            <button
              className="cm-btn cm-btn--ghost cm-btn--sm"
              onClick={() => setModal({ kind: "paid", feature: "세금계산서·사업자 정리" })}
              type="button"
            >
              세금계산서·사업자 정리
            </button>
            <button
              className="cm-btn cm-btn--ghost cm-btn--sm"
              onClick={() => setModal({ kind: "paid", feature: "총판·수당 정산" })}
              type="button"
            >
              총판·수당 정산
            </button>
            <button
              className="cm-btn cm-btn--ghost cm-btn--sm"
              onClick={() => setModal({ kind: "paid", feature: "지회·지사 추가" })}
              type="button"
            >
              지회·지사 추가
            </button>
          </div>
          <div className="cm-tax-row">
            <button
              className="cm-btn cm-btn--primary"
              id="cm-csv-btn"
              onClick={() => setModal({ kind: "csv" })}
              type="button"
            >
              세무사 전달용 CSV
            </button>
            <div className="cm-field">
              <label htmlFor="cm-tax-email">세무사님 이메일 (한 번만 입력하면 저장됩니다)</label>
              <input
                aria-invalid={emailInvalid || undefined}
                aria-describedby="cm-tax-email-hint"
                autoComplete="email"
                className="cm-input"
                id="cm-tax-email"
                inputMode="email"
                onChange={(event) => updateTaxEmail(event.target.value)}
                placeholder="예: tax@example.com"
                ref={emailRef}
                type="email"
                value={taxEmail}
              />
            </div>
            <button
              className="cm-btn cm-btn--ok"
              id="cm-tax-send"
              onClick={handleTaxSend}
              type="button"
            >
              세무사님께 바로 보내기
            </button>
          </div>
          <p className="cm-hint" id="cm-tax-email-hint">
            세무사님 이메일은 이 브라우저에만 저장됩니다. 체험판에서는 실제로 발송하지 않고 발송
            미리보기만 보여 드립니다.
          </p>
        </div>
      </article>

      {/* 안내 창 */}
      {modal ? (
        <div
          className="cm-modal"
          onClick={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <div
            aria-labelledby="cm-modal-title"
            aria-modal="true"
            className="cm-modal__panel"
            ref={panelRef}
            role="dialog"
            tabIndex={-1}
          >
            {modal.kind === "paid" ? (
              <>
                <p className="cm-modal__eyebrow">본사 플랜 기능</p>
                <h3 className="cm-modal__title" id="cm-modal-title">
                  기업·단체 전용 기능입니다
                </h3>
                <p className="cm-modal__text">
                  ‘{modal.feature}’ 기능은 사업자·법인·지회를 운영하는 본사 플랜에서 바로 쓰실 수
                  있어요. 단일 모임·동호회는 지금처럼 무료로 계속 쓰실 수 있습니다.
                </p>
                <div className="cm-modal__actions">
                  <Link
                    className="cm-btn cm-btn--primary"
                    href="/chongmunim/pricing"
                    onClick={() => setModal(null)}
                  >
                    요금 안내 보기 →
                  </Link>
                  <button className="cm-btn cm-btn--ghost" onClick={() => setModal(null)} type="button">
                    닫기
                  </button>
                </div>
              </>
            ) : null}

            {modal.kind === "csv" ? (
              <>
                <p className="cm-modal__eyebrow">본사 플랜 기능</p>
                <h3 className="cm-modal__title" id="cm-modal-title">
                  기업·단체 전용 기능입니다
                </h3>
                <p className="cm-modal__text">
                  세무사 전달용 CSV는 사업자·법인·지회 정산을 위한 본사 플랜 기능입니다. 체험
                  화면에서는 지금 보고 계신 샘플 장부로 엑셀 파일을 바로 내려받아 보실 수 있어요.
                </p>
                <p className="cm-modal__note">
                  내려받는 파일: {csvName} · {csvCount}건 · UTF-8 BOM(엑셀에서 한글 깨짐 없음)
                </p>
                <div className="cm-modal__actions">
                  <button
                    className="cm-btn cm-btn--primary"
                    id="cm-csv-download"
                    onClick={() => {
                      downloadCsv();
                      setModal(null);
                    }}
                    type="button"
                  >
                    체험용 샘플 CSV 내려받기
                  </button>
                  <Link
                    className="cm-btn cm-btn--ghost"
                    href="/chongmunim/pricing"
                    onClick={() => setModal(null)}
                  >
                    요금 안내 보기 →
                  </Link>
                  <button className="cm-btn cm-btn--quiet" onClick={() => setModal(null)} type="button">
                    닫기
                  </button>
                </div>
              </>
            ) : null}

            {modal.kind === "tax" ? (
              <>
                <p className="cm-modal__eyebrow">발송 미리보기</p>
                <h3 className="cm-modal__title" id="cm-modal-title">
                  세무사님께 바로 보내기
                </h3>
                <p className="cm-modal__note">
                  체험판에서는 실제로 발송하지 않습니다. 본사 플랜에서는 이 버튼 한 번으로 CSV
                  파일이 첨부되어 세무사님께 바로 발송됩니다.
                </p>
                <div className="cm-mail">
                  <dl>
                    <div>
                      <dt>받는 사람</dt>
                      <dd>{taxEmail.trim()}</dd>
                    </div>
                    <div>
                      <dt>제목</dt>
                      <dd>
                        [최고예요 총무님] {tenant.name} {scopeName} {LEDGER_MONTH_LABEL} 장부·정산 자료
                      </dd>
                    </div>
                  </dl>
                  <pre className="cm-mail__body">{buildMailBody()}</pre>
                  <span className="cm-mail__attach">
                    📎 {csvName} · {csvCount}건 · UTF-8 BOM
                  </span>
                </div>
                <div className="cm-modal__actions">
                  <button className="cm-btn cm-btn--primary" onClick={downloadCsv} type="button">
                    CSV 먼저 내려받기
                  </button>
                  <Link
                    className="cm-btn cm-btn--ghost"
                    href="/chongmunim/pricing"
                    onClick={() => setModal(null)}
                  >
                    요금 안내 보기 →
                  </Link>
                  <button className="cm-btn cm-btn--quiet" onClick={() => setModal(null)} type="button">
                    닫기
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {toast ? (
        <p className="cm-toast" id="cm-toast" role="status">
          {toast}
        </p>
      ) : null}
    </div>
  );
}
