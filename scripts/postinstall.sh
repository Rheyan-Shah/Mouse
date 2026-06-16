#!/usr/bin/env bash
# postinstall.sh — Called by .deb package after installation
set -euo pipefail

RULES_SRC="/usr/lib/g304-manager/linux/99-g304-manager.rules"
RULES_DEST="/etc/udev/rules.d/99-g304-manager.rules"

if [[ -f "$RULES_SRC" ]]; then
    install -m 0644 "$RULES_SRC" "$RULES_DEST"
    udevadm control --reload-rules 2>/dev/null || true
    udevadm trigger --subsystem-match=hidraw --action=change 2>/dev/null || true
fi

echo "G304 Manager installed. Run 'g304-manager' or find it in your applications menu."
echo "Note: You may need to log out and back in for device permissions to take effect."
