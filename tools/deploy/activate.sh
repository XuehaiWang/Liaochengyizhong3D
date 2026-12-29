#!/bin/bash
# This local script runs after the isolated downloader has exited.
set -euo pipefail
umask 022
cd /srv/lcyz-campus
if [[ -f /run/lcyz-sync/version-only.json ]]; then
  systemctl is-active --quiet lcyz-campus.service
  install -m 0644 /run/lcyz-sync/version-only.json current/.next-version
  mv -Tf current/.next-version current/version.json
  exit 0
fi
source_dir=/run/lcyz-sync/site
[[ -f "$source_dir/version.json" ]] || exit 0
[[ -d "$source_dir" && ! -L "$source_dir" ]]
[[ -z "$(find "$source_dir" ! -type f ! -type d -print -quit)" ]]

old=$(readlink current)
older=$(readlink previous || true)
new=$(mktemp -d releases/sync-XXXXXXXX)
cp -R --no-preserve=ownership,mode "$source_dir/." "$new/"
chmod 755 "$new"

switch_link() {
  ln -s "$1" ".next-$$"
  mv -Tf ".next-$$" "$2"
}

restart_and_check() {
  systemctl restart lcyz-campus.service &&
    curl -fsS --noproxy '*' --retry 3 --retry-connrefused --max-time 5 \
      http://127.0.0.1/version.json | cmp -s - "$new/version.json" &&
    curl -fsS --noproxy '*' --compressed --max-time 5 \
      http://127.0.0.1/ | cmp -s - "$new/index.html"
}

switch_link "$new" current
if ! restart_and_check; then
  switch_link "$old" current
  systemctl restart lcyz-campus.service
  echo "Campus health check failed. Restored $old." >&2
  rm -r -- "$new"
  exit 1
fi
switch_link "$old" previous
echo "Activated $new, previous version $old"
# Only prune an earlier generated release after a successful health check.
if [[ "$older" =~ ^releases/sync-[a-zA-Z0-9]{8}$ && "$older" != "$old" && "$older" != "$new" ]]; then
  rm -r -- "$older"
fi
