"""Generate public browser configuration after all required settings are supplied."""
import base64
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

fields = {
    "supabaseUrl": "KDS_SUPABASE_URL",
    "supabaseAnonKey": "KDS_SUPABASE_PUBLIC_KEY",
    "enquiryEndpoint": "KDS_ENQUIRY_ENDPOINT",
}
config = {name: os.environ.get(env, "").strip() for name, env in fields.items()}
for name, value in config.items():
    if not value:
        raise SystemExit(f"Missing {fields[name]}. Existing config.js was preserved.")

for field in ("supabaseUrl", "enquiryEndpoint"):
    url = urlsplit(config[field])
    if url.scheme != "https" or not url.hostname or url.username or url.password or url.query or url.fragment:
        raise SystemExit(f"Use a clean HTTPS URL in {fields[field]}.")

key = config["supabaseAnonKey"]
if not key.startswith("sb_publishable_"):
    try:
        header, payload, signature = key.split(".")
        claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        if not header or not signature or claims.get("role") != "anon":
            raise ValueError()
    except (ValueError, AttributeError, UnicodeError):
        raise SystemExit("Use a publishable key or legacy anon JWT.") from None

target = Path(__file__).resolve().parent.parent / "config.js"
target.write_text("window.KDS_CONFIG = " + json.dumps(config, indent=2) + ";\n", encoding="utf-8")
print("Wrote the public browser settings.")
