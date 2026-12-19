import type { FaqGroup } from "@/content/types";

/** Native details/summary accordion (DESIGN.md §9.2). Only published, answered items. */
export function FaqList({ groups, showGroupTitles = true }: { groups: FaqGroup[]; showGroupTitles?: boolean }) {
  return (
    <div className="faq">
      {groups.map((g) => (
        <div key={g.id} className="faq__group">
          {showGroupTitles && <h3 className="t-index muted faq__group-title">{g.title}</h3>}
          <div className="rows faq__items">
            {g.items.map((item) => (
              <details key={item.id} className="faq__item">
                <summary className="faq__q">
                  <span className="t-lead">{item.question}</span>
                  <span className="toggle" aria-hidden="true" />
                </summary>
                <div className="faq__a">
                  <p className="measure">{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
