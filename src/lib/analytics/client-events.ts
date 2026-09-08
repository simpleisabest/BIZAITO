"use client";

export type ProductEventName =
  | "search_started"
  | "search_submitted"
  | "search_result_clicked"
  | "search_no_result"
  | "search_focus"
  | "search_query"
  | "search_suggestion_click"
  | "search_category_click"
  | "search_result_click"
  | "chatbot_view"
  | "chatbot_click"
  | "signup_modal_view"
  | "signup_click"
  | "chatbot_first_use"
  | "cta_impression"
  | "cta_click"
  | "signup_start"
  | "signup_complete"
  | "help_open"
  | "help_search"
  | "help_article_view"
  | "help_feedback_yes"
  | "help_feedback_no"
  | "help_escalation"
  | "help_to_signup"
  | "help_to_feature";

export function dispatchProductEvent(
  name: ProductEventName,
  detail: Record<string, string | number | boolean> = {},
) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
  void import("@/lib/analytics/tracking-manager").then(({ trackMeasurement }) => trackMeasurement(name, detail));
}
