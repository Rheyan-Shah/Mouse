#!/usr/bin/env bash
# install-udev.sh — Installs udev rules for G304 Manager
# Run with sudo: sudo bash scripts/install-udev.sh

set -euo pipefail

RULES_DEST="/etc/udev/rules.d/99-g304-manager.rules"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RULES_SRC="${SCRIPT_DIR}/../linux/99-g304-manager.rules"

if [[ ! -f "$RULES_SRC" ]]; then
    echo "[G304 Manager] ERROR: Rules file not found at: $RULES_SRC"
    exit 1
fi

echo "[G304 Manager] Installing udev rules..."
install -m 0644 "$RULES_SRC" "$RULES_DEST"
echo "[G304 Manager] Rules installed to: $RULES_DEST"

echo "[G304 Manager] Reloading udev..."
udevadm control --reload-rules
udevadm trigger --subsystem-match=hidraw --action=change

CURRENT_USER="${SUDO_USER:-${USER}}"
if [[ -n "$CURRENT_USER" ]] && ! groups "$CURRENT_USER" | grep -q plugdev; then
    echo "[G304 Manager] Adding $CURRENT_USER to plugdev group..."
    usermod -aG plugdev "$CURRENT_USER"
    echo "[G304 Manager] IMPORTANT: Log out and back in for group changes to take effect."
else
    echo "[G304 Manager] User $CURRENT_USER is already in plugdev group."
fi

# Trigger re-enumeration if device is already plugged in
if ls /dev/hidraw* 2>/dev/null | xargs -I{} bash -c 'udevadm info {} 2>/dev/null | grep -q 046d' 2>/dev/null; then
    echo "[G304 Manager] Logitech device detected. Triggering re-enumeration..."
    udevadm trigger --action=add --subsystem-match=hidraw
fi

echo "[G304 Manager] Setup complete!"
echo "[G304 Manager] If your G304/G305 receiver is plugged in, unplug and replug it to apply rules."
