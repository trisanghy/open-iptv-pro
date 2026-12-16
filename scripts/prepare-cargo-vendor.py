#!/usr/bin/env python3
"""Activate exact source-vendored Cargo registry only for the matching lockfile."""
import hashlib,json,pathlib,sys
root=pathlib.Path(__file__).resolve().parents[1]
project=pathlib.Path(sys.argv[1])
lock=root/project/'Cargo.lock'
store=root/'vendor'/'cargo'
manifest=store/'manifest.json'
if not lock.is_file() or not manifest.is_file():
    print('Cargo source vendor not hydrated; using normal registry/cache')
    raise SystemExit(0)
m=json.loads(manifest.read_text())
if m.get('project')!=str(project).replace('\\','/') or m.get('lock_sha256')!=hashlib.sha256(lock.read_bytes()).hexdigest():
    print('Cargo lock changed; using normal registry/cache for this revision')
    raise SystemExit(0)
config=root/'.cargo'/'config.toml'
if config.exists() or config.with_name('config').exists():
    raise SystemExit('Existing Cargo configuration must be reconciled before vendor activation')
config.parent.mkdir(exist_ok=True)
config.write_text((store/'config.generated.toml').read_text())
print('SOURCE HIT: Cargo vendor (locked registry replacement)')
