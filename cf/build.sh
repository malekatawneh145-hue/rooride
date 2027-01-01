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
    cp -r img "$OUT/img"
    cp robots.txt "$OUT/" 2>/dev/null || true
    cp sitemap.xml "$OUT/"
    cp -r irbid "$OUT/irbid"
    cp -r privacy "$OUT/privacy" 2>/dev/null || true
    cp -r delete-account "$OUT/delete-account" 2>/dev/null || true
    # admin.html stays in captain/ for GitHub Pages compat but shouldn't be accessible here
    rm -f "$OUT"/captain/admin.html "$OUT"/captain/admin.js \
          "$OUT"/captain/cash.js "$OUT"/captain/staffsetup.js "$OUT"/captain/texts.js "$OUT"/captain/cash.css \
          "$OUT"/captain/admin-mark.webp "$OUT"/captain/admin-*.png "$OUT"/captain/admin-manifest.json "$OUT"/captain/admin-maskable.png
    ;;
  admin)
    # admin app (from captain/)
    cp captain/rr.js captain/supabase.js captain/dialog.js captain/stay.js captain/errlog.js \
       captain/captcha.js captain/noframe.js captain/routemap.js captain/alert.js "$OUT/"
    cp -r captain/vendor "$OUT/" 2>/dev/null || true
    cp -r captain/fonts "$OUT/" 2>/dev/null || true
    cp captain/cairo.css "$OUT/" 2>/dev/null || true
    cp captain/admin.html "$OUT/index.html"
    cp captain/admin.js "$OUT/admin.js"
    cp captain/cash.js captain/cash.css captain/staffsetup.js captain/texts.js captain/seen.js captain/auth-bg.webp captain/admin-mark.webp "$OUT/"
    cp captain/admin-192.png "$OUT/admin-192.png"
    cp captain/admin-512.png "$OUT/admin-512.png"
    cp captain/admin-maskable.png "$OUT/admin-maskable.png"
    cp captain/admin-manifest.json "$OUT/admin-manifest.json"
    cp captain/sw.js "$OUT/sw.js"
    cp captain/icon-192.png "$OUT/icon-192.png"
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
f = '$OUT/admin-manifest.json'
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
errors = []
skip = {'manifest.json', 'admin-manifest.json'}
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
    admin_map = {
        'index.html': 'captain/admin.html',
        'admin.js': 'captain/admin.js',
        'admin-192.png': 'captain/admin-192.png',
        'admin-512.png': 'captain/admin-512.png',
        'admin-maskable.png': 'captain/admin-maskable.png',
        'sw.js': 'captain/sw.js',
        'icon-192.png': 'captain/icon-192.png',
        'rr.js': 'captain/rr.js',
        'supabase.js': 'captain/supabase.js',
        'dialog.js': 'captain/dialog.js',
        'errlog.js': 'captain/errlog.js',
        'captcha.js': 'captain/captcha.js',
        'noframe.js': 'captain/noframe.js',
        'routemap.js': 'captain/routemap.js',
        'alert.js': 'captain/alert.js',
    }
    for dst_name, src_path in admin_map.items():
        dst = os.path.join(out, dst_name)
        if not os.path.exists(dst):
            errors.append(f'missing in build: {dst_name}')
        elif dst_name != 'index.html' and os.path.basename(dst_name) not in skip:
            if not filecmp.cmp(dst, src_path, shallow=False):
                errors.append(f'CHANGED: {dst_name} vs {src_path}')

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

# 404 page
cat > "$OUT/404.html" << 'NOTFOUND'
<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>404 - RooRide</title><style>body{font-family:Cairo,system-ui;background:#101111;color:#f5f5f3;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;text-align:center}a{color:#CE1126}</style></head><body><div><h1>404</h1><p>الصفحة مش موجودة</p><a href="/">الرئيسية</a></div></body></html>
NOTFOUND

# _headers for security
cat > "$OUT/_headers" << 'EOF'
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
EOF

echo "Built $SITE → $OUT/ ($(find "$OUT" -type f | wc -l) files)"
