import { SUPPORT_EMAIL } from '../config/site.js';

export const apps = [
  {
    id: "ipynb-viewer",
    name: "Ipynb Viewer",
    packageId: "com.solomonj.ipynbviewer",
    category: "Productivity",
    version: "3.0",
    versionCode: 22,
    lastUpdated: "2026-12-11",
    installsLabel: "226K+ installs",
    activeLabel: "40.8K+ active",
    shortDesc: "Offline-first Jupyter Notebook (.ipynb) & data science studio with Native rendering, 2D/3D Plotly charts, folder sync, and Dark/Light PDF exports.",
    longDesc: `Ipynb Viewer 3.0 is a fast, offline-first Jupyter Notebook (.ipynb) and data science viewer for developers, researchers, and students on Android.

Read notebooks natively offline with Markdown, LaTeX math, Python & JSON syntax highlighting, interactive 2D/3D Plotly charts, Bokeh, Altair/Vega-Lite, and GeoJSON maps—plus switch seamlessly between Native, Web Core, Web Lite, and optional Cloud (JupyterLab / Reveal.js Slides) engines. Connect local or Google Drive folders, open GitHub or Google Colab URLs directly, hide code/outputs/markdown, enter distraction-free fullscreen, and export edge-to-edge Dark/Light PDFs, standalone HTML, extracted charts, clean stripped notebooks, or Python/Markdown files. Also supports .py, .md, .csv, .tsv, and .json companion files.`,
    features: [
      "Offline Native Reader with Markdown, LaTeX math, Python/JSON highlighting, and offline 2D/3D Plotly charts",
      "Support for Bokeh, Altair/Vega-Lite, GeoJSON maps, HTML5 Canvas, animated GIFs, SVGs, and legacy nbformat 3.0+",
      "Multiple render engines: Native, Web Core, Web Lite, and optional Cloud (JupyterLab, Classic & Reveal.js Slides)",
      "Hide Code, Hide Outputs, and Hide Markdown toggles across engines + Distraction-Free Fullscreen mode",
      "Connect Local & Google Drive folders via Android SAF + open GitHub / Google Colab URLs directly",
      "Export edge-to-edge Light/Dark PDFs, Standalone HTML, Extract All Charts, Strip Outputs (.ipynb), .py, and .md",
      "Built-in companion viewers for .py, .md, .csv, .tsv, and .json files"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewer",
    badgeType: "badge-productivity",
    iconName: "FileCode",
    privacyPolicy: `
# Privacy Policy for Ipynb Viewer

**Last Updated:** December 11, 2026

At **Solomon Dev**, we care deeply about your privacy. This Privacy Policy explains how the **Ipynb Viewer** Android application (\`com.solomonj.ipynbviewer\`) handles your files, device data, and privacy preferences.

---

## 1. Overview of Data Practices
Ipynb Viewer is built with an **offline-first, privacy-first architecture**. We do **not** require account registration, sign-in, or personal profiles, and we do **not** collect personally identifiable information (PII) such as your name, email address, phone number, contacts, or precise physical location.

- **Local Offline Viewing (Default):** Opening, parsing, searching, rendering (Native, Web Core, and Web Lite engines), and exporting notebooks (PDF, HTML, Python, Markdown, Chart Extraction, and Strip Outputs) happen **100% locally on your device**.
- **Local Offline Cache & Recents:** To ensure fast reopening and offline access, opened notebooks (up to 50 MB per file, 100 MB total cache) and reading preferences (theme, font size, recent list, starred notebooks, and scroll position) are stored privately inside the app's protected on-device sandbox directory.

---

## 2. Optional Online Features & Ephemeral File Processing
Certain optional features require an internet connection and are **only triggered when you explicitly choose to use them**:

- **Optional Cloud Render (Ephemeral Processing):** If you explicitly select **Cloud Render** (JupyterLab, Classic, Reveal.js Slides, or Basic templates) and confirm the in-app privacy prompt, your selected \`.ipynb\` file (capped at 20 MB) is transmitted over encrypted **HTTPS** to our conversion service (\`soloyolo-ipynb-converter.hf.space\`) solely to convert the notebook into HTML using \`nbconvert\`. **This file data is processed strictly ephemerally in real time and is not stored permanently on our servers.** Once converted, the resulting HTML is returned to your device and cached locally for offline reuse.
- **GitHub & Direct Notebook URLs:** When you paste a GitHub, Google Colab, or direct \`.ipynb\` URL, the app downloads the notebook directly over HTTPS to your device's private offline cache.
- **Optional Online Chart & Map Assets:** Standard charts (including 2D/3D Plotly, HTML5 Canvas, PNG, JPEG, GIF, and SVG) render 100% offline. For specialized outputs that rely on external runtimes (such as Bokeh, Altair/Vega-Lite, or GeoJSON OpenStreetMap tiles via Leaflet), the viewer may load public CDN libraries or map tiles when online and falls back gracefully when offline.

---

## 3. Connected Folders, Google Drive & Device Permissions
Ipynb Viewer requests only the minimum capabilities needed to work reliably on Android:

* **Storage Access Framework (SAF) — Local & Google Drive Folders:** When you pick a single file or connect a Local or Google Drive folder, Android's system document picker grants the app read-only access strictly to the files or folders you select. We never scan unauthorized directories, never access your Google account credentials, and never upload your Google Drive files to our servers (unless you explicitly choose optional Cloud Render for a specific file).
* **Legacy External Storage (\`WRITE_EXTERNAL_STORAGE\`, Android 9 and below only):** Used strictly on older Android versions (API 28 and below) to save exported PDF, HTML, Python, Markdown, clean \`.ipynb\`, or extracted chart files to your \`Documents/IpynbViewer\` folder. On Android 10+, exports use modern scoped storage (\`MediaStore\`) without broad storage permissions.
* **Internet & Network State (\`INTERNET\`, \`ACCESS_NETWORK_STATE\`):** Used for optional Cloud Render, GitHub URL downloads, optional online chart/map libraries, Google Play Billing, and serving advertisements.
* **Google Advertising ID (\`com.google.android.gms.permission.AD_ID\`):** Used on Android 13+ by advertising partners (subject to your consent in EEA/UK/Switzerland) to serve ads, prevent ad fraud, and apply frequency capping.

---

## 4. Advertising, Mediation, Consent & In-App Purchases
To keep core offline notebook reading and basic Light PDF/Print exports free, the app displays advertisements (banners, home native/MREC, capped app-open ads, and optional rewarded ads for a 30-minute Studio Pass):

- **Google AdMob (Google LLC)** and **Unity Ads (Unity Technologies)** (via AdMob Bidding mediation) may collect and process device identifiers, Google Advertising ID (AAID), IP address, and basic ad interaction/diagnostic signals to serve ads, measure performance, and prevent fraud.
- **GDPR / EEA Consent (Google UMP):** Users in the European Economic Area (EEA), the UK, and Switzerland are presented with a Google-certified consent form before ads are requested. You can review or withdraw your consent anytime via **Settings > Ad Privacy Preferences** inside the app.
- **Google Play Billing & In-App Review:** Optional one-time purchases (**Remove Ads Forever**) and optional in-app rating prompts are processed securely by **Google Play**. We never see or store your payment card or billing details.

Review our third-party partners' privacy policies:
* **Google Privacy Policy:** [https://policies.google.com/privacy](https://policies.google.com/privacy)
* **Unity Ads Privacy Policy:** [https://unity.com/legal/game-player-and-app-user-privacy-policy](https://unity.com/legal/game-player-and-app-user-privacy-policy)

---

## 5. Data Retention & Deletion Policy (Including Google Data)
Because Ipynb Viewer does **not** use user accounts, login credentials, or cloud databases, we do **not** permanently store any of your personal data, notebook files, or Google Drive data on remote servers. Any notebook uploaded through the optional **Cloud Render** feature is processed ephemerally and discarded immediately after conversion—there is no permanent remote user data retained on our servers.

### How to delete your data & revoke access at any time:
1. **Delete Cached Notebooks & Cloud Renders In-App:** Open **Settings > Clear Cache** inside Ipynb Viewer to permanently delete all locally cached offline notebook copies and cached cloud renders (your original files on device or Google Drive are never deleted).
2. **Disconnect Google Drive or Local Folders:** Open **Folders** inside the app and disconnect/remove any linked local or Google Drive folder at any time to immediately revoke the app's persisted folder permission.
3. **Delete All Local App Data:** You can permanently erase all recent history, starred notebooks, preferences, and cached files via Android **Settings > Apps > Ipynb Viewer > Storage > Clear Storage / Clear Data**, or by uninstalling the app.
4. **Reset or Delete Google Advertising Data:** You can reset or permanently delete your Google Advertising ID and opt out of personalized ads at any time in Android **Settings > Privacy > Ads > Delete Advertising ID** (or manage consent via **Settings > Ad Privacy Preferences** in EEA/UK/Switzerland). To manage or delete data associated with your Google account or Google Ad Services, visit [Google My Activity](https://myactivity.google.com/) and [Google Ad Center](https://myadcenter.google.com/).

---

## 6. Children's Privacy
Ipynb Viewer is a developer and productivity utility intended for general audiences and is not directed to children under the age of 13 (or under 16 in the EEA). We do not knowingly collect personally identifiable information from children.

---

## 7. Changes to This Privacy Policy
We may update this Privacy Policy periodically to reflect new app capabilities, legal requirements, or third-party SDK updates. Any revisions will be posted on this page with an updated "Last Updated" date.

---

## 8. Contact Us
If you have any questions, privacy inquiries, or data deletion requests regarding Ipynb Viewer, please contact us at:

**Email:** [${SUPPORT_EMAIL}](mailto:${SUPPORT_EMAIL})  
**Developer:** Solomon Dev
    `
  },
  {
    id: "ipynb-viewer-pro",
    name: "Ipynb Viewer Pro",
    packageId: "com.solomonj.ipynbviewerpro",
    category: "Productivity",
    version: "3.0 (Pro v1.5)",
    versionCode: 9,
    lastUpdated: "2026-12-12",
    installsLabel: "2.1K+ installs",
    activeLabel: "600+ active",
    shortDesc: "100% ad-free, tracker-free Jupyter Notebook (.ipynb) & data science studio with Native rendering, 2D/3D Plotly, Drive folders, and all exports unlocked.",
    longDesc: `Ipynb Viewer Pro 3.0 is the dedicated, 100% ad-free and tracker-free Notebook Studio for developers, data scientists, researchers, and students on Android.

Built with zero advertising SDKs and zero Advertising ID permissions, Ipynb Viewer Pro gives you instant, unrestricted access to every studio capability: Native offline rendering with Markdown, LaTeX math, Python & JSON syntax highlighting, offline 2D/3D Plotly charts, Bokeh, Altair/Vega-Lite, and GeoJSON maps; Web Core, Web Lite, and optional Cloud (JupyterLab / Reveal.js Slides) engines; Independent Notebook Theme (Auto/Light/Dark), Hide Code/Outputs/Markdown, Distraction-Free Fullscreen, Local & Google Drive folders, GitHub/Colab URLs, and unlimited Dark/Light PDF, Standalone HTML, Python, Markdown, Chart Extraction, and Strip Outputs exports—plus built-in viewers for .py, .md, .csv, .tsv, and .json files.`,
    features: [
      "100% Ad-Free & Zero Ad Trackers — no ad SDKs, no Advertising ID permission, no paywalls",
      "Offline Native Reader with Markdown, LaTeX math, Python/JSON syntax, and offline 2D/3D Plotly charts",
      "Support for Bokeh, Altair/Vega-Lite, GeoJSON maps, HTML5 Canvas, animated GIFs, SVGs & legacy nbformat 3.0+",
      "4 Engines: Native, Web Core, Web Lite & optional Cloud (JupyterLab, Classic & Reveal.js Slides)",
      "Independent Notebook Theme (Auto/Light/Dark), Hide Code/Outputs/Markdown & Distraction-Free Fullscreen",
      "Connect Local & Google Drive folders via Android SAF + open GitHub / Google Colab URLs directly",
      "Every export unlocked: Dark/Light PDF, Standalone HTML, Extract Charts, Strip Outputs (.ipynb), .py & .md",
      "Built-in companion viewers for .py, .md, .csv, .tsv, and .json files"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewerpro",
    badgeType: "badge-productivity",
    iconName: "FileCode2",
    privacyPolicy: `
# Privacy Policy for Ipynb Viewer Pro

**Last Updated:** December 12, 2026

At **Solomon Dev**, we care deeply about your privacy. This Privacy Policy explains how the **Ipynb Viewer Pro** Android application (\`com.solomonj.ipynbviewerpro\`) handles your files, device data, and privacy preferences.

---

## 1. Zero Ads, Zero Trackers & Offline-First Design
Ipynb Viewer Pro is a dedicated paid edition built with a **strictly ad-free, tracker-free, offline-first architecture**:

- **Zero Advertising SDKs or Trackers:** Ipynb Viewer Pro does **not** include any advertising SDKs (no AdMob, no Unity Ads, no ad mediation) and does **not** request the Android Advertising ID (\`AD_ID\`) permission.
- **No Accounts or PII Collection:** We do **not** require account registration or sign-in, and we do **not** collect personally identifiable information (PII) such as your name, email address, phone number, contacts, or precise physical location.
- **100% Local Offline Processing (Default):** Opening, parsing, searching, rendering (Native, Web Core, and Web Lite engines), and exporting notebooks (PDF, HTML, Python, Markdown, Chart Extraction, and Strip Outputs) run **entirely on your device**.
- **Private On-Device Cache & Recents:** Opened notebooks (up to 50 MB per file, 100 MB total cache) and reading preferences (app theme, notebook canvas theme, font size, recents, starred items, and scroll position) are stored privately inside the app's protected on-device sandbox directory.

---

## 2. Optional Online Features & Ephemeral File Processing
Certain optional features require an internet connection and are **only triggered when you explicitly choose to use them**:

- **Optional Cloud Render (Ephemeral Processing):** If you explicitly select **Cloud Render** (JupyterLab, Classic, Reveal.js Slides, or Basic templates) and confirm the in-app privacy prompt, your selected \`.ipynb\` file (capped at 20 MB) is transmitted over encrypted **HTTPS** to our conversion service (\`soloyolo-ipynb-converter.hf.space\`) solely to convert the notebook into HTML using \`nbconvert\`. **This file data is processed strictly ephemerally in real time and is not stored permanently on our servers.** Once converted, the resulting HTML is returned to your device and cached locally for offline reuse.
- **GitHub & Direct Notebook URLs:** When you paste a GitHub, Google Colab, or direct \`.ipynb\` URL, the app downloads the notebook directly over HTTPS into your private on-device offline cache.
- **Optional Online Chart & Map Assets:** Standard charts (including 2D/3D Plotly, HTML5 Canvas, PNG, JPEG, GIF, and SVG) render 100% offline. For specialized outputs that rely on external runtimes (such as Bokeh, Altair/Vega-Lite, or GeoJSON OpenStreetMap tiles via Leaflet), the viewer may load public CDN libraries or map tiles when online and falls back gracefully when offline.

---

## 3. Connected Folders, Google Drive & Device Permissions
Ipynb Viewer Pro requests only minimal Android capabilities:

* **Storage Access Framework (SAF) — Local & Google Drive Folders:** When you pick a file or connect a Local or Google Drive folder, Android's system document picker grants the app read-only access strictly to the files or folders you choose. We never scan unauthorized directories, never access your Google account credentials, and never upload your Google Drive files to our servers (unless you explicitly choose optional Cloud Render for a specific file).
* **Legacy External Storage (\`WRITE_EXTERNAL_STORAGE\`, Android 9 and below only):** Used strictly on Android 9 (API 28) to save exported PDF, HTML, Python, Markdown, clean \`.ipynb\`, or extracted chart files to \`Documents/IpynbViewer\`. On Android 10+, exports use modern scoped storage (\`MediaStore\`).
* **Internet Access (\`INTERNET\`):** Used solely for optional Cloud Render, GitHub/Colab URL downloads, optional online chart/map libraries, and standard Google Play license/review services.

---

## 4. Third-Party Services
Ipynb Viewer Pro contains **no third-party advertising or analytics SDKs**. Standard app distribution, purchase verification, and optional in-app rating prompts are handled securely by **Google Play Services** under [Google's Privacy Policy](https://policies.google.com/privacy).

---

## 5. Data Retention & Deletion Policy (Including Google Data)
Because Ipynb Viewer Pro does **not** use user accounts, cloud databases, or advertising trackers, we do **not** permanently store any personal data, notebook files, or Google Drive data on remote servers. Any notebook sent through the optional **Cloud Render** feature is processed ephemerally and discarded immediately after conversion.

### How to delete your data & revoke access at any time:
1. **Delete Cached Notebooks & Cloud Renders In-App:** Open **Settings > Clear Cache** inside Ipynb Viewer Pro to permanently delete all locally cached offline notebook copies and cached cloud renders (your original device or Google Drive files are never deleted).
2. **Disconnect Google Drive or Local Folders:** Open **Folders** inside the app and remove any linked local or Google Drive folder at any time to immediately revoke the app's persisted folder permission.
3. **Delete All Local App Data:** You can permanently erase all recent history, starred notebooks, preferences, and cached files via Android **Settings > Apps > Ipynb Viewer Pro > Storage > Clear Storage / Clear Data**, or by uninstalling the app.
4. **Google Account & Play Data:** To manage or delete purchase or activity data associated with your Google account, visit [Google My Activity](https://myactivity.google.com/).

---

## 6. Children's Privacy
Ipynb Viewer Pro is a developer and productivity utility intended for general audiences and is not directed to children under the age of 13 (or under 16 in the EEA). We do not knowingly collect personally identifiable information from children.

---

## 7. Changes to This Privacy Policy
We may update this Privacy Policy periodically to reflect new app capabilities or legal requirements. Any revisions will be posted on this page with an updated "Last Updated" date.

---

## 8. Contact Us
For support, privacy inquiries, or data deletion requests regarding Ipynb Viewer Pro, please contact us at:

**Email:** [${SUPPORT_EMAIL}](mailto:${SUPPORT_EMAIL})  
**Developer:** Solomon Dev
    `
  },
  {
    id: "pdfolio",
    name: "PDFolio (PDF Reader Lite)",
    packageId: "com.solomonj.androidreaderlite",
    category: "Productivity",
    version: "1.4",
    versionCode: 5,
    lastUpdated: "2026-07-10",
    installsLabel: "200+ installs",
    activeLabel: "Offline AI",
    shortDesc: "Offline PDF companion with powerful tools (merge, split, protect, compress) and smart organization.",
    longDesc: `PDFolio is your ultimate offline PDF companion, combining powerful tools and smart organization in one sleek app. Designed to be fast, lightweight, and private, PDFolio gives you everything you need to view, create, edit, and manage your PDF documents with ease.

The app operates 100% offline, requires minimal permissions, and includes an advanced on-device AI-powered classification model to automatically organize your documents without sending any data to external servers.`,
    features: [
      "Advanced PDF Tools: Merge, split, compress, password-protect, and unlock PDFs",
      "Smart Offline AI: Automatically categorize documents using an on-device AI model",
      "Document Creation: Convert images to PDF, scan via camera, and save web pages to PDF",
      "Smooth Reader: Fast PDF rendering with dark mode, bookmarking, sorting, and zooming",
      "Privacy-First: Works 100% offline with zero cloud uploads or data sharing"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.androidreaderlite",
    badgeType: "badge-productivity",
    iconName: "BookOpen",
    privacyPolicy: `
# Privacy Policy for PDFolio (PDF Reader Lite)

**Last Updated:** June 11, 2026

This policy explains how **PDFolio** manages your files and privacy.

### 1. Data Processing
PDFolio is a local document reader. We do NOT upload your PDF documents, text selection, or reading history to any servers. All file indexing and parsing is handled locally on your device.

### 2. Permissions
- **Read External Storage:** Required to scan your device for PDF files and display them in your library.

### 3. Contact Us
For questions regarding the PDF reader, contact: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "emi-buddy",
    name: "EMI Buddy (EMI Tracker)",
    packageId: "com.solomonj.emitracker",
    category: "Finance",
    version: "1.4.1",
    versionCode: 9,
    lastUpdated: "2026-12-08",
    installsLabel: "1.1K+ installs",
    activeLabel: "Loan + Peer Ledger",
    shortDesc: "Track bank EMIs & money lent to friends. Smart loan calculator, payoff plans, Debt-to-Income checks & 9 AM alerts.",
    longDesc: `EMI Buddy v1.4.1 is your private offline financial assistant for loans and personal peer lending. Calculate Equated Monthly Installments (EMIs) across home, auto, and personal loans in seconds, compare payoff accelerators side-by-side, and keep your borrowing healthy with Debt-to-Income (DTI) checks.

Featuring a dedicated Loan + Peer Ledger dashboard, EMI Buddy tracks upcoming installments, money lent to or borrowed from friends with 1-tap WhatsApp reminders, local timezone 9:00 AM notifications, full amortization tables, and private CSV/PDF schedule exports.`,
    features: [
      "Personal Loan & Peer Ledger Dashboard: Track bank EMIs plus money lent/borrowed with friends & family",
      "WhatsApp Reminders & 9 AM Local Alerts: Timezone-accurate payment reminders without clutter",
      "What-If Loan Payoff Calculator: Compare Extra Monthly, Step-Up EMI % & Annual Bonus savings",
      "Debt-to-Income (DTI) Gauge & Detailed Amortization: Year/Month breakdowns of principal vs interest",
      "Offline CSV, PDF & JSON Backups: Export schedules cleanly using Android Scoped Storage",
      "Visual Insights: Charts showing principal vs interest savings across every loan"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.emitracker",
    badgeType: "badge-finance",
    iconName: "Calculator",
    privacyPolicy: `
# Privacy Policy for EMI Buddy

**Last Updated:** June 11, 2026

This Privacy Policy describes the data handling policies of **EMI Buddy**.

### 1. Financial Calculations
All financial entries, interest rates, and loan structures entered into EMI Buddy are computed locally. No financial profiles or calculation inputs are sent online.

### 2. Storage Permissions
- **Write External Storage:** Required solely to export PDF and Excel sheets containing your amortization schedules to your downloads folder.

### 3. Third-Party Ads
The app may contain standard ads served via Google AdMob, which may collect device identifiers for advertising purposes.

### 4. Contact Us
For support or inquiries: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "universal-reader",
    name: "Universal Reader",
    packageId: "com.solomonj.universalreader",
    category: "Productivity",
    version: "1.4",
    versionCode: 9,
    lastUpdated: "2026-11-25",
    installsLabel: "2.3K+ installs",
    activeLabel: "1.5K+ active · 5.0★",
    shortDesc: "Document viewing and companion for MS Office, PDF, IPYNB, code syntax, e-books, zip archives, emails, and CSVs.",
    longDesc: `Universal Reader is the ultimate document viewing and file companion designed for students, developers, and professionals. It allows you to organize, open, and read almost any file format inside a beautiful, unified workspace.

From Office documents (Word, Excel, PowerPoint) and interactive Jupyter Notebooks (.ipynb) to PDFs, e-books, email messages, code syntax, zip archives, and CSV data, Universal Reader handles your entire library in one place—100% offline, secure, and fast. You can create custom workspaces with emoji tags, perform deep offline text searches, and project notebooks in a slideshow mode.`,
    features: [
      "Format Support: Open MS Office (DOCX, XLSX, PPTX), PDFs, e-books, and ZIP archives",
      "Jupyter Notebook Companion: Cell-level rendering, edit cells, and slideshow presentation mode",
      "Code Syntax Highlight: Read-only viewer supporting syntax highlighting for over 30 languages",
      "Deep Offline Search: Instantly search keywords across all your local files with text snippets",
      "Custom Workspaces: Group files into organized projects with emoji icons and custom colors",
      "Data Tables & Charts: View CSV/TSV files in a clean grid and visualize data as charts",
      "E-mails & Calendars: Open and read Outlook message files (.msg, .eml) and calendar schedules (.ics)",
      "Security First: 100% offline indexing and rendering with absolute data privacy"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.universalreader",
    badgeType: "badge-productivity",
    iconName: "BookOpenText",
    privacyPolicy: `
# Privacy Policy for Universal Reader

**Last Updated:** June 11, 2026

Universal Reader is built to ensure document security and user privacy.

### 1. File Isolation
Universal Reader does not copy, upload, or share your opened files. Everything remains stored locally.

### 2. Permissions
- **Read External Storage:** Required to locate and open text, markup, or PDF files.

### 3. Contact Email
For inquiries: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "tamil-quiz",
    name: "Tamil Quiz (GK)",
    packageId: "com.solomonj.tamilquiz",
    category: "Education",
    version: "3.0.0",
    versionCode: 4,
    lastUpdated: "2026-12-04",
    installsLabel: "1.4K+ installs",
    activeLabel: "5.0★ · 3,650 Qs",
    shortDesc: "3,650+ verified Tamil GK questions across 12 TNPSC topics, all 1,330 Thirukkurals, and 6 offline 3D arcade games.",
    longDesc: `Tamil Quiz v3.0.0 is a completely rebuilt Flutter 3D offline general knowledge and TNPSC exam companion in Tamil.

Explore 3,650 verified multiple-choice questions organized across 12 subjects and 73 progressive levels—covering Polity, History, Science, Geography, Tamil Literature, and Sports—alongside a complete offline collection of all 1,330 Thirukkurals and 6 tactile Arcade mini-games (Rapid Fire, Survival, Connections, Who/What Am I?, Word Scramble, and Hangman).`,
    features: [
      "3,650+ Verified Tamil GK Questions across 12 TNPSC & GK subjects and 73 playable levels",
      "Complete 1,330 Thirukkurals built in as a daily wisdom & streak companion",
      "6 Offline 3D Arcade Modes: Rapid Fire, Survival, 100 Connections, 150 Mysteries, 200 Scrambles & Hangman",
      "Zero-Loss Progress & Tactile 3D UI: Light/Dark/System themes tuned cleanly for Tamil script",
      "100% offline play support — zero sign-in or constant internet required"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.tamilquiz",
    badgeType: "badge-education",
    iconName: "Award",
    privacyPolicy: `
# Privacy Policy for Tamil Quiz

**Last Updated:** June 11, 2026

Tamil Quiz is committed to providing a fun, safe, and educational gaming experience.

### 1. User Scores and Analytics
The game does not collect any personal identifier data. Player levels and high scores are saved locally using internal shared preferences.

### 2. Advertisement
This application may show advertisements using Google AdMob or Google Play Services. These networks may collect basic device ID details for serving non-personalized ads.

### 3. Contact Email
Reach out at: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "bible-ot-quiz",
    name: "Bible Quiz (OT & NT)",
    packageId: "com.solomonj.biblequiz",
    category: "Education",
    version: "2.0.0",
    versionCode: 5,
    lastUpdated: "2026-12-04",
    installsLabel: "5.0★ Rated",
    activeLabel: "66 Books · EN + தமிழ்",
    shortDesc: "3,920 bilingual English & Tamil scripture trivia questions across all 66 Old & New Testament books plus 6 arcade games.",
    longDesc: `Bible Quiz v2.0.0 expands from Old Testament trivia into a complete 66-book Old & New Testament scripture challenge in both English and Tamil.

With 3,920 verified questions (1,960 per language), 100 paired English/Tamil daily verses, live inline EN ↔ தமிழ் switching, and 6 relaxing 3D Arcade mini-games (Connections, Who Am I?, Word Scramble, Hangman, Rapid Fire, and Survival), Bible Quiz makes solo study and family Bible challenges effortless offline.`,
    features: [
      "Complete 66 Books Covered: 3,920 verified English & Tamil questions across Old & New Testaments",
      "Live Inline EN ↔ தமிழ் Switching: Flip any round between English and Tamil on the spot",
      "6 Bilingual Arcade Games: 100 Connections, 150 Mysteries, 200 Word Scrambles, Hangman, Rapid Fire & Survival",
      "100 Paired Daily Verses: Clean bilingual scripture cards for daily reading",
      "Zero Accounts & 100% Offline: Progress, unlocked levels, and coins remain privately on your phone"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.biblequiz",
    badgeType: "badge-education",
    iconName: "Book",
    privacyPolicy: `
# Privacy Policy for Bible OT Quiz

**Last Updated:** June 11, 2026

Bible OT Quiz details its privacy and data handling practices below.

### 1. Information Gathering
The app collects no registration information, profile data, or physical coordinates. All quiz completions are stored locally.

### 2. Third-Party Integrations
The application integrates with standard Google Play services.

### 3. Contact Support
Email: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "onegrid",
    name: "OneGrid",
    packageId: "com.solomonj.personal",
    category: "Productivity",
    version: "1.4.3",
    versionCode: 8,
    lastUpdated: "2026-05-05",
    installsLabel: "100+ installs",
    activeLabel: "Local + Sheets",
    shortDesc: "A minimalist dashboard combining tasks, projects, notes, and direct Google Sheets sync in a magazine UI.",
    longDesc: `OneGrid is a premium, design-first productivity dashboard. Combining a stunning, magazine-inspired interface with powerful organization tools, OneGrid helps you manage tasks, projects, notes, and habits in a unified, distraction-free grid.

Your data belongs completely to you. OneGrid syncs directly to your own Google Drive via Google Sheets. With no hidden servers and no third-party databases, you enjoy 100% privacy, transparency, and offline availability. Mark daily habits, track complex projects with subtasks, and edit rich text notes with style.`,
    features: [
      "Stunning Magazine UI: A fluid, premium interface making organization a pleasure",
      "Your Data, Your Cloud: Syncs directly to your personal Google Drive / Google Sheets",
      "Project Management: Organize complex goals into projects with expandable subtasks",
      "Rich Text Notes: Capture and format ideas with bold, italic, and styled layouts",
      "Smart Daily View: Focus on what matters today with deadline-based sorting",
      "Privacy First: Data lives strictly on your device and private Google Drive sandbox",
      "OneGrid Pro: Lifetime access upgrade for unlimited cloud sync and global data purge"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.personal",
    badgeType: "badge-productivity",
    iconName: "Grid",
    privacyPolicy: `
# Privacy Policy for OneGrid

**Last Updated:** June 11, 2026

This policy explains how **OneGrid** protects your daily planner logs.

### 1. Absolute Local Storage
Your notes, habits, calendars, and tasks are private to you. OneGrid stores all inputs locally on your device's secure sandbox storage. We do NOT operate cloud syncing servers, meaning we have zero access to your thoughts, schedules, or journals.

### 2. Permissions
- No special system permissions (like Camera, Contacts, or Location) are required to use this application.

### 3. Support Contact
If you have questions, please reach out to: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "tanglish-bible",
    name: "Tanglish Bible",
    packageId: "com.solomonj.tanglishbible.tanglish_bible",
    category: "Education",
    version: "1.1.0",
    versionCode: 5,
    lastUpdated: "2026-12-15",
    installsLabel: "500+ installs",
    activeLabel: "390+ active · 5.0★",
    shortDesc: "Read the Bible in Roman Tamil (Tanglish), Tamil & English offline with Audio TTS, Home Widget & WhatsApp Verse Cards.",
    longDesc: `Tanglish Bible v1.1.0 is a fast, offline-first Roman Tamil (Tanglish), Tamil, and English Bible built for readers who understand Tamil naturally but prefer Latin/Romanized script—with 100% ad-free scripture reading across Home, Reader, Search, and Saved views.

Includes a customizable Home Screen Verse-of-the-Day Widget Studio, WhatsApp Status Verse Card Maker, Reading Journey streaks with crisp Light & Dark contrast, Audio Text-to-Speech (TTS), full-text chapter search across all 66 books, Google UMP privacy controls, and local DB Backup & Restore.`,
    features: [
      "Complete 66 Books Offline in Roman Tamil (Tanglish), தமிழ் & English",
      "Home Screen Verse Widget Studio with custom wallpapers, darkness slider & quick language toggle",
      "Verse Card Maker for effortless WhatsApp Status & Story sharing",
      "Reading Journey & Streaks with dynamic chapter tracking and local DB Backup/Restore",
      "Text-to-Speech (TTS) Audio Player & full-text keyword search",
      "Eye-friendly Material 3 edge-to-edge layout across light & dark themes"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.tanglishbible.tanglish_bible",
    badgeType: "badge-education",
    iconName: "BookOpen",
    privacyPolicy: `
# Privacy Policy for Tanglish Bible

**Last Updated:** July 25, 2026

At Solomon Dev, we care deeply about your privacy. This Privacy Policy describes how the **Tanglish Bible** mobile application handles user data.

### 1. Overview of Data Practices
The Tanglish Bible application is designed with a **privacy-first approach**. We do not collect, store, or transmit any personal identifiable information (PII) such as your name, email address, phone number, contacts, or location. All user-created data (such as bookmarked verses, notes, reading progress, and theme settings) is stored entirely on your device and is never sent to our servers.

### 2. Device Permissions
To provide its core features, the application utilizes the following device capabilities:
- **Internet Access (android.permission.INTERNET):** Used exclusively to download and display advertisements from Google AdMob. No personal data is transmitted.
- **Access Network State (android.permission.ACCESS_NETWORK_STATE):** Allows the app to verify whether an active internet connection is available before attempting to request ads.
- **Audio Output / Text-to-Speech:** Uses the system's native text-to-speech engine to read verses aloud. No audio data or voice recording is collected.
- **Local Storage:** Used to store the offline Bible database (bible.db) and user configurations (theme settings, font sizes, and bookmarks) privately on your device.

### 3. Third-Party Services
The application integrates with Google AdMob to deliver advertisements. Google AdMob may collect and process device identifiers, advertising IDs, and IP addresses to serve ads. You can opt-out of personalized ads via your Android settings under Privacy > Ads.

### 4. Data Deletion Policy & Instructions
Because Tanglish Bible does not require user accounts, register emails, or upload any of your inputs, we do not store any of your personal data, bookmarks, or reading logs on external servers. All of your user preferences and database configurations are stored strictly locally on your device.

Since no data is stored on our servers, there is no remote data to delete.

**How to delete your local data at any time:**
- **Local App Data & Bookmarks:** You can permanently delete all local bookmarks, notes, configurations, and database configs by clearing the App's storage data on your phone (Settings > Apps > Tanglish Bible > Storage > Clear Data / Clear Storage) or simply by uninstalling the App from your device.
- **Advertising Identifiers:** You can reset or delete your advertising tracking ID in your device settings (Settings > Privacy > Ads > Reset/Delete Advertising ID).

### 5. Contact Us
If you have questions, please reach out to: **${SUPPORT_EMAIL}**
    `
  },
  {
    id: "zip",
    name: "Zip",
    packageId: "com.solomonj.zipgame",
    category: "Games",
    version: "1.1.0",
    versionCode: 3,
    lastUpdated: "2026-12-14",
    installsLabel: "440+ installs",
    activeLabel: "205+ active",
    shortDesc: "Connect numbers in a single continuous stroke! 150+ Hamiltonian puzzles, Impossible 12×12 mode, 10 3D skins & Boosters.",
    longDesc: `Zip v1.1.0 is a tactile one-line Hamiltonian path puzzle game where you connect numbered checkpoints in exact sequence while filling every open tile on the board.

Now with instant launch startup, smooth progression from Hard Level 50 into Impossible 12×12 challenges, a Playground Lab for custom boards, strategic Boosters (Magnet, Freeze, X-Ray), 10 3D board skins, Google UMP privacy controls, and offline progress stored privately on device.`,
    features: [
      "150+ Solvable Hamiltonian Path Levels scaling from 5×5 to Impossible 12×12 mode",
      "Playground Lab: Generate custom solvable boards up to 12×12 anytime",
      "Tactical Boosters & 10 3D Board Skins: Magnet, Freeze, X-Ray + haptic stroke feedback",
      "WhatsApp Share Card & Offline Progress: Zero accounts, streaks stored privately on device"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.zipgame",
    badgeType: "badge-education",
    iconName: "Gamepad2",
    privacyPolicy: `
# Privacy Policy for Zip

**Last Updated:** August 30, 2026

At Solomon Dev, we care deeply about your privacy. This Privacy Policy describes how the **Zip** mobile application handles user data.

### 1. Overview of Data Practices
The Zip application is designed with a privacy-first approach. We do not collect, store, or transmit any personal identifiable information (PII) such as your name, email address, phone number, contacts, or precise physical location.

All user-created game progress (such as completed levels, earned stars, XP points, unlocked board/path skins, booster inventories, daily hurdle streaks, and sound/vibration preferences) is stored entirely locally on your device via secure local storage (SharedPreferences) and is never sent to or saved on external servers.

### 2. Device Permissions & System Usage
To provide its core gameplay and features, the application utilizes the following device capabilities:
- **Internet Access (android.permission.INTERNET):** Used exclusively to fetch and display advertisements provided by Google AdMob. No personal user data is collected or transmitted by our application.
- **Access Network State (android.permission.ACCESS_NETWORK_STATE):** Allows the app to verify whether an active internet connection is available before attempting to request banner, interstitial, or rewarded video advertisements.
- **Haptic Vibration (android.permission.VIBRATE):** Provides subtle tactile feedback during gameplay when drawing paths, passing numbered checkpoints, or completing puzzles. Can be toggled off at any time in the in-game settings menu.
- **Local Device Storage:** Used to store game progress files, skin configurations, and local high scores privately on your device.

### 3. Third-Party Services
The application integrates with Google AdMob (Google LLC) to deliver in-game banner, interstitial, and rewarded video advertisements. Google AdMob may collect and process device identifiers, Google Advertising IDs (AAID), and IP addresses to serve ads, prevent fraud, and report ad analytics.

You can manage or opt out of personalized advertising at any time through your Android device settings under Settings > Privacy > Ads.

### 4. Data Deletion Policy & Instructions
Because Zip does not require user account registration, email sign-in, or upload any of your gameplay data to remote cloud servers, we do not hold or store any of your personal data on external databases.

Since no user data is stored on external servers, there is no remote cloud data to request deletion of.

**How to delete your local data at any time:**
- **Local App Progress & Settings:** You can permanently wipe all local game progress, level stars, skin unlocks, booster counts, and configurations by clearing the app's storage on your device (Settings > Apps > Zip > Storage > Clear Storage / Clear Data) or simply by uninstalling the application.
- **Advertising Identifiers:** You can reset or delete your device's advertising tracking ID in your device settings (Settings > Privacy > Ads > Reset / Delete Advertising ID).

### 5. Contact Us
If you have any questions or concerns regarding this Privacy Policy or data practices, please reach out to us at:
**${SUPPORT_EMAIL}**
    `
  },
  {
    id: "wend",
    name: "Wend",
    packageId: "com.solomonj.wend",
    category: "Games",
    version: "1.0.2",
    versionCode: 3,
    lastUpdated: "2026-12-14",
    installsLabel: "Zen Word Puzzle",
    activeLabel: "100 Campaign Levels",
    shortDesc: "A minimalist word path puzzle game. Connect letters along tactile winding paths, navigate maze obstacles, and solve brain-teasing levels.",
    longDesc: `Wend v1.0.2 is an engaging word path puzzle and brain game designed for casual players and word puzzle enthusiasts alike. Trace letter paths across grid boards, navigate around central obstacle walls, and discover hidden words with instant launch startup and 100% ad-free puzzle gameplay.

Featuring clean tactile visuals, gentle haptic vibration feedback, 100 progressive campaign levels across 4 chapters, daily puzzle challenges, strategic booster powers (Spark, Scan, Reveal), and Google UMP privacy controls, Wend stores all of your progress, stars, and coin balances strictly locally on your device.`,
    features: [
      "Tactile Word Paths: Drag and connect adjacent letter tiles to discover hidden words",
      "100 Handcrafted Campaign Levels: Progress through Apprentice, Decryption, Master, and Grandmaster chapters",
      "Tactical Power-Ups: Use Spark (letter flash), Scan (ghost trail sweep), and Reveal boosters",
      "Daily Challenge Mode: Solve fresh daily puzzles and build your monthly trophy streak",
      "Haptic Tactile Feedback: Enjoy subtle tactile vibration cues when dragging and completing words",
      "100% Privacy-First & Offline: Game progress and settings are stored locally on your device with zero tracking"
    ],
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.solomonj.wend",
    badgeType: "badge-education",
    iconName: "Gamepad2",
    privacyPolicy: `
# Privacy Policy for Wend

**Last Updated:** November 7, 2026

At **Solomon Dev**, we care deeply about your privacy. This Privacy Policy describes how the **Wend: Word Path Puzzle** mobile application handles user data.

---

## 1. Overview of Data Practices
The Wend application is designed with a strict privacy-first approach. We do **not** collect, store, or transmit any personal identifiable information (PII) such as your real name, email address, phone number, contact list, device location, or sensitive personal data.

All user-generated game progress—such as completed levels, stars earned (1–3 stars), coin balance, hint booster inventories (Spark, Scan, Reveal), daily puzzle streaks, sound/music settings, and haptic vibration preferences—is stored **entirely locally on your device** via secure local sandbox storage (\`SharedPreferences\`) and is **never** sent to or stored on external servers.

---

## 2. Device Permissions & System Usage
To deliver smooth, responsive word puzzle gameplay and features, the application utilizes the following device capabilities and permissions:

* **Internet Access (\`android.permission.INTERNET\`):** Used exclusively to fetch and display advertisements provided by Google AdMob (banner ads, interstitial level-transition ads, and rewarded hint videos). No personal gameplay data or personal information is transmitted by our application.
* **Access Network State (\`android.permission.ACCESS_NETWORK_STATE\`):** Allows the app to check whether an active internet connection is available before attempting to request banner, interstitial, or rewarded advertisements from Google AdMob.
* **Google Advertising ID (\`com.google.android.gms.permission.AD_ID\`):** Required on Android 13+ (API level 33+) by Google AdMob to deliver non-personalized or personalized ads, detect and prevent ad fraud, and apply frequency capping.
* **Haptic Vibration (\`android.permission.VIBRATE\`):** Provides gentle tactile feedback during gameplay when dragging paths across letter tiles, spelling valid words, completing puzzles, or encountering invalid paths. Can be toggled off at any time in the in-game settings menu.
* **Wake Lock (\`android.permission.WAKE_LOCK\`):** Used by the Google Mobile Ads SDK to prevent the device screen from sleeping unexpectedly during rewarded video ad playback.
* **Local App Sandbox Storage:** Used to store puzzle progress, campaign level stars, booster counts, and game configurations privately within the app's protected sandbox directory on your device. No sensitive external storage permissions (\`READ_EXTERNAL_STORAGE\` or \`WRITE_EXTERNAL_STORAGE\`) are requested or required.

---

## 3. Third-Party Services
The application integrates with **Google AdMob (Google LLC)** to serve in-game advertisements (banners, interstitials, and optional rewarded videos for hints/lives). Google AdMob may collect and process device identifiers, Google Advertising IDs (AAID), and IP addresses to serve ads, combat fraud, and analyze ad metrics in compliance with Google's Privacy Policy.

* **Google Privacy Policy:** [https://policies.google.com/privacy](https://policies.google.com/privacy)
* **Google Ad Settings:** You can manage or opt out of personalized advertising at any time through your Android device settings under **Settings > Privacy > Ads**.

---

## 4. Children’s Privacy
Wend is a family-friendly word puzzle game suitable for general audiences of all ages. We do not knowingly collect any personally identifiable information from children under the age of 13 (or under 16 in the European Economic Area). If you believe that a child has provided us with personal information, please contact us immediately, and we will take prompt action.

---

## 5. Data Deletion Policy & Instructions
Because Wend **does not require account registration, login credentials, or cloud synchronization**, we do not maintain or store any of your personal gameplay data on remote servers or external databases.

Since no user data is stored on external cloud servers, there is no remote cloud data to request deletion of.

### How to delete your local data at any time:
1. **Local App Progress & Settings:** You can permanently delete all local game progress, cleared levels, star ratings, coin balances, booster inventories, and preferences at any time by clearing the app's storage on your device: **Settings > Apps > Wend > Storage > Clear Storage / Clear Data** *(Alternatively, uninstalling the app permanently deletes all associated local data)*.
2. **Advertising Identifiers:** You can reset or delete your device's advertising tracking identifier at any time via Android system settings: **Settings > Privacy > Ads > Reset / Delete Advertising ID**.

---

## 6. Changes to This Privacy Policy
We may periodically update this Privacy Policy to reflect app updates, regulatory requirements, or service improvements. Any updates will be published with a revised "Last Updated" date.

---

## 7. Contact Us
If you have any questions, feedback, or concerns regarding this Privacy Policy or our data practices, please reach out to us at:

**Email:** [${SUPPORT_EMAIL}](mailto:${SUPPORT_EMAIL})  
**Developer:** Solomon Dev
    `
  }
];
