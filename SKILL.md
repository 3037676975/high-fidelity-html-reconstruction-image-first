---
name: high-fidelity-html-reconstruction
description: Reconstruct screenshots, UI mockups, dashboards and landing page designs as high-fidelity HTML. Use when the user wants screenshot-to-HTML or visual matching with generated image assets, CSS layout and browser comparison against a reference.
---

# High Fidelity HTML Reconstruction

Use the provided screenshot as the visual reference. Preserve fidelity-sensitive modules as images and use HTML/CSS for layout, positioning and limited editable text. Follow the steps in order. If an input, image model or browser is unavailable, state which steps remain unverified. Never fabricate an extraction, screenshot or score.

Work in a separate output directory for each page. Resolve scripts and bundled references relative to this skill. Run the commands below from the output directory using the actual path to each script. Both scripts require Pillow. Only automatic browser capture needs Playwright and Chromium.

## 1. Inventory the reference

- Read [the coverage guide](references/asset-coverage-and-editability.md). Record the screenshot dimensions, intended CSS viewport and device pixel ratio when known.
- Write `coverage_inventory.json` for a nontrivial page. Use [the example](examples/coverage_inventory.json) as a schema guide. Markdown also works for manual checks.
- Enumerate visible regions, repeated elements, small icons, badges, rows and overlays. Assign a stable ID, kind, required flag, visual notes and one representation to each item.
- Prefer `complete-card-image` for dense cards, tables, charts, calendars and similar panels. Use `green-source-image` for individual controls, search bars, icons, badges, avatars and task or activity rows whose appearance matters.
- Use `layout-html` for structure, `native-text` for editable labels or headings and `optional-inline-svg` only where it preserves fidelity.
- Record `bbox` in **reference image pixels** as `[left, top, right, bottom]` with exclusive right and bottom edges for any regions to compare. For details already inside a composite image, set `included_in` to the parent ID. Count only standalone requested bitmaps in the extraction target.

## 2. Generate and extract

Read [the green-source rules](references/strict-green-source-workflow.md) and [the extraction guide](references/green-source-clean-extract-integrated.md).

1. Give the image model the original reference and exact bitmap roster. Request one or more high-resolution sheets on uniform `#00FF00`. Leave ample clear margins between assets and along every edge, including around shadows. Request no guides, annotations, reflected green light or invented UI.
2. Save the first generated sheet as `green_source.png`, then `green_source_02.png`, etc. Never crop final assets from the reference or manufacture a substitute sheet with code, SVG or manual drawing.
3. Extract all sheets in one call. Repeat `--source` in the intended order. Set `--expected-count` to the actual number of standalone bitmaps requested. For example, for twelve assets across two sheets:

   ```sh
   python scripts/extract_green_source_assets.py --source green_source.png --source green_source_02.png --expected-count 12
   ```

4. Check `asset_preview.png` and `asset_manifest.json` against every roster item. Match IDs to exported files visually. Sheet order is deterministic, but object identity cannot be inferred from position alone. Verify dimensions and inspect edges at native resolution. Use `--edge-mode strong` for spill on pale controls. Regenerate missing, merged, clipped, unreadable or contaminated assets.

## 3. Assemble the page

Build `index.html`, any CSS/JS and local `assets/*.png`. Match the reference hierarchy, module count, spacing, alignment and stacking. Preserve aspect ratios and account for transparent padding. Keep the original screenshot out of the page and its assets.

Use semantic links and buttons for interactive targets, accessible names for meaningful images and empty alt text for decorative ones. Keep editable content requested by the user in the DOM. Check all visible words and numbers for generation errors. Do not add unrelated sections, controls or decoration.

## 4. Verify and iterate

1. Capture the target viewport after fonts and assets load. For trusted, self-contained local HTML, run the following with the actual reference path. Set `--dpr 2` for a known 2× capture.

   ```sh
   python scripts/verify_render.py --reference reference.png --html index.html --out-dir review
   ```

   For long scrolling pages, stateful pages or an existing browser screenshot, capture independently and replace `--html index.html` with `--render verification_render.png`. Match dimensions exactly. Never resize one image to hide drift.
2. Add `--inventory coverage_inventory.json` when the inventory has reference boxes. Review `review/comparison.html`, the side-by-side and diff PNGs, and `review/comparison.json`. Inspect high-difference regions, small icons, shadows, text, missing modules and unexpected overflow. Compare every required item, including those without coordinates.
3. Fix layout and scale before adjusting individual assets. Regenerate weak image surfaces when needed and rerun at the same settings. Report the pixel tolerance and changed fraction separately from the visual assessment. Use a blocking `--max-diff-ratio` only if a tolerance was agreed upon.
4. Deliver the page and its dependencies, inventory, generated sheets, extracted assets, manifest, preview, browser screenshot and complete review folder. State unresolved differences and any unavailable outputs.
