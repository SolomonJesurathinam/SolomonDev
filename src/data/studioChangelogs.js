export const STUDIO_CHANGELOGS = [
  {
    id: 'cl-tanglish-bible-1-1-0',
    app_id: 'tanglish-bible',
    version: '1.1.0',
    buildCode: 5,
    release_date: '2026-12-15',
    apps: { name: 'Tanglish Bible' },
    added: [
      'Added Google UMP GDPR & US State privacy consent controls in Settings while keeping Home, Scripture, Search & Saved 100% ad-free',
      'Added subtle Tanglish Bible branding & direct Play Store links across Verse Card, WhatsApp text, and Verse-of-the-Day shares',
      'Expanded Google Play localized store listings across 6 international Tamil diaspora markets (UK, Canada, Australia, Singapore, Malaysia & Tamil India)',
    ],
    improved: [
      'Enabled R8 shrinking with full AppWidget ProGuard rules & verified all 22 automated widget/service checks',
      'Updated Privacy Policy & Support links to solomonj.com plus added gentle milestone in-app review prompts',
    ],
    fixed: [
      'Fixed Light Mode contrast bugs across Bible Journey milestones so all 15 chapter numbers and labels stay crisp',
    ],
    removed: [],
  },
  {
    id: 'cl-zip-1-1-0',
    app_id: 'zip',
    version: '1.1.0',
    buildCode: 3,
    release_date: '2026-12-14',
    apps: { name: 'Zip' },
    added: [
      'Added Google UMP GDPR & US State privacy consent with Settings Ad Privacy controls',
      'Added AdMob + Unity Ads bidding mediation, on-demand Rewarded hints, and Home/Level-Select adaptive banners',
      'Added in-app review prompts on milestone victories & direct Wend word-puzzle discovery in Settings',
    ],
    improved: [
      'Removed artificial 2-second splash delay for instant puzzle startup and enabled R8 release shrinking',
      'Balanced starter booster inventory (3 hints) and updated Privacy/Support links to solomonj.com',
    ],
    fixed: [
      'Eliminated background rewarded-ad preloading leaks and removed debug test-unit fallback in production',
      'Fixed smooth progression from Hard Level 50 into Impossible 12×12 mode and ensured singleTop launch stability',
    ],
    removed: [],
  },
  {
    id: 'cl-wend-1-0-2',
    app_id: 'wend',
    version: '1.0.2',
    buildCode: 3,
    release_date: '2026-12-14',
    apps: { name: 'Wend' },
    added: [
      'Added Google UMP GDPR & US State privacy consent plus AdMob + Unity Ads bidding mediation',
      'Added a single slim Adaptive Banner on the Campaign Map only — keeping Home and Gameplay 100% ad-free',
      'Added milestone in-app review prompts, Play Store share links, and Zip puzzle discovery in Settings',
    ],
    improved: [
      'Removed 2.4-second splash delay and blocking dictionary load on startup for instant launch',
      'Enabled R8 release shrinking, dynamic PackageInfo versioning, and passed all 111 automated tests',
    ],
    fixed: [
      'Fixed a critical silent coin-balance reset bug (energy == 20 || >= 500) so earned coins persist reliably',
      'Eliminated eager rewarded-ad preloading on startup and dismissal so rewarded hints load strictly on demand',
    ],
    removed: [],
  },
  {
    id: 'cl-ipynb-viewer-pro-3-0',
    app_id: 'ipynb-viewer-pro',
    version: '3.0',
    buildCode: 9,
    release_date: '2026-12-12',
    apps: { name: 'Ipynb Viewer Pro' },
    added: [
      'Full 3.0 Studio engines: Native (Markwon + LruCache), Web Core, Web Lite & optional Cloud (JupyterLab / Reveal.js)',
      'Independent Notebook Canvas Theme (Light default + Auto/Dark switcher), Hide Code/Outputs/Markdown & Fullscreen mode',
      'Local & Google Drive SAF folder tree support plus companion viewers for .py, .md, .csv, .tsv & .json',
    ],
    improved: [
      'Unified free/pro Gradle architecture trimming proRelease APK down to ~6.55 MB (~9.8 MB leaner)',
      '100% ad-free & tracker-free binary: zero AdMob, Unity Ads, UMP SDKs or AD_ID permissions',
    ],
    fixed: [
      'Preserved Home shortcut & File Manager launcher icons seamlessly via activity-alias',
      'Fixed Core dark mode JSON error styling & pruned stale recents on cache clear',
    ],
    removed: ['Removed all advertising SDK dependencies and consent prompts from Pro flavor'],
  },
  {
    id: 'cl-ipynb-viewer-3-0',
    app_id: 'ipynb-viewer',
    version: '3.0',
    buildCode: 22,
    release_date: '2026-12-11',
    apps: { name: 'Ipynb Viewer' },
    added: [
      'All-new Native offline rendering engine alongside Web Core, Web Lite & optional Cloud (nbconvert / Reveal.js)',
      'Offline 2D/3D Plotly charts, Bokeh, Altair/Vega-Lite & GeoJSON support plus Dark/Light PDF, HTML, Chart & Strip-Outputs exports',
      'Built-in companion viewers for .py, .md, .csv, .tsv & .json files plus GitHub / Google Colab URL opening',
    ],
    improved: [
      'Added Independent Notebook Theme (Light default), floating scroll-to-top & interactive Outline / TOC drawer',
      'Integrated Google UMP consent, Unity Ads bidding & optional 30-min Rewarded Studio Pass with Remove Ads IAP',
    ],
    fixed: [
      'Fixed WhatsApp/Telegram content:// URI crashes by caching opened files reliably inside local sandbox storage',
      'Fixed file picker MIME filters greying out .ipynb files on Samsung & Xiaomi devices',
    ],
    removed: [],
  },
  {
    id: 'cl-emi-buddy-1-4-1',
    app_id: 'emi-buddy',
    version: '1.4.1',
    buildCode: 9,
    release_date: '2026-12-08',
    apps: { name: 'EMI Buddy' },
    added: [
      'Added accurate local device timezone lookup for 9:00 AM EMI payment & Peer Ledger reminders',
      'Added Google UMP privacy consent & Ad Privacy Preferences tile inside Settings',
    ],
    improved: [
      'Enabled R8 code/resource shrinking and adaptive AdMob + Unity Ads bidding without tab-switch banner churn',
      'Hardened Android 11–16 Scoped Storage CSV, PDF, and JSON backup exports using temporary share sheets',
    ],
    fixed: [
      'Fixed 30-second splash blocking risk and prevented redundant interstitial preloading on launch',
      'Resolved all 105 unit & UI navigation checks with zero static analysis warnings',
    ],
    removed: [],
  },
  {
    id: 'cl-tamil-quiz-3-0-0',
    app_id: 'tamil-quiz',
    version: '3.0.0',
    buildCode: 4,
    release_date: '2026-12-04',
    apps: { name: 'Tamil Quiz' },
    added: [
      'Complete Flutter 3D tactile rebuild with 3,650 verified Tamil GK questions across 12 TNPSC categories (73 levels)',
      'Bundled complete 1,330 Thirukkurals as a daily wisdom & streak challenge',
      'Launched 6 new Offline Arcade modes: Rapid Fire, Survival, Connections (100), Who/What Am I (150), Word Scramble (200) & Hangman',
    ],
    improved: [
      'Migrated legacy classic level progress automatically with +50 bonus coins per unlocked level',
      'Added Dark / Light / System themes, 2s splash screen & Google UMP consent integration',
    ],
    fixed: [
      'Fixed large-screen/ChromeOS layout responsiveness and concurrent interstitial ad guards',
    ],
    removed: [],
  },
  {
    id: 'cl-bible-quiz-2-0-0',
    app_id: 'bible-ot-quiz',
    version: '2.0.0',
    buildCode: 5,
    release_date: '2026-12-04',
    apps: { name: 'Bible Quiz (OT & NT)' },
    added: [
      'Expanded from Old Testament-only to all 66 Old & New Testament books (3,920 verified English & Tamil questions)',
      'Added 100 paired English/Tamil Daily Bible Verses and live inline EN ↔ தமிழ் language switching across modes',
      'Launched 6 tactile 3D Offline Arcade games alongside classic book-by-book quizzes',
    ],
    improved: [
      'Zero-malformed SQLite question dataset verification across every OT and NT chapter mapping',
      'Preserved legacy level unlocks cleanly with +50 bonus coins on first launch',
    ],
    fixed: [
      'Fixed 5-mystery round pacing in Who/What Am I and responsive landscape contrast issues',
    ],
    removed: [],
  },
  {
    id: 'cl-universal-reader-1-4',
    app_id: 'universal-reader',
    version: '1.4',
    buildCode: 9,
    release_date: '2026-11-25',
    apps: { name: 'Universal Reader' },
    added: [
      'Anchored Adaptive Banners & Android 15/16 Edge-to-Edge WindowInsets handling across all 10 dynamic viewer modules',
      'Non-intrusive Go Pro chip on Home hero with instant main-thread banner removal upon Lifetime Pro unlock/restore',
    ],
    improved: [
      'Expanded Recent Files history from 10 to 40 items and cached transient external URIs from WhatsApp/Telegram reliably',
      'Upgraded pdfviewer module (v1.1.4) and guarded internal WebView redirects cleanly',
    ],
    fixed: [
      'Eliminated Home tab-switch banner destruction churn and Office/Email toolbar inset overlaps',
      'Fixed Recent Files image routing and adapter delete index mismatches',
    ],
    removed: [],
  },
  {
    id: 'cl-ipynb-viewer-2-6',
    app_id: 'ipynb-viewer',
    version: '2.6',
    buildCode: 18,
    release_date: '2026-11-24',
    apps: { name: 'Ipynb Viewer' },
    added: [
      'Event-driven cold-start AppOpenAd transition with strict warm-start suppression so multitasking stays interruption-free',
      'Anchored Adaptive Banner inside the notebook WebView reading screen',
    ],
    improved: [
      'Offloaded Ads SDK initialization to background thread to avoid blocking cold startup',
    ],
    fixed: [
      'Eliminated 1.5s hardcoded splash timer race condition on slower mobile networks',
    ],
    removed: [],
  },
  {
    id: 'cl-wend-1-0-1',
    app_id: 'wend',
    version: '1.0.1',
    buildCode: 2,
    release_date: '2026-11-16',
    apps: { name: 'Wend' },
    added: [
      'Preloaded validated game dictionary at startup (replacing 67 placeholder definitions) across all 100 campaign levels',
    ],
    improved: [
      'Added real-time campaign progress syncing and automatic scroll to active level on exit',
    ],
    fixed: [
      'Locked Speed Rush during first-time tutorial and prevented duplicate coin farming on level replays',
    ],
    removed: [],
  },
  {
    id: 'cl-tanglish-bible-1-0-3',
    app_id: 'tanglish-bible',
    version: '1.0.3',
    buildCode: 4,
    release_date: '2026-09-06',
    apps: { name: 'Tanglish Bible' },
    added: [
      'Home Screen Verse of the Day Widget Studio with custom wallpapers, darkness slider & instant language switch',
      'Reading Stats & Bible Journey dashboard with dynamic reading duration thresholds, streaks & local DB Backup/Restore',
    ],
    improved: [
      'Full Android 15/16 Edge-to-Edge & display cutout inset compliance',
      'Localized verse book names and references automatically alongside active translation selection',
    ],
    fixed: [
      'Fixed audio narration voice selector contrast in light/dark themes and bottom navigation bar insets',
    ],
    removed: [],
  },
  {
    id: 'cl-zip-1-0-1',
    app_id: 'zip',
    version: '1.0.1',
    buildCode: 2,
    release_date: '2026-08-30',
    apps: { name: 'Zip' },
    added: [
      'Unlocked Impossible difficulty mode (12×12 grids) and expanded Playground Lab custom grid builder up to 12×12',
      '10 tactile 3D board skins plus strategic Boosters (Magnet, Freeze, X-Ray) across 150+ Hamiltonian stroke levels',
    ],
    improved: [
      'Added RepaintBoundary canvas caching, 3D adaptive launcher icons & WhatsApp solved-grid share card',
    ],
    fixed: [
      'Reset default starter hint/booster balances cleanly and refined victory navigation guards',
    ],
    removed: [],
  },
  {
    id: 'cl-pdfolio-1-4',
    app_id: 'pdfolio',
    version: '1.4',
    buildCode: 5,
    release_date: '2026-07-10',
    apps: { name: 'PDFolio' },
    added: [
      'Offline PDF reader & utility suite: merge, split, compress, lock/unlock & smart on-device AI file sorting',
      'Camera document scan & multi-image to PDF creator',
    ],
    improved: [
      'Streamlined dark mode reader & offline storage indexing with zero server uploads',
    ],
    fixed: [
      'Hardened local PDF file filtering and junk document categorization',
    ],
    removed: [],
  },
  {
    id: 'cl-onegrid-1-4-3',
    app_id: 'onegrid',
    version: '1.4.3',
    buildCode: 8,
    release_date: '2026-05-05',
    apps: { name: 'OneGrid' },
    added: [
      'Magazine-style productivity grid uniting tasks, multi-step project subtasks, daily habits & rich text notes',
      'Optional personal Google Drive / Google Sheets cloud backup without proprietary servers',
    ],
    improved: [
      'Clean offline local sandbox core with instant dark/light polish',
    ],
    fixed: [
      'Resolved subtask deletion sync issues and navigation bar transparency spacing',
    ],
    removed: [],
  },
];
