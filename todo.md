# Property Manual Todo List

## Camp Kitchen
- [ ] **Rinnai Water Heater:** Document Serial Number
- [ ] **Rinnai Water Heater:** Document Installation Date / Age

## Farm House
- [ ] **Exterior:** Photo of the Farm House
- [ ] **Electrical:** Photo of the Farm House Panel
- [ ] **Water:** Photo of the Farm House Shutoff Valve

## Main House
- [ ] **Exterior:** Photo of the Main House
- [ ] **Electrical:** Photo of the Main House Panel
- [ ] **Water:** Photo of the Main House Shutoff Valve

## Features
- [x] **Maintenance Log:** Equipment Maintenance page and per-equipment histories reuse Work History records; owner/admin entry with duplicate-retry protection (December 5, 2026)
- [x] **Equipment Item Integration:** Link completed work to larger machines/attachments by stable equipment ID and show history below each equipment's photos/manuals
- [ ] **Appliance Item Integration:** Extend linked histories to individual building appliances (e.g., Rinnai Water Heater); not included in the equipment rollout
- [ ] **Tractor identification:** Confirm which tractor, make/model and distinguishing name; provisional entry has no fabricated photographs or service
- [ ] **Task linkage:** If wanted, link planned Property Tasks to equipment; completion currently does not silently create a maintenance record
- [ ] **Website-entered maintenance backup:** Reconcile direct website entries into the Git-tracked recovery manifest when backing up live data; GitHub source pushes alone do not back up new DB rows

## Fieldy Field-Work Workflow
- [x] Document a practical Fieldy phone-capture, review, and private handoff routine with a property summary template
- [x] Add an owner-only Property Tasks page for location, status, suggestions, explicit work-time entries, and completion; validate migration, automated tests, build, and mobile/desktop layout screenshots
- [ ] Perform a signed-in owner browser click-through for add task, time entry, completion/reopen, and mobile controls; the isolated browser did not complete Manus OAuth
- [ ] Repair Fieldy-to-Manus authorization (`invalid_scope: cannot request scope admin`) or use an owner-authorized API-key connector before claiming direct synchronization
- [ ] After direct access is authorized, design a deduplicated, owner-reviewed Fieldy import; never infer labor hours from recording length or auto-complete a task

## Bugs
- [x] **Navigation Issue:** Only Main House shows under Buildings and Structures - need to display all buildings
- [x] **Photo Review Page:** Images not displaying - only empty spaces showing

## New Features
- [x] **Workflow Guide Page:** Create a dedicated page for photo upload procedures and best practices
- [x] **Photo Upload Form:** Create form for pasting batch photo descriptions
- [x] **Google Keep Guide:** Add Google Keep integration instructions to workflow page
- [x] **Missing Photos:** Photos 27, 28, 29, 30, 32, 33, 35, 36, 37, 38, 39, 40, 41 not displaying (13 photos) - Fixed by re-uploading with fresh CDN URLs

## Current Task
- [x] **Integrate 56 New Photos:** Add photos from PDF upload to appropriate manual sections (Main House, Farm House, Beach House, Chalet, Camp Kitchen, Madrona House, Boat House, Picnic Shelter, Well Systems, Irrigation, Utility Buildings, Water Storage)

## Bugs to Fix
- [x] **HTML Nesting Error:** Fix invalid nesting where <p> contains <div> in Section page markdown rendering

## Content Corrections
- [x] **Farm House:** Remove Main House disconnect/water heater photo (incorrectly categorized)
- [x] **Beach House:** Move water heater photo to Camp Kitchen (incorrectly categorized)
- [x] **Beach House:** Fix Water Systems Photos section - only showing 1 of 5 photos

## Missing Photos Issues
- [ ] **The Chalet:** Propane stove and appliance photos from first batch not showing in section

## Documentation & Archive
- [x] **GitHub Archive:** Create new GitHub repository to archive task thread and documentation
- [x] **Dashboard:** Add "Last Updated" date showing when any content was last modified
- [x] **Home Page:** Move last updated date above greeting, format as "Version MM/DD/YYYY"
- [x] **Workflow Guide Section:** Add new section to manual with user instructions (photo upload, content updates, procedures)
- [x] **Main House:** Add washer/dryer photos and specifications to appliances section
- [ ] **Water Shutoff Access:** Replace wooden plank cover with proper access lid/cover
- [x] **Automatic Date Display:** Make "Last Updated" date show today's date automatically instead of manual JSON updates
- [x] **Main House Photos:** Move irrigation system photos (panel, controller, map) to bottom of photo gallery in sequential order
- [x] **Main House Structure:** Move "Valve Boxes & Shutoffs" subsection from Appliances to Water Systems section
- [x] **Boat House:** Add comprehensive electrical system documentation (main interior panel, Main House dock panel, boat house dock panel, ramp panel with outlets)
- [x] **Navigation Structure:** Reorganize sections - Emergency and Workflow Guide under dashboard, reorder properties: Main House, Chalet, Camp Kitchen, Picnic Shelter, Beach House, Farm House, Caretaker's House, Madrona House, Boat House, then remaining sections
- [x] **Main House:** Reorder subsections to place Appliances above Irrigation System
- [x] **Main House:** Delete "Water Systems Photos" subsection (contains duplicate photos)
- [x] **Home Page:** Fix React DOM nesting error - <p> cannot contain nested <div>
- [x] **Home Page:** Upload estate photo to CDN and update hero section background image
- [x] **Home Page:** Redesign hero section to show estate photo as prominent header image above greeting
- [x] **Home Page:** Make hero section full-width for more dramatic visual impact

## Beach House Photo Integration
- [x] **Find New Beach House Photos:** Check Photo Review for newly uploaded Beach House photos (uploaded ~10 min ago)
- [x] **Integrate Beach House Photos:** Add new photos to Beach House section in manual-data.json
- [x] **Upload Beach House Photos:** Uploaded 14 photos to CDN (appliances: 8, laundry: 4, water heater: 2)
- [x] **Add Laundry Subsection:** Created new Laundry subsection with Maytag washer and dryer photos

## Photo Display Bug Fix
- [x] **Investigate Photo Display Issue:** Debug why photos added to manual-data.json don't display on website
- [x] **Fix Photo Rendering:** Ensure photos render correctly in Section.tsx component
- [x] **Document Root Cause:** Create permanent solution to prevent recurring photo display issues

**ROOT CAUSE:** Section.tsx was missing code to render subsection.images[] array
**FIX:** Added image rendering logic after subsection content (lines 183-203 in Section.tsx)
**RESULT:** All subsection photos now display correctly in 2-column grid with captions

## GitHub Content Integration
- [x] **Fresh Clone Repository:** Clone joe5955/property-manual repository to get latest content
- [x] **Discover All Photos:** Find all building photos in the repository (Main House, Farm House, Madrona, etc.)
- [x] **Upload Photos to CDN:** Use manus-upload-file to upload all photos and get CDN URLs (118 photos uploaded)
- [x] **Integrate Content:** Add photos and any new content to manual-data.json (118 photos across 9 buildings)
- [x] **Verify Display:** Check that all photos display correctly on the website (verified Caretaker House & Farm House - all photos rendering correctly)

## Camp Kitchen Photos Missing
- [x] **Check GitHub Repository:** Find all Camp Kitchen photos in the repository (found 14 photos in Photo Review)
- [x] **Upload Missing Photos:** Upload Camp Kitchen photos to CDN (already uploaded via Photo Upload Form)
- [x] **Integrate Photos:** Add photos to Camp Kitchen section in manual-data.json (added to images[] arrays)
- [x] **Verify Display:** Check that Camp Kitchen photos display correctly (all 14 photos rendering in 4 subsections)

## Camp Kitchen Content Cleanup - COMPLETED
- [x] **Identified Issue:** Found duplicate photos - inline images in content AND images[] array
- [x] **Removed Duplicates:** Removed inline images from Appliances content field
- [x] **Verified Clean Display:** Camp Kitchen now displays cleanly with photos only in dedicated Photos sections

## Photo Overlay Issue - ROOT CAUSE INVESTIGATION
- [ ] **Fresh Clone GitHub:** Clone joe5955/property-manual repository to inspect source photos
- [ ] **Identify Composite Photos:** Find which photos have text overlays baked into the image files
- [ ] **Replace with Clean Photos:** Upload clean versions without text overlays
- [ ] **Document Workflow:** Create guidelines to prevent composite photos from being uploaded in the future

## Remove Photo Upload Form - GitHub Only Workflow
- [x] **Remove Photo Upload Form Link:** Delete from sidebar navigation in Layout.tsx
- [x] **Remove Photo Review Link:** Removed from sidebar navigation in Layout.tsx
- [x] **Remove Photo Upload Form Page:** Delete PhotoUploadForm.tsx and route from App.tsx
- [x] **Remove Photo Review Page:** Delete PhotoReview.tsx and route from App.tsx (no longer needed with GitHub workflow)
- [x] **Get GitHub Photos:** Fresh clone and upload all photos from GitHub repository to CDN (133 photos uploaded)
- [x] **Replace Photo URLs:** Update all manual-data.json photo URLs to use GitHub-sourced clean photos (71 photos updated across 10 buildings)
- [x] **Document Workflow:** Create PHOTO_WORKFLOW.md documenting GitHub-only process

## Picnic Shelter Photos Missing
- [ ] **Check GitHub Repository:** Verify if Picnic Shelter photos exist in GitHub repository
- [ ] **Upload Photos:** If photos exist, upload to CDN
- [ ] **Integrate Photos:** Add photos to Picnic Shelter section in manual-data.json
- [ ] **Verify Display:** Check that Picnic Shelter photos display correctly

## Layout Width Adjustment
- [x] **Increase Main Content Width:** Make center content area approximately twice as wide on laptop screens (max-w-5xl → max-w-7xl)
- [x] **Adjust Sidebar Width:** Make sidebar narrower to accommodate wider content area (w-72 → w-64 on desktop)
- [x] **Test Responsive Layout:** Verify layout works on different screen sizes (mobile keeps w-72, desktop uses w-64)

## Boat House Photos
- [ ] **Check GitHub Repository:** Look for Boat House photos in GitHub repository
- [ ] **Upload Photos:** If photos exist, upload to CDN
- [ ] **Integrate Photos:** Add photos to Boat House section in manual-data.json
- [ ] **Verify Display:** Check that Boat House photos display correctly

## Camp Kitchen GitHub Photos Integration
- [x] **Fresh Clone:** Clone latest GitHub repository to get new Camp Kitchen photos
- [x] **Verify Photos Exist:** Confirm Camp Kitchen photos are in repository (25 photos found in 3 subdirectories)
- [x] **Upload to CDN:** Upload all Camp Kitchen photos to CDN (25 photos: 6 appliances, 5 structure, 14 utilities)
- [x] **Replace URLs:** Update manual-data.json with new CDN URLs (25 photos mapped to subsections)
- [x] **Verify Clean Display:** Confirm photos display without text overlays ✓ SUCCESS - all photos clean!

- [x] **Reorganize Appliance Photos:** Display photos under each corresponding appliance instead of grouped at bottom

- [x] **Reorganize Generator System Photos:** Display photos under each corresponding component instead of grouped at bottom

- [x] **Move Picnic Shelter Photo:** Move Picnic Shelter photo from Camp Kitchen section to Picnic Shelter section

- [x] **Reorganize Central Utilities Photos:** Display photos under each corresponding utility component instead of grouped at bottom

- [x] **Reorganize Central Utilities Photos:** Place each component's photo directly under its description instead of grouped at bottom

- [x] **Remove Electrical Panel from Water Heater Section:** Removed misplaced electrical panel photo from Water Heater section (was incorrectly labeled as water heater)

- [x] **Fix Appliances Section Duplication:** Remove duplicate appliance listings and embed photos directly under each appliance description

- [x] **Fix Beach House Appliances Duplication:** Remove duplicate appliance table and embed photos directly under each appliance description

- [x] **Move Washer/Dryer Photos to Appliances:** Move washer and dryer photos from Laundry section to Appliances section under respective descriptions, then eliminate Laundry section

- [x] **Fix Beach House Water Heater Duplication:** Remove duplicate URGENT warning content from Water Heater section

- [x] **Eliminate All Duplicate Content:** Systematically audit and remove duplicate photos, text, and subsections across all building sections in the manual

- [x] **Eliminate Duplicate Photo Subsections:** Fixed duplicate subsection IDs causing Water Systems Photos to appear multiple times

- [x] **Reorganize Chalet Photos:** Place photos next to their corresponding descriptions (same pattern as Camp Kitchen/Beach House)
- [ ] **Reorganize Farm House Photos:** Place photos next to their corresponding descriptions (same pattern as Camp Kitchen/Beach House)
- [ ] **Move Main House Dock Panel Photo:** Move dock panel photo from Boat House section to Main House section (property has two separate docks)
- [ ] **Investigate White Genset:** Check for photos and information about white generator unit

- [x] **Fix HTML Nesting Error:** Fix invalid <p> containing <div> error on Main House section page (RESOLVED - added custom img component to Streamdown)

## Manufacturer Manual Links
- [x] **Search for Manufacturer Manuals:** Find online PDF manuals for all appliances and equipment
- [x] **Add Manual Links to Data:** Add manufacturer manual URLs to manual-data.json for each appliance
- [x] **Display Manual Links:** Manual links render inline via Streamdown markdown (no Section.tsx changes needed)
- [x] **Verify All Links:** Verified all manual links display correctly on Main House page
- [x] Reduce image display size to 50% on all section pages
- [x] Remove all manual/owner's manual photos from all sections (will be replaced by links)
- [x] Match section page content width to the wider layout used on the home/dashboard page
- [x] Restore missing Appliances subsection in Chalet section (appliances still need kitchenette photos)
- [ ] Integrate 7 property map PDFs (SCpg1-SCpg7) from Google Drive into the website (on hold)
- [ ] Upload 7 property map sheet images to CDN
- [ ] Build interactive site plan viewer with clickable location markers
- [ ] Add database schema for map markers (location, title, photos, notes)
- [ ] Implement photo popup with QR code generation for each marker
- [ ] Embed relevant map sheets in building/utility sections
- [x] Fill in Chalet Systems section: electrical panel in bathroom, baseboard heating, water heater in crawlspace
- [ ] Add crawlspace photo for Chalet water heater (photo missing - needs to be taken and uploaded)
- [ ] Add Chalet appliances photos: Whirlpool refrigerator and propane stove (not yet in GitHub)
- [x] Fill in Chalet Electrical Panel location (bathroom)
- [ ] Fill in Chalet Propane Stove label/model info
- [x] Find and add manufacturer manual URLs for all appliances (KitchenAid KBLS33MIXD1, GE Monogram range, Bosch dishwasher, Maytag washer/dryer, Bradford White water heaters, Rinnai water heaters, Vermont Castings gas stove, etc.)
- [x] Update Section.tsx to display "View Manual" buttons next to each appliance entry (inline via markdown)
- [x] Push full website codebase to GitHub (manual-data.json pushed to joe5955/property-manual)
- [x] Move all property addresses to appear directly under each section headline

## Interactive Site Plan Viewer
- [x] Upload all 7 site plan PDFs as high-res PNG images to CDN
- [x] Build interactive map viewer page with sheet navigation (A-1.0 through A-7.0)
- [x] Add utility layer toggle buttons (Electrical, Water, Irrigation, Gas, Lighting, Septic)
- [x] Add clickable location pins with photo popup system
- [x] Add quick photo/note previews on pin hover or keyboard focus while retaining tap/click for full details (October 6, 2026)
- [x] Build printable field sheet with QR codes for each pin location
- [x] Wire Interactive Map nav link to new viewer page

## Field Photo Reminders
- [ ] Take photos of finished product — south of Lower Shop (eastern excavation) after backfill/repair
- [ ] Take photos of finished product — south of Lower Shop (western excavation) after backfill/repair
- [ ] Take photos of finished product — west of pump house after backfill/repair
- [ ] Take additional interior photos of the Madrona House, including each room and important equipment or utility areas

## Pin Form Photo Upload Fix
- [x] Add direct file upload button to Add/Edit Pin form (upload photos to S3, get CDN URL automatically)
- [x] Add a tRPC upload endpoint that accepts a base64 image and returns a CDN URL
- [x] Replace manual URL textarea with a photo picker that shows thumbnails of uploaded photos

## Property Maintenance Checklist
- [ ] **Monthly:** Test all GFCI outlets (dock, waterfront, outdoor)
- [ ] **Monthly:** Inspect boat ramp panel for rust/moisture progression
- [ ] **Monthly:** Check water tank levels, pressure, and visible leaks at shutoff valves
- [ ] **Quarterly:** Replace furnace filters — Side Entry furnace (Thermo Pride SSO-100)
- [ ] **Quarterly:** Replace furnace filters — Basement furnace (Thermo Pride, bedroom zone)
- [ ] **Quarterly:** Test pressure relief valves on all water heaters (Main House x2, Camp Kitchen Rinnai, Beach House)
- [ ] **Quarterly:** Inspect all waterfront electrical connections for corrosion
- [ ] **Semi-Annual:** Generator (Dayton Diesel) — oil change, fuel system check, test run under load
- [ ] **Semi-Annual:** Irrigation system — test all zones, inspect heads; winterize in fall, restart in spring
- [ ] **Semi-Annual:** Inspect dock planks, hardware, and boat winch cables
- [ ] **Annual:** Drain and flush both Bradford White water heaters (Side Entry ERE350S6 serial ZC51064910; Basement ERE250T6 serial BB54805614)
- [ ] **Annual:** Inspect anode rods on both Bradford White water heaters
- [ ] **Annual:** Professional furnace service — both Thermo Pride units before heating season
- [ ] **Annual:** Replace thermostat batteries — Living Room and Bedroom Honeywell thermostats
- [ ] **Annual:** Professional inspection of all four electrical panels (Pushmatic x2 Side Entry, Pushmatic x2 Basement)
- [ ] **Annual:** Well water quality test and pump/pressure tank inspection
- [ ] **Annual:** Clean refrigerator coils, inspect dishwasher filter/spray arms, check all appliances
- [ ] **Annual:** Inspect all building roofs, clean gutters, check foundations and crawlspaces
- [ ] **Deferred:** Replace wooden plank cover over water shutoff access with proper lid
- [ ] **Deferred:** Evaluate and replace boat ramp panel (heavy rust/weathering)
- [ ] **Deferred:** Replace obsolete Pushmatic panels in Main House (Side Entry and Basement)
- [ ] **Deferred:** Document Rinnai water heater serial number and installation date (Camp Kitchen)

## Future: Property Manual Skill
- [ ] **Create property manual skill** — once workflows are settled (excavation pin library complete, photo workflow stable, GitHub sync routine established). Skill should cover: adding a new building section, adding excavation pins with field photos, generating/printing field sheets, and the GitHub content backup workflow. Useful for handing maintenance to Joseph/Lilliana or replicating the manual for another property.

## Map Route / Polyline Feature
- [x] Add map_routes table (id, sheetId, title, category, color, notes, photos, points JSON, createdAt, updatedAt)
- [x] Add tRPC procedures: routes.list, routes.create, routes.update, routes.delete
- [x] Add draw-route mode to map UI (click to add points, double-click to finish)
- [x] Render saved routes as colored polylines with labels on the map
- [x] Route detail popup with title, notes, photos (same style as pin popup)
- [x] Place fiber optic route across relevant sheets with 13 installation photos
- [x] Place fiber optic endpoint pins at entrance and main house on Sheet A-1.0
- [x] Relocate the A-1.0 Main House fiber termination pin from the water to the owner-marked position south of the house (October 6, 2026); verify all 27 saved pins remain
- [x] Add two owner-annotated west-side Pump House piping photos at the owner's X on A-5.0, new pin 210002 (October 28, 2026); correct the initial A-7.0 assignment, retain the original A-7.0 pin/photo and all 27 existing pins (28 total), verify the published gallery, and track the final location in GitHub

## Water Tank Valve Pin Photos
- [x] Upload 5 water tank valve excavation photos (Oct 2022) to CDN
- [x] Attach all 5 photos to existing "100k Water Tank Valves" pin on Sheet 5 (A-5.0)

## OPALCO Power Line Route
- [x] Upload OPALCO power map PDF to CDN
- [x] Insert OPALCO underground power line as yellow route on A-1.0 (Property Overview) tracing Bear Cove Rd

## Home Page Quick-Access Cards
- [x] Replace "Land Management / Farm House" card with "Interactive Map" card linking to /map

## Resume From GitHub Session
- [x] Sync latest GitHub code into the active Manus web project
- [x] Remove obsolete Photo Upload and Photo Review routes/pages now that workflow is GitHub-only
- [x] Validate app health, tests, and save a checkpoint

## Interactive Map Pin Bug
- [x] **Interactive Map:** Restore missing pins so saved/default map locations display on the site plan viewer
- [x] **Interactive Map:** Verify pin data loading path and render path with focused tests or validation

## GitHub Full-Site Sync
- [x] **GitHub:** Verify whether the whole site codebase has been pushed to joe5955/property-manual
- [x] **GitHub:** Push the complete current site state to joe5955/property-manual if it is not already synced
- [x] **GitHub:** Confirm the pushed commit hash and report the repository sync result

## Appliance Manual Link Regression
- [x] **Appliance Manuals:** Investigate why manual links no longer appear next to appliance photos across sections
- [x] **Appliance Manuals:** Restore the existing manual links next to the corresponding appliance pictures in all affected sections
- [x] **Appliance Manuals:** Add or update focused validation so manual-link rendering remains covered
- [x] **Appliance Manuals:** Verify the repaired pages visually and save a checkpoint

- [x] Push appliance manual-link restoration checkpoint to GitHub main and confirm the commit hash — pushed commit e033ea7

## Sidebar Scrolling Bug
- [x] **Navigation:** Sections below Lower Shop are inaccessible when scrolling in the sidebar — fixed by replacing Radix ScrollArea with overflow-y-auto div

## Document Vault Feature
- [x] Create documents database table (id, title, category, filename, fileKey, fileUrl, mimeType, fileSize, building, notes, uploadedAt)
- [x] Build server-side tRPC procedures for document upload, list, delete
- [x] Build Document Vault UI page with file upload, category filter, and document list/grid
- [x] Add Document Vault to sidebar navigation
- [x] Write vitest tests for document procedures
- [x] Audit GitHub for existing property documents and restore recoverable files/references into the empty Document Vault — restored 15 records, including 3 Esary roofing estimates recovered from Git history

## Vendor Directory Feature
- [x] Create vendors database table (id, name, company, trade, phone, email, website, notes, building, rating, lastUsed, createdAt)
- [x] Build server-side tRPC procedures for vendor CRUD (create, list, update, delete)
- [x] Build Vendor Directory UI page with add/edit form, trade filter, and contact cards
- [x] Add Vendor Directory to sidebar navigation
- [x] Write vitest tests for vendor procedures

## Historical Work Records Feature
- [x] Archive the nine photographed handwritten source pages in property storage
- [x] Transcribe the partial historical work record with uncertain entries flagged for owner review
- [x] Add a database-backed Work History page with search and filters
- [x] Organize Work History by location A–Z, then chronologically oldest to newest within each location; keep Undetermined last and verify filters
- [x] Add protected create, edit, delete, source-photo upload, and idempotent seed-import procedures
- [x] Add focused seed and tRPC tests, run the full back-test, and verify the page in the browser
- [x] Save a checkpoint and synchronize the completed source to GitHub main

## Sellable Template Planning
- [ ] Document architecture decisions that support template separation (personal data vs structure)
- [ ] Plan template packaging approach (strip personal data, add sample/placeholder content)

## Equipment & Machinery — November/December 2026 Batch
- [x] Add a separate Equipment & Machinery manual category with 14 equipment entries and 21 deduplicated photos from the November 20 and December 1 batches
- [x] Preserve owner corrections: spring-loaded clay target thrower/manual trap and Tecumseh-powered walk-behind weed eater; keep pressure washer separate
- [x] Store upright, full-frame web copies in managed storage, with original filenames, hashes, captions and item grouping tracked in GitHub; preserve originals outside the project
- [x] Add verified Rhino SE6 operator/parts references, official Big Tex dump-trailer-family manual, Subaru EA190V engine-only PDF mirror, and Morbark's official manual-request link directly after the respective item photos; clearly label coverage and serial/version limitations
- [ ] **Wood Splitter (priority):** Take readable splitter manufacturer/model/serial and engine identification-plate photos, then find the correct machine and engine manuals; do not select by color or assumed tonnage
- [ ] **Morbark 2070:** Record serial number and engine identification; request the historical Model 2070/E-Z Beever manual from Morbark (no request sent yet)
- [ ] **Rhino SE6:** Record serial/year and verify applicability of the May 2005 SE6-33916-onward operator manual and July 2002 parts reference
- [ ] **Big Tex 14LX:** Record VIN/year and verify family-manual applicability; retain label GVWR 14,000 lb and net payload 9,860 lb evenly distributed
- [ ] **Weed Eater:** Record the trimmer's make/model and stamped Tecumseh engine model/serial; Vector XL/C is only the currently documented label
- [ ] **Pressure Washer:** Record washer/pump make/model, pressure/flow label and engine serial; the linked Subaru manual covers the engine only
- [ ] **Unconfirmed Attachments:** Confirm the tow-behind spiked roller/aerator and auger/post-hole attachment identities
- [ ] **Other Equipment:** Record readable maker/model plates for blade, landscape rake, cultivator, disc harrow, pallet forks and clay target thrower; record the forks' rated capacity
- [ ] **Equipment Record Details:** Confirm exact storage locations, working condition, purchase dates and actual service history before assigning maintenance schedules or replacement dates
- [x] **Equipment Back-Test:** Add focused batch/gallery and public-storage fallback tests; verify all 21 managed-storage photos against their web hashes, preserve all 19 existing manual sections and live-data inventories, and verify phone/desktop navigation and gallery behavior
- [ ] **Template Storage Origin:** Replace the San Juan-specific development public-storage origin when packaging a sellable template
