#!/bin/bash
# Cloudflare Pages build: rooridejo.com
# One project, same path structure as GitHub Pages minus /rooride/ prefix
# Output: cf/out/
set -e

OUT="cf/out"
rm -rf "$OUT"
mkdir -p "$OUT"

# Copy only what should be published
cp -r customer "$OUT/customer"
cp -r captain "$OUT/captain"
cp -r topup "$OUT/topup"
cp index.html "$OUT/"
cp robots.txt "$OUT/" 2>/dev/null || true
cp .nojekyll "$OUT/" 2>/dev/null || true

# Remove APKs from topup
rm -f "$OUT"/topup/*.apk

# Patch manifests: id without /rooride/ prefix
python3 -c "
import json, os
for f in ['$OUT/customer/manifest.json', '$OUT/captain/manifest.json']:
    if os.path.exists(f):
        m = json.load(open(f))
        old_id = m.get('id', '')
        m['id'] = old_id.replace('/rooride', '')
        json.dump(m, open(f, 'w'), ensure_ascii=False)
        print(f'  patched {f}: id={m[\"id\"]}')
# admin manifest
f = '$OUT/captain/admin-manifest.json'
if os.path.exists(f):
    m = json.load(open(f))
    m['id'] = m.get('id', '').replace('/rooride', '')
    json.dump(m, open(f, 'w'), ensure_ascii=False)
    print(f'  patched {f}: id={m[\"id\"]}')
"

# _headers for security
cat > "$OUT/_headers" << 'EOF'
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
EOF

echo "Build done → $OUT/ ($(find "$OUT" -type f | wc -l) files)"
