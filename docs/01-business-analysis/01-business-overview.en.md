# 01 — Business Overview

## Purpose
A public-utilities authority needs a simple web system to **inventory field assets**, record their **geographic location**, and track their **current condition**. Examples of assets: street-light poles, trees, signage boards.

## Business goals
| ID | Goal |
|---|---|
| G-01 | One reliable register of field assets with exact location. |
| G-02 | Avoid registering the same physical asset twice (geographic proximity warning). |
| G-03 | Know the condition of assets at a glance (map colors, dashboard). |
| G-04 | Simple bilingual (AR/EN) experience on desktop and mobile browsers. |
| G-05 | Controlled access: only admins change data. |

## Scope (in)
Login with username/password · admin-managed users · assets CRUD (admin) · categories management (admin) · interactive map (pick location, show all, status colors, details, search/filter, proximity warning) · dashboard (total, by category, by status) · AR/EN · responsive · security & permissions · seed/test data (for demo/testing).

## Out of scope (current version)
SSO (Nafath/AD) · self-registration · status history · deleted-asset management/restore UI · offline work · import/export · extra reports/report export · address/city/region fields · field data-entry role · production environment & official compliance certificates. See `09-future-enhancements`.

## Stakeholders / users
| Role | Description |
|---|---|
| Admin | Manages assets, categories and users; sees all data and indicators. |
| Viewer | Read-only: views and searches assets and browses the map. |
| Client (authority) | Approves each phase (gates). |

## Context
Used inside Saudi Arabia. Initial volume: **50 user accounts and 10,000 assets — a starting size, not a maximum**. Technology and architecture are **not decided** here; they are selected in Phase 3 (Engineering Planning & Technical Specification) with comparison and recommendation. No paid services without prior approval.

## Assumptions
A-01 Users have internet access (no offline). A-02 Assets are physical items with a single point location. A-03 Demo/test environment only. A-04 Items not in the brief/Q&A are Open Items (`08`), not requirements.
