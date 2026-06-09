#!/bin/bash

# Highlight Selected Word - VS Code/Windsurf Extension Uninstall Script

set -e

EXTENSION_ID="your-name.highlight-selected-word"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Uninstalling Highlight Selected Word extension...${NC}"

# Uninstall from VS Code
if command -v code &> /dev/null; then
    echo -e "${YELLOW}Uninstalling from VS Code...${NC}"
    code --uninstall-extension "$EXTENSION_ID" || echo "Extension not found in VS Code"
fi

# Uninstall from Windsurf
if command -v windsurf &> /dev/null; then
    echo -e "${YELLOW}Uninstalling from Windsurf...${NC}"
    windsurf --uninstall-extension "$EXTENSION_ID" || echo "Extension not found in Windsurf"
fi

# Clean compiled files
echo "Cleaning compiled files..."
rm -rf out/
rm -f highlight-selected-word-*.vsix

echo -e "${GREEN}Uninstallation complete!${NC}"
echo ""
echo "The extension has been removed from your editor(s)."
echo "To reinstall, run: ./install.sh"
