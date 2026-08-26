export const dataDiscoveryEventNames = ["data_page_view", "data_product_input_focus", "data_product_input_submit", "data_discovery_click", "data_member_gate_view", "data_signup_click"] as const;
export type DataDiscoveryEventName = (typeof dataDiscoveryEventNames)[number];
