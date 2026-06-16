#!/usr/bin/env bash
# prerm.sh — Called by .deb package before removal
set -euo pipefail

RULES_DEST="/etc/udev/rules.d/99-g304-manager.rules"

if [[ -f "$RULES_DEST" ]]; then
    rm -f "$RULES_DEST"
    udevadm control --reload-rules 2>/dev/null || true
fi
