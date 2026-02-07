/* =========================
   EstateHub India — app.js (UPDATED)
   Vanilla JS only
   Features:
   - Buy/Rent mode toggle + type chips + search filters
   - INR formatting
   - Smooth scroll nav
   - Dark/Light theme toggle (persist)
   - Property image lightbox (click images)
   - Callback modal (NOW posts to Formspree mwvnkldb via fetch, no redirect)
   - Testimonials auto-scroll carousel every 5s (pauses on hover/touch)
   - Property alerts Formspree form (xwvnkkyq) is NOT blocked
   ========================= */

const LISTINGS = [
  {
    id: 1,
    mode: "buy",
    title: "2BHK • Open Kitchen • Near Metro",
    location: "Andheri West, Mumbai",
    type: "apartment",
    price: 11500000,
    beds: 2,
    baths: 2,
    area: 980,
    tag: "Hot",
    badge: "RERA",
    img: "https://images.pexels.com/photos/7534270/pexels-photo-7534270.jpeg?auto=compress&cs=tinysrgb&w=1600"
  },
  {
    id: 2,
    mode: "buy",
    title: "4BHK • Independent House • Premium Locality",
    location: "Whitefield, Bengaluru",
    type: "house",
    price: 18500000,
    beds: 4,
    baths: 3,
    area: 2100,
    tag: "New",
    badge: "Gated",
    img: "https://images.pexels.com/photos/186077/pexels-photo-186077.jpeg?auto=compress&cs=tinysrgb&w=1600"
  },
  {
    id: 3,
    mode: "buy",
    title: "Premium Villa • Gated Community • Pool Ready",
    location: "Jubilee Hills, Hyderabad",
    type: "villa",
    price: 48000000,
    beds: 5,
    baths: 4,
    area: 3400,
    tag: "Premium",
    badge: "Luxury",
    img: "https://images.pexels.com/photos/13752348/pexels-photo-13752348.jpeg?auto=compress&cs=tinysrgb&w=1600"
  },
  {
    id: 4,
    mode: "rent",
    title: "Studio • Furnished • Near IT Park",
    location: "Hinjewadi, Pune",
    type: "apartment",
    price: 22000,
    beds: 1,
    baths: 1,
    area: 520,
    tag: "Deal",
    badge: "Furnished",
    img: "https://images.pexels.com/photos/7031720/pexels-photo-7031720.jpeg?auto=compress&cs=tinysrgb&w=1600"
  },
  {
    id: 5,
    mode: "rent",
    title: "3BHK • Family Home • Big Balcony",
    location: "Anna Nagar, Chennai",
    type: "house",
    price: 52000,
    beds: 3,
    baths: 2,
    area: 1450,
    tag: "Popular",
    badge: "Family",
    img: "https://images.pexels.com/photos/6422939/pexels-photo-6422939.jpeg?auto=compress&cs=tinysrgb&w=1600"
  },
  {
    id: 6,
    mode: "rent",
    title: "2BHK • High‑Rise • City View",
    location: "Gurugram, Delhi NCR",
    type: "apartment",
    price: 45000,
    beds: 2,
    baths: 2,
    area: 1100,
    tag: "City",
    badge: "Near Metro",
    img: "https://images.pexels.com/photos/11729105/pexels-photo-11729105.jpeg?auto=compress&cs=tinysrgb&w=1600"
  }
];

const RENT_BUDGETS = [
  { label: "Any", value: "any" },
  { label: "₹15k / month", value: 15000 },
  { label: "₹30k / month", value: 30000 },
  { label: "₹50k / month", value: 50000 },
  { label: "₹75k / month", value: 75000 },
  { label: "₹1L / month", value: 100000 }
];

const BUY_BUDGETS = [
  { label: "Any", value: "any" },
  { label: "₹30 Lakh", value: 3000000 },
  { label: "₹60 Lakh", value: 6000000 },
  { label: "₹1 Cr", value: 10000000 },
  { label: "₹2 Cr", value: 20000000 },
  { label: "₹5 Cr", value: 50000000 }
];

/* ---------- DOM ---------- */
const grid = document.getElementById("listingGrid");
const resultsCount = document.getElementById("resultsCount");
const searchForm = document.getElementById("searchForm");
const qLocation = document.getElementById("qLocation");
const qType = document.getElementById("qType");
const qBudget = document.getElementById("qBudget");
const budgetLabel = document.getElementById("budgetLabel");
const resetBtn = document.getElementById("resetBtn");

const chips = Array.from(document.querySelectorAll(".chip"));
const modeBtns = Array.from(document.querySelectorAll(".mode__btn"));

const themeBtn = document.getElementById("themeBtn");
const themeBtnMobile = document.getElementById("themeBtnMobile");

const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");

const openTourBtns = [
  document.getElementById("openTourBtn"),
  document.getElementById("openTourBtn2"),
  document.getElementById("openTourBtn3")
].filter(Boolean);

const tourModal = document.getElementById("tourModal");
const tourForm = document.getElementById("tourForm");
const tourStatus = document.getElementById("tourStatus");

const yearEl = document.getElementById("year");
const scrollToHowBtn = document.getElementById("scrollToHow");

/* Lightbox */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

/* Testimonials track */
const testimonialsTrack = document.getElementById("testimonialsTrack");

/* ---------- State ---------- */
let MODE = localStorage.getItem("eh_mode") || "all"; // all | buy | rent
let ACTIVE_TYPE = localStorage.getItem("eh_type") || "all"; // all | apartment | house | villa
let THEME = localStorage.getItem("eh_theme") || document.documentElement.dataset.theme || "dark";

let saved = new Set(JSON.parse(localStorage.getItem("eh_saved") || "[]"));

/* ---------- Helpers ---------- */
function inrMoney(n){
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(n);
}

function inrCompact(n){
  if (n >= 10000000) return `₹${(n/10000000).toFixed(n % 10000000 === 0 ? 0 : 2)} Cr`;
  if (n >= 100000) return `₹${Math.round(n/100000)} Lakh`;
  if (n >= 1000) return `₹${Math.round(n/1000)}k`;
  return `₹${n}`;
}

function priceLabel(item){
  if (item.mode === "rent") return `${inrMoney(item.price)}/mo`;
  return inrCompact(item.price);
}

function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function setTheme(theme){
  THEME = theme;
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("eh_theme", theme);
  const label = theme === "dark" ? "Theme: Dark" : "Theme: Light";
  if (themeBtn) themeBtn.textContent = label;
  if (themeBtnMobile) themeBtnMobile.textContent = label;
}

function toggleTheme(){
  setTheme(THEME === "dark" ? "light" : "dark");
}

function setMode(mode){
  MODE = mode;
  localStorage.setItem("eh_mode", mode);

  modeBtns.forEach(btn => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });

  updateBudgetDropdownForMode();
  render();
}

function setTypeChip(type){
  ACTIVE_TYPE = type;
  localStorage.setItem("eh_type", type);

  chips.forEach(ch => ch.classList.toggle("is-active", ch.dataset.type === type));
  render();
}

function updateBudgetDropdownForMode(){
  if (!qBudget || !budgetLabel) return;

  const isRent = MODE === "rent";
  budgetLabel.textContent = isRent ? "Rent (monthly)" : "Budget";
  const budgets = isRent ? RENT_BUDGETS : BUY_BUDGETS;

  const current = qBudget.value || "any";
  qBudget.innerHTML = budgets.map(b => `<option value="${b.value}">${b.label}</option>`).join("");

  const exists = Array.from(qBudget.options).some(o => String(o.value) === String(current));
  qBudget.value = exists ? current : "any";
}

/* ---------- Rendering ---------- */
function listingCard(item){
  const isSaved = saved.has(item.id);
  return `
    <article class="card">
      <div class="card__media"
           data-img="${escapeHtml(item.img)}"
           data-caption="${escapeHtml(item.title)} • ${escapeHtml(item.location)}">
        <span class="card__pill">${escapeHtml(item.tag)} • ${escapeHtml(item.badge)}</span>
        <img
          src="${escapeHtml(item.img)}"
          alt="${escapeHtml(item.title)} in ${escapeHtml(item.location)}"
          loading="lazy"
          width="1200"
          height="800"
          data-open-lightbox="true"
        />
      </div>

      <div class="card__body">
        <div class="card__title">${escapeHtml(item.title)}</div>
        <div class="card__loc">${escapeHtml(item.location)}</div>
        <div class="price">${escapeHtml(priceLabel(item))}</div>

        <div class="card__meta">
          <span>${item.beds} Bed</span>
          <span>${item.baths} Bath</span>
          <span>${item.area} sqft</span>
          <span class="tag">${escapeHtml(item.type)}</span>
          <span class="tag">${escapeHtml(item.mode)}</span>
        </div>

        <div class="card__actions">
          <button class="btn btn--soft" type="button" data-action="tour" data-id="${item.id}">Schedule tour</button>
          <button class="iconBtn" type="button" aria-label="Save" data-action="save" data-id="${item.id}">
            ${isSaved ? "★" : "☆"}
          </button>
        </div>
      </div>
    </article>
  `;
}

function applyFilters(items){
  const q = (qLocation?.value || "").trim().toLowerCase();
  const type = qType?.value || "any";
  const budget = qBudget?.value || "any";

  return items.filter(item => {
    if (MODE !== "all" && item.mode !== MODE) return false;
    if (ACTIVE_TYPE !== "all" && item.type !== ACTIVE_TYPE) return false;
    if (type !== "any" && item.type !== type) return false;

    if (q){
      const hay = `${item.title} ${item.location}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (budget !== "any"){
      const b = Number(budget);
      if (Number.isFinite(b) && item.price > b) return false;
    }

    return true;
  });
}

function render(){
  const filtered = applyFilters(LISTINGS);
  if (resultsCount) resultsCount.textContent = `Showing ${filtered.length} listing(s)`;
  if (grid) grid.innerHTML = filtered.map(listingCard).join("");
}

/* ---------- Smooth Scroll ---------- */
function enableSmoothScroll(){
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;

    const href = a.getAttribute("href");
    if (!href || href === "#") return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    closeMobileMenu();
  });
}

/* ---------- Mobile Menu ---------- */
function openMobileMenu(){
  if (!mobileMenu || !hamburger) return;
  mobileMenu.hidden = false;
  hamburger.setAttribute("aria-expanded", "true");
}
function closeMobileMenu(){
  if (!mobileMenu || !hamburger || mobileMenu.hidden) return;
  mobileMenu.hidden = true;
  hamburger.setAttribute("aria-expanded", "false");
}
function toggleMobileMenu(){
  const expanded = hamburger?.getAttribute("aria-expanded") === "true";
  expanded ? closeMobileMenu() : openMobileMenu();
}

/* ---------- Modal ---------- */
function openModal(){
  if (!tourModal) return;
  tourModal.classList.add("is-open");
  tourModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  // reset status message on open
  if (tourStatus) tourStatus.textContent = "";
}
function closeModal(){
  if (!tourModal) return;
  tourModal.classList.remove("is-open");
  tourModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

/* ---------- Lightbox ---------- */
function openLightbox(src, caption){
  if (!lightbox || !lightboxImg || !lightboxCaption) return;
  lightboxImg.src = src;
  lightboxCaption.textContent = caption || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox(){
  if (!lightbox || !lightboxImg || !lightboxCaption) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImg.src = "";
  lightboxCaption.textContent = "";
  document.body.style.overflow = "";
}

/* ---------- Testimonials Auto-Scroll ---------- */
let tCarouselTimer = null;
let tIndex = 0;
let tPaused = false;

function isHorizontalTestimonials(){
  return window.matchMedia("(max-width: 1024px)").matches;
}

function getTestimonialCards(){
  if (!testimonialsTrack) return [];
  return Array.from(testimonialsTrack.querySelectorAll(".tcard"));
}

function scrollTestimonialsNext(){
  if (!testimonialsTrack) return;
  if (!isHorizontalTestimonials()) return;
  if (tPaused) return;

  const cards = getTestimonialCards();
  if (cards.length === 0) return;

  tIndex = (tIndex + 1) % cards.length;
  cards[tIndex].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
}

function startTestimonialsCarousel(){
  stopTestimonialsCarousel();
  if (!isHorizontalTestimonials()) return;
  if (!testimonialsTrack) return;

  tCarouselTimer = setInterval(scrollTestimonialsNext, 5000);

  const pause = () => { tPaused = true; };
  const resume = () => { tPaused = false; };

  testimonialsTrack.addEventListener("mouseenter", pause);
  testimonialsTrack.addEventListener("mouseleave", resume);
  testimonialsTrack.addEventListener("touchstart", pause, { passive: true });
  testimonialsTrack.addEventListener("touchend", resume, { passive: true });
}

function stopTestimonialsCarousel(){
  if (tCarouselTimer) clearInterval(tCarouselTimer);
  tCarouselTimer = null;
  tPaused = false;
  tIndex = 0;
}

/* ---------- Formspree: Modal submit (AJAX, no redirect) ---------- */
async function submitModalToFormspree(e){
  e.preventDefault();
  if (!tourForm) return;

  if (tourStatus) tourStatus.textContent = "Sending...";

  try{
    const res = await fetch(tourForm.action, {
      method: "POST",
      body: new FormData(tourForm),
      headers: { "Accept": "application/json" }
    });

    if (res.ok){
      if (tourStatus) tourStatus.textContent = "Thanks! We’ll call you back shortly.";
      tourForm.reset();

      setTimeout(() => {
        closeModal();
        if (tourStatus) tourStatus.textContent = "";
      }, 900);
    } else {
      if (tourStatus) tourStatus.textContent = "Failed to send. Please try again.";
    }
  }catch(err){
    if (tourStatus) tourStatus.textContent = "Network error. Please try again.";
  }
}

/* ---------- Events ---------- */
function bindEvents(){
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  if (themeBtnMobile) themeBtnMobile.addEventListener("click", toggleTheme);

  if (hamburger) hamburger.addEventListener("click", toggleMobileMenu);

  modeBtns.forEach(btn => btn.addEventListener("click", () => setMode(btn.dataset.mode)));
  chips.forEach(ch => ch.addEventListener("click", () => setTypeChip(ch.dataset.type)));

  if (searchForm){
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      render();
    });
  }

  if (resetBtn){
    resetBtn.addEventListener("click", () => {
      if (qLocation) qLocation.value = "";
      if (qType) qType.value = "any";
      if (qBudget) qBudget.value = "any";
      setTypeChip("all");
      setMode("all");
      render();
    });
  }

  if (grid){
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (btn){
        const action = btn.dataset.action;
        const id = Number(btn.dataset.id);

        if (action === "tour"){
          openModal();
          return;
        }
        if (action === "save"){
          if (saved.has(id)) saved.delete(id);
          else saved.add(id);
          localStorage.setItem("eh_saved", JSON.stringify(Array.from(saved)));
          render();
          return;
        }
      }

      const img = e.target.closest('[data-open-lightbox="true"]');
      const media = e.target.closest(".card__media");
      if (img && media){
        const src = media.dataset.img || img.getAttribute("src");
        const caption = media.dataset.caption || img.getAttribute("alt") || "Property";
        openLightbox(src, caption);
      }
    });
  }

  openTourBtns.forEach(b => b.addEventListener("click", openModal));

  if (tourModal){
    tourModal.addEventListener("click", (e) => {
      const close = e.target.closest("[data-close='true']");
      if (close) closeModal();
    });
  }

  // ✅ Updated: Modal form now submits to Formspree (AJAX)
  if (tourForm){
    tourForm.addEventListener("submit", submitModalToFormspree);
  }

  if (lightbox){
    lightbox.addEventListener("click", (e) => {
      const close = e.target.closest("[data-lb-close='true']");
      if (close) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape"){
      if (tourModal?.classList.contains("is-open")) closeModal();
      if (lightbox?.classList.contains("is-open")) closeLightbox();
      closeMobileMenu();
    }
  });

  if (scrollToHowBtn){
    scrollToHowBtn.addEventListener("click", () => {
      document.querySelector("#how")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  window.addEventListener("resize", () => {
    startTestimonialsCarousel();
  });
}

/* ---------- Init ---------- */
function init(){
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  setTheme(THEME);
  setMode(MODE);
  setTypeChip(ACTIVE_TYPE);

  updateBudgetDropdownForMode();
  enableSmoothScroll();
  bindEvents();
  render();
  startTestimonialsCarousel();
}

init();
