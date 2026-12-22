# Standalone facial services, 2026-12-22

- `milia-comedone-extraction`: 30 minutes, EUR 10 to 20 depending on extent.
- `facial-waxing`: 30 to 45 minutes shown; 45-minute reservation, EUR 10 for one area, EUR 15 for multiple areas. Covers eyebrows and between the eyebrows, upper lip, chin, and for men the outer nose area and beard contours. By prior agreement it can be included in the price of a facial treatment.

Both are separate, bookable facial services in LV/EN/RU and have new studio-style illustrative photographs. Existing services, appointments, quotes and uploads are preserved. The one-time migration adds missing IDs only; later owner edits/deletions remain authoritative. A subsequent one-time waxing release updates only its duration range and localized descriptions, preserving prices, other owner fields and existing appointment durations.

The owner explicitly excluded these new services from the December EUR 10 opening offer. `openingOfferEligible:false` survives admin validation and is used by both displayed prices and server-side quote calculation. Existing services remain eligible by default. The admin service editor exposes this choice. Offer wording now refers to treatments marked in the price list, and range-price notes cover both quantity and treatment areas.

Generated originals and full built-in image prompts are saved in the project parent's `Ģenerētie attēli` folder. Public assets: `public/images/procedure-extraction-v1.webp`, `public/images/procedure-waxing-v1.webp`.
