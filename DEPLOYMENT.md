# WriteFlip Deployment Guide

## Pre-Deployment Checklist

### 1. Build & Package
```bash
npm run package
```
This will:
- Build the extension (`npm run build`)
- Create a ZIP file: `writeflip-v0.1.0.zip` (version from package.json)

### 2. Test the Package
1. Extract the ZIP file to a temporary folder
2. Load it in Chrome/Edge:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the extracted folder
3. Test all functionality:
   - ✅ Popup opens and displays correctly
   - ✅ Keyboard shortcut selection works
   - ✅ Shortcut preference saves
   - ✅ Content script detects wrong layout
   - ✅ Suggestions appear
   - ✅ Force flip works with selected shortcut

### 3. Chrome Web Store Requirements

#### Required Assets
- [ ] **Icons**: Need 16x16, 48x48, and 128x128 (currently only have 128x128)
- [ ] **Screenshots**: 
  - At least 1 screenshot (1280x800 or 640x400)
  - Show the popup, suggestion UI, or both
- [ ] **Store Listing**:
  - Detailed description (up to 16,000 chars)
  - Short description (up to 132 chars) - already have in manifest
  - Category: Productivity
  - Language: English (and Hebrew if you want)

#### Privacy & Permissions
- [ ] **Privacy Policy**: Required because extension uses `storage` permission
  - Can host on GitHub Pages or similar
  - Should state: no data collection, all processing local, storage only for user preferences
- [ ] **Permissions justification**: 
  - `storage`: To save user's keyboard shortcut preference
  - Already minimal and justified ✅

#### Store Listing Content

**Short Description** (132 chars max):
```
Write first. Fix later. Detects text typed with the wrong keyboard layout and offers an instant, reversible fix.
```

**Detailed Description** (can use README content):
```
WriteFlip is an open-source browser extension that fixes text typed with the wrong keyboard layout.

Ever typed "ghbdtn" and meant "שלום"? WriteFlip detects that mistake and lets you fix it instantly — without retyping.

✨ Features:
- Detects wrong keyboard layout automatically
- Shows subtle inline suggestions
- Press Tab to convert, Esc to ignore
- Customizable keyboard shortcut (Cmd/Ctrl + S/E/R)
- Works in all input fields and textareas

🔐 Privacy First:
- No network requests — everything runs locally
- No analytics — we don't track anything
- No keystroke logging — your typing stays private
- Open source — fully auditable code

⚙️ Supported Layouts:
- English ↔ Hebrew

More layouts coming soon!
```

### 4. Create Missing Assets

#### Icons (16x16, 48x48)
You'll need to create smaller versions of your icon. Options:
- Use an image editor to resize `icon128.png`
- Or use online tools like https://www.icoconverter.com/

#### Screenshots
Take screenshots showing:
1. The popup with settings
2. The extension in action (suggestion UI)
3. Before/after example

### 5. Chrome Web Store Submission

1. **Developer Account**: 
   - Go to https://chrome.google.com/webstore/devconsole
   - Pay one-time $5 registration fee (if not already done)

2. **Upload Package**:
   - Click "New Item"
   - Upload `writeflip-v0.1.0.zip`
   - Fill in store listing details
   - Upload screenshots and icons
   - Add privacy policy URL

3. **Review Process**:
   - Usually takes 1-3 business days
   - Chrome team reviews for policy compliance
   - You'll get email notifications

### 6. Version Management

Before each release:
1. Update version in `package.json` and `manifest.json`
2. Update CHANGELOG if you have one
3. Run `npm run package` to create new ZIP
4. Submit to Chrome Web Store

### 7. Post-Deployment

- [ ] Monitor reviews and ratings
- [ ] Respond to user feedback
- [ ] Track any issues reported
- [ ] Plan next version updates

## Quick Commands

```bash
# Build for production
npm run build

# Create deployment package
npm run package

# Type check before deploying
npm run type-check
```

## Notes

- The ZIP file is automatically excluded from git (in .gitignore)
- Always test the extracted ZIP before submitting
- Keep the `dist/` folder for local testing
- Version number should match in both `package.json` and `manifest.json`
