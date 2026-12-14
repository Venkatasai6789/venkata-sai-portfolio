#!/usr/bin/env bash
set -euo pipefail

# Installs the hero section assets and wavy-hero.js into any website project.
# Usage:
#   bash setup-wavy-hero.sh [ASSETS_DIR] [JS_DIR]
# Example (Next.js / Vite):
#   bash setup-wavy-hero.sh public/assets public/js
# Example (Static HTML):
#   bash setup-wavy-hero.sh ./assets ./js

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ASSETS_DIR="${1:-public/assets}"
JS_DIR="${2:-public/js}"

mkdir -p "$ASSETS_DIR" "$JS_DIR"

cp "$SCRIPT_DIR/assets/Cinematic_Red-Orange_Glow_Wavy.mp4" "$ASSETS_DIR/Cinematic_Red-Orange_Glow_Wavy.mp4"
cp "$SCRIPT_DIR/assets/Cinematic_Red-Orange_Glow_Gradient.png" "$ASSETS_DIR/Cinematic_Red-Orange_Glow_Gradient.png"
cp "$SCRIPT_DIR/wavy-hero.js" "$JS_DIR/wavy-hero.js"

echo "Done! Installed:"
echo "  - $ASSETS_DIR/Cinematic_Red-Orange_Glow_Wavy.mp4"
echo "  - $ASSETS_DIR/Cinematic_Red-Orange_Glow_Gradient.png"
echo "  - $JS_DIR/wavy-hero.js"
