import { withPlayUtm } from '../config/site.js';

export const APP_GUIDES = [
  {
    id: 'local-first-2026-offline-apps',
    title: 'Local-First in 2026: Why People Are Ditching Cloud Wrappers for Offline Apps',
    category: 'Trending',
    coverImage: '/blog/local-first-2026.webp',
    appId: 'ipynb-viewer-pro',
    appName: 'Ipynb Viewer Pro',
    toolSlug: '/tools',
    toolLabel: 'Explore All 9 Zero-Upload Web Tools',
    playUrl: withPlayUtm(
      'https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewerpro',
      'blog_local_first',
      'blog_guide'
    ),
    created_at: '2026-12-13T10:00:00+00:00',
    reading_time: 5,
    views: 0,
    likes: 0,
    published: true,
    isStaticGuide: true,
    content: `Think about how ridiculous simple file tasks have become on the web. You want to merge two 3-page PDFs, inspect a 400 KB Python notebook, or check how much interest an extra monthly payment saves on your loan — and before the page even finishes loading, three popups demand you create an account, verify your email, upload your file to a remote server, and hit a "2 files per day" paywall.

In 2026, browsers and phones are fast enough that **uploading small utility files to someone else's cloud server makes no technical sense anymore**.

### The Real Cost of "Cloud Wrapper" Utility Sites
Modern phones pack desktop-class multi-core CPUs, and modern browsers execute WebAssembly, Canvas rendering, and local Cache Storage at near-native speed. Yet hundreds of wrapper sites still bounce tiny files back and forth across the ocean just to run a 20-millisecond script — while monetizing or logging the documents you upload.

| Workflow Comparison | Traditional "Free" Cloud Wrapper | Local-First Web & Android Studio |
| --- | --- | --- |
| Where your file goes | Uploaded to third-party remote servers | Stays strictly inside local device RAM |
| Airplane mode / Train travel | Spinner freezes or login fails | Works completely offline after first load |
| Daily file caps | "Upgrade to Pro after 2 PDFs" | Zero caps, zero watermarks, zero sign-in |
| Speed on large docs | Bound by upload + queue latency | Instant client-side rendering & export |

### What Local-First Actually Looks Like in Practice
Across the 11 Android apps and 9 web utilities on this site, every core workflow avoids unnecessary servers:
1. **Browser Cache + Client Runtimes:** Heavy engines like interactive notebook charting (\`Plotly\`, \`Vega-Lite\`, \`Bokeh\`) and PDF thumbnail workers (\`pdf.js\`) are only downloaded **when you open them**, persisted in your own browser cache, and executed offline inside a sandboxed tab.
2. **Whole Databases Held Locally:** Our Tanglish Bible web reader stores all **66 books (31,100 verses)** as lightweight static edge chunks (~81 KB avg gzipped) instead of taxing every chapter click with an external database query.
3. **Stripped-Permission Android Companions:** When you graduate from quick browser checks to daily offline usage, native apps like **PDFolio**, **EMI Buddy**, and **Ipynb Viewer Pro** run cleanly inside airplane mode with zero forced cloud accounts.

> If a tool can solve your problem cleanly inside your own device's memory, it should never ask for your password or a copy of your file first.

Try opening a real \`.ipynb\` notebook, PDF, or EMI schedule right now in the [Zero-Upload Browser Tools Hub](/tools) — then turn off Wi-Fi mid-session and watch it keep working.`,
  },
  {
    id: 'hidden-math-15-year-loan-prepayments',
    title: 'The Hidden Math of a 15-Year Loan: Why Year 1 Feels Stuck (And How One Habit Cuts Years Off)',
    category: 'App Guide',
    coverImage: '/blog/loan-math-prepayment.webp',
    appId: 'emi-buddy',
    appName: 'EMI Buddy',
    toolSlug: '/tools/emi-calculator',
    toolLabel: 'Run Your Own Loan What-If',
    playUrl: withPlayUtm(
      'https://play.google.com/store/apps/details?id=com.solomonj.emitracker',
      'blog_loan_math',
      'blog_guide'
    ),
    created_at: '2026-12-11T10:00:00+00:00',
    reading_time: 4,
    views: 0,
    likes: 0,
    published: true,
    isStaticGuide: true,
    content: `Nothing feels more discouraging than checking your loan statement after twelve full monthly payments — and realizing your loan balance barely moved.

On a standard **₹25,00,000** home loan at **8.75%** over **15 years**, your fixed EMI is **₹24,986/month**. Over Year 1 you send the bank **₹2,99,832** of hard-earned salary. Where does that money actually go?

- **₹2,15,418 (72%)** vanishes strictly into **bank interest**.
- Only **₹84,417 (28%)** actually reduces what you owe.

### Why Compound Interest Front-Loads the Pain
Under reducing-balance amortization, interest every single month is computed on your **remaining principal**. Because principal is highest in Years 1 through 5, fixed EMIs spend most of their energy feeding interest until the crossover year arrives late in the schedule.

Here is the real math when you stack three realistic **What-If Habits** instead of sticking passively to the baseline EMI:

| Payoff Strategy (₹25L @ 8.75%) | Monthly Outflow (Yr 1) | Payoff Timeline | Total Interest Paid | Total Saved |
| --- | --- | --- | --- | --- |
| Baseline Fixed EMI (No extra) | ₹24,986 / mo | 15y (180 EMIs) | ₹19,97,519 | — |
| Add Extra +₹10,000/mo only | ₹34,986 / mo | 8y 6m (102 EMIs) | ₹10,44,947 | ₹9,52,572 |
| +₹5k/mo + 8%/yr Step-Up + ₹1L Annual Bonus | ₹29,986 / mo | **6y 4m (76 EMIs)** | **₹8,31,397** | **₹11,66,122** |

![EMI Buddy Android Loan Comparison & Financial Tools](/images/apps/screens/emi-buddy-2.webp)

### Why Annual Step-Up Beats Waiting for a Windfall
Doubling your EMI on Day 1 feels impossible when budgets are tight. Instead, raising your payment by **5% to 8% once per year** — right after annual increments — plus dropping one yearly bonus every 12th month directly crushes principal before next year's interest can compound on it.

1. Open our interactive [Smart EMI Calculator](/tools/emi-calculator) (works across \`INR\`, \`USD\`, \`EUR\`, and \`GBP\`).
2. Enter your exact loan balance and rate, then toggle **What-If Payoff Accelerators** (\`Extra Monthly\`, \`Step-Up EMI %\`, and \`Annual Bonus\`).
3. Scroll to the **Amortization Schedule**, filter any year, track the **Paid Off %** bar, or download a complete CSV sheet.

![Amortization Schedule & Active Loan Overview in EMI Buddy](/images/apps/screens/emi-buddy-1.webp)

When you're ready to track active EMIs, due-date reminders, and even friendly lent/borrowed ledgers privately offline on your phone, download **EMI Buddy** on Google Play.`,
  },
  {
    id: 'why-free-pdf-converters-are-a-privacy-trap',
    title: 'Why Free Online PDF Converters Are a Privacy Trap — And How Local PDF Tools Work',
    category: 'App Guide',
    coverImage: '/blog/private-pdf-browser.webp',
    appId: 'pdfolio',
    appName: 'PDFolio',
    toolSlug: '/tools/pdf-tools',
    toolLabel: 'Try Visual PDF Studio Offline',
    playUrl: withPlayUtm(
      'https://play.google.com/store/apps/details?id=com.solomonj.pdfolio',
      'blog_pdf_privacy',
      'blog_guide'
    ),
    created_at: '2026-12-09T10:00:00+00:00',
    reading_time: 4,
    views: 0,
    likes: 0,
    published: true,
    isStaticGuide: true,
    content: `Think about the files you combine or split most often: bank statements for a visa application, tax returns, salary slips, lease agreements, and government ID scans.

Yet when most people Google *"merge pdf free"*, the top results upload every single page to an anonymous cloud server before handing back a download link. Even "auto-deleted in 1 hour" policies still put sensitive unencrypted identity documents on third-party infrastructure over public Wi-Fi.

### Inside Zero-Upload Browser PDFs (\`pdf-lib\` + \`pdf.js\`)
Our local [Visual PDF Studio](/tools/pdf-tools) takes the opposite approach: **not a single byte of your PDF leaves your device**.

![PDFolio Document Organizer & Local Scanner on Android](/images/apps/screens/pdfolio-1.webp)

Instead of an upload endpoint, your browser performs the entire pipeline inside local tab memory:
1. **Local Worker Thumbnails:** The first time you drop PDFs, a client-side \`pdf.js\` Web Worker caches into Browser Storage and paints visual Page-1 or full-page grid thumbnails locally.
2. **Visual Drag & Split Control:** Drag PDF cards into exact order in **Merge**, or visually tap pages (\`All\`, \`Odd\`, \`Even\`, or individual clicks) in **Visual Split** without memorizing syntax like \`2-5, 9\`.
3. **Sideways Phone Scans to Crisp A4 PDF:** Drag multiple JPG/PNG/WebP photos onto **Images to PDF**, click **Rotate 90°** on sideways captures, drag to reorder, and generate a clean A4 or exact-fit PDF straight in RAM.

| Capability | Browser PDF Studio | PDFolio Android App |
| --- | --- | --- |
| Server uploads | Zero (runs in browser RAM) | Zero (100% offline on phone) |
| Visual Merge & Page Split | Drag-reorder + page thumbnails | Full multi-doc split, merge & reorder |
| Camera Scan & Crop | From existing JPG / PNG / WebP | Live edge-detection camera scanner |
| Folder Storage & Signatures | Instant 1-click download | Built-in folders, signatures & vault |

Next time you need to strip a cover sheet off a payslip or combine rent receipts, open **PDF Studio** once — and feel free to disconnect Wi-Fi before clicking Merge.`,
  },
  {
    id: 'open-ipynb-notebooks-offline-flight-train',
    title: 'Opening Jupyter .ipynb Notebooks on a Flight or Train Without Colab or Internet',
    category: 'App Guide',
    coverImage: '/blog/ipynb-offline-travel.webp',
    appId: 'ipynb-viewer',
    appName: 'Ipynb Viewer',
    toolSlug: '/tools/ipynb-viewer',
    toolLabel: 'Open .ipynb Viewer in Browser',
    playUrl: withPlayUtm(
      'https://play.google.com/store/apps/details?id=com.solomonj.ipynbviewer',
      'blog_ipynb_travel',
      'blog_guide'
    ),
    created_at: '2026-12-07T10:00:00+00:00',
    reading_time: 4,
    views: 0,
    likes: 0,
    published: true,
    isStaticGuide: true,
    content: `Picture this: you're boarding a two-hour flight or sitting on a train with patchy 4G before a data science review. A teammate sends \`experiment_v4.ipynb\` over WhatsApp or Google Drive — and when you tap it on Android, your phone replies *"No app can open this file"*, while Google Colab spins endlessly waiting for a runtime handshake.

A Jupyter \`.ipynb\` file isn't magic cloud state — under the hood, it's just clean structured JSON containing your Python cells, Markdown prose, KaTeX math equations, ANSI terminal outputs, and rich chart specs.

![Ipynb Viewer 3.0 Dark Studio Canvas, Chart Rendering & PDF Export](/images/ipynb-v3-banner.webp)

### Why Notebooks Break on Mobile Viewers (And How We Solved It)
Most quick viewers dump raw JSON or strip out rich cell outputs. Inside **Ipynb Viewer 3.0** on Android and our companion [Online .ipynb Viewer](/tools/ipynb-viewer):

1. **Readable Light & True Dark Canvas:** Notebooks default to crisp document contrast (matching JupyterLab Light or Studio Dark), automatically highlighting Python keywords, ANSI progress colors (\`tqdm\`/tracebacks), and inline \`attachment:\` images.
2. **On-Demand Interactive Charts:** Rich cell outputs — \`Plotly\`, \`Vega-Lite\`, \`Bokeh\`, and \`GeoJSON\` maps — hydrate with cached client runtimes instead of showing blank white boxes.
3. **Clean Exports for Git & Submissions:** Turn any notebook into a standalone \`.py\` script, Markdown doc, high-resolution **PDF export** (via native PrintManager on Android), or **Strip Outputs** cleanly before committing to GitHub.

![Rendering Interactive Plots & Notebooks Smoothly on Android](/images/apps/screens/ipynb-viewer-1.webp)

> **Pro tip:** Already have a public GitHub blob URL or Colab link? Paste it directly into the browser viewer URL bar to pull and inspect the notebook live — plus export a local \`.ipynb\` copy right to your Downloads folder.`,
  },
];

export function getStaticGuideById(id) {
  return APP_GUIDES.find((g) => g.id === id) || null;
}

export function resolveBlogCover(post) {
  if (!post) return '/blog/local-first-2026.webp';
  if (post.coverImage) return post.coverImage;
  if (post.cover_image) return post.cover_image;
  const titleLower = (post.title || '').toLowerCase();
  if (titleLower.includes('kotlin multiplatform') || titleLower.includes('kmp')) {
    return '/blog/kmp-2026.webp';
  }
  if (titleLower.includes('gemini') || post.category === 'AI') {
    return '/blog/gemini-ai-nano.webp';
  }
  if (titleLower.includes('compose') || titleLower.includes('android') || post.category === 'Android') {
    return '/blog/android-studio.webp';
  }
  return '/blog/local-first-2026.webp';
}
