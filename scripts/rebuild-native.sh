#!/usr/bin/env bash
# rebuild-native.sh — Rebuilds node-hid for the installed Electron ABI
# Run this after npm install if node-hid fails to load

set -euo pipefail

echo "[G304 Manager] Rebuilding node-hid for Electron..."
npx electron-rebuild -f -w node-hid

echo "[G304 Manager] Rebuild complete."
