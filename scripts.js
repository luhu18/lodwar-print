


(function () {
  "use strict";

  // Paste your deployed Apps Script Web App URL (ending in /exec) here
  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbz6dfAPugfmvSLzT8r3Neh4I7O0Ln5X7u9xxVROeUFXe52jfyZXOOnzZFoPIufs8-Q/exec";
  const AUTO_REFRESH_MS = 60000; // 60 seconds

  const DEFAULT_SHOP = {
    name: "Lodwar Print & Stationery",
    whatsappNumber: "254700000000",
    phoneDisplay: "+254 700 000 000",
    location: "Lodwar Main Street, Lodwar, Kenya",
    hours: "Mon – Sat: 7:30 AM – 6:30 PM",
    loadingNotice: "Loading live prices...",
    emptyNotice: "Could not load live prices right now. Contact us on WhatsApp or visit the shop for current prices."
  };

  let lastDataSignature = "";
  let isFetching = false;
  let currentServices = [];

  async function loadPrices(isInitial) {
    if (isFetching) return;
    isFetching = true;

    if (isInitial) {
      renderShopInfo(DEFAULT_SHOP);
      renderServices([], DEFAULT_SHOP.loadingNotice);
    }

    if (!WEB_APP_URL || WEB_APP_URL.includes("REPLACE_WITH_YOUR_DEPLOYMENT_ID")) {
      renderServices([], DEFAULT_SHOP.emptyNotice);
      isFetching = false;
      return;
    }

    try {
      const sep = WEB_APP_URL.includes("?") ? "&" : "?";
      const res = await fetch(`${WEB_APP_URL}${sep}t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Web app HTTP " + res.status);

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const biz = Object.assign({}, DEFAULT_SHOP, data.business || {});
      const services = Array.isArray(data.services) ? data.services : [];
      const notice = biz.notice || (
        services.some(s => s.sample)
          ? "Note: Items marked 'Sample Price' are estimates pending final owner confirmation."
          : "All prices shown in Kenyan Shillings (KES). Contact us for bulk school & NGO discounts."
      );

      renderShopInfo(biz);

      const signature = JSON.stringify({ services, notice });
      if (signature !== lastDataSignature) {
        lastDataSignature = signature;
        renderServices(services, notice);
      }
    } catch (err) {
      console.warn("Could not load live prices from Apps Script Web App.", err);
      if (isInitial || !lastDataSignature) {
        renderServices([], DEFAULT_SHOP.emptyNotice);
      }
    } finally {
      isFetching = false;
    }
  }

  function renderShopInfo(biz) {
    setText("biz-name", biz.name);
    setText("copyright-name", biz.name);
    setText("biz-hours", biz.hours);
    setText("footer-hours", biz.hours);
    setText("biz-location", biz.location);
    setText("footer-location", biz.location);

    const cleanWa = String(biz.whatsappNumber || DEFAULT_SHOP.whatsappNumber).replace(/\D/g, "");
    const waDirect = `https://wa.me/${cleanWa}?text=${encodeURIComponent("Hello " + biz.name + ", I need a printing quote.")}`;

    const heroWa = document.getElementById("hero-whatsapp-btn");
    const contactWa = document.getElementById("contact-whatsapp-btn");
    if (heroWa) heroWa.href = waDirect;
    if (contactWa) contactWa.href = waDirect;

    ["biz-phone", "footer-phone"].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = biz.phoneDisplay;
        el.href = "tel:+" + cleanWa;
      }
    });
  }

  function renderServices(services, noticeText) {
    currentServices = services;
    setText("price-notice", noticeText);

    const grid = document.getElementById("services-grid");
    const select = document.getElementById("service-select");
    if (!grid || !select) return;

    const previousSelection = select.value;
    grid.innerHTML = "";
    select.innerHTML = "";

    if (!services.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Custom Quote (Ask on WhatsApp)";
      select.appendChild(opt);
      updateEstimate();
      return;
    }

    services.forEach((item, idx) => {
      const id = item.id || `service-${idx + 1}`;
      const card = document.createElement("article");
      card.className = "service-card";
      card.innerHTML = `
        <div>
          <div class="service-top">
            <span class="service-cat">${escapeHtml(item.category || "Printing")}</span>
            ${item.sample ? `<span class="sample-tag">Sample Price</span>` : ""}
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${escapeHtml(item.description || "")}</p>
        </div>
        <div class="price-row">
          <span class="price-amount">KES ${Number(item.priceKES || 0).toLocaleString()}</span>
          <span class="price-unit">${escapeHtml(item.unit || "per unit")}</span>
        </div>
      `;
      grid.appendChild(card);

      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = `${item.name} — KES ${Number(item.priceKES || 0).toLocaleString()} (${item.unit || "per unit"})`;
      select.appendChild(opt);
    });

    if (previousSelection && services.some((s, idx) => (s.id || `service-${idx + 1}`) === previousSelection)) {
      select.value = previousSelection;
    }

    updateEstimate();
  }

  function updateEstimate() {
    const serviceSelect = document.getElementById("service-select");
    const qtyInput = document.getElementById("job-qty");
    const totalDisplay = document.getElementById("estimated-total");
    if (!serviceSelect || !qtyInput || !totalDisplay) return;

    const selected = currentServices.find((s, idx) => (s.id || `service-${idx + 1}`) === serviceSelect.value);
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const est = selected ? (Number(selected.priceKES) || 0) * qty : 0;
    totalDisplay.textContent = selected
      ? `KES ${est.toLocaleString()}${selected.sample ? " (Est.)" : ""}`
      : "Ask for Quote";
  }

  function setupQuoteForm() {
    const form = document.getElementById("whatsapp-form");
    const serviceSelect = document.getElementById("service-select");
    const qtyInput = document.getElementById("job-qty");
    const dueInput = document.getElementById("due-date");
    if (!form || !serviceSelect || !qtyInput || !dueInput) return;

    if (!dueInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dueInput.value = tomorrow.toISOString().split("T")[0];
    }

    serviceSelect.addEventListener("change", updateEstimate);
    qtyInput.addEventListener("input", updateEstimate);
    updateEstimate();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const cleanWa = String(DEFAULT_SHOP.whatsappNumber).replace(/\D/g, "");
      const nameEl = document.getElementById("customer-name");
      const notesEl = document.getElementById("job-notes");
      const name = nameEl ? nameEl.value.trim() : "";
      const selected = currentServices.find((s, idx) => (s.id || `service-${idx + 1}`) === serviceSelect.value);
      const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      const due = dueInput.value;
      const notes = notesEl ? notesEl.value.trim() : "";
      const est = selected ? (Number(selected.priceKES) || 0) * qty : 0;

      const msg = [
        `*NEW PRINT ORDER — LODWAR PRINT & STATIONERY*`,
        `*Customer:* ${name}`,
        `*Service:* ${selected ? selected.name : "Custom Printing"}`,
        `*Quantity:* ${qty}`,
        selected ? `*Estimated Total:* KES ${est.toLocaleString()}` : `*Estimated Total:* To be confirmed`,
        `*Needed By:* ${due}`,
        notes ? `*Notes:* ${notes}` : ""
      ].filter(Boolean).join("\n");

      window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupQuoteForm();
    loadPrices(true);
    setInterval(function () {
      loadPrices(false);
    }, AUTO_REFRESH_MS);
  });
})();

const navToggle = document.getElementById("nav-toggle");
const mainNav = document.getElementById("main-nav");

function toggleMenu() {
  if (!navToggle || !mainNav) return;
  const isOpen = mainNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
}

if (navToggle) {
  navToggle.addEventListener("click", toggleMenu);
}

if (mainNav) {
  mainNav.addEventListener("click", function (e) {
    if (e.target.closest("a") && mainNav.classList.contains("is-open")) {
      toggleMenu();
    }
  });
}


navToggle.addEventListener('click', toggleMenu)