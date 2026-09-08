# BIZAITO 3-COLOR BRAND WORDMARK

## Official token source

The existing central design tokens are the source of truth:

- `BIZ`: `--brand-primary` (`#123a8c`) — Business / Trust
- `AI`: `--brand-secondary` (`#7a42e8`) — AI / Intelligence
- `TO`: `--accent` (`#ff7a18`) — Action / Growth

The semantic aliases `--bizaito-biz`, `--bizaito-ai`, and `--bizaito-to` reference those existing tokens. Pages must not copy the hex values. On dark surfaces, `on-dark` aliases derive accessible lighter colors from the same official tokens with `color-mix`; they do not redefine brand identity.

## Current Master Logo policy

- ONE MASTER LOGO, ONE SOURCE, EVERYWHERE: `/public/bizaito-logo-transparent.png` is the current approved visual source.
- `BizaitoWordmark` is the reusable renderer for Header, shared chrome, major brand statements and Footer identity. Home uses the same asset directly for its priority image.
- Keep ordinary body-copy occurrences of BIZAITO as normal text.
- Do not recreate, recolor, filter or split the Master Logo. Decorative gradients are not part of the shared UI system.

## Accessibility and SEO

The image exposes one accessible name, `BIZAITO`. Surrounding links provide contextual labels such as `BIZAITO 홈`.

## Performance

The component uses the framework image pipeline, an explicit intrinsic ratio and no client JavaScript.
