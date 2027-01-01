import {
  COMPARE_COLUMNS,
  COMPARE_ROWS,
  SERIES_ITEMS,
  SERIES_GLANCE_SECTION,
  type CmFaq,
  type CompareRow,
} from "./content";

/** 「최고예요 시리즈 — 5가지를 한 번에!」 카드 5장. */
export function SeriesCards() {
  return (
    <ol className="cm-series-grid">
      {SERIES_ITEMS.map((item) => (
        <li className="cm-series-card" id={`cm-series-${item.id}`} key={item.id}>
          <span className="cm-series-card__no">{item.no}</span>
          <h3 className="cm-series-card__name">{item.name}</h3>
          <p className="cm-series-card__line">{item.line}</p>
          <p className="cm-series-card__detail">{item.detail}</p>
        </li>
      ))}
    </ol>
  );
}

/** 「최고예요 시리즈」 한눈에 보기 3장 — 총무님 · CRM · ERP. */
export function SeriesGlanceCards() {
  return (
    <ul className="cm-glance-grid">
      {SERIES_GLANCE_SECTION.items.map((item) => (
        <li className="cm-glance-card" key={item.name}>
          <span aria-hidden="true" className="cm-glance-card__dot" />
          <h3 className="cm-glance-card__name">{item.name}</h3>
          <p className="cm-glance-card__line">{item.line}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * A사 · B사 · C사 · 최고예요 시리즈(BIZAITO) 비교표.
 *  · PC: 넓은 표 / 390px: 줄마다 카드 한 장으로 바뀐다(가로 스크롤 0).
 *  · 경쟁사 실명은 쓰지 않는다.
 */
export function CompareTable({
  caption,
  rows = COMPARE_ROWS,
}: {
  readonly caption: string;
  readonly rows?: readonly CompareRow[];
}) {
  return (
    <div className="cm-compare-wrap">
      <table className="cm-compare">
        <caption className="cm-sr">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">구분</th>
            {COMPARE_COLUMNS.map((column) => (
              <th data-us={column.key === "us" ? "true" : undefined} key={column.key} scope="col">
                {column.label}
                <span>{column.note}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td data-label="A사">{row.a}</td>
              <td data-label="B사">{row.b}</td>
              <td data-label="C사">{row.c}</td>
              <td data-label="최고예요 시리즈" data-us="true">
                {row.us}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 5종 비교 페이지의 넓은 비교표. */
export function SeriesComparisonTable() {
  return (
    <CompareTable caption="A사(동호회 회비 앱), B사(소기업 경리·ERP), C사(영수증 정산 앱)와 최고예요 시리즈(BIZAITO) 비교표" />
  );
}

type FaqProps = {
  readonly items: readonly CmFaq[];
  readonly idPrefix: string;
  readonly headingLevel?: "h2" | "h3";
};

/** 자주 묻는 질문 — 질문형 제목(h3) + 40자 이상 직답. */
export function ChongmunimFaq({ items, idPrefix, headingLevel = "h3" }: FaqProps) {
  const Heading = headingLevel;
  return (
    <div className="cm-faq">
      {items.map((item, index) => (
        <div className="cm-faq__item" key={item.q}>
          <Heading className="cm-faq__q" id={`${idPrefix}-q${index + 1}`}>
            {item.q}
          </Heading>
          <p className="cm-faq__a">{item.a}</p>
        </div>
      ))}
    </div>
  );
}
