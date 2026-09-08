# BIZAITO Visual Design Standard

Status: V2 local implementation baseline\
Date: 2026-09-02

## Product hierarchy

1. The member's problem and next action are the hero.
2. BIZAITO is a quiet tool that supports that action.
3. On Home, the approved Master Logo appears once. Global navigation and global search remain available on other routes but do not compete with the Question-First entry.
4. Existing capability, authentication, permission, financial and data boundaries are never implied by visual styling.

## Monochrome-first system

- Use white, neutral-50, neutral-100, neutral-200, neutral-500, neutral-700 and neutral-950 for roughly 90–95% of a screen.
- Preserve the approved Master Logo colors. Do not recolor or recreate it.
- Reserve color for semantic states: verified/success, warning/preview, error, focus accessibility and data charts that need differentiation.
- Default panels use a one-pixel neutral border and no shadow. Floating overlays may use one restrained shadow.
- Avoid decorative gradients, colored glows and multiple competing accent blocks.

## Type and spacing

- Use sentence-case Korean copy, short headings and generous whitespace.
- Main action headings use semibold weight and restrained scale; labels may use compact tracking.
- Touch targets are at least 44 px. Controls must not cause horizontal overflow at 320 px.

## Home contract

- Order: Master Logo → “무엇을 도와드릴까요?” → command input → five adaptive questions → 전체 기능 보기 → quiet guest auth links.
- Do not render the legacy global navigation, duplicate logo, global search, signup hero CTA, modal or marketing explanation in the first screen.
- A valid member session hides guest auth links and exposes only quiet member utilities.

## Preview truthfulness

- `PREVIEW`, `SYNTHETIC`, `COMING SOON`, verification and authority-source labels remain explicit.
- Visual polish must never make simulated data, recommendations, transactions, permissions, advice or outcomes appear real.

## Review checklist

- Member intent is visually first.
- Logo is canonical and not duplicated.
- Neutral palette dominates; remaining color has a stated semantic reason.
- Primary action is obvious without explanatory copy.
- Desktop, tablet, 390 px and 320 px render without overflow.
- Loading, empty, error, focus and disabled states remain distinguishable.
- Route, Auth, RLS, API/RPC, revenue and financial policy behavior is unchanged.
