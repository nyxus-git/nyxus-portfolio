"""Replace the seeded placeholder certificates on the live site with the ones in ../portfolio.db.

Preview:  python3 fix_certificates.py --dry-run
Apply:    python3 fix_certificates.py
"""
import getpass
import json
import sqlite3
import sys
import urllib.request
from pathlib import Path

API = "https://api.rohanmane.dev/api"
FAKE = {"ML-SPEC-2024-DL", "DL-SPEC-2024-DL", "IBM-PY-DS-2023", "LF-LFS101-2023", "FCC-RWD-2022"}


def call(method, path, body=None, token=None):
    headers = {"Content-Type": "application/json", "User-Agent": "portfolio-script"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(API + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


db = sqlite3.connect(f"file:{Path(__file__).resolve().parent.parent / 'portfolio.db'}?mode=ro", uri=True)
db.row_factory = sqlite3.Row
real = []
for row in db.execute("SELECT * FROM certifications ORDER BY order_index"):
    cert = {k: row[k] for k in ("name", "issuing_organization", "issue_date", "credential_id", "credential_url", "image_url", "order_index")}
    cert["skills"] = json.loads(row["skills"] or "[]")
    if cert["credential_id"] in ("", "0004", "0024"):
        cert["credential_id"] = None
    real.append(cert)

live = call("GET", "/certifications/")
have = {c["name"] for c in live}
add = [c for c in real if c["name"] not in have]
remove = [c for c in live if c["credential_id"] in FAKE]

for c in add:
    print("ADD    ", c["name"])
for c in remove:
    print("DELETE ", c["name"])
if "--dry-run" in sys.argv or not (add or remove):
    sys.exit("Nothing was changed.")
if not real:
    sys.exit("No certificates found in portfolio.db. Nothing was changed.")

token = call("POST", "/auth/login", {"username": input("Admin username: "), "password": getpass.getpass("Admin password: ")})["access_token"]

backup = Path.home() / "certifications-backup.json"
backup.write_text(json.dumps(live, indent=2))
print("Current list saved to", backup)

for c in add:  # Add first so the table is never empty, which would make the old server refill it.
    call("POST", "/certifications/", c, token)
for c in remove:
    call("DELETE", f"/certifications/{c['id']}", token=token)
print("Live list now:", ", ".join(c["name"] for c in call("GET", "/certifications/")))
