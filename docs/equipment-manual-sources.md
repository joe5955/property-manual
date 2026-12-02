# Equipment manual sources

The November 20 and December 1, 2026 equipment batches contain 14 entries and 21 unique photographs. `client/src/data/equipment-inventory.json` preserves the source filenames, SHA-256 hashes, preparation metadata, managed-storage paths, confirmed identifications, unresolved details, and manual references. The deterministic builder `node scripts/sync-equipment-manual.mjs` updates only the Equipment & Machinery section and the manual's updated date. Re-running it does not add duplicate entries or photographs.

Original photographs are preserved outside the web-project source tree. Web copies retain the full frame, apply EXIF orientation, strip metadata, and have a maximum side of 3000 pixels. No original photograph was reopened with file-viewing tools during this addition. Equipment locations have not been inferred from photo backgrounds, and no map pins or live database records were changed.

## Rhino SE6 rotary mower

[The SE6 listing](https://www.manualslib.com/products/Rhino-Se6-4619110.html) points to a [160-page operator manual viewer](https://www.manualslib.com/manual/18458/Rhino-Fc-0007.html). Although the viewer URL is titled FC-0007, the reproduced cover explicitly identifies **Rhino SE6**, part number **00768614C**, published **May 2005**, effective serial **SE6-33916 through Current** as stated in that edition. This is a readable viewer, not a verified direct PDF link. The estate mower's serial and year remain unknown, so applicability of this revision is not yet established.

A [McConnel-hosted SE 4,5,6 & 7 parts manual](https://my.mcconnel.com/wp-content/uploads/pdf-manuals/pdf-operator-manuals/rotary-mowers-operator-manuals/SE-Mowers-Parts-Manual.pdf) is Publication 422, July 2002, part number 41570.22. Its text includes SE6-specific components and Rhino/SE6 decals. It is a parts reference, not an operator manual; regional and production differences must be checked against the actual unit.

## Big Tex 14LX dump trailer

The [official owner's-manual page](https://bigtextrailers.com/owners-manuals/) links the [Dump Trailer Owner's Manual, revised March 2020](https://bigtextrailers.com/wp-content/uploads/2023/11/Big-Tex-Trailers_Owners-Manual_2020-Dump-Trailers-2.pdf). It is a dump-trailer-family manual, not a verified 14LX-specific edition. Year, VIN and fitted components still require verification.

The property's photographed label values remain **GVWR 14,000 lb** and **net payload 9,860 lb, evenly distributed**. Current catalog payload values must not replace these. Chalk markings are not a VIN and do not establish towing capacity.

## Subaru EA190V pressure-washer engine

The [Subaru EA190V technical-information page](https://subaruequip.ca/products/engines/ea190v-vertical-shaft-overhead-cam-engine/ea190v-technical-information/) lists an owner's manual for the engine, but its listed PDF returned 404 during verification. A [working Industrial Services Company mirror](https://www.ischughes.com/uploads/pdfs/Aerators/XT5/XT-5%20Subaru%20EA175V-EA190V-Owners.pdf) contains the manufacturer-authored EA175V/EA190V Instructions for Use, code 93004-Z020920-00, including electric-start variant documentation. This is a third-party-hosted manufacturer manual, **engine only**, not the pressure-washer or pump manual. The exact engine specification variant remains unknown.

## Morbark Model 2070 chipper

No exact public operator manual was verified in the bounded lookup. The [official manual-request form](https://www.morbark.com/morbark-request-manual/) requires Model number/Name and Serial Number. The [manufacturer's contact page](https://www.morbark.com/contact-us/) provides customer support at 800.255.8839 and inquire@morbark.com. No request has been submitted. The correct historical 2070/E-Z Beever manual must be requested after obtaining the serial; modern Beever 7/7RX or 2070XL manuals are not assumed interchangeable.

## Wood splitter and other unidentified equipment

The yellow hydraulic wood splitter's make, model, splitting force and engine identification remain unknown. Its manual is a priority, but a manufacturer-specific manual has not been attached based on color or assumed tonnage. The machine and engine plates are needed for a reliable match.

The owner-confirmed clay target thrower and walk-behind weed eater retain those corrected identities. The Tecumseh Vector XL/C family label does not identify the whole trimmer or its exact stamped engine model. The roller/aerator and auger/post-hole attachment remain visibly marked as tentative. No operating instructions, invented maintenance intervals, lifting ratings or location guesses have been added.

All external-source verification above was completed December 2, 2026. Manuals are external links unless an inventory reference explicitly records a managed-storage copy. Git backs up the manifest and website source, not the managed-storage object bytes or live database rows.

## Preview compatibility fixes

The generic Section page no longer adds a second Layout inside App's existing Layout. This restores a single sidebar and usable content width for manual sections. Subsection card IDs now back the desktop contents list and search-result hash links, and the equipment category adds a phone-friendly item selector.

The active legacy dev server originally returned HTML for `/manus-storage/public/...`. Its old `storageGet` helper signed the correct object key against an obsolete CloudFront distribution, returning AccessDenied, while the published platform storage route served the same bytes successfully. The narrowly scoped development-only route in `server/publicStorageRoute.ts` redirects public keys to `https://propertyman-qmumftsu.manus.space/manus-storage/public/...`; production continues to use platform-native routing. Private storage is not mounted by this fallback, malformed/traversal keys are rejected, and expiring CDN URLs are not committed. All 21 served JPEGs were checked against their recorded web SHA-256 hashes. A sellable template must replace the property-specific public storage origin with its own project origin.
