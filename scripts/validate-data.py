#!/usr/bin/env python3
"""Validate Subaru Engineering Archive seed data using Python's standard library."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "data"
FILES = {
    "vehicles": "vehicles.json",
    "engines": "engines.json",
    "transmissions": "transmissions.json",
    "awd": "awd-systems.json",
    "sti": "sti-models.json",
    "motorsport": "motorsport.json",
    "technology": "technologies.json",
    "sources": "sources.json",
    "applications": "applications.json",
    "transmission_specs": "transmission-specs.json",
    "gearbox_internals": "gearbox-internals.json",
    "engine_hardware_matrix": "engine-hardware-matrix.json",
}
REQUIRED = {
    "vehicles": ["id", "model", "model_zh", "generation", "years_display", "source_ids", "verification_status"],
    "engines": ["id", "family", "variant", "cylinder_layout", "source_ids", "verification_status"],
    "transmissions": ["id", "family", "code", "type", "source_ids", "verification_status"],
    "awd": ["id", "name", "name_zh", "mechanism", "applications", "source_ids", "verification_status"],
    "sti": ["id", "name", "name_zh", "year", "base", "source_ids", "verification_status"],
    "motorsport": ["id", "year", "series", "title", "title_zh", "source_ids", "verification_status"],
    "technology": ["id", "name", "name_zh", "principle", "principle_zh", "source_ids", "verification_status"],
    "sources": ["id", "title", "publisher", "url", "type", "supports"],
    "applications": ["id", "model", "market", "model_year", "engine_id", "transmission_id", "awd_id", "source_ids", "verification_status"],
    "transmission_specs": ["id", "transmission_id", "model", "market", "model_year", "ratio_type", "ratios", "source_ids", "verification_status"],
    "gearbox_internals": ["id", "record_type", "family", "gearset", "transfer", "final_drive", "differentials", "source_ids", "evidence_level", "interchange_status"],
    "engine_hardware_matrix": ["id", "family", "variant_name", "market", "model_year_scope", "application", "engine_code", "source_ids", "evidence_level", "hardware", "interchange_status"],
}

def load(name):
    with (ROOT / name).open(encoding="utf-8") as f:
        return json.load(f)

def main():
    datasets = {key: load(filename) for key, filename in FILES.items()}
    errors = []
    source_ids = {x["id"] for x in datasets["sources"]}
    for key, records in datasets.items():
        seen = set()
        for index, record in enumerate(records):
            label = f"{key}[{index}]"
            for field in REQUIRED[key]:
                if field not in record:
                    errors.append(f"{label}: missing required field '{field}'")
            rid = record.get("id")
            if rid in seen:
                errors.append(f"{label}: duplicate id '{rid}'")
            seen.add(rid)
            for sid in record.get("source_ids", []):
                if sid not in source_ids:
                    errors.append(f"{label}: unknown source id '{sid}'")
            if key == "sources" and not str(record.get("url", "")).startswith("https://"):
                errors.append(f"{label}: source URL should use https")
    # Validate application foreign keys against their respective datasets.
    refs = {
        "engine_id": {x["id"] for x in datasets["engines"]},
        "transmission_id": {x["id"] for x in datasets["transmissions"]},
        "awd_id": {x["id"] for x in datasets["awd"]},
    }
    for index, app in enumerate(datasets["applications"]):
        for field, allowed in refs.items():
            if app.get(field) not in allowed:
                errors.append(f"applications[{index}]: unknown {field} '{app.get(field)}'")
    transmission_ids = {x["id"] for x in datasets["transmissions"]}
    awd_ids = {x["id"] for x in datasets["awd"]}
    for index, spec in enumerate(datasets["transmission_specs"]):
        if spec.get("transmission_id") not in transmission_ids:
            errors.append(f"transmission_specs[{index}]: unknown transmission_id '{spec.get('transmission_id')}'")
        if spec.get("awd_id") and spec.get("awd_id") not in awd_ids:
            errors.append(f"transmission_specs[{index}]: unknown awd_id '{spec.get('awd_id')}'")
        for ratio in spec.get("ratios", []):
            if not isinstance(ratio.get("ratio"), (int, float)) or ratio["ratio"] <= 0:
                errors.append(f"transmission_specs[{index}]: invalid ratio {ratio}")
    for index, record in enumerate(datasets["gearbox_internals"]):
        for ratio in record.get("gearset", {}).get("ratios", []):
            if not isinstance(ratio.get("ratio"), (int, float)) or ratio["ratio"] <= 0:
                errors.append(f"gearbox_internals[{index}]: invalid gear ratio {ratio}")
        for axle in ("front", "rear"):
            value = record.get("final_drive", {}).get(axle, {}).get("ratio")
            if value is not None and (not isinstance(value, (int, float)) or value <= 0):
                errors.append(f"gearbox_internals[{index}]: invalid {axle} final drive {value}")
        if record.get("transmission_code") is None and record.get("evidence_level", "").startswith("exact_code"):
            errors.append(f"gearbox_internals[{index}]: exact-code evidence requires transmission_code")
    for index, record in enumerate(datasets["engine_hardware_matrix"]):
        if not isinstance(record.get("hardware"), dict):
            errors.append(f"engine_hardware_matrix[{index}]: hardware must be an object")
        if not record.get("market") or not record.get("model_year_scope"):
            errors.append(f"engine_hardware_matrix[{index}]: market and model_year_scope are required")
        if record.get("interchange_status") != "not_established":
            errors.append(f"engine_hardware_matrix[{index}]: V2.6 records must not imply interchangeability without OEM part-level evidence")
    if errors:
        print("DATA VALIDATION FAILED")
        for err in errors:
            print(" -", err)
        raise SystemExit(1)
    print("DATA VALIDATION PASSED")
    for key, records in datasets.items():
        print(f"{key:14s} {len(records):>3} records")

if __name__ == "__main__":
    main()
