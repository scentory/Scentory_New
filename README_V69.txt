SCENTORY V69 — COMPLETE PRODUCT PROFILE STANDARD
Baseline: V67 + V68 November Stock and Decants

WHAT CHANGED
- Audited all 149 catalogue products for description, tags, and the full product profile.
- Added missing descriptions/tags and normalized the required profile fields.
- Every product page now presents Key notes, Top notes, Heart notes, Base notes, Longevity, Projection, Best wear, and Fragrance comparison.
- Unknown note pyramids are explicitly labelled Not verified / not published; no unsupported note claims were invented.
- Added PRODUCT_SCHEMA_V69.json and validate-products-v69.js to make required fields enforceable for future catalogue additions.

FUTURE PRODUCT REQUIREMENTS
Every new product must include a non-empty customer-facing recommendation/description, one or more tags, all profile fields, and details fields including notes arrays (top/heart/base), key notes, performance, projection, best wear, comparison and sources. If the exact note pyramid is not verified, leave the relevant arrays empty and set an explicit notes.pyramidStatus; the product page will show a clear not-verified label. Run: node validate-products-v69.js perfumes.json

ARCHIVES
- SCENTORY_V69_FULL_MASTER.zip: complete website source, full replacement archive.
- SCENTORY_V69_ONLY_UPDATES_FROM_V66.zip: cumulative changed/new files since V66; apply over V66 or an existing V67 site.
- Update-only package includes DELETE_FILES_V67.txt so the removed V67 assets are also removed when applying from V66.

VALIDATION
See CHANGE_MANIFEST_V69.json for product counts, file lists, and validation results.
No live website was changed by this build.
