export const STUDIO_RESOURCES = [
  {
    id: 'play-store-launch-checklist',
    title: 'Play Store Pre-Launch, Policy & Data Safety Checklist',
    description:
      'Production release checklist before uploading a signed .aab: catches short-description price/promo policy rejections, app-ads.txt mismatches, Pro/Free flavor IDs, and Data Safety parity.',
    type: 'Studio Kit',
    category: 'Play Store',
    isStudioKit: true,
    filename: 'play-store-release-checklist.md',
    internalRoute: '/privacy',
    internalLabel: 'Open Privacy Hub',
    previewLines: [
      '[x] Short desc (<=80 chars): No "Free", "Ad-free", "Best", "#1"',
      '[x] app-ads.txt: Google AdMob + Unity lines live on domain root',
      '[x] Free vs Pro flavors: Separate applicationId & zero AD_ID in Pro',
      '[x] Cold start offline check: All readers work in airplane mode',
    ],
    snippet: `# Google Play Pre-Release Audit (Solomon J Studio)

## 1. Store Listing Compliance
- [ ] Title <= 30 chars, clean brand without keyword stuffing
- [ ] Short description <= 80 chars (NO words: free, ad-free, discount, #1, best)
- [ ] Screenshots match current UI & show dark/light readability

## 2. Manifest, Permissions & Flavors
- [ ] Correct versionCode bump (> previous production code)
- [ ] Paid / Pro flavor removes AD_ID permission & ad SDK dependencies
- [ ] Exact Storage / SAF scopes only (no unapproved MANAGE_EXTERNAL_STORAGE)

## 3. Monetization & Domain Compliance
- [ ] Verify https://solomondev.pages.dev/app-ads.txt returns 200 OK
- [ ] Privacy URL points cleanly to /privacy?app=<app-id>

## 4. Offline Smoke Test (Real Device in Airplane Mode)
- [ ] Open local sample file / notebook / PDF cleanly with zero crashes
- [ ] Verify export flow (PDF PrintManager / CSV share sheet)`,
  },
  {
    id: 'android-r8-apk-shrink-rules',
    title: 'Android R8 & Split ABI Configuration for Tiny Offline APKs',
    description:
      'Battle-tested Gradle Kotlin DSL and ProGuard keep rules used to ship native offline Android utilities around ~6-8 MB without breaking JSON parsing, ViewModels, or WebView bridges.',
    type: 'Template',
    category: 'Android',
    isStudioKit: true,
    filename: 'android-r8-shrink-rules.kts',
    snippet: `// app/build.gradle.kts — Release Optimization Profile
android {
  buildTypes {
    release {
      isMinifyEnabled = true
      isShrinkResources = true
      proguardFiles(
        getDefaultProguardFile("proguard-android-optimize.txt"),
        "proguard-rules.pro"
      )
    }
  }

  // Generate clean per-ABI APKs or lean AAB bundles
  bundle {
    abi { enableSplit = true }
    density { enableSplit = true }
    language { enableSplit = true }
  }
}

// proguard-rules.pro (Essential Keep Rules)
-keepattributes *Annotation*
-keepclassmembers class * {
  @android.webkit.JavascriptInterface <methods>;
}
-assumenosideeffects class android.util.Log {
  public static *** d(...);
  public static *** v(...);
}`,
  },
  {
    id: 'github-actions-aab-release',
    title: 'GitHub Actions Signed Android .aab CI Workflow',
    description:
      'Minimal CI workflow for Android Kotlin/Java & Flutter apps: caches Gradle cleanly, runs unit tests on PRs, decodes your release keystore from Secrets, and builds a signed .aab bundle.',
    type: 'Template',
    category: 'Automation',
    isStudioKit: true,
    filename: 'android-release.yml',
    snippet: `name: Android CI & Signed AAB

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4

      - name: Run Unit Tests
        run: ./gradlew testReleaseUnitTest

      - name: Build Release App Bundle
        if: github.ref == 'refs/heads/main'
        run: ./gradlew bundleRelease

      - name: Upload AAB Artifact
        if: github.ref == 'refs/heads/main'
        uses: actions/upload-artifact@v4
        with:
          name: release-aab
          path: app/build/outputs/bundle/release/*.aab`,
  },
  {
    id: 'zero-upload-browser-starter-pack',
    title: 'Zero-Upload Browser Utilities: .ipynb, PDF & JSON/CSV Inspector',
    description:
      'Skip third-party SaaS paywalls. Test local Jupyter notebook rendering with charts, visual page-by-page PDF split/merge, or CSV/JSON validation straight inside your browser RAM.',
    type: 'Studio Kit',
    category: 'Dev Tools',
    isStudioKit: true,
    internalRoute: '/tools',
    internalLabel: 'Explore All 9 Web Tools',
    secondaryRoutes: [
      { to: '/tools/ipynb-viewer', label: 'Open .ipynb Viewer' },
      { to: '/tools/pdf-tools', label: 'Open PDF Studio' },
      { to: '/tools/code-inspector', label: 'JSON & CSV Inspector' },
    ],
    snippet: `Included Client-Side Runtimes on /tools:

1. /tools/ipynb-viewer
   - Parses .ipynb JSON in memory, renders Markdown + KaTeX equations
   - Hydrates Plotly, Vega-Lite, Bokeh & GeoJSON in local sandboxed cache
   - Exports clean .py, .md, .ipynb or stripped-output notebook

2. /tools/pdf-tools
   - Visual pdf.js page-grid thumbnails in local Web Worker
   - Drag-reorder PDFs & images, Rotate 90deg, Odd/Even/Custom split via pdf-lib

3. /tools/code-inspector
   - JSON validator/formatter, sortable CSV table explorer + Markdown preview`,
  },
];

/**
 * Derive accurate CTA copy & source host for both Studio Kits and Supabase links.
 */
export function resolveResourceDisplay(res) {
  if (!res) {
    return { kind: 'docs', ctaLabel: 'Open Resource', domain: 'solomonj.com' };
  }

  if (res.isStudioKit) {
    if (res.internalRoute && !res.filename) {
      return {
        kind: 'internal',
        ctaLabel: res.internalLabel || 'Open Tool',
        domain: 'Built-in Studio Suite',
      };
    }
    return {
      kind: 'snippet',
      ctaLabel: res.filename?.endsWith('.md') ? 'View Checklist & Copy' : 'View & Copy Snippet',
      domain: 'Built-in Studio Kit',
    };
  }

  const rawUrl = (res.url || '').trim();
  const lowerUrl = rawUrl.toLowerCase();
  let domain = 'External';
  try {
    domain = new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {}

  if (lowerUrl.endsWith('.pdf')) {
    return { kind: 'download', ctaLabel: 'Download PDF', domain };
  }
  if (domain.includes('github.com')) {
    return {
      kind: 'github',
      ctaLabel: res.type === 'Cheat Sheet' ? 'Open Cheat Sheet' : 'View on GitHub',
      domain,
    };
  }
  if (res.type === 'Repository' || res.type === 'Template') {
    return { kind: 'github', ctaLabel: 'View Repository', domain };
  }
  return { kind: 'docs', ctaLabel: 'Open Official Docs', domain };
}
