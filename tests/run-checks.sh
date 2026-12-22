#!/usr/bin/env bash
# Headless geometry + state checks for every problem page.
# Runs Chrome with reduced motion forced so transitions settle instantly and
# the harness measures final positions rather than mid-animation ones.
set -u
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
BASE="${BASE:-http://127.0.0.1:8777}"
# FILTER is a -path glob limiting the sweep, e.g. FILTER='./Arrays/*' - useful
# while a batch is being added. Unset, it checks every page.
pass=0; fail=0; failed_pages=()
while IFS= read -r -d '' page; do
  rel="${page#./}"
  enc=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$rel")
  out=$("$CHROME" --headless=new --disable-gpu --no-sandbox --force-prefers-reduced-motion \
        --virtual-time-budget=45000 --dump-dom \
        "$BASE/tests/geometry-check.html?p=$BASE/$enc" 2>/dev/null \
      | python -c "
import sys,re,html
h=sys.stdin.read(); m=re.search(r'<pre id=\"out\">(.*?)</pre>', h, re.S)
print(html.unescape(m.group(1)) if m else 'NO OUTPUT')")
  if grep -q 'RESULT: PASS' <<<"$out"; then
    printf '  PASS  %s\n' "$(dirname "$rel")"; pass=$((pass+1))
  else
    printf '  FAIL  %s\n' "$(dirname "$rel")"
    sed 's/^/        /' <<<"$out" | grep -vE 'page:|DONE|steps reported' 
    fail=$((fail+1)); failed_pages+=("$rel")
  fi
done < <(find . -mindepth 3 -name index.html -not -path './tests/*' -path "${FILTER:-*}" -print0 | sort -z)
echo "-----------------------------------------"
echo "  $pass passed, $fail failed"
exit $(( fail > 0 ))
