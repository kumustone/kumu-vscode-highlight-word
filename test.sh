#!/bin/bash

# Highlight Selected Word - Test Script
# This script compiles, packages, and tests the extension locally

set -e

EXTENSION_NAME="highlight-selected-word-1.0.0.vsix"
EXTENSION_ID="your-name.highlight-selected-word"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Highlight Selected Word Extension ===${NC}"
echo ""

# Step 1: Clean previous build
echo -e "${YELLOW}Step 1: Cleaning previous build...${NC}"
rm -rf out/
rm -f highlight-selected-word-*.vsix
echo "  ✓ Cleaned"
echo ""

# Step 2: Compile TypeScript
echo -e "${YELLOW}Step 2: Compiling TypeScript...${NC}"
npm run compile
echo "  ✓ Compiled successfully"
echo ""

# Step 3: Check output files
echo -e "${YELLOW}Step 3: Checking output files...${NC}"
if [ -f "out/extension.js" ]; then
    echo "  ✓ out/extension.js exists"
else
    echo -e "${RED}  ✗ out/extension.js NOT FOUND${NC}"
    exit 1
fi

if [ -f "out/extension.js.map" ]; then
    echo "  ✓ out/extension.js.map exists"
else
    echo -e "${RED}  ✗ out/extension.js.map NOT FOUND${NC}"
    exit 1
fi
echo ""

# Step 4: Package extension
echo -e "${YELLOW}Step 4: Packaging extension...${NC}"
npx vsce package --no-yarn --no-dependencies
echo "  ✓ Packaged successfully"
echo ""

# Step 5: Verify package contents
echo -e "${YELLOW}Step 5: Verifying package contents...${NC}"
if unzip -l "$EXTENSION_NAME" | grep -q "extension/out/extension.js"; then
    echo "  ✓ extension.js is in package"
else
    echo -e "${RED}  ✗ extension.js NOT IN PACKAGE${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}=== All tests passed! ===${NC}"
echo ""
echo "Package: $EXTENSION_NAME"
echo "Size: $(du -h "$EXTENSION_NAME" | cut -f1)"
echo ""
echo "To install locally:"
echo "  code --install-extension $EXTENSION_NAME    # For VS Code"
echo "  windsurf --install-extension $EXTENSION_NAME  # For Windsurf"
