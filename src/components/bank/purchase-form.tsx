"use client";

import { useState } from "react";

import { CopyButton } from "./copy-button";

export type PurchaseOption = {
  id: string;
  name: string;
  priceKrw: number;
  anchor?: string;
  featured?: boolean;
};

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-[#d5dce7] bg-white px-4 py-3.5 text-[17px] text-[#18243a] placeholder:text-[#98a4b8] focus:border-[#315dff] focus:outline-none focus:ring-4 focus:ring-[#315dff]/15";

function won(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

type OrderResponse = {
  ok?: boolean;
  message?: string;
  order?: { orderNo: string; name: string; packTitle: string; amountKrw: number };
  transfer?: { bank: string; accountNumber: string; holder: string };
  contactEmail?: string;
  memo?: string;
};

/**
 * 유료 팩 구매 신청(무통장 입금).
 *
 * 신청이 저장되면 주문번호와 금액, 계좌를 보여 준다. 입금 후 그 내용을
 * 이메일로 보내면 운영자가 확인하고 전용 코드를 발급한다.
 */
export function BankPurchaseForm({
  options,
  defaultPackId,
  contactEmail,
}: {
  options: PurchaseOption[];
  defaultPackId: string;
  contactEmail: string;
}) {
  const [packId, setPackId] = useState(defaultPackId);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [memo, setMemo] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderResponse["order"] | null>(null);
  const [transfer, setTransfer] = useState<OrderResponse["transfer"] | null>(null);
  const [mailText, setMailText] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!privacy) {
      setError("개인정보 수집·이용에 동의해 주세요.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/bank/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId,
          name: name.trim(),
          email: email.trim(),
          phone,
          memo: memo.trim(),
          privacyConsent: privacy,
          marketingConsent: marketing,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as OrderResponse;
      if (!response.ok || !data.ok || !data.order) {
        setError(data.message || "신청을 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
        return;
      }
      setOrder(data.order);
      setTransfer(data.transfer ?? null);
      setMailText(
        data.memo
          ? `${data.memo} ${won(data.order.amountKrw)} 입금했습니다`
          : `${data.order.orderNo} 입금했습니다`,
      );
    } catch {
      setError("인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  if (order && transfer) {
    const mailSubject = encodeURIComponent(`[비자이토] 입금 확인 ${order.orderNo}`);
    const mailBody = encodeURIComponent(mailText);
    return (
      <div aria-live="polite" className="rounded-3xl border border-[#c7d7ff] bg-[#f5f8ff] p-6 sm:p-7">
        <p className="text-[13px] font-black tracking-[0.16em] text-[#315dff]">신청 접수 완료</p>
        <h3 className="mt-2 break-keep text-[22px] font-black leading-8 text-[#123a8c]">
          아래 계좌로 입금하고 확인 메일 한 통만 보내 주세요
        </h3>

        <dl className="mt-4 grid gap-2 rounded-2xl bg-white p-4 text-[15px] sm:grid-cols-[auto_1fr] sm:gap-x-4">
          <dt className="font-bold text-[#697386]">주문번호</dt>
          <dd className="font-mono text-[17px] font-black text-[#18243a]">{order.orderNo}</dd>
          <dt className="font-bold text-[#697386]">팩</dt>
          <dd className="font-semibold text-[#18243a]">{order.packTitle}</dd>
          <dt className="font-bold text-[#697386]">입금 금액</dt>
          <dd className="text-[20px] font-black text-[#123a8c]">{won(order.amountKrw)}</dd>
        </dl>

        <div className="mt-3 rounded-2xl border border-[#123a8c]/20 bg-white p-4">
          <p className="text-xs font-bold text-[#697386]">입금 계좌</p>
          <p className="mt-1 text-[17px] font-black text-[#18243a]">
            {transfer.bank} {transfer.accountNumber}
          </p>
          <p className="text-[15px] text-[#334155]">예금주 {transfer.holder}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton label="계좌번호 복사" text={transfer.accountNumber} />
            <CopyButton label="입금자명·주문번호 복사" text={`${order.orderNo} ${order.name}`} />
          </div>
        </div>

        <div className="mt-3 rounded-2xl bg-white p-4">
          <p className="text-[15px] font-bold text-[#18243a]">입금 후 이메일</p>
          <p className="mt-1 break-keep text-[15px] leading-7 text-[#334155]">
            {contactEmail} 으로 주문번호와 입금자명을 보내 주세요. 확인되는 대로 전용 Access Key를 이메일로 보내 드립니다.
          </p>
          <a
            className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full bg-[#123a8c] px-5 text-[15px] font-black text-white hover:bg-[#0e2f73]"
            href={`mailto:${contactEmail}?subject=${mailSubject}&body=${mailBody}`}
          >
            메일 앱으로 보내기
          </a>
          <div className="mt-3">
            <CopyButton label="메일 내용 복사" text={mailText} />
          </div>
        </div>

        <p className="mt-4 break-keep text-[14px] leading-7 text-[#334155]">
          입금 확인은 보통 영업일 기준 1~2시간 안에 처리됩니다. 코드를 받으면 위쪽의 코드로 입장하기에서 복사해 붙여넣으세요.
        </p>
      </div>
    );
  }

  return (
    <form className="mt-5 space-y-4" noValidate onSubmit={handleSubmit}>
      <fieldset>
        <legend className="text-[15px] font-bold text-[#18243a]">구매할 팩</legend>
        <div className="mt-2 space-y-2">
          {options.map((option) => {
            const selected = option.id === packId;
            return (
              <label
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition ${
                  selected ? "border-[#315dff] bg-[#f5f8ff] ring-2 ring-[#315dff]/20" : "border-[#d5dce7] bg-white hover:border-[#98a4b8]"
                }`}
                key={option.id}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <input
                    checked={selected}
                    className="size-5 shrink-0 accent-[#315dff]"
                    name="bank-pack"
                    onChange={() => setPackId(option.id)}
                    type="radio"
                    value={option.id}
                  />
                  <span className="min-w-0">
                    <span className="block break-keep text-[16px] font-bold text-[#18243a]">{option.name}</span>
                    {option.anchor ? <span className="block text-xs text-[#697386]">{option.anchor}</span> : null}
                  </span>
                </span>
                <span className="shrink-0 text-[16px] font-black text-[#123a8c]">{won(option.priceKrw)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="buy-name">
          입금자 이름
        </label>
        <input
          autoComplete="name"
          className={inputClass}
          id="buy-name"
          onChange={(event) => setName(event.target.value)}
          placeholder="홍길동"
          required
          value={name}
        />
      </div>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="buy-email">
          이메일
        </label>
        <input
          autoComplete="email"
          className={inputClass}
          id="buy-email"
          inputMode="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          required
          type="email"
          value={email}
        />
      </div>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="buy-phone">
          연락처
        </label>
        <input
          autoComplete="tel"
          className={inputClass}
          id="buy-phone"
          inputMode="tel"
          onChange={(event) => setPhone(event.target.value)}
          placeholder="010-0000-0000"
          required
          type="tel"
          value={phone}
        />
        <p className="mt-1.5 text-xs text-[#8290a8]">입금 확인과 코드 발송에만 씁니다.</p>
      </div>

      <div>
        <label className="text-[15px] font-bold text-[#18243a]" htmlFor="buy-memo">
          요청 사항 (선택)
        </label>
        <input
          className={inputClass}
          id="buy-memo"
          maxLength={200}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="예: 세금계산서 필요"
          value={memo}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#f7f9fc] p-3.5 text-[14px] leading-6 text-[#334155]">
        <input
          checked={privacy}
          className="mt-1 size-5 shrink-0 accent-[#123a8c]"
          onChange={(event) => setPrivacy(event.target.checked)}
          type="checkbox"
        />
        <span>
          <strong className="font-bold">[필수]</strong> 개인정보 수집·이용에 동의합니다.
        </span>
      </label>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#f7f9fc] p-3.5 text-[14px] leading-6 text-[#334155]">
        <input
          checked={marketing}
          className="mt-1 size-5 shrink-0 accent-[#123a8c]"
          onChange={(event) => setMarketing(event.target.checked)}
          type="checkbox"
        />
        <span>
          <strong className="font-bold">[선택]</strong> 새 프롬프트와 할인 소식을 받습니다.
        </span>
      </label>

      {error ? (
        <p aria-live="polite" className="rounded-2xl bg-[#fef2f2] px-4 py-3 text-[14px] font-semibold text-[#b91c1c]">
          {error}
        </p>
      ) : null}

      <button
        className="flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#123a8c_0%,#315dff_100%)] px-6 text-[18px] font-black text-white shadow-[0_12px_28px_rgba(18,58,140,0.28)] transition hover:brightness-105 disabled:opacity-60"
        disabled={busy}
        type="submit"
      >
        {busy ? "신청을 저장하는 중입니다..." : "입금 안내 받기"}
      </button>

      <p className="text-center text-xs leading-5 text-[#8290a8]">
        카드 결제(포트원)는 준비 중입니다. 지금은 무통장 입금으로만 받습니다.
      </p>
    </form>
  );
}
