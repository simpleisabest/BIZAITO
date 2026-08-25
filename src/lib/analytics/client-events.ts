"use client";

export type ProductEventName =
  | "search_started"
  | "search_submitted"
  | "search_result_clicked"
  | "search_no_result"
  | "chatbot_view"
  | "chatbot_click"
  | "signup_modal_view"
  | "signup_click"
  | "chatbot_first_use";

export function dispatchProductEvent(
  name: ProductEventName,
  detail: Record<string, string | number | boolean> = {},
) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
