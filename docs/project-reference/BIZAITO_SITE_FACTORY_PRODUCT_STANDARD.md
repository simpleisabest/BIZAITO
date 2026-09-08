# BIZAITO Site Factory Product Standard

Status: **PRODUCT CONCEPT APPROVED**
Architecture: **DESIGN STANDARD**
Implementation: **DEFERRED**
Remote DB: **UNCHANGED**
Production: **UNTOUCHED**

## Product definition

Working product name: **BIZAITO SITE FACTORY**.

It is not an AI-first website design tool. It is an **AI Business Website Builder** that connects a website, landing pages, funnel, lead capture, CRM, Customer 365, sales automation, analytics, and later commerce.

The user begins with business intent, not a blank canvas. For example: “Create a website for an Incheon real-estate office that receives apartment sale and lease consultations.” The system may analyze supplied business information, propose a site architecture, and generate editable pages, copy, visual directions, CTAs, and forms. It must not invent unverified business facts.

## Product outcome and generation flow

The intended creation flow is:

`Business information → business analysis → target customer → website goal → site architecture → page generation → copywriting → visual generation → CTA → lead form → CRM → Customer 365 → funnel → publish → analytics → optimization`

Supported future site types include corporate, business, professional, portfolio, instructor, creator, real-estate, automotive, education, local-business, landing, sales, lead-generation, event, and campaign sites.

## Shared factory architecture

Site Factory, Landing Page Factory, Funnel Factory, Sales Page Factory, Content Factory, Shorts Factory, Music Factory, and PPT Factory should reuse common foundations where they overlap:

- Block engine
- Template engine
- Brand system
- Publishing engine
- Analytics
- Lead capture
- AI/template/asset primitives

They must not create isolated CRM, Customer 365, analytics, or publishing engines for each product.

### Block engine

Reusable blocks include Header, Hero, Problem, Solution, Benefits, Services, Products, Portfolio, Instructor/Profile, Creator/Profile, Gallery, Video, Testimonials, Reviews, Pricing, FAQ, Map, Contact, Lead Form, CTA, Booking, Blog, NEWS, and Footer.

Blocks are reusable components, not one-off page markup. A future builder supports page, section, copy, and image regeneration independently; it does not regenerate an entire site for every edit.

### AI Site Architect and copywriter

The AI Site Architect recommends required pages, order, sections, CTAs, lead forms, and content from the user-provided business goal and audience. The user can edit every recommendation.

The AI Copywriter may draft headlines, subheadlines, USP, service or product copy, FAQ, CTAs, About content, SEO title, and meta description. Generated copy must clearly distinguish supplied facts from proposed language and must not fabricate credentials, inventory, pricing, claims, reviews, locations, or outcomes.

### Brand and visual system

The future Brand Kit supports logo, brand color, font, button style, image style, and tone of voice. It may later connect to verified BIZAITO Profile or Business information, but such linking is not implied by this standard.

AI visuals may support hero, service, background, illustration, and thumbnail use cases alongside user-uploaded assets. Asset ownership, rights, retention, storage, and provider integration require separate approval before implementation.

## Responsive and publishing standard

Every generated page must support Desktop, Tablet, 390 px, and 320 px viewports. Implementation validation must cover overflow, text clipping, navigation, forms, controls, and touch targets.

The future publishing lifecycle is:

`Draft → Preview → Published → Archived`

The publishing design must account for versions and rollback. It does not authorize a publishing schema, hosting configuration, domain operation, or deployment implementation.

Future domain options may include BIZAITO subdomains and custom domains. Both require separate security, ownership-verification, routing, hosting, and Production approval.

## Customer acquisition and data boundaries

The core objective is customer acquisition and relationship management, not page traffic alone.

Typical CTAs include consultation request, quote request, education inquiry, instructor booking, creation request, reservation, resource request, and phone consultation.

The intended relationship path is:

`Traffic → CTA → Lead → consultation → offer → conversion`

Lead form integration follows the existing CRM source of truth and its duplicate Customer/Lead rules:

`Lead form → CRM Customer → Lead → Follow-up`

External visitors must not be created automatically as Customers. Only an approved owning-domain transition can establish a Customer relationship. After a legitimate interaction becomes a Lead or Customer relationship, Customer 365 may provide timeline, follow-up, and Next Best Action views under its existing provenance and owner-scope rules.

Analytics may observe page views, CTA interactions, form interactions, and conversions. Analytics events are never the source of truth for Lead, Customer, Order, Payment, Revenue, or settlement facts.

## Customer 365, funnel, and provenance

Customer 365 remains governed by the Data Taxonomy and Customer 365 Standard:

- CRM Customer and Lead facts remain in their owning domains.
- Lead count is `DERIVED` from CRM facts.
- Timeline facts are `FACT` records from approved domains.
- Next Best Action is `RECOMMENDED`, never a fact.
- Raw event payloads, session payloads, private message bodies, tokens, cookies, authorization data, and unnecessary email or phone fields must not enter Site Factory or Customer 365 responses.

Funnel measurement must preserve the same separation: traffic and interaction evidence can inform analytics, while confirmed CRM and commerce domains determine authoritative business state.

## SEO, GEO, and AEO

Future candidates include page title, metadata, structured content, FAQ, internal linking, and sitemap generation. Outputs must be editable, truthful, and consistent with supplied business facts. Search ranking, indexing, or conversion outcomes must never be promised.

## Agency, workspace, marketplace, and industry direction

Future plans may support one workspace managing multiple sites, including Agency, Center, Creator, or Marketer workflows for client sites. Multi-site, customer delegation, and client isolation require a dedicated tenancy and permission design; this document creates none.

Future template creators may sell site, landing-page, or funnel templates through a Marketplace only after product, policy, rights, payment, and settlement foundations are separately approved.

Possible industry packs include Real Estate, Automotive, Education, Instructor, Creator, Restaurant, Beauty, Small Business, Professional, and Company. A real-estate pack might combine introduction, listings, local information, content, consultation, map, and contact blocks, then direct verified inquiries into the CRM flow.

## Commercial direction

Potential plans are Free, Starter, Pro, Business, and Center/Agency. Pricing, usage limits, AI usage, hosting, storage, custom domain, and API cost commitments are undecided until cost and policy analysis is approved.

The product differentiates through the customer loop:

`Site → traffic → lead → Customer 365 → CRM → sales → commerce → repeat → referral → site/content`

It does not compete primarily on the number of visual-design controls against Wix or Webflow.

## Delivery order and explicit non-goals

The current main track is unchanged:

`DATA ENGINE P2 → Customer 365 Read Model → Customer 365 UI → Customer Journey → Funnel Analytics → Growth Dashboard → Data Agent`

Site Factory is a separate Product Track. This standard authorizes no implementation, remote database migration, table, RLS policy, RPC, Auth change, AI-provider configuration, asset storage, hosting, custom domain, payment, marketplace transaction, or Production change.

Before implementation, each increment must identify its authoritative domain, data provenance, consent/privacy basis, tenancy model, permission boundary, retention/deletion behavior, cost model, and relevant approval gate.
