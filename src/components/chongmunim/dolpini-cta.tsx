import { CM_GROUPROOM_URL } from "./content";
import { ShareLinkButton } from "./share-link-button";

/**
 * 모든 화면(홈 · 체험 대시보드 · 5종 비교 · 가격)에서 돌피니 단체방으로 모으는 안내 상자.
 *  · 홈/시리즈/가격에서 문구·id 가 겹치지 않도록 headingId 를 화면마다 다르게 받는다.
 *  · 새 창으로 열고, 공유 안내는 “정산 링크 1탭 공유” 단추로 함께 둔다.
 */
type Props = {
  readonly headingId: string;
  readonly title?: string;
};

export function DolpiniCta({
  headingId,
  title = "회비 납부 현황·영수증 정산도 단체방에 1탭으로 공유",
}: Props) {
  return (
    <section aria-labelledby={headingId} className="cm-dolpini">
      <p className="cm-dolpini__eyebrow">💬 우리 모임·지회 공지는 돌피니 단체방에서 함께</p>
      <h2 className="cm-dolpini__title" id={headingId}>
        {title}
      </h2>
      <p className="cm-dolpini__desc">
        모임 공지, 회비 납부 현황, 영수증 정산 결과를 돌피니 단체방 한 곳에 모아 둘 수 있습니다. 회원은
        앱을 새로 설치하지 않아도 링크 하나로 확인합니다.
      </p>
      <div className="cm-dolpini__actions">
        <a
          className="cm-btn cm-btn--primary"
          href={CM_GROUPROOM_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          돌피니 단체방 열기 →
        </a>
        <ShareLinkButton />
      </div>
      <p className="cm-dolpini__hint">
        공유 방법: ‘정산 현황 1탭 공유’를 누르면 공유 창이 열리거나 이 화면 링크가 복사됩니다. 돌피니 단체방
        대화창에 붙여 넣으면 회원 모두가 1탭으로 확인합니다.
      </p>
    </section>
  );
}
