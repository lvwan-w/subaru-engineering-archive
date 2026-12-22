# Subaru Engineering Archive — V2.6

## 在线演示 (Live Demo)

点击查看在线演示：[点击访问 Demo](https://lvwan-w.github.io/subaru-engineering-archive/)

**Bilingual / 双语 · Static JSON database / 静态 JSON 数据库 · GitHub Pages compatible**

V2.6 continues the source-linked engineering archive with a market/year-scoped EJ20/EJ25 hardware comparison matrix, building on the V2.5 TY gearbox internal-architecture layer. It preserves the engineering-dashboard direction while separating the UI from the data.

V2.6 is an evidence-scoped engine-hardware comparison expansion, not a claim that every Subaru EJ variant or hardware revision is exhaustively documented.

## Run locally

The site fetches JSON files, so serve the project over HTTP rather than opening `index.html` directly as a `file://` URL.

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` from this project directory.

No build step, npm packages, server database or API key is required.

## Deploy to GitHub Pages

1. Extract the ZIP.
2. Copy the contents of `subaru-engineering-archive/` into the root of your GitHub repository (or configure Pages to publish this folder if using a branch-based setup).
3. Commit and push.
4. In **Settings → Pages**, select the correct branch and folder (usually `/(root)`).
5. Wait for the Pages deployment to finish.

All asset and JSON paths are relative, so the project can also be hosted under a repository subpath.

## Project structure

```text
subaru-engineering-archive/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── app.js
├── data/
│   ├── vehicles.json
│   ├── engines.json
│   ├── transmissions.json
│   ├── awd-systems.json
│   ├── sti-models.json
│   ├── motorsport.json
│   ├── technologies.json
│   ├── sources.json
│   ├── applications.json
│   ├── transmission-specs.json
│   ├── gearbox-internals.json
│   ├── model-code-policy.json
│   └── schema-manifest.json
└── scripts/
    └── validate-data.py
```

## Database entities

| Dataset                     | Primary key | Purpose                                                                                                         |
| --------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `vehicles.json`           | `id`      | Model generations, common body-series identifiers, body styles, markets and applicability notes                 |
| `engines.json`            | `id`      | Engine families/variants and specification fields where source-backed                                           |
| `transmissions.json`      | `id`      | Transmission families, type, AWD pairing and application notes                                                  |
| `awd-systems.json`        | `id`      | AWD architecture, nominal split (where explicitly documented), control and caveats                              |
| `sti-models.json`         | `id`      | STI complete cars and special derivatives                                                                       |
| `motorsport.json`         | `id`      | WRC and motorsport timeline milestones                                                                          |
| `technologies.json`       | `id`      | BOXER, Symmetrical AWD, DCCD, AVCS, SGP, EyeSight and X-MODE                                                    |
| `sources.json`            | `id`      | Source register and the facts each source is intended to support                                                |
| `applications.json`       | `id`      | Market/year-scoped vehicle → engine → transmission → AWD reference configurations                            |
| `transmission-specs.json` | `id`      | Factory-source-backed gear ratios by market, model year and trim; CVT manual-mode ratios are separately labeled |
| `gearbox-internals.json`  | `id`      | Evidence-scoped gearset, synchro, transfer/center differential and front/rear final-drive architecture records  |
| `model-code-policy.json`  | `id`      | Rules for body codes, applied model identifiers and VIN interpretation                                          |

`schema-manifest.json` describes entity files and required fields. It is a data-model manifest, not a formal JSON Schema document.

## Data quality policy

- **Market and model year are part of the specification.** Do not merge JDM, North American, European or other-market outputs into one unqualified value.
- **Body-series code is not a complete applied model code.** GC/GF/GD/GG/VA/VB are useful identifiers, but do not prove every powertrain or trim detail.
- **No universal third-character displacement decoder.** The previous shortcut table is intentionally not carried forward as a global rule.
- **VIN decoding is jurisdiction- and model-year-specific.** Never assume one character position means the same thing across every Subaru.
- **A nominal AWD split is not a fixed split under every driving condition.** The cited application and operating context are shown in the record.
- **Unknown is better than invented.** Missing values remain `null` or are marked `needs_primary_source` / `family_reference`.
- **Source scope matters.** A source may support the historical introduction of a model but not necessarily every body-code mapping or engine suffix listed beside it. `evidence_scope` and record notes explain these limits.

## Verification status

The current UI groups statuses into two broad visual states:

- Official source / 有官方资料支持: a cited factory source supports the specific statement represented by the record. Some records still carry a limited scope (for example, one market and one model year).
- Review / limited / 待核实或有范围限制: family-level reference, secondary body-code reference, incomplete primary evidence or model-specific details awaiting confirmation.

Do not treat the green status as proof that every possible variant has been documented. Always read the specification scope and source notes.

## Seed-data coverage

The current seed includes 38 vehicle-generation records, 22 engine records, 9 transmission records, 5 AWD architecture records, 6 STI records, 6 motorsport milestones, 8 technology records, 3 market/year-scoped application records, 3 transmission ratio sets and 15 source records. Coverage is still selective; many exact applied-model and transmission suffixes await factory EPC/service-data confirmation.

## Add a record

1. Add a JSON object to the appropriate file.
2. Give it a stable unique `id` (lowercase kebab-case is recommended).
3. Add the supporting source to `sources.json` first.
4. Reference the source ID in `source_ids`.
5. Set `verification_status` honestly and specify market/model-year scope for every numerical specification.
6. Run the validator:

```bash
python scripts/validate-data.py
```

## Planned next releases

- **V2.6 candidate:** add more market/year-specific gearbox internals only when supported by exact-code service manuals or parts catalogues.
- **Future:** EJ hardware comparison matrix and OEM part-number-level interchange analysis, with explicit evidence and fitment boundaries.

## Disclaimer

This is an independent enthusiast reference project and is not affiliated with Subaru Corporation. Subaru, model names and related marks belong to their respective owners. Always confirm repair, interchange and safety-critical specifications using the correct factory service information for the exact vehicle identification and market.

## V2.3 新增工程工具

- **车型代码检索**：按车身系列代码、市场和年款筛选已登记的车型世代/配置；不把车身代码当作 VIN 或完整 Applied Model 解码器。
- **动力链追踪**：查看已登记应用的发动机、变速箱和 AWD 关联，并显示来源与证据范围。
- **发动机对比**：并排比较数据库已有字段；未录入参数显示为 —，不会推测补值。
- **AWD 概念模拟**：交互观察前后轴份额；仅用于解释控制概念，不是 ECU 标定、轮胎附着或整车动力学仿真。

新增数据文件：`data/transmission-specs.json` — 按市场、年款和配置保存的齿比表。首批配置是有限的、市场/年款明确的参考样例，不代表完整车型覆盖。

## V2.3 transmission ratio lab

V2.3 adds factory-source-backed ratio sets for the 2022 US WRX 6MT, 2022 US WRX SPT and 2018 US WRX STI 6MT. Fixed-gear transmissions and CVT manual-mode ratio steps are explicitly distinguished. The tool calculates overall ratio as `gear ratio × final drive`; this is a kinematic reference and does not include tire size, transfer reduction (unless separately populated), driveline losses or shift-control behavior.

The 2018 US WRX STI source identifies a 2.5L turbo BOXER / EJ25 specification but does not state the full applied engine code or transmission TY suffix. The archive therefore does not silently label the application as a definitive EJ257/TY856 interchange record.

## V2.4 additions

- Applied Model reference explorer with explicit evidence levels (official code-existence records vs secondary engine/gearbox pairings).
- EJ variant engineering records with market/year-scoped bore, stroke, compression, power and torque where published.
- TY752 / TY754 / TY856 identifier index; no interchangeability claims are made without a matching source.
- Added a 2016 WRX STI service-manual ratio set with front final reduction, transfer reduction and rear final reduction kept as separate stages.
- Added official Subaru / STI references and clearly labeled secondary community references.

Run locally with `python -m http.server 8000` from this directory and open `http://localhost:8000`.

## V2.5 — TY gearbox internal architecture

- Adds `gearbox-internals.json` and a searchable internal-architecture panel.
- Separates gear ratios/tooth counts, synchronizer evidence, transfer ratio/center differential, and front/rear final drives.
- Adds a specific GD WRX STI Group 3E recognition record. The recognition form lists six forward ratios, reverse, synchro marks, a 1.100 transfer ratio, bevel-gear/viscous center differential, and 3.900 / 3.545 front/rear final reductions. It does **not** state a full TY suffix.
- Carries the 2016 STI service-manual ratio/transfer/final-reduction data as a separate record; does not infer a full TY suffix or synchronizer/differential internals from the ratio page.
- `null` / “Not established” is intentional. No gearset, synchronizer, differential type, or parts interchangeability is inherited merely from the TY family name.
- Adds the Group 3E recognition document and a secondary 2025 transmission-chart reference to the source register.

## V2.6 — EJ20 / EJ25 hardware comparison matrix

- Adds `data/engine-hardware-matrix.json` with six selected, market/year-scoped records: 2004 US EJ251AW/AX, EJ205BW/BX and EJ257BW, plus the 2000-era JDM STI EJ20, 2015 S207 EJ20 and 2018 US WRX STI EJ25.
- Adds an interactive side-by-side hardware matrix. Select any two records to compare geometry, block/head materials and mass, liner, pistons, rods, crankshaft, valvetrain/AVCS, intake/exhaust, turbo and fuel information where the cited source actually states it.
- The 2004 US manufacturer-submitted specification provides the strongest same-year comparison, including bore/stroke, compression, block/head data, rods/crankshaft and intake/turbo supplier fields.
- The JDM EJ20 STI release records qualitative hardware changes (semi-closed deck, revised piston crown, strengthened rods, AVCS and larger intake/intercooler) without inventing exact dimensions or part numbers.
- S207 and 2018 US STI records retain their own publication scope. The 2018 source does not publish the exact EJ25 suffix; it is not automatically relabeled EJ257.
- Unknown fields remain blank. No part-number interchangeability is inferred from engine-family similarity.

Validation: `python scripts/validate-data.py` and `node --check js/app.js`.
