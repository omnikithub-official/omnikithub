/* ==========================================================================
   OmniKitHub.com - Main Global JavaScript
   Features: Dark/Light Mode, Instant Live Search, Dynamic Category Filter,
             Clean Print & Print Text Only Fallback, Smart Related Tools
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initSearchAndCategory();
    removeLegacyDuplicateBars();
    initTextToolPrintFallback();
    initRelatedTools();
});

/* --------------------------------------------------------------------------
1. Dark / Light Theme Toggle Engine
   -------------------------------------------------------------------------- */
function initTheme() {
    const themeToggleBtn = document.getElementById("theme-toggle");
    const body = document.body;

    if (!themeToggleBtn) return;

    const savedTheme = localStorage.getItem("omnikithub_theme") || "light";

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
            localStorage.setItem("omnikithub_theme", "light");
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            body.classList.remove("light-theme");
            body.classList.add("dark-theme");
            body.setAttribute("data-theme", "dark");
            localStorage.setItem("omnikithub_theme", "dark");
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
    });
}

/* --------------------------------------------------------------------------
2. Live Search Filter for Tools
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
3. Category Filtering Engine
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
        searchInput.addEventListener("keyup", filterTools);
        searchInput.addEventListener("input", filterTools);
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
<html lang="en" dir="${dir}">
<head>
<meta charset="UTF-8">
<title>${docTitle || document.title || "Print"}</title>
<style>
  @page { size: A4; margin: 15mm; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    color: #111827;
    background: #ffffff;
    line-height: 1.65;
    margin: 0;
    padding: 0;
    direction: ${dir};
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

function escapeHtmlSafe(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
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
        alert("প্রিন্ট করার জন্য কোনো টেক্সট পাওয়া যায়নি!");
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
6. Smart Related Tools Auto-Renderer for Tool Pages
   -------------------------------------------------------------------------- */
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

    const catalog = [
        {
            slug: "word-counter.html",
            title: "Word & Character Counter",
            desc: "Count words, characters, reading time, and keyword density.",
            cat: "text",
            tags: ["text", "writing", "seo", "words", "count"],
            icon: "fa-chart-simple"
        },
        {
            slug: "text-to-handwriting.html",
            title: "Text to Handwriting",
            desc: "Convert notes into handwritten A4 sheets, PNG, or PDF.",
            cat: "text",
            tags: ["text", "writing", "notes", "pdf", "print", "convert"],
            icon: "fa-pen-fancy"
        },
        {
            slug: "unit-currency-converter.html",
            title: "Unit & Currency Converter",
            desc: "Convert length, weight, temperature, storage, and currency.",
            cat: "converter",
            tags: ["convert", "units", "currency", "math", "calculation"],
            icon: "fa-scale-balanced"
        },
        {
            slug: "video-to-mp3.html",
            title: "Video to MP3 Extractor",
            desc: "Extract and trim MP3 or WAV audio locally in your browser.",
            cat: "media",
            tags: ["media", "video", "audio", "mp3", "convert"],
            icon: "fa-file-audio"
        },
        {
            slug: "image-converter.html",
            title: "Image Converter & Resizer",
            desc: "Convert and resize JPG, PNG, and WebP images easily.",
            cat: "media",
            tags: ["media", "image", "png", "jpg", "convert"],
            icon: "fa-image"
        },
        {
            slug: "pdf-tools.html",
            title: "PDF Tools Suite",
            desc: "Merge, split, and organize PDF documents online.",
            cat: "pdf",
            tags: ["pdf", "document", "print", "export", "files"],
            icon: "fa-file-pdf"
        }
    ];

    const currentItem = catalog.find(item => item.slug === currentSlug);
    const others = catalog.filter(item => item.slug !== currentSlug);

    function scoreRelation(candidate) {
        if (!currentItem) return 0;
        let score = 0;
        if (candidate.cat === currentItem.cat) score += 10;

        const currentTags = new Set(currentItem.tags || []);
        for (const tag of (candidate.tags || [])) {
            if (currentTags.has(tag)) score += 3;
        }
        return score;
    }

    others.sort((a, b) => scoreRelation(b) - scoreRelation(a));
    const picked = others.slice(0, 4);
    if (!picked.length) return;

    if (!document.getElementById("omnikit-related-style")) {
        const style = document.createElement("style");
        style.id = "omnikit-related-style";
        style.textContent = `
            #omnikit-related-tools {
                margin-top: 22px;
                padding: 24px 28px;
                border-radius: 18px;
                background: var(--bg-surface, #ffffff);
                border: 1px solid var(--card-border, #e2e8f0);
                box-shadow: var(--card-shadow, 0 4px 16px rgba(15, 23, 42, 0.06));
            }
            #omnikit-related-tools h2 {
                margin: 0 0 14px;
                font-size: 1.25rem;
                font-weight: 800;
                color: var(--accent-color, #2563eb);
            }
            .omnikit-related-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
                gap: 14px;
            }
            .omnikit-related-card {
                display: flex;
                flex-direction: column;
                gap: 6px;
                padding: 15px 16px;
                border-radius: 12px;
                background: var(--bg-primary, #f8fafc);
                border: 1px solid var(--card-border, #e2e8f0);
                text-decoration: none;
                color: var(--text-primary, #0f172a);
                transition: transform 0.15s ease, border-color 0.15s ease;
            }
            .omnikit-related-card:hover {
                transform: translateY(-2px);
                border-color: var(--accent-color, #2563eb);
            }
            .omnikit-related-title {
                font-size: 0.98rem;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
                color: var(--text-primary, #0f172a);
            }
            .omnikit-related-title i {
                color: var(--accent-color, #2563eb);
            }
            .omnikit-related-desc {
                margin: 0;
                font-size: 0.84rem;
                line-height: 1.5;
                color: var(--text-secondary, #475569);
            }
            @media print {
                #omnikit-related-tools, .omnikit-text-print-btn { display: none !important; }
            }
        `;
        document.head.appendChild(style);
    }

    const section = document.createElement("section");
    section.id = "omnikit-related-tools";
    section.setAttribute("aria-label", "Related Tools");

    const heading = document.createElement("h2");
    heading.innerHTML = '<i class="fa-solid fa-layer-group"></i> Related Tools on OmniKitHub';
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
    hostContainer.appendChild(section);
}

/* --------------------------------------------------------------------------
7. Theme Sync
   -------------------------------------------------------------------------- */
(function () {
    const sync = () => document.body.classList.toggle("dark-mode", document.body.classList.contains("dark-theme"));
    document.addEventListener("DOMContentLoaded", sync);
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();

// Auto Insert Futuristic Hexagon Favicon across all pages
(function () {
    const faviconUrl = "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><polygon points=%2250,5 95,27 95,73 50,95 5,73 5,27%22 fill=%22%230f172a%22 stroke=%22%2338bdf8%22 stroke-width=%226%22/><text x=%2250%22 y=%2262%22 font-size=%2240%22 font-weight=%22bold%22 fill=%22%2338bdf8%22 text-anchor=%22middle%22 font-family=%22sans-serif%22>OK</text></svg>";

    let link = document.querySelector("link[rel*='icon']");
    if (!link) {
        link = document.createElement("link");
        document.getElementsByTagName("head")[0].appendChild(link);
    }
    link.type = "image/svg+xml";
    link.rel = "icon";
    link.href = faviconUrl;
})();

// Monetag In-Page Push (Zone 12505083)
(function () {
  if (window.__omnikithubInPagePushLoaded) return;
  window.__omnikithubInPagePushLoaded = true;

  var s = document.createElement('script');
  s.dataset.zone = '12505083';
  s.src = 'https://nap5k.com/tag.min.js';
  var target = [document.documentElement, document.body].filter(Boolean).pop();
  if (target) target.appendChild(s);
})();
// Monetag Vignette Banner (Zone 12505240)
(function () {
  if (window.__omnikithubVignetteLoaded) return;
  window.__omnikithubVignetteLoaded = true;

  var s = document.createElement('script');
  s.dataset.zone = '12505240';
  s.src = 'https://n6wxm.com/vignette.min.js';
  var target = [document.documentElement, document.body].filter(Boolean).pop();
  if (target) target.appendChild(s);
})();
