"use client";

import { useEffect, useState } from "react";

type Message = { id: string; role: "seller" | "buyer"; body: string; createdAt: string };

type ThreadInfo = { id: string; productTitle: string; status?: string };

function storageKey(slug: string) {
  return `bizaito:seller-thread:${slug}`;
}

function timeLabel(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

/**
 * 상품 상세의 1:1 문의 채팅.
 *
 * 대화는 비자이토 안에서만 이뤄지고, 전화번호·카톡 ID·텔레그램·계좌번호는
 * 서버에서 자동 마스킹된다. 스레드 번호는 이 브라우저에만 저장된다.
 */
export function SellerInquiryChat({ productSlug, productTitle }: { productSlug: string; productTitle: string }) {
  const [thread, setThread] = useState<ThreadInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    // 저장된 문의는 브라우저에만 있으므로 마운트 뒤 비동기로 복원한다.
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey(productSlug));
        if (!saved) return;
        const parsed = JSON.parse(saved) as ThreadInfo;
        if (parsed?.id) {
          setThread(parsed);
          void loadMessages(parsed.id);
        }
      } catch {
        // 저장된 문의가 없으면 새 문의 폼을 보여준다.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [productSlug]);

  async function loadMessages(threadId: string) {
    try {
      const response = await fetch(`/api/seller/inquiries?threadId=${encodeURIComponent(threadId)}`);
      const payload = (await response.json()) as { ok?: boolean; messages?: Message[] };
      if (payload.ok && payload.messages) setMessages(payload.messages);
    } catch {
      // 조회 실패는 다음 전송 시 다시 시도한다.
    }
  }

  async function startThread(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      const response = await fetch("/api/seller/inquiries", {
        body: JSON.stringify({ body, buyerEmail: email, buyerName: name, productSlug, productTitle }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        thread?: ThreadInfo;
        notice?: string | null;
        data?: { message?: Message };
      };
      if (!response.ok || !payload.ok || !payload.thread) {
        setError(payload.message ?? "문의를 보내지 못했습니다.");
        return;
      }
      const info = payload.thread;
      setThread(info);
      setBody("");
      setNotice(payload.notice ?? null);
      try {
        window.localStorage.setItem(storageKey(productSlug), JSON.stringify(info));
      } catch {
        // 저장 실패해도 이 화면에서는 이어서 대화할 수 있다.
      }
      void loadMessages(info.id);
    } catch {
      setError("네트워크 오류로 문의를 보내지 못했습니다.");
    } finally {
      setSending(false);
    }
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!thread) return;
    setError(null);
    setSending(true);
    try {
      const response = await fetch(`/api/seller/inquiries/${encodeURIComponent(thread.id)}/messages`, {
        body: JSON.stringify({ body, role: "buyer" }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string; notice?: string | null };
      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "메시지를 보내지 못했습니다.");
        return;
      }
      setBody("");
      setNotice(payload.notice ?? null);
      void loadMessages(thread.id);
    } catch {
      setError("네트워크 오류로 메시지를 보내지 못했습니다.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="inquiry-title" className="mt-12 scroll-mt-24 sm:mt-16" id="inquiry">
      <div className="rounded-[22px] border border-[#e6eaf0] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="inquiry-title">
              판매자에게 문의하기
            </h2>
            <p className="mt-1 text-[12.5px] leading-5 text-[#697386]">
              1:1 내부 채팅입니다. 전화번호·오픈채팅 ID·텔레그램·계좌번호는 자동으로 가려집니다. 답변은 이메일로도 알려 드립니다.
            </p>
          </div>
          <span className="rounded-full bg-[#f4f8ff] px-3 py-1 text-[11px] font-bold text-[#1d4ed8]">비자이토 안에서 해결</span>
        </div>

        {thread ? (
          <div className="mt-4 grid gap-3">
            <div className="max-h-[320px] overflow-y-auto rounded-xl bg-[#f7f9fc] p-3" aria-live="polite">
              {messages.length === 0 ? (
                <p className="py-6 text-center text-[12px] text-[#8290a8]">첫 문의를 불러오는 중입니다…</p>
              ) : (
                <ul className="grid gap-2">
                  {messages.map((message) => (
                    <li
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-6 ${
                        message.role === "buyer" ? "ml-auto bg-[#18243a] text-white" : "bg-white text-[#18243a] shadow-sm"
                      }`}
                      key={message.id}
                    >
                      <p className="whitespace-pre-wrap">{message.body}</p>
                      <p className={`mt-1 text-[10px] ${message.role === "buyer" ? "text-white/60" : "text-[#8290a8]"}`}>
                        {message.role === "buyer" ? "나" : "판매자"} · {timeLabel(message.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <form className="flex gap-2" onSubmit={sendMessage}>
              <input
                aria-label="문의 메시지"
                className="min-h-11 flex-1 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[13.5px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                maxLength={2000}
                onChange={(event) => setBody(event.target.value)}
                placeholder="이어서 물어보세요"
                value={body}
              />
              <button
                className="interactive-button min-h-11 shrink-0 rounded-xl bg-[#FF6F0F] px-4 text-[13px] font-black text-white disabled:opacity-50"
                disabled={sending || body.trim().length === 0}
                type="submit"
              >
                {sending ? "전송 중" : "보내기"}
              </button>
            </form>
          </div>
        ) : (
          <form className="mt-4 grid gap-2.5" onSubmit={startThread}>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                aria-label="이름"
                className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[13.5px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                maxLength={40}
                onChange={(event) => setName(event.target.value)}
                placeholder="이름"
                required
                value={name}
              />
              <input
                aria-label="답변받을 이메일"
                className="min-h-11 rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[13.5px] text-[#18243a] outline-none focus:border-[#FF6F0F]"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="답변받을 이메일"
                required
                type="email"
                value={email}
              />
            </div>
            <textarea
              aria-label="문의 내용"
              className="min-h-[100px] rounded-xl border border-[#d5dce7] bg-white px-3.5 py-3 text-[13.5px] leading-6 text-[#18243a] outline-none focus:border-[#FF6F0F]"
              maxLength={2000}
              onChange={(event) => setBody(event.target.value)}
              placeholder="궁금한 점을 적어 주세요. 구매 전 질문도 환영합니다."
              required
              value={body}
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] leading-4 text-[#8290a8]">문의는 이 브라우저에 저장되어 이어서 볼 수 있습니다.</p>
              <button
                className="interactive-button min-h-11 shrink-0 rounded-xl bg-[#18243a] px-5 text-[13px] font-black text-white hover:bg-[#0f172a] disabled:opacity-50"
                disabled={sending}
                type="submit"
              >
                {sending ? "보내는 중…" : "문의 보내기"}
              </button>
            </div>
          </form>
        )}

        {notice ? <p className="mt-3 rounded-lg bg-[#fff7ef] px-3 py-2 text-[11.5px] leading-5 text-[#8a5a2b]">{notice}</p> : null}
        {error ? (
          <p className="mt-3 rounded-lg bg-[#fef2f2] px-3 py-2 text-[12px] leading-5 text-[#b91c1c]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
