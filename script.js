/* ==========================================================================
   OmniKitHub.com - Main Global JavaScript  |  v3.0
   Features: Dark/Light Mode, Instant Live Search, Category Filter,
             Clean Print & Print Text Only Fallback, Smart Related Tools (all 48 tools),
             Site-wide Favicon & Theme Color, Deferred Ad Loading
   ========================================================================== */

/* --------------------------------------------------------------------------
0. Settings (change here, nothing else needs editing)
   -------------------------------------------------------------------------- */
const OMNIKIT_CONFIG = {
    monetagEnabled: true,          // set to false to switch the Monetag vignette ad off on every page
    monetagZone: "12505240",
    monetagSrc: "https://n6wxm.com/vignette.min.js",
    monetagDelayMs: 2500,          // ad loads after the page is ready, so it does not slow the page down
    themeColor: "#4f46e5"
};

function omniReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
}

function omniStore(action, key, value) {
    try {
        return action === "get" ? localStorage.getItem(key) : localStorage.setItem(key, value);
    } catch (_) { return null; }   // private mode / blocked storage
}

/* --------------------------------------------------------------------------
1. Dark / Light Theme Toggle Engine
   -------------------------------------------------------------------------- */
function initTheme() {
    const themeToggleBtn = document.getElementById("theme-toggle");
    const body = document.body;

    if (!themeToggleBtn) return;

    const savedTheme = omniStore("get", "omnikithub_theme") || "light";

    if (savedTheme === "dark") {
        body.classList.remove("light-theme");
        body.classList.add("dark-theme");
        body.setAttribute("data-theme", "dark");
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        body.classList.remove("dark-theme");
        body.classList.add("light-theme");
        body.setAttribute("data-theme", "light");
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }

    themeToggleBtn.addEventListener("click", () => {
        if (body.classList.contains("dark-theme")) {
            body.classList.remove("dark-theme");
            body.classList.add("light-theme");
            body.setAttribute("data-theme", "light");
            omniStore("set", "omnikithub_theme", "light");
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            body.classList.remove("light-theme");
            body.classList.add("dark-theme");
            body.setAttribute("data-theme", "dark");
            omniStore("set", "omnikithub_theme", "dark");
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
    });
}

/* --------------------------------------------------------------------------
2. Live Search Filter for Tools
   (the homepage has its own faster version that replaces this one; this stays as a safe fallback)
   -------------------------------------------------------------------------- */
function filterTools() {
    const searchInput = document.getElementById("tool-search");
    if (!searchInput) return;

    const filterText = searchInput.value.toLowerCase().trim();
    const toolCards = document.querySelectorAll(".tool-card");

    toolCards.forEach(card => {
        const titleEl = card.querySelector("h3");
        const descEl = card.querySelector("p");

        const title = titleEl ? titleEl.innerText.toLowerCase() : "";
        const description = descEl ? descEl.innerText.toLowerCase() : "";
        const category = card.getAttribute("data-category") ? card.getAttribute("data-category").toLowerCase() : "";

        if (title.includes(filterText) || description.includes(filterText) || category.includes(filterText)) {
            card.style.display = "flex";
        } else {
            card.style.display = "none";
        }
    });
}

/* --------------------------------------------------------------------------
3. Category Filtering Engine (fallback, see note above)
   -------------------------------------------------------------------------- */
function filterCategory(categoryName, element = null) {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const toolCards = document.querySelectorAll(".tool-card");
    const searchInput = document.getElementById("tool-search");

    if (searchInput) searchInput.value = "";

    filterButtons.forEach(btn => btn.classList.remove("active"));

    if (element) {
        element.classList.add("active");
    } else {
        filterButtons.forEach(btn => {
            if (btn.getAttribute("onclick") && btn.getAttribute("onclick").includes("'" + categoryName + "'")) {
                btn.classList.add("active");
            }
        });
    }

    toolCards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");

        if (categoryName === "all" || cardCategory === categoryName) {
            card.style.display = "flex";
        } else {
            card.style.display = "none";
        }
    });
}

function initSearchAndCategory() {
    const searchInput = document.getElementById("tool-search");
    if (searchInput) {
        // one listener is enough ("input" fires for typing, paste, voice and mobile keyboards)
        searchInput.addEventListener("input", () => filterTools());
    }

    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => {
        if (btn.getAttribute("onclick")) return;
        btn.addEventListener("click", function () {
            let category = this.getAttribute("data-category");
            if (!category) category = "all";
            filterCategory(category, this);
        });
    });
}

/* --------------------------------------------------------------------------
4. Remove Legacy Duplicate Button Bars (If any exist in DOM)
   -------------------------------------------------------------------------- */
function removeLegacyDuplicateBars() {
    document.querySelectorAll(".omnikit-auto-buttons").forEach(el => el.remove());
}

/* --------------------------------------------------------------------------
5. Clean Element Print & "Print Text Only" Fallback Helper
   -------------------------------------------------------------------------- */
function escapeHtmlSafe(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function printElementClean(selectorOrEl, docTitle = "") {
    const target = typeof selectorOrEl === "string"
        ? document.querySelector(selectorOrEl)
        : selectorOrEl;
    if (!target) {
        window.print();
        return;
    }

    const dir = target.getAttribute("dir") || document.dir || "ltr";
    const contentHtml = target.innerHTML;
    const win = window.open("", "_blank", "width=850,height=650");

    if (!win) {
        window.print();
        return;
    }

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="en" dir="${escapeHtmlSafe(dir)}">
<head>
<meta charset="UTF-8">
<title>${escapeHtmlSafe(docTitle || document.title || "Print")}</title>
<style>
  @page { size: A4; margin: 15mm; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    color: #111827;
    background: #ffffff;
    line-height: 1.65;
    margin: 0;
    padding: 0;
    direction: ${escapeHtmlSafe(dir)};
  }
  img { max-width: 100%; height: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #334155; padding: 6px 8px; }
</style>
</head>
<body>${contentHtml}</body>
</html>`);
    win.document.close();

    setTimeout(() => {
        try {
            win.focus();
            win.print();
        } finally {
            setTimeout(() => {
                try { win.close(); } catch (_) {}
            }, 250);
        }
    }, 250);
}

function printTextOnlyContent(customText = "") {
    let text = customText;

    if (!text) {
        const outputEl = document.querySelector("#outputText, #output, #resultText, #result, .tool-output, [data-print-output]");
        const inputEl = document.querySelector("#noteInput, #user-input, #textInput, textarea");

        if (outputEl) {
            text = outputEl.value !== undefined ? outputEl.value : outputEl.innerText;
        }
        if ((!text || !text.trim()) && inputEl) {
            text = inputEl.value !== undefined ? inputEl.value : inputEl.innerText;
        }
    }

    if (!text || !text.trim()) {
        alert("No text found to print.");
        return;
    }

    const paragraphs = text
        .trim()
        .split(/\r?\n\r?\n/)
        .map(p => `<p>${escapeHtmlSafe(p).replace(/\r?\n/g, "<br>")}</p>`)
        .join("");

    const cleanTitle = (document.title || "OmniKitHub Text Print").split("|")[0].trim();
    const win = window.open("", "_blank", "width=850,height=650");

    if (!win) {
        window.print();
        return;
    }

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHtmlSafe(cleanTitle)}</title>
<style>
  @page { size: A4; margin: 18mm; }
  body {
    font-family: Georgia, "Times New Roman", serif;
    color: #111827;
    background: #ffffff;
    line-height: 1.7;
    font-size: 12pt;
    margin: 0;
    padding: 0;
  }
  .doc-head {
    border-bottom: 1.5px solid #cbd5e1;
    padding-bottom: 8px;
    margin-bottom: 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: Arial, Helvetica, sans-serif;
  }
  .doc-head h1 { font-size: 13pt; margin: 0; color: #0f172a; }
  .doc-head span { font-size: 9pt; color: #64748b; }
  p { margin: 0 0 12px; page-break-inside: avoid; }
</style>
</head>
<body>
  <div class="doc-head">
    <h1>${escapeHtmlSafe(cleanTitle)}</h1>
    <span>OmniKitHub.com</span>
  </div>
  <div>${paragraphs}</div>
</body>
</html>`);
    win.document.close();

    setTimeout(() => {
        try {
            win.focus();
            win.print();
        } finally {
            setTimeout(() => {
                try { win.close(); } catch (_) {}
            }, 250);
        }
    }, 250);
}

function initTextToolPrintFallback() {
    const hasTextArea = document.querySelector("textarea, #outputText, #resultText, .tool-output");
    if (!hasTextArea) return;

    const actionBar = document.querySelector(".actions, .btn-group, .button-group, .tool-actions");
    if (!actionBar) return;
    if (actionBar.querySelector(".omnikit-text-print-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "omnikit-text-print-btn";
    btn.style.cssText = "padding:9px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;";
    btn.innerHTML = '<i class="fa-solid fa-file-lines"></i> Print Text Only';
    btn.addEventListener("click", () => printTextOnlyContent());

    actionBar.appendChild(btn);
}

/* --------------------------------------------------------------------------
6. Smart Related Tools (internal links between ALL 48 real tool pages)
   Internal links help visitors find more tools and help Google discover and rank every page.
   -------------------------------------------------------------------------- */
const OMNIKIT_CATALOG = [
    {
        "slug": "speech-to-text.html",
        "title": "Speech to Text (Voice Typing)",
        "desc": "Convert spoken voice into instant editable text supporting multiple global languages.",
        "cat": "ai-text",
        "icon": "fa-microphone"
    },
    {
        "slug": "text-to-handwriting.html",
        "title": "Text to Handwriting Maker",
        "desc": "Convert typed digital text into realistic handwritten pages for assignments and notes.",
        "cat": "ai-text",
        "icon": "fa-pen-fancy"
    },
    {
        "slug": "ai-assistant.html",
        "title": "Smart AI Assistant & Humanizer",
        "desc": "Ask queries, summarize documents, analyze images, and refine AI-written text into natural human style.",
        "cat": "ai-text",
        "icon": "fa-robot"
    },
    {
        "slug": "word-counter.html",
        "title": "Word, Character & Paragraph Counter",
        "desc": "Detailed breakdown of words, characters, sentences, paragraphs, and estimated reading duration.",
        "cat": "ai-text",
        "icon": "fa-chart-simple"
    },
    {
        "slug": "fancy-text-generator.html",
        "title": "Fancy Text & Font Generator",
        "desc": "Generate stylish fonts and unique calligraphy symbols for social media bios and posts.",
        "cat": "ai-text",
        "icon": "fa-wand-magic-sparkles"
    },
    {
        "slug": "text-case-converter.html",
        "title": "Text Case Converter & Cleaner",
        "desc": "Convert text to UPPERCASE, lowercase, Title Case, camelCase, and clean extra line breaks.",
        "cat": "ai-text",
        "icon": "fa-font"
    },
    {
        "slug": "plagiarism-ai-detector.html",
        "title": "Plagiarism & AI Content Detector",
        "desc": "Estimate text originality and spot repeated phrases. Results are indicative only.",
        "cat": "ai-text",
        "icon": "fa-shield-halved"
    },
    {
        "slug": "text-diff-checker.html",
        "title": "Text Diff & Compare Tool",
        "desc": "Compare two text documents or code side-by-side to highlight line differences instantly.",
        "cat": "ai-text",
        "icon": "fa-code-compare"
    },
    {
        "slug": "resume-builder.html",
        "title": "Smart CV & Resume Builder",
        "desc": "Create modern, ATS-friendly professional resumes and CVs with instant PDF export.",
        "cat": "doc-career",
        "icon": "fa-file-lines"
    },
    {
        "slug": "document-formatter.html",
        "title": "Assignment & Document Formatter",
        "desc": "Format academic assignments, structure headers, fonts, and clean up messy layouts.",
        "cat": "doc-career",
        "icon": "fa-file-pen"
    },
    {
        "slug": "policy-generator.html",
        "title": "Privacy Policy & Terms Generator",
        "desc": "Generate privacy policy, terms of service and disclaimer pages for your website.",
        "cat": "doc-career",
        "icon": "fa-scale-balanced"
    },
    {
        "slug": "photo-signature-resizer.html",
        "title": "Photo Resizer & Signature Crop",
        "desc": "Crop and resize passport photos and digital signatures to exact dimensions for job/exam forms.",
        "cat": "pdf-image",
        "icon": "fa-id-card"
    },
    {
        "slug": "image-compressor.html",
        "title": "Image Compressor",
        "desc": "Reduce file size of JPG, PNG, WebP images significantly without sacrificing visual quality.",
        "cat": "pdf-image",
        "icon": "fa-compress"
    },
    {
        "slug": "background-remover.html",
        "title": "Background Remover",
        "desc": "Extract backgrounds from photos to generate clean transparent PNG cutouts automatically.",
        "cat": "pdf-image",
        "icon": "fa-eraser"
    },
    {
        "slug": "image-upscaler.html",
        "title": "AI Image Upscaler & Enlarger",
        "desc": "Increase low-resolution image dimensions up to 4x with AI sharpening and noise reduction.",
        "cat": "pdf-image",
        "icon": "fa-magnifying-glass-plus"
    },
    {
        "slug": "image-to-pdf.html",
        "title": "Image / JPG to PDF Converter",
        "desc": "Convert single or multiple image files into structured, single-document PDF files.",
        "cat": "pdf-image",
        "icon": "fa-file-image"
    },
    {
        "slug": "pdf-merger.html",
        "title": "PDF Merger & Joiner",
        "desc": "Combine multiple separate PDF documents into one organized, unified PDF file.",
        "cat": "pdf-image",
        "icon": "fa-object-group"
    },
    {
        "slug": "pdf-word-converter.html",
        "title": "PDF to Word / Word to PDF Converter",
        "desc": "Bi-directional converter to swap document formats seamlessly while preserving text integrity.",
        "cat": "pdf-image",
        "icon": "fa-right-left"
    },
    {
        "slug": "json-formatter.html",
        "title": "JSON Formatter & Validator",
        "desc": "Format, validate and minify JSON with exact error locations.",
        "cat": "developer",
        "icon": "fa-code"
    },
    {
        "slug": "video-to-mp3.html",
        "title": "Video to MP3 & Audio Extractor",
        "desc": "Extract background soundtrack or voice tracks from video files into high-quality MP3s.",
        "cat": "media",
        "icon": "fa-file-audio"
    },
    {
        "slug": "screen-voice-recorder.html",
        "title": "Online Screen & Voice Recorder",
        "desc": "Record browser tabs, full desktop screens, or microphone audio directly without extensions.",
        "cat": "media",
        "icon": "fa-display"
    },
    {
        "slug": "qr-generator.html",
        "title": "Interactive QR Code Generator & Stylist",
        "desc": "Create styled custom QR codes with custom brand logos, colors, and download formats.",
        "cat": "calc-utilities",
        "icon": "fa-qrcode"
    },
    {
        "slug": "unit-currency-converter.html",
        "title": "Unit & Currency Converter",
        "desc": "Convert metrics, length, weight, temperatures, and live global currency conversion rates.",
        "cat": "calc-utilities",
        "icon": "fa-arrows-rotate"
    },
    {
        "slug": "age-calculator.html",
        "title": "Age & Date Difference Calculator",
        "desc": "Calculate exact age in years, months, days, and total elapsed duration between dates.",
        "cat": "calc-utilities",
        "icon": "fa-calendar-days"
    },
    {
        "slug": "emi-loan-calculator.html",
        "title": "EMI & Loan Calculator",
        "desc": "Estimate monthly loan EMIs, interest breakdowns, and complete amortization schedules.",
        "cat": "calc-utilities",
        "icon": "fa-calculator"
    },
    {
        "slug": "percentage-calculator.html",
        "title": "Percentage Calculator",
        "desc": "Quick percentage increases, decreases, discounts, and markups mathematical solutions.",
        "cat": "calc-utilities",
        "icon": "fa-percent"
    },
    {
        "slug": "bmi-calorie-calculator.html",
        "title": "BMI & Calorie Calculator",
        "desc": "Calculate Body Mass Index (BMI) and daily maintenance calorie burn targets.",
        "cat": "calc-utilities",
        "icon": "fa-weight-scale"
    },
    {
        "slug": "internet-speed-test.html",
        "title": "Internet Speed Test",
        "desc": "Measure real-time download speed, upload bandwidth rate, and connection latency.",
        "cat": "calc-utilities",
        "icon": "fa-gauge-high"
    },
    {
        "slug": "page-speed-ping-tester.html",
        "title": "Page Speed & Ping Tester",
        "desc": "Evaluate website server response time, ping latency, and page performance score.",
        "cat": "calc-utilities",
        "icon": "fa-satellite-dish"
    },
    {
        "slug": "speed-test.html",
        "title": "Meta & Source Inspector",
        "desc": "Analyze website SEO meta tags, title length, Open Graph cards, and view HTML source code instantly.",
        "cat": "calc-utilities",
        "icon": "fa-magnifying-glass"
    },
    {
        "slug": "seba-directory.html",
        "title": "Health Service Directory",
        "desc": "Find hospitals, clinics, emergency numbers and health services in one place.",
        "cat": "health",
        "icon": "fa-hospital"
    },
    {
        "slug": "heart-rate.html",
        "title": "Heart Rate Monitor",
        "desc": "Check your pulse in beats per minute (BPM) and see which range it falls in.",
        "cat": "health",
        "icon": "fa-heart-pulse"
    },
    {
        "slug": "blood-oxygen.html",
        "title": "Blood Oxygen (SpO₂) Checker",
        "desc": "Check blood oxygen readings and understand what the levels mean.",
        "cat": "health",
        "icon": "fa-lungs"
    },
    {
        "slug": "ecg-viewer.html",
        "title": "ECG Viewer",
        "desc": "View and explore ECG waveforms and heart rhythm data in your browser.",
        "cat": "health",
        "icon": "fa-chart-line"
    },
    {
        "slug": "bp-tracker.html",
        "title": "Blood Pressure Tracker",
        "desc": "Log your blood pressure readings and follow your trend over time.",
        "cat": "health",
        "icon": "fa-stethoscope"
    },
    {
        "slug": "health-bmi.html",
        "title": "Health & BMI Checker",
        "desc": "Check your BMI and see your healthy weight range.",
        "cat": "health",
        "icon": "fa-weight-scale"
    },
    {
        "slug": "invoice-studio.html",
        "title": "Invoice Studio",
        "desc": "Create itemized invoices with tax and discount math, then export an A4 PDF.",
        "cat": "studios",
        "icon": "fa-file-invoice"
    },
    {
        "slug": "photo-editor-studio.html",
        "title": "Photo Editor Studio",
        "desc": "Edit photos online with filters, brightness, contrast, crop and color tuning.",
        "cat": "studios",
        "icon": "fa-sliders"
    },
    {
        "slug": "poster-design-studio.html",
        "title": "Poster Design Studio",
        "desc": "Design event posters, promo banners and bold typography layouts.",
        "cat": "studios",
        "icon": "fa-bullhorn"
    },
    {
        "slug": "logo-design-studio.html",
        "title": "Logo Design Studio",
        "desc": "Make brand logos with icons, taglines and custom color palettes.",
        "cat": "studios",
        "icon": "fa-gem"
    },
    {
        "slug": "business-card-studio.html",
        "title": "Business Card Studio",
        "desc": "Design modern business cards with print-ready layouts.",
        "cat": "studios",
        "icon": "fa-address-card"
    },
    {
        "slug": "magic-tool-studio.html",
        "title": "Magic Tool Studio",
        "desc": "One-click text cleanup, color tools and smart everyday utilities.",
        "cat": "studios",
        "icon": "fa-wand-magic-sparkles"
    },
    {
        "slug": "image-art-studio.html",
        "title": "Image Art Studio",
        "desc": "Add artistic frames, borders and visual effects to your photos.",
        "cat": "studios",
        "icon": "fa-palette"
    },
    {
        "slug": "presentation-studio.html",
        "title": "Presentation Studio",
        "desc": "Build clean slide decks for school projects and business pitches.",
        "cat": "studios",
        "icon": "fa-person-chalkboard"
    },
    {
        "slug": "template-studio.html",
        "title": "Template Studio",
        "desc": "Ready-made notices, certificates and structured sheets you can edit.",
        "cat": "studios",
        "icon": "fa-table-cells"
    },
    {
        "slug": "video-info-studio.html",
        "title": "Video Format & Resolution Info Studio",
        "desc": "Check any video's format, resolution and file size. No downloads.",
        "cat": "studios",
        "icon": "fa-film"
    },
    {
        "slug": "webp-converter-studio.html",
        "title": "WEBP Converter Studio",
        "desc": "Convert JPG and PNG to WEBP and back with a quality slider.",
        "cat": "studios",
        "icon": "fa-rotate"
    },
    {
        "slug": "banner-thumbnail-studio.html",
        "title": "Banner & Thumbnail Studio",
        "desc": "Create social banners, video thumbnails and covers with instant export.",
        "cat": "studios",
        "icon": "fa-image"
    }
];

const OMNIKIT_STOP_WORDS = new Set(["with","and","the","for","your","into","from","that","this","free","online","tool","tools","instant","instantly","directly","browser","files","file","seamlessly","easily","more","you","can","all","one","any","its","exact"]);

function omniKeywords(item) {
    const words = (item.title + " " + item.desc).toLowerCase().match(/[a-z0-9]{3,}/g) || [];
    return new Set(words.filter(w => !OMNIKIT_STOP_WORDS.has(w)));
}

// Pure function (easy to test): picks the most related tools, same result every time
function pickRelatedTools(catalog, currentSlug, count) {
    const current = catalog.find(item => item.slug === currentSlug);
    const others = catalog.filter(item => item.slug !== currentSlug);
    if (!current) return others.slice(0, count);

    const currentWords = omniKeywords(current);
    const scored = others.map((item, index) => {
        let score = item.cat === current.cat ? 10 : 0;
        omniKeywords(item).forEach(w => { if (currentWords.has(w)) score += 2; });
        return { item, score, index };
    });
    scored.sort((a, b) => (b.score - a.score) || (a.index - b.index));
    return scored.slice(0, count).map(x => x.item);
}

function initRelatedTools() {
    const pathname = window.location.pathname || "";
    const isToolPage = pathname.includes("/tools/") || document.querySelector(".tool-container, .app-container, .container-box");
    if (!isToolPage) return;
    if (document.getElementById("omnikit-related-tools")) return;

    const hostContainer = document.querySelector("main.main-wrapper") || document.querySelector(".main-wrapper") || document.querySelector("main");
    if (!hostContainer) return;

    const inSubdir = pathname.includes("/tools/") || pathname.includes("/pages/");
    const prefix = inSubdir ? "" : "tools/";
    const currentSlug = (pathname.split("/").pop() || "").toLowerCase();

    const picked = pickRelatedTools(OMNIKIT_CATALOG, currentSlug, 6);
    if (!picked.length) return;

    const section = document.createElement("section");
    section.id = "omnikit-related-tools";
    section.setAttribute("aria-label", "Related Tools");

    const heading = document.createElement("h2");
    heading.innerHTML = '<i class="fa-solid fa-layer-group"></i> Related Free Tools on OmniKitHub';
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "omnikit-related-grid";

    picked.forEach(item => {
        const link = document.createElement("a");
        link.className = "omnikit-related-card";
        link.href = `${prefix}${item.slug}`;

        const titleDiv = document.createElement("div");
        titleDiv.className = "omnikit-related-title";

        const icon = document.createElement("i");
        icon.className = `fa-solid ${item.icon}`;
        titleDiv.appendChild(icon);

        const titleText = document.createElement("span");
        titleText.textContent = item.title;
        titleDiv.appendChild(titleText);

        const descP = document.createElement("p");
        descP.className = "omnikit-related-desc";
        descP.textContent = item.desc;

        link.append(titleDiv, descP);
        grid.appendChild(link);
    });

    section.appendChild(grid);

    const all = document.createElement("p");
    all.style.cssText = "margin:16px 0 0;font-size:.9rem;font-weight:700";
    all.innerHTML = '<a href="/" style="color:var(--accent-color)">Browse all 48 free tools &rarr;</a>';
    section.appendChild(all);

    hostContainer.appendChild(section);
}

/* --------------------------------------------------------------------------
7. Theme Sync
   -------------------------------------------------------------------------- */
(function () {
    const sync = () => document.body && document.body.classList.toggle("dark-mode", document.body.classList.contains("dark-theme"));
    omniReady(() => {
        sync();
        if (document.body) new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    });
})();

/* --------------------------------------------------------------------------
8. Site-wide Favicon + Theme Color (every page that loads this file gets the OmniKitHub icon)
   Files live in the site root: favicon.ico, favicon.svg, favicon-48x48.png, apple-touch-icon.png
   -------------------------------------------------------------------------- */
(function () {
    const head = document.head || document.getElementsByTagName("head")[0];
    if (!head) return;

    const icons = Array.from(document.querySelectorAll("link[rel*='icon']"));
    const hasRealFiles = icons.some(l => /favicon[^/]*\.(ico|svg|png)/i.test(l.getAttribute("href") || ""));

    if (!hasRealFiles) {
        icons.forEach(l => l.remove());      // remove the old inline (data:) icon
        [
            { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
            { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
            { rel: "icon", type: "image/png", sizes: "48x48", href: "/favicon-48x48.png" },
            { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }
        ].forEach(attrs => {
            const link = document.createElement("link");
            Object.keys(attrs).forEach(k => link.setAttribute(k, attrs[k]));
            head.appendChild(link);
        });
    }

    if (!document.querySelector("meta[name='theme-color']")) {
        const meta = document.createElement("meta");
        meta.name = "theme-color";
        meta.content = OMNIKIT_CONFIG.themeColor;
        head.appendChild(meta);
    }
})();

/* --------------------------------------------------------------------------
9. Monetag Vignette Banner (All Pages) - loads after the page is ready so tools open faster
   -------------------------------------------------------------------------- */
// (function () {
//     if (!OMNIKIT_CONFIG.monetagEnabled) return;

//     function loadMonetag() {
//         if (document.querySelector("script[data-omnikit-monetag]")) return;
//         const s = document.createElement("script");
//         s.dataset.zone = OMNIKIT_CONFIG.monetagZone;
//         s.dataset.omnikitMonetag = "1";
//         s.src = OMNIKIT_CONFIG.monetagSrc;
//         s.async = true;
//         (document.body || document.documentElement).appendChild(s);
//     }

//     function schedule() { setTimeout(loadMonetag, OMNIKIT_CONFIG.monetagDelayMs); }
//     if (document.readyState === "complete") schedule();
//     else window.addEventListener("load", schedule, { once: true });
// })();

/* --------------------------------------------------------------------------
10. Start everything (kept at the very end, after every function and list above is defined)
   -------------------------------------------------------------------------- */
omniReady(() => {
    initTheme();
    initSearchAndCategory();
    removeLegacyDuplicateBars();
    initTextToolPrintFallback();
    initRelatedTools();
});
