/* ==========================================================================
   OmniKitHub.com - Main Global JavaScript
   Features: Dark/Light Mode, Instant Live Search, Dynamic Category Filter & Universal Export Engine
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initAutoExportButtons();
    initSearchAndCategory();
});

/* --------------------------------------------------------------------------
1. Dark / Light Theme Toggle Engine
   -------------------------------------------------------------------------- */
function initTheme() {
    const themeToggleBtn = document.getElementById("theme-toggle");
    const body = document.body;

    if (!themeToggleBtn) return;

    // Check saved theme preference or default to light theme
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

    // Toggle click handler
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

    // Clear search box when clicking categories
    if (searchInput) searchInput.value = "";

    // Active button class toggle
    filterButtons.forEach(btn => btn.classList.remove("active"));

    if (element) {
        element.classList.add("active");
    } else {
        // Find matching button if called via onclick attribute
        filterButtons.forEach(btn => {
            if (btn.getAttribute("onclick") && btn.getAttribute("onclick").includes("'" + categoryName + "'")) {
                btn.classList.add("active");
            }
        });
    }

    // Show/Hide relevant tool cards
    toolCards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");

        if (categoryName === "all" || cardCategory === categoryName) {
            card.style.display = "flex";
        } else {
            card.style.display = "none";
        }
    });
}

// Bind search input and category buttons safely
function initSearchAndCategory() {
    const searchInput = document.getElementById("tool-search");
    if (searchInput) {
        searchInput.addEventListener("keyup", filterTools);
        searchInput.addEventListener("input", filterTools);
    }

    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => {
        btn.addEventListener("click", function (e) {
            // Support both direct click binding and onclick attribute parsing
            let category = this.getAttribute("data-category");
            if (!category && this.getAttribute("onclick")) {
                const match = /['"]([^'"]+)['"]/.exec(this.getAttribute("onclick"));
                if (match) category = match[1];
            }
            if (!category) category = "all";
            filterCategory(category, this);
        });
    });
}

/* --------------------------------------------------------------------------
3B. Clean Element Print Helper (Prints only target element without extra page chrome)
   -------------------------------------------------------------------------- */
function printElementClean(selectorOrEl, docTitle = '') {
    const target = typeof selectorOrEl === 'string'
        ? document.querySelector(selectorOrEl)
        : selectorOrEl;
    if (!target) return;

    const dir = target.getAttribute('dir') || document.dir || 'ltr';
    const contentHtml = target.innerHTML;
    const win = window.open('', '_blank', 'width=850,height=650');

    if (!win) {
        window.print();
        return;
    }

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="en" dir="${dir}">
<head>
<meta charset="UTF-8">
<title>${docTitle || 'Print'}</title>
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
            }, 200);
        }
    }, 250);
}

/* ==========================================================================
4. Universal Omni-Export Engine (Print, PDF, JPG, PNG & Share)
   ========================================================================== */
function exportToolContent(contentElementId, actionType = 'print', title = 'OmniKitHub Document') {
    const element = document.getElementById(contentElementId);
    if (!element) {
        alert("কন্টেন্ট পাওয়া যায়নি!");
        return;
    }

    let rawContent = element.value !== undefined ? element.value : element.innerHTML;

    if (!rawContent || !rawContent.trim()) {
        alert("অ্যাকশন করার জন্য কোনো টেক্সট বা ডেটা নেই!");
        return;
    }

    let paragraphs = rawContent.split(/\r?\n\r?\n/);
    let formattedHTML = paragraphs.map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

    if (actionType === 'share') {
        if (navigator.share) {
            navigator.share({
                title: title,
                text: rawContent,
                url: window.location.href
            }).catch(() => {});
        } else {
            navigator.clipboard.writeText(rawContent);
            alert("টেক্সট ক্লিপবোর্ডে কপি হয়ে গেছে!");
        }
        return;
    }

    const exportWindow = window.open('', '', 'height=800,width=1000');
    if (!exportWindow) {
        alert("পপআপ ব্লক করা আছে, অনুগ্রহ করে পপআপ অনুমোদন করুন।");
        return;
    }

    exportWindow.document.write(`
        <!DOCTYPE html>
        <html lang="bn">
        <head>
            <meta charset="UTF-8">
            <title>${title}</title>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
            <style>
                @page {
                    size: A4 portrait;
                    margin: 20mm 15mm 20mm 15mm;
                }
                html, body {
                    width: 210mm;
                    background-color: #ffffff;
                    color: #111111;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    font-size: 12pt;
                    margin: 0;
                    padding: 0;
                }
                .export-page {
                    width: 100%;
                    box-sizing: border-box;
                    padding: 10mm;
                    background: #ffffff;
                }
                .header {
                    border-bottom: 2px solid #222222;
                    padding-bottom: 8mm;
                    margin-bottom: 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .header h1 {
                    font-size: 15pt;
                    margin: 0;
                    color: #000000;
                }
                .content {
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                    text-align: justify;
                }
                p {
                    margin-bottom: 14px;
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
                .action-bar {
                    margin-top: 20px;
                    text-align: center;
                }
                .action-bar button {
                    padding: 10px 20px;
                    margin: 0 5px;
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 11pt;
                }
                .action-bar button:hover {
                    background: #0056b3;
                }
                @media print {
                    .action-bar { display: none; }
                    body { -webkit-print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="export-page" id="captureArea">
                <div class="header">
                    <h1>${title}</h1>
                    <span style="font-size: 10pt; color: #555555;">OmniKitHub.com</span>
                </div>
                <div class="content">
                    ${formattedHTML}
                </div>
            </div>

            <div class="action-bar">
                <button onclick="window.print()">🖨️ Print / Save PDF</button>
                <button onclick="downloadImage('png')">📥 Download PNG</button>
                <button onclick="downloadImage('jpg')">📥 Download JPG</button>
                <button onclick="window.close()">❌ Close</button>
            </div>

            <script>
                function downloadImage(type) {
                    const captureElement = document.getElementById('captureArea');
                    html2canvas(captureElement, { scale: 2 }).then(canvas => {
                        const link = document.createElement('a');
                        link.download = '${title.toLowerCase().replace(/\s+/g, '_')}.' + type;
                        link.href = canvas.toDataURL('image/' + (type === 'jpg' ? 'jpeg' : 'png'));
                        link.click();
                    });
                }

                window.onload = function() {
                    if ('${actionType}' === 'print') {
                        setTimeout(() => { window.print(); }, 500);
                    }
                }
            <\/script>
        </body>
        </html>
    `);

    exportWindow.document.close();
    exportWindow.focus();
}

/* ==========================================================================
5. Auto-Injection Engine: Automatically injects buttons & binds actions
   ========================================================================== */
function initAutoExportButtons() {
    const targetInput = document.getElementById("user-input") || document.querySelector("textarea") || document.querySelector(".tool-output");

    if (targetInput && !document.querySelector(".omnikit-auto-buttons")) {
        const buttonContainer = document.createElement("div");
        buttonContainer.className = "omnikit-auto-buttons";
        buttonContainer.style.cssText = "margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;";

        buttonContainer.innerHTML = `
            <button type="button" class="print-btn" style="padding: 9px 16px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 500;">🖨️ Print / PDF</button>
            <button type="button" class="png-btn" style="padding: 9px 16px; background: #28a745; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 500;">🖼️ Download PNG</button>
            <button type="button" class="jpg-btn" style="padding: 9px 16px; background: #ffc107; color: black; border: none; border-radius: 5px; cursor: pointer; font-weight: 500;">📷 Download JPG</button>
            <button type="button" class="share-btn" style="padding: 9px 16px; background: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">🔗 Share</button>
        `;

        if (targetInput.parentNode) {
            targetInput.parentNode.insertBefore(buttonContainer, targetInput.nextSibling);
        }
    }

    document.body.addEventListener("click", (e) => {
        const btn = e.target.closest(".print-btn, .png-btn, .jpg-btn, .share-btn");
        if (!btn) return;

        const activeTarget = document.getElementById("user-input") || document.querySelector("textarea") || document.querySelector(".tool-output");
        const title = document.title || "OmniKitHub Document";
        const targetId = activeTarget ? activeTarget.id || "user-input" : "user-input";

        if (btn.classList.contains("print-btn")) {
            exportToolContent(targetId, 'print', title);
        } else if (btn.classList.contains("png-btn")) {
            exportToolContent(targetId, 'png', title);
        } else if (btn.classList.contains("jpg-btn")) {
            exportToolContent(targetId, 'jpg', title);
        } else if (btn.classList.contains("share-btn")) {
            exportToolContent(targetId, 'share', title);
        }
    });
}

/* ==========================================================================
6. Theme Sync: tool page-er `dark-mode` class ke `dark-theme`-er sathe mila
   ========================================================================== */
(function () {
    const sync = () => document.body.classList.toggle("dark-mode", document.body.classList.contains("dark-theme"));
    document.addEventListener("DOMContentLoaded", sync);
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();

// Auto Insert Futuristic Hexagon Favicon across all pages
(function () {
    let faviconUrl = "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><polygon points=%2250,5 95,27 95,73 50,95 5,73 5,27%22 fill=%22%230f172a%22 stroke=%22%2338bdf8%22 stroke-width=%226%22/><text x=%2250%22 y=%2262%22 font-size=%2240%22 font-weight=%22bold%22 fill=%22%2338bdf8%22 text-anchor=%22middle%22 font-family=%22sans-serif%22>OK</text></svg>";

    let link = document.querySelector("link[rel*='icon']");
    if (!link) {
        link = document.createElement('link');
        document.getElementsByTagName('head')[0].appendChild(link);
    }
    link.type = 'image/svg+xml';
    link.rel = 'icon';
    link.href = faviconUrl;
})();
