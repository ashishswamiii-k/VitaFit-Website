# VitaFit 3.0 — Missing Assets, Unverified Details & Pending Business Decisions

Per responsible product communication and transparency requirements, the following items are intentionally left uninvented or flagged for founder resolution:

## 1. Original Visual Assets Integrated vs. Pending
- **Integrated locally in `client/public/images/original/`**:
  - `vitafit-logo.jpg` (Original circular crest logo)
  - `box-from-outside.jpg`, `box-after-opening.jpg`, `item-inside-box.jpg`, `item-inside-box-2.jpg` (Original physical prototype & cotton muslin pouch photographs)
  - `vitafit-shwas-guide.jpg`, `vitafit-aarogya-guide.jpg` (Original ingredient reference sheets)
  - `historical-label-card.pdf`, `certifacte.pdf` (Business Blasters 2023–24 Top-116 Certificate DE/EMC/BB/2023-24/638)
- **Missing / Pending Founder Assets**:
  - Finalized commercial packaging photographs for separate **VitaFit Shwas** and **VitaFit Aarogya** retail boxes (distinct from early prototype photos)
  - Team photographs (if the founders choose to publish them on `/our-story`)
  - Verified transparent-background vector SVG/PNG version of the circular crest logo (currently JPEG)

## 2. Unverified / Pending Business & Regulatory Decisions
- **Active Brand Contact Email & WhatsApp**: The historical prototype card displayed `vvitafit@gmail.com` (and `vitafit0008@gmail.com` inside the box photo). Neither is hardcoded as active until the founder confirms the official customer-facing email and WhatsApp number in `.env` or Admin Settings.
- **Commercial Pricing & Pack Sizes**: 5, 10, 20, and 30 pouch options are configured with `pricePaise = 0` and `isFounderApproved = false` on actual `VitaFit Shwas` and `VitaFit Aarogya` records. Supplier quotes and unit economics must be finalized before enabling prices.
- **Regulatory Classification (India)**: Confirm whether Shwas and Aarogya fall under FSSAI (Food / Proprietary Food / Nutraceutical / Ayurveda Aahara) or AYUSH licensing.
- **Shilajit Safety & Eligibility (Formula 2 — Aarogya)**: Requires dedicated laboratory heavy-metal screening, purification verification, serving limits, and regulatory eligibility confirmation.
- **Plant-Part & Monograph Confirmation**: Confirm exact species and medicinal parts across Dashamoola, Pippali (fruit vs root), Vasa (pregnancy safety warnings), Punarnava, Varun, Gokshura, and Cinnamon (Ceylon vs Cassia coumarin).
- **Extraction & Shelf-Life Validation**: Compare hot-water pouch steeping against boiled Kashayam decoction, certify food-contact cotton muslin, and validate actual shelf life before making any storage duration claims.
