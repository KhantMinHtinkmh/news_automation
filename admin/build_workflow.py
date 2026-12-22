#!/usr/bin/env python3
"""Rebuild admin/workflow.ts from desk.html and gate.js."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent
html = root.joinpath("desk.html").read_text()
gate_js = root.joinpath("gate.js").read_text()
source = root.joinpath("workflow.ts").read_text()

build_js = "return [{ json: { html: " + json.dumps(html) + " } }];"
# Keep workflow.ts as the checked-in SDK source. This script refreshes the
# embedded page and gate code after desk.html or gate.js changes.
start = source.find("const buildPage = node({")
gate_start = source.find("const gate = node({")
if start < 0 or gate_start < 0:
    raise SystemExit("workflow.ts is missing Build Page or Gate")

def replace_jscode(text, marker, code):
    at = text.find(marker)
    if at < 0:
        raise SystemExit("missing " + marker)
    key = text.find("jsCode:", at)
    if key < 0:
        raise SystemExit("missing jsCode after " + marker)
    value_start = text.find('"', key)
    # jsCode values are JSON strings
    decoder = json.JSONDecoder()
    _, end = decoder.raw_decode(text[value_start:])
    return text[:value_start] + json.dumps(code) + text[value_start + end:]

source = replace_jscode(source, "const buildPage = node({", build_js)
source = replace_jscode(source, "const gate = node({", gate_js)
root.joinpath("workflow.ts").write_text(source)
print("updated", root.joinpath("workflow.ts"))
