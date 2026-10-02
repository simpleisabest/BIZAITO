# INDEX WORLD™ Phase 1 Foundation

## Brand decision

`INDEX WORLD™` is the public global data brand operated by BIZAITO.

```text
INDEX WORLD™
├─ INDEX KOREA
├─ INDEX JAPAN (planned)
├─ INDEX AMERICA (planned)
└─ Future countries
```

This decision does not change BIZAITO's COMPANY BRAIN™, AI COMMAND CENTER™, ACTION AGENT™, or enterprise governance structure. INDEX WORLD is one BIZAITO-operated business under that structure.

## Phase 1 boundary

Phase 1 creates contracts and a fixture-free public shell. It does not ingest official population data, apply database migrations, write to Supabase, insert advertising, require membership, deploy Production, or implement Japan/America.

## Public route contract

- Host: `index.bizaito.com`
- Pattern: `/{locale}/{country}/`
- Active country: `korea`
- Planned registries: `japan`, `america`
- Canonical URLs never contain `ref`, UTM, `share_id`, fragments, or other tracking state.

## Foundation modules

- `src/lib/index-world/locales.ts`: 13-locale registry and number/date/unit localization.
- `src/lib/index-world/countries.ts`: extensible country registry with active/planned states.
- `src/lib/index-world/regions.ts`: four-level hierarchy and name/change history.
- `src/lib/index-world/indicators.ts`: shared indicator domains and validation.
- `src/lib/index-world/observations.ts`: region + indicator + time + value + unit + source + version + quality.
- `src/lib/index-world/provenance.ts`: source organization, dataset, URL, period, publication, ingestion, license, method, version.
- `src/lib/index-world/quality.ts`: quality status and publish guard.
- `src/lib/index-world/connectors.ts`: one connector interface for fixture and official sources.
- `src/lib/index-world/share.ts`: tracking-bearing share URL separated from clean canonical identity.
- `src/lib/index-world/citation.ts`: reproducible citation text contract.
- `src/lib/index-world/seo.ts`: Dataset/Place/Breadcrumb, hreflang, sitemap, robots/indexability, internal links.
- `src/lib/index-world/visualization.ts`: Map, time series, ranking, compare, KPI over the same observation contract.

## Phase 2 gate

No official connector may publish unless its license is identified, validation returns no error, provenance is complete, and quality is publishable. Fixture connectors remain non-publishable by contract.
