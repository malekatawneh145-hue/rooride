#!/bin/bash
# Cloudflare Pages build
# CF_SITE=main (default): rooridejo.com — customer/, captain/, root
# CF_SITE=admin: admin.rooridejo.com — admin + topup
# Output: cf/out/
set -e

SITE="${CF_SITE:-main}"
OUT="cf/out"
rm -rf "$OUT"
mkdir -p "$OUT"

case "$SITE" in
  main)
    cp -r customer "$OUT/customer"
    cp -r captain "$OUT/captain"
    cp index.html "$OUT/"
    cp robots.txt "$OUT/" 2>/dev/null || true
    # admin.html stays in captain/ for GitHub Pages compat but shouldn't be accessible here
    rm -f "$OUT"/captain/admin.html "$OUT"/captain/admin.js \
          "$OUT"/captain/admin-*.png "$OUT"/captain/admin-manifest.json "$OUT"/captain/admin-maskable.png
    ;;
  admin)
    # admin app (from captain/)
    cp captain/rr.js captain/supabase.js captain/dialog.js captain/errlog.js \
       captain/captcha.js captain/noframe.js captain/routemap.js captain/alert.js "$OUT/"
    cp -r captain/vendor "$OUT/" 2>/dev/null || true
    cp -r captain/fonts "$OUT/" 2>/dev/null || true
    cp captain/cairo.css "$OUT/" 2>/dev/null || true
    cp captain/admin.html "$OUT/index.html"
    cp captain/admin.js "$OUT/admin.js"
    cp captain/admin-192.png "$OUT/admin-192.png"
    cp captain/admin-512.png "$OUT/admin-512.png"
    cp captain/admin-maskable.png "$OUT/admin-maskable.png"
    cp captain/admin-manifest.json "$OUT/manifest.json"
    # topup at /topup/
    mkdir -p "$OUT/topup"
    cp -r topup/* "$OUT/topup/"
    rm -f "$OUT"/topup/*.apk
    ;;
  *)
    echo "Unknown CF_SITE=$SITE" >&2; exit 1 ;;
esac

# Patch manifests in build output only (source files unchanged)
python3 -c "
import json, os, sys
patches = []
for f in ['$OUT/customer/manifest.json', '$OUT/captain/manifest.json']:
    if os.path.exists(f):
        m = json.load(open(f))
        m['id'] = m.get('id', '').replace('/rooride', '')
        m['start_url'] = './'
        m['scope'] = './'
        json.dump(m, open(f, 'w'), ensure_ascii=False)
        patches.append(f'{f}: id={m[\"id\"]}')
f = '$OUT/manifest.json'
if os.path.exists(f):
    m = json.load(open(f))
    m['id'] = m.get('id', '').replace('/rooride', '')
    m['start_url'] = './'
    m['scope'] = './'
    json.dump(m, open(f, 'w'), ensure_ascii=False)
    patches.append(f'{f}: id={m[\"id\"]}')
f = '$OUT/topup/manifest.json'
if os.path.exists(f):
    m = json.load(open(f))
    m['id'] = m.get('id', '').replace('/rooride', '')
    json.dump(m, open(f, 'w'), ensure_ascii=False)
    patches.append(f'{f}: id={m[\"id\"]}')
for p in patches: print(f'  patched {p}')
"

# Verify: every file in output matches source except manifests
python3 -c "
import os, sys, filecmp
site = '$SITE'
out = '$OUT'
src_map = {}
if site == 'main':
    for d in ['customer', 'captain']:
        for root, dirs, files in os.walk(os.path.join(out, d)):
            for f in files:
                dst = os.path.join(root, f)
                rel = os.path.relpath(dst, out)
                src_map[dst] = rel
    if os.path.exists(os.path.join(out, 'index.html')):
        src_map[os.path.join(out, 'index.html')] = 'index.html'
    if os.path.exists(os.path.join(out, 'robots.txt')):
        src_map[os.path.join(out, 'robots.txt')] = 'robots.txt'
elif site == 'admin':
    pass  # admin restructures files, skip byte-compare

skip = {'manifest.json', 'admin-manifest.json'}
errors = []
for dst, rel in src_map.items():
    if os.path.basename(rel) in skip: continue
    src = rel
    if not os.path.exists(src):
        errors.append(f'missing source: {src}')
    elif not filecmp.cmp(dst, src, shallow=False):
        errors.append(f'CHANGED: {rel}')
if errors:
    for e in errors: print(f'  BUILD ERROR: {e}', file=sys.stderr)
    sys.exit(1)
print(f'  verify: all non-manifest files match source ✅')
"

# _headers for security
cat > "$OUT/_headers" << 'EOF'
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
EOF

echo "Built $SITE → $OUT/ ($(find "$OUT" -type f | wc -l) files)"
