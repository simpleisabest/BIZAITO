import type { LegalDocument, LegalSection } from "@/content/legal";

/**
 * 법적 문서 렌더러.
 *
 * `/terms`, `/privacy`, `/legal` 세 화면이 같은 정본(`src/content/legal.ts`)을
 * 같은 모양으로 그리도록 한 곳에 모았다. 문서끼리 문구가 어긋나면 PG 심사에서
 * 바로 지적되므로, 화면별로 따로 쓰지 않는다.
 */

function LegalTable({ table }: { table: NonNullable<LegalSection["table"]> }) {
  const wide = table.head.length > 3;
  return (
    <div className="mt-3 w-full max-w-full overflow-x-auto rounded-xl border border-border">
      <table
        className="w-full border-collapse text-left text-[13px] leading-6"
        style={{ minWidth: wide ? "46rem" : "20rem" }}
      >
        {table.caption ? <caption className="sr-only">{table.caption}</caption> : null}
        <thead>
          <tr className="bg-surface-subtle">
            {table.head.map((cell) => (
              <th className="whitespace-nowrap border-b border-border px-3 py-2.5 font-bold text-foreground" key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr className={rowIndex % 2 === 1 ? "bg-surface-subtle/40" : undefined} key={`${row[0]}-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <td
                  className={`border-b border-border/60 px-3 py-2.5 align-top last:border-b-0 ${
                    cellIndex === 0 ? "font-semibold text-text-secondary" : "text-text-secondary"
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
  );
}

export function LegalSectionBody({ section }: { section: LegalSection }) {
  const ListTag = section.ordered ? "ol" : "ul";
  return (
    <section className="scroll-mt-24 min-w-0" id={section.id}>
      <h2 className="text-[15px] font-bold leading-6 text-foreground sm:text-base">{section.title}</h2>
      {section.paragraphs?.map((paragraph) => (
        <p className="mt-2 text-[13px] leading-6 text-text-secondary sm:text-sm sm:leading-7" key={paragraph}>
          {paragraph}
        </p>
      ))}
      {section.list?.length ? (
        <ListTag className={`mt-2 grid gap-1.5 pl-4 text-[13px] leading-6 text-text-secondary sm:text-sm sm:leading-7 ${section.ordered ? "list-decimal" : "list-disc"}`}>
          {section.list.map((item) => (
            <li className="pl-0.5" key={item}>
              {item}
            </li>
          ))}
        </ListTag>
      ) : null}
      {section.paragraphsAfterList?.map((paragraph) => (
        <p className="mt-2 text-[13px] leading-6 text-text-secondary sm:text-sm sm:leading-7" key={paragraph}>
          {paragraph}
        </p>
      ))}
      {section.table ? (
        <>
          <LegalTable table={section.table} />
          {section.table.head.length > 3 ? (
            <p className="mt-1.5 text-[11px] leading-5 text-text-muted">
              표가 넓어 화면에서는 옆으로 넘겨 전체 항목을 볼 수 있습니다.
            </p>
          ) : null}
        </>
      ) : null}
      {section.note ? (
        <p className="mt-3 rounded-xl border border-border bg-surface-subtle px-3 py-2.5 text-[12px] leading-5 text-text-muted">
          {section.note}
        </p>
      ) : null}
    </section>
  );
}

export function LegalSections({ sections }: { sections: readonly LegalSection[] }) {
  return (
    <div className="grid min-w-0 gap-6">
      {sections.map((section) => (
        <LegalSectionBody key={`${section.id ?? ""}-${section.title}`} section={section} />
      ))}
    </div>
  );
}

export function LegalDocSummary({ document }: { document: LegalDocument }) {
  return (
    <p className="mt-3 max-w-3xl text-[14px] leading-7 text-text-secondary">{document.summary}</p>
  );
}
