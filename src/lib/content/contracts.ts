export const contentActionNames = ["like", "comment", "save", "share", "need", "promote"] as const;
export type ContentActionName = (typeof contentActionNames)[number];

export const contentEventNames = ["view", "like", "comment", "save", "share", "need", "profile_visit", "consult", "lead", "purchase", "refund", "ad_click"] as const;
export type ContentEventName = (typeof contentEventNames)[number];

export type ContentAction = Readonly<{ name: ContentActionName; label: string; authorOnly?: boolean }>;
export type ContentEvent = Readonly<{ contentId: string; eventType: ContentEventName; occurredAt: string; context: Readonly<Record<string, string | number | boolean>> }>;

export function createContentEvent(contentId: string, eventType: ContentEventName, context: Record<string, string | number | boolean> = {}): ContentEvent {
  return { contentId, eventType, occurredAt: new Date().toISOString(), context };
}
