#!/bin/bash

# Highlight Selected Word - VS Code/Windsurf Extension Install Script

set -e

EXTENSION_NAME="highlight-selected-word-1.0.0.vsix"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Installing Highlight Selected Word extension...${NC}"

# Check if vsce is installed
if ! command -v vsce &> /dev/null; then
    echo -e "${YELLOW}vsce not found, installing...${NC}"
    npm install -g vsce
fi

# Compile TypeScript
echo "Compiling TypeScript..."
npm run compile

# Package extension
echo "Packaging extension..."
# --no-dependencies: Skip checking for dependencies in node_modules
vsce package --no-yarn --no-dependencies

# Install to VS Code
if command -v code &> /dev/null; then
    echo -e "${GREEN}Installing to VS Code...${NC}"
    code --install-extension "$EXTENSION_NAME"
fi

# Install to Windsurf
if command -v windsurf &> /dev/null; then
    echo -e "${GREEN}Installing to Windsurf...${NC}"
    windsurf --install-extension "$EXTENSION_NAME"
fi

echo -e "${GREEN}Installation complete!${NC}"
echo ""
echo "Usage:"
echo "  1. Select any word in the editor (double-click or drag)"
echo "  2. All matching words will be highlighted automatically"
echo "  3. Click elsewhere or select another word to clear highlight"
echo ""
echo "Configuration:"
echo "  Open Settings (Cmd/Ctrl + ,) and search for 'highlightSelectedWord'"
