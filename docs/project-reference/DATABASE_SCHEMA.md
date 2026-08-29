# DATABASE DOMAINS

## Core
users, profiles, roles, badges, user_badges, audit_logs

## Academy
courses, chapters, lessons, enrollments, progress, assignments, submissions, quizzes, certificates, instructors, course_reviews

## PRO
expert_profiles, expert_skills, portfolios, service_products, expert_reviews, expert_verifications

## Network
connections, follows, recommendations, introductions, collaboration_history

## Feed
posts, comments, reactions, saves, reports

## Tools
tools, tool_categories, tool_pricing, tool_features, tool_reviews, tool_comparisons, affiliates

## News
news_sources, news_items, articles, authors, reporters, article_sources, article_relations

## Projects
projects, proposals, quotes, contracts, deliveries, project_reviews

## Companies / Suppliers
companies, company_claims, company_verifications, suppliers, company_products, rfqs

## Products
products, product_categories, specifications, product_suppliers

## DATA Pipeline
data_sources, data_raw_records, data_records

## Ads
advertisers, campaigns, placements, creatives, impressions, clicks

## Payments / Tax
orders, payments, refunds, settlements, commissions, tax_invoices

## Search / Analytics
search_queries, zero_result_queries, click_events, conversions, page_views

## Compliance
consent_logs, admin_logs, moderation_logs, deletion_requests

## Administrator Authorization (ADMIN-00)

- `roles`, `user_roles`: existing assignment model; no existing `admin` is
  automatically promoted to `super_admin`.
- `permissions`, `role_permissions`: extensible role-to-permission mapping.
- `admin_audit_logs`: append-only administrator security evidence. Application
  roles have no direct INSERT, UPDATE, or DELETE privilege.
- `has_admin_permission()`, `get_current_admin_context()`: active-account,
  authenticated server authorization primitives.
- `bootstrap_super_admin()`: service-role-only, explicit UUID, first-assignment
  bootstrap. It is not a client or general role-management API.
