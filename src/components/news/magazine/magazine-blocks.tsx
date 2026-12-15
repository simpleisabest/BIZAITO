import type { MagazineBlock } from "@/lib/news/magazine";

const calloutStyles = {
  note: {
    box: "border-sky-200 bg-sky-50/70",
    label: "text-sky-700",
    title: "text-sky-950",
  },
  tip: {
    box: "border-emerald-200 bg-emerald-50/70",
    label: "text-emerald-700",
    title: "text-emerald-950",
  },
  warning: {
    box: "border-orange-200 bg-orange-50/80",
    label: "text-orange-700",
    title: "text-orange-950",
  },
} as const;

export function MagazineBlocks({ blocks }: { blocks: readonly MagazineBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case "paragraph":
            return (
              <p className="mt-4 text-[16px] leading-8 text-slate-700 first:mt-0" key={key}>
                {block.text}
              </p>
            );
          case "list":
            return block.ordered ? (
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-[16px] leading-8 text-slate-700 marker:font-black marker:text-orange-600" key={key}>
                {block.items.map((item) => (
                  <li className="pl-1" key={item}>
                    {item}
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="mt-4 space-y-3 text-[16px] leading-8 text-slate-700" key={key}>
                {block.items.map((item) => (
                  <li className="relative pl-5" key={item}>
                    <span aria-hidden="true" className="absolute left-0 top-[0.85rem] size-1.5 rounded-full bg-orange-500" />
                    {item}
                  </li>
                ))}
              </ul>
            );
          case "checklist":
            return (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5" key={key}>
                {block.title && (
                  <p className="text-xs font-black tracking-[0.14em] text-slate-500">
                    {block.title}
                  </p>
                )}
                <ul className={`space-y-2.5 ${block.title ? "mt-4" : ""}`}>
                  {block.items.map((item) => (
                    <li className="flex gap-3 text-sm leading-6 text-slate-700" key={item}>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border border-emerald-300 bg-emerald-50 text-[11px] font-black text-emerald-700"
                      >
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "table":
            return (
              <figure className="mt-6" key={key}>
                {block.caption && (
                  <figcaption className="mb-2 text-xs font-bold text-slate-500">
                    {block.caption}
                  </figcaption>
                )}
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50">
                        {block.head.map((cell) => (
                          <th
                            className="border-b border-slate-200 px-4 py-3 text-xs font-black text-slate-600"
                            key={cell}
                            scope="col"
                          >
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rowIndex) => (
                        <tr className={rowIndex % 2 === 1 ? "bg-slate-50/40" : "bg-white"} key={row.join("|")}>
                          {row.map((cell, cellIndex) => (
                            <td
                              className={`border-b border-slate-100 px-4 py-3 align-top leading-6 ${
                                cellIndex === 0 ? "font-bold text-slate-900" : "text-slate-600"
                              }`}
                              key={`${cellIndex}-${cell}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </figure>
            );
          case "image": {
            return (
              <figure
                className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"
                key={key}
              >
                {/* 정적 자산을 그대로 쓰기 위해 img를 사용한다. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={block.alt} className="block w-full" loading="lazy" src={block.src} />
                {block.link ? (
                  <a
                    className="flex items-center gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-3 transition hover:bg-slate-100"
                    href={block.link.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt=""
                      className="h-8 w-8 shrink-0 object-contain"
                      height={32}
                      src={block.link.logoSrc}
                      width={32}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-black text-slate-900">{block.link.label}</span>
                      {block.link.note ? (
                        <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">{block.link.note}</span>
                      ) : null}
                    </span>
                    <span aria-hidden="true" className="ml-auto shrink-0 text-sm font-black text-orange-600">
                      바로가기 →
                    </span>
                  </a>
                ) : null}
                {block.caption || block.credit ? (
                  <figcaption className="border-t border-slate-100 px-4 py-3 text-[12px] leading-5 text-slate-500">
                    {block.caption ? <span className="block">{block.caption}</span> : null}
                    {block.credit ? (
                      <span className="mt-0.5 block text-[11px] text-slate-400">{block.credit}</span>
                    ) : null}
                  </figcaption>
                ) : null}
              </figure>
            );
          }
          case "embed": {
            return (
              <section
                className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
                key={key}
              >
                <p className="text-[10px] font-black tracking-[0.18em] text-orange-600">
                  {block.label ?? "직접 눌러보세요"}
                </p>
                {block.note ? (
                  <p className="mt-2 text-[13px] leading-6 text-slate-600">{block.note}</p>
                ) : null}
                {block.tool ? (
                  <div className="mt-3">
                    <p className="text-sm font-black text-slate-900">{block.tool.title}</p>
                    <iframe
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white"
                      loading="lazy"
                      src={block.tool.src}
                      style={{ height: 520 }}
                      title={block.tool.title}
                    />
                  </div>
                ) : null}
                {block.game ? (
                  <div className="mt-4">
                    <p className="text-sm font-black text-slate-900">{block.game.title}</p>
                    <iframe
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white"
                      loading="lazy"
                      src={block.game.src}
                      style={{ height: 560 }}
                      title={block.game.title}
                    />
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-bold text-slate-800"
                    href="https://neostools.com/ko"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    더 많은 도구 하러 가기
                  </a>
                  <a
                    className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-bold text-slate-800"
                    href="https://challenzia.com"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    더 많은 게임 하러 가기
                  </a>
                </div>
              </section>
            );
          }
          case "callout": {
            const style = calloutStyles[block.tone];
            return (
              <aside className={`mt-5 rounded-2xl border p-5 ${style.box}`} key={key}>
                <p className={`text-[10px] font-black tracking-[0.18em] ${style.label}`}>
                  {block.tone === "warning" ? "주의" : block.tone === "tip" ? "팁" : "확인"}
                </p>
                <p className={`mt-2 text-sm font-black ${style.title}`}>{block.title}</p>
                <p className="mt-2 text-sm leading-7 text-slate-700">{block.text}</p>
              </aside>
            );
          }
        }
      })}
    </>
  );
}
