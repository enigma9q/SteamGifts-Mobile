# SteamGifts Mobile Layout

A customizable userscript that makes [SteamGifts](https://www.steamgifts.com/) easier to use on mobile devices while preserving the original site's functionality.

**Current version: 1.3.27**

- ESGST's Unhide Giveaway Button uses the same final action slot as the native Hide button, with no placeholder when neither is available.
- The ESGST Entered Game Highlighter star and count appear before game titles.
- When the ESGST giveaway popup and SteamGifts description/entry controls are enabled together, the layout directly supports ESGST's own Description shortcut inside its Enter/Leave container, arranging the pair horizontally with or without the popup; a rendered-height fallback keeps controls inside the card.
- Mobile tooltip bubbles are hidden by default; enable **Show tooltips** in Mobile settings to restore them. Native giveaway entry behavior and description controls are unchanged.

## Changes since 1.3.13

- Theme inbox context, unread envelope, nested replies, and Mark as Read; make message actions easier to tap.
- Increase formatting toolbar contrast and touch targets while retaining native ESGST actions and settings.
- Responsive Winners/send-key table with full-width key, larger existing key actions and clearly labeled sent/received status. No key is read or submitted by the layout change.

- Mirror the native Messages, Giveaways Created and Giveaways Won notification counters and preserve their original click actions. Move the mobile/desktop switch and layout settings into the navigation drawer header.
- Responsive, theme-aware styling for the original won-giveaway and ended-giveaway notification popups (requires live verification).
- Detect extraction activity from the visible Cancel button or loading progress and hide provisional entry controls, including legacy/icon-only buttons, without hiding external giveaway links.

- Hide entry/leave actions while ESGST's extractor is in its Cancel/loading state, then allow native controls after final processing; external giveaway links remain available.
- Theme ESGST's neutral toolbar controls in light and black modes, preserving native action colors, and give the floating scroll-to-top button a contrasting gray style.

- Hide entry/leave actions for confirmed ended extractor results while extraction is in progress; retain the external giveaway link.
- Optional Epic/GOG integration places the ownership panel launcher in the mobile navigation menu and the store ownership badges on the game artwork. Turning support off restores the add-on’s own interface.

- Header unread-message counter with a larger envelope icon and bolder points.
- Full-width discussion headings, a compact themed user profile and extractor toolbar / artwork / avatar alignment.
- Responsive ESGST popup actions, settings popouts, extracted giveaway cards and entry statistics.
- Best-effort restoration of the previous native browser zoom on Back/Forward without permanently limiting pinch-to-zoom.
- The project owner tested earlier builds on mobile and confirmed the ended-giveaway notification. The current version includes subsequent fixes; compatibility with all browser and add-on combinations has not been verified.

## Features

- Manually switch between original and mobile layouts using the screen icon in the navigation drawer or the floating mobile-view button.
- Light and black themes, a compact header, and a slide-out navigation menu.
- Responsive giveaway cards, detail pages, and Won, Created and Entered pages.
- Larger touch targets, aligned giveaway restriction icons and native entry/leave actions.
- Improved Deals, Discussions and Messages layouts.
- Adjustable text and icon sizes, including giveaway descriptions, with live previews, plus/minus controls and reset to defaults.
- Responsive image viewer with zoom and navigation; improved native media viewers and tooltips.
- Optional layout compatibility for ESGST and the separate [Epic/GOG ownership checker](https://github.com/enigma9q/SteamGifts---Epic-and-GoG-ownership).
- Search and browse controls in separate, non-scrolling sections above the native ad sidebar.
- Readable ESGST genre/category strip in black theme.
- ESGST settings: compact two-column action buttons, full-width feature list, and a separate feature detail view with a back button.

## Installation

1. Install a compatible userscript manager, such as Tampermonkey or Violentmonkey, in your browser.
2. Open the [userscript installation link](https://raw.githubusercontent.com/enigma9q/SteamGifts-Mobile/main/SteamGifts-Mobile.user.js).
3. Confirm installation in your userscript manager.
4. Visit SteamGifts. Open the navigation menu and select its gear icon to customize the layout.

If the mobile layout is disabled, use the floating phone button in the top-left corner to enable it again.

## Compatibility and support

The script modifies the SteamGifts page layout and stores preferences locally in your browser. It does not automatically enter giveaways. ESGST and the Epic/GOG ownership checker are separate projects and are not bundled with this script. Compatibility with every combination of add-on settings and browser versions has not been verified.

Report bugs or suggestions through the repository's Issues tab. Please include your browser, userscript manager, script version, affected page, and relevant add-on settings. Remove any Steam keys or private account details from screenshots.

Normal view
<img width="2658" height="777" alt="normal" src="https://github.com/user-attachments/assets/e4198fe7-cebd-4f9d-aaa0-35e71be32a28" />

With ESGST and theme
<img width="2658" height="768" alt="withESGST" src="https://github.com/user-attachments/assets/f06ac9e3-406a-4dc7-a2c4-d7a16830abe5" />



## Developers

- **Theodoros OhYeah ([@enigma9q](https://github.com/enigma9q))** — project owner and developer
- **ChatGPT (OpenAI)** — co-developer, AI-assisted implementation

This is an unofficial community userscript and is not affiliated with SteamGifts or Valve.
