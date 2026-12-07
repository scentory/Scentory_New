SCENTORY V74 — IMPLEMENTATION PACKAGE
Baseline: SCENTORY_V73_FULL_MASTER.zip
Release date: 7 December 2026

INCLUDED
- Shared cart synchronization: same-tab Compare updates are reflected in the main cart; product pages listen to the same cart event; cross-tab storage changes refresh the cart.
- Coming Soon cards no longer show a derived zero starting price.
- Unified spray guide in product pages and Quick Shop: 3 ML 55–60, 6 ML Premium 100–110, 10 ML 140–150, 15 ML 200–220.
- New Hawas Ice poster asset and updated product image references.
- Eau de Brun by French Avenue added with the supplied prices, note pyramid, poster, and 15 ML marked out of stock.
- New Arrivals is a fixed 11-item rolling carousel. Highest sequence/newest product becomes active centre card; oldest item falls off this carousel only and remains in the main catalogue.
- Temporary Doomsday theme assets apply from 7–30 December 2026 inclusive using Asia/Dhaka date. Theme removes itself at 00:00 Bangladesh time on 31 December 2026.
- Teko display typography and Inter body typography are loaded from Google Fonts; Teko is a licensed style alternative, not the official Avengers logo font.
- Existing premium glassmorphism and gradient treatments are preserved and adapted with restrained emerald, silver and cosmic-red accents.
- Product page profile display is data-driven from the canonical perfumes.json record and uses the 8-field Scentory profile layout.

PRICING / STOCK
The 149 existing V73 product records already match the confirmed November price list and stock-marker semantics documented in V73. They are retained unchanged. Eau de Brun is the new 150th product. Its 15 ML size is marked unavailable because the user marked that size with ❎.

IMPORTANT LIMITATION — AUTOMATIC SOURCE RESEARCH
The supplied V73 website is a static HTML/JavaScript site with no authenticated admin/CMS or server-side research service. V74 makes the perfume profile display data-driven: when verified profile data is added to the canonical catalogue, the product page automatically renders Key notes, Top notes, Heart notes, Base notes, Longevity, Projection, Best wear and Fragrance comparison. It does NOT yet autonomously search the web, authenticate sources, or write new perfume records when an image is uploaded. That part requires a secure backend/admin workflow and source-research integration. NEW_PRODUCT_PROFILE_TEMPLATE_V74.json documents the required record and evidence fields. Do not describe that backend automation as completed.

DEPLOYMENT
- Full master: deploy the contents of the full ZIP to a clean site root.
- Updates-only: overlay the delta ZIP on the exact V73 full master. No files are deleted in this release.
- Do not deploy the delta to an unknown/older version.

VALIDATION
Static checks cover JSON validity, archive integrity, page references, key price/stock data, script syntax and release delta reconstruction. No production deployment or live checkout/order was performed.
