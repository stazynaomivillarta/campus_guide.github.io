(function () {
  "use strict";

  const data = window.CG;
  const translations = window.CG_TRANSLATIONS || {};
  const savedLanguage = localStorage.getItem("campusguide-language");
  const language = savedLanguage === "fil" || savedLanguage === "ceb" ? savedLanguage : "en";
  const dictionary = translations[language] || {};
  const english = translations.en || {};
  const ui = dictionary.ui || {};
  const page = document.body.dataset.page || "home";
  const main = document.getElementById("main-content");
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
  const t = key => ui[key] || (english.ui && english.ui[key]) || key;
  const localized = (collection, id, fallback) => collection && collection[id] ? collection[id] : fallback;
  const category = id => (dictionary.categories && dictionary.categories[id]) ||
    (english.categories && english.categories[id]) || ["", ""];
  const categoryIcons = {
    "student-councils": "🎓",
    "academic-professional": "🎓",
    "scholars-community": "🤝",
    "arts-culture": "🎨",
    "sports-interests": "🎮",
    "religious-spiritual": "🙏"
  };
  const organizationIcon = item => {
    const title = item.title.toLocaleLowerCase();
    if (/environment/.test(title)) return "🌱";
    if (/music|chorale|playmakers/.test(title)) return "🎵";
    if (/dance/.test(title)) return "💃";
    if (/arts|dibujo|balangaw|model|entablado|host/.test(title)) return "🎨";
    if (/chess/.test(title)) return "♟️";
    if (/sports|athletic/.test(title)) return "⚽";
    if (/esports|gaming/.test(title)) return "🎮";
    if (/red cross|volunteer|community|higala|4-h/.test(title)) return "🤝";
    if (/spiritual|christ|yfc|muslim/.test(title)) return "🙏";
    if (/computer|information technology|data scientist|developer|autotronics/.test(title)) return "💻";
    if (/science|chemistry|mathematics|physics/.test(title)) return "🔬";
    if (/architecture|engineering|technology/.test(title)) return "🏗️";
    return categoryIcons[item.category] || "🎓";
  };
  const collegeDescription = item => localized(dictionary.collegeDescriptions, item.id, item.description);
  const programDescription = item => localized(dictionary.programDescriptions, item.id, item.description);
  const officeDetails = item => localized(dictionary.officeDescriptions, item.id, [item.description, item.services]);
  const officialUrl = data.university.officialUrl;

  const paths = {
    home: "index.html",
    about: "about.html",
    academics: "academics.html",
    community: "campus-community.html",
    resources: "resources.html",
    tala: "tala.html"
  };
  const links = {
    home: ["index.html", null],
    about: ["about.html", null],
    academics: ["academics.html", null],
    programs: ["academics.html#programs", "academics"],
    admissions: ["academics.html#admissions", "academics"],
    scholarships: ["academics.html#scholarships", "academics"],
    community: ["campus-community.html", null],
    offices: ["campus-community.html#offices", "community"],
    organizations: ["campus-community.html#organizations", "community"],
    map: ["campus-community.html#map", "community"],
    portal: ["campus-community.html#portal", "community"],
    resources: ["resources.html", null],
    handbook: ["resources.html#handbook", "resources"],
    calendar: ["resources.html#calendar", "resources"],
    announcements: ["resources.html#announcements", "resources"],
    faq: ["resources.html#faq", "resources"],
    forms: ["resources.html#forms", "resources"],
    tala: ["tala.html", null]
  };

  const link = (id, label, className) => {
    const target = links[id];
    if (!target) return "";
    return `<a${className ? ` class="${className}"` : ""} href="${target[0]}">${label || esc(t(id))}</a>`;
  };

  function localizeShell() {
    document.querySelectorAll("[data-i18n]").forEach(element => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
    });
    document.querySelectorAll("[data-nav-page]").forEach(anchor => {
      const active = page === anchor.dataset.navPage ||
        (page === "campus" && anchor.dataset.navPage === "community");
      if (active) anchor.setAttribute("aria-current", "page");
      else anchor.removeAttribute("aria-current");
    });
    document.querySelectorAll(".nav-group").forEach(group => {
      const activeLink = group.querySelector("[data-nav-page]");
      group.classList.toggle("is-active", Boolean(activeLink && activeLink.getAttribute("aria-current")));
    });
    const languageSelect = document.getElementById("language-select");
    if (languageSelect) {
      languageSelect.value = language;
      languageSelect.setAttribute("aria-label", t("language"));
    }
    const nav = document.getElementById("primary-nav");
    if (nav) nav.setAttribute("aria-label", t("home"));
    const mobileToggle = document.querySelector(".mobile-menu-toggle");
    if (mobileToggle) mobileToggle.setAttribute("aria-label", t("home"));
    const brand = document.querySelector(".site-header .brand");
    if (brand) brand.setAttribute("aria-label", `CampusGuide USTP-CDO — ${t("home")}`);
    document.querySelectorAll(".nav-menu-toggle").forEach(button => {
      const groupLink = button.closest(".nav-group").querySelector("[data-nav-page]");
      button.setAttribute("aria-label", `${groupLink.textContent} ${t("details")}`);
    });
    const searchButton = document.querySelector("#global-search-form button");
    if (searchButton) searchButton.setAttribute("aria-label", t("search"));
    const closeButton = document.querySelector("[data-close-search]");
    if (closeButton) closeButton.setAttribute("aria-label", t("close"));
  }

  function renderHeader() {
    localizeShell();
    document.getElementById("language-select").addEventListener("change", event => {
      localStorage.setItem("campusguide-language", event.target.value);
      location.reload();
    });

    const nav = document.getElementById("primary-nav");
    const mobileToggle = document.querySelector(".mobile-menu-toggle");
    mobileToggle.addEventListener("click", () => {
      const open = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    document.querySelectorAll(".nav-menu-toggle").forEach(button => {
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") === "true";
        document.querySelectorAll(".nav-menu-toggle").forEach(other => {
          other.setAttribute("aria-expanded", "false");
          other.closest(".nav-group").classList.remove("menu-open");
        });
        if (!open) {
          button.setAttribute("aria-expanded", "true");
          button.closest(".nav-group").classList.add("menu-open");
        }
      });
    });
    document.addEventListener("click", event => {
      if (!event.target.closest(".nav-group")) {
        document.querySelectorAll(".nav-group").forEach(item => {
          item.classList.remove("menu-open");
          const button = item.querySelector(".nav-menu-toggle");
          if (button) button.setAttribute("aria-expanded", "false");
        });
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        nav.classList.remove("is-open");
        mobileToggle.setAttribute("aria-expanded", "false");
        document.querySelectorAll(".nav-group").forEach(item => item.classList.remove("menu-open"));
      }
    });

    const dialog = document.getElementById("search-dialog");
    document.getElementById("global-search-form").addEventListener("submit", event => {
      event.preventDefault();
      const query = document.getElementById("global-query").value.trim();
      renderGlobalSearch(query);
      if (!dialog.open) dialog.showModal();
    });
    dialog.querySelector("[data-close-search]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    document.getElementById("global-query").addEventListener("input", event => {
      if (dialog.open) renderGlobalSearch(event.target.value.trim());
    });
  }

  function renderFooter() {
    document.querySelectorAll("[data-university-contact]").forEach(element => {
      element.textContent = data.university.contact;
    });
    document.querySelectorAll("[data-university-email]").forEach(element => {
      element.textContent = data.university.email;
    });
    document.querySelectorAll("[data-university-email-link]").forEach(link => {
      link.href = `mailto:${data.university.email}`;
    });
    document.querySelectorAll("[data-official-link]").forEach(link => {
      link.href = officialUrl;
      if (!link.classList.contains("button")) link.textContent = `${t("officialWebsite")} ↗`;
    });
  }

  const pageHeading = (eyebrow, title, intro) => `
    <header class="page-heading"><p class="eyebrow">${esc(eyebrow)}</p><h1>${title}</h1>${intro ? `<p class="page-lede">${esc(intro)}</p>` : ""}</header>`;
  const notice = copy => `<aside class="notice"><span aria-hidden="true">i</span><p>${esc(copy)}</p></aside>`;
  const tabNav = items => `<nav class="section-tabs" aria-label="${esc(t("details"))}">${items.map(([id, label]) => `<a href="#${id}" data-tab-link="${id}">${esc(t(label))}</a>`).join("")}</nav>`;
  const panel = (id, content) => `<section class="tab-panel" id="${id}" data-tab-panel="${id}" hidden>${content}</section>`;
  const buttonLink = (id, label, className) => `<a class="button ${className || ""}" href="${links[id][0]}">${esc(t(label))}<span aria-hidden="true">→</span></a>`;

  function homePage() {
    const quickLinks = [
      ["programs", "colleges", "🎓"], ["admissions", "admissions", "📝"], ["scholarships", "scholarships", "🏅"],
      ["organizations", "organizations", "🤝"], ["offices", "offices", "🏢"], ["map", "map", "🗺️"],
      ["handbook", "handbook", "📚"], ["calendar", "calendar", "📅"], ["faq", "faq", "❔"], ["tala", "tala", "🤖"]
    ];
    return `
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">${esc(t("homeKicker"))}</p>
          <h1>${t("heroTitle")}</h1>
          <p class="hero-lede">${esc(t("heroText"))}</p>
          <div class="hero-actions">${buttonLink("academics", "explore", "button-gold")}${buttonLink("tala", "askTala", "button-outline")}</div>
          <p class="hero-location">${esc(data.university.location)}</p>
        </div>
        <figure class="hero-visual">
          <img class="hero-campus-photo" src="assets/images/ustp-cdo-campus.jpg" alt="USTP campus building in Cagayan de Oro" width="639" height="312" fetchpriority="high">
          <figcaption class="hero-photo-caption"><img src="assets/logo/ustp-official-logo.png" alt=""><span><strong>USTP · CAGAYAN DE ORO</strong><small>${esc(t("communityPreview"))}</small></span></figcaption>
        </figure>
      </section>
      <section class="content-section">
        <div class="section-heading"><div><p class="eyebrow">${esc(t("quickLinks"))}</p><h2>${esc(t("quickTitle"))}</h2></div><p>${esc(t("quickText"))}</p></div>
        <div class="quick-grid">${quickLinks.map(([route, key, icon]) => `<a class="quick-card" href="${links[route][0]}"><span class="quick-icon" aria-hidden="true">${icon}</span><span>${esc(t(key))}</span><b aria-hidden="true">↗</b></a>`).join("")}</div>
      </section>
      <section class="home-overview">
        <div><p class="eyebrow">${esc(t("about"))}</p><h2>${esc(data.university.name)}</h2><p>${esc(t("aboutIntro"))}</p>${buttonLink("about", "about", "button-light")}</div>
        <div class="overview-facts"><span>${esc(data.university.location)}</span><strong>RA 10919</strong><small>${esc(t("established"))} · August 16, 2016</small></div>
      </section>
      <section class="content-section">
        <div class="section-heading"><div><p class="eyebrow">${esc(t("announcements"))}</p><h2>${esc(t("announcementsTitle"))}</h2></div><p>${esc(t("noAnnouncements"))}</p></div>
        <article class="announcement-card"><span class="announcement-mark" aria-hidden="true">📢</span><div><h3>${esc(t("announcementEmpty"))}</h3><p>${esc(t("sourceNote"))}</p></div><a href="${esc(officialUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("officialWebsite"))} ↗</a></article>
      </section>
      <section class="home-community">
        <div><p class="eyebrow">${esc(t("communityPreview"))}</p><h2>${esc(t("organizationsTitle"))}</h2><p>${esc(t("organizationsIntro"))}</p>${buttonLink("organizations", "exploreOrganizations", "button-gold")}</div>
        <div class="community-stat"><strong>${esc(document.body.dataset.organizationCount)}</strong><span>${esc(t("organizationCount"))}</span><p>${esc(t("organizationNote"))}</p></div>
      </section>
      <section class="closing-banner"><div><p class="eyebrow">${esc(t("talaLocal"))}</p><h2>${esc(t("talaTitle"))}</h2><p>${esc(t("talaIntro"))}</p></div>${buttonLink("tala", "askTala", "button-gold")}</section>`;
  }

  function aboutPage() {
    const university = data.university;
    const translated = dictionary.university || {};
    const mission = translated.mission || university.mission;
    const values = translated.values || university.values.map(item => [item.name, item.detail]);
    return `<div class="page-shell">
      ${pageHeading(t("about"), esc(t("aboutTitle")), t("aboutIntro"))}
      <div class="facts-grid"><article><span>${esc(t("university"))}</span><strong>${esc(university.name)}</strong></article><article><span>${esc(t("campus"))}</span><strong>${esc(university.location)}</strong></article><article><span>${esc(t("established"))}</span><strong>August 16, 2016 · RA 10919</strong></article></div>
      <section class="editorial-section"><p class="eyebrow">${esc(t("vision"))}</p><h2>${esc(t("vision"))}</h2><blockquote>${esc(translated.vision || university.vision)}</blockquote></section>
      <section class="editorial-section"><p class="eyebrow">${esc(t("mission"))}</p><h2>${esc(t("mission"))}</h2><ol class="mission-list">${mission.map((item, index) => `<li><span>0${index + 1}</span><p>${esc(item)}</p></li>`).join("")}</ol></section>
      <section class="editorial-section"><p class="eyebrow">${esc(t("coreValues"))}</p><h2>${esc(t("coreValues"))}</h2><p>${esc(t("valuesIntro"))}</p><div class="values-grid">${values.map((item, index) => `<article class="value-card"><span>0${index + 1}</span><h3>${esc(item[0])}</h3><p>${esc(item[1])}</p></article>`).join("")}</div></section>
      <section class="history-card"><div><p class="eyebrow">${esc(t("established"))}</p><h2>USTP · Republic Act No. 10919</h2></div><p>${language === "fil" ? "Itinatag ang USTP noong Agosto 16, 2016 sa bisa ng Republic Act No. 10919, na siyang humalili sa Mindanao University of Science and Technology (MUST), ayon sa impormasyong ibinigay para sa proyektong ito." : language === "ceb" ? "Gitukod ang USTP niadtong Agosto 16, 2016 ubos sa Republic Act No. 10919, nga mipuli sa Mindanao University of Science and Technology (MUST), sumala sa impormasyon nga gihatag alang niining proyekto." : "USTP was established on August 16, 2016, under Republic Act No. 10919, succeeding the Mindanao University of Science and Technology (MUST), as stated in the supplied project information."}</p></section>
      <section class="official-callout"><div><h2>${esc(t("officialWebsite"))}</h2><p>${esc(t("sourceNote"))}</p></div><a class="button button-blue" href="${esc(officialUrl)}" target="_blank" rel="noopener noreferrer">ustp.edu.ph ↗</a></section>
    </div>`;
  }

  function renderPrograms() {
    return data.colleges.map(college => {
      const programs = data.programs.filter(program => program.collegeId === college.id);
      return `<section class="college-group" data-college-group="${esc(college.id)}" data-searchable="${esc((college.title + " " + college.abbreviation + " " + collegeDescription(college)).toLowerCase())}">
        <div class="college-heading"><span class="college-abbreviation">${esc(college.abbreviation)}</span><div><h3>${esc(college.title)}</h3><p>${esc(collegeDescription(college))}</p>${college.note ? `<p class="small muted">${esc(localizeCollegeNote(college))}</p>` : ""}</div><span class="program-total">${programs.length}</span></div>
        <div class="program-grid">${programs.map(program => `<details class="program-card" data-college="${esc(college.id)}" data-searchable="${esc((program.title + " " + program.abbreviation + " " + programDescription(program) + " " + college.title).toLowerCase())}">
          <summary><span class="program-code">${esc(program.abbreviation)}</span><span class="program-title">${esc(program.title)}</span><span class="summary-arrow" aria-hidden="true">+</span></summary>
          <div class="expand-content"><p>${esc(programDescription(program))}</p>${program.majors ? `<h4>${language === "fil" ? "Mga major / espesyalisasyon na nakalista" : language === "ceb" ? "Mga major / espesyalisasyon nga gilista" : "Majors / specializations listed"}</h4><ul>${program.majors.map(major => `<li>${esc(localizeMajor(major))}</li>`).join("")}</ul>` : ""}${program.note ? `<p class="muted">${esc(language === "fil" ? "Paalala: " : language === "ceb" ? "Pahimangno: " : "Note: ")}${esc(localizeProgramNote(program))}</p>` : ""}</div>
        </details>`).join("")}</div>
      </section>`;
    }).join("");
  }

  function localizeMajor(major) {
    if (language === "en") return major;
    const exact = {
      "Environmental Management and Technology": ["Pamamahala at Teknolohiya sa Kapaligiran", "Pagdumala ug Teknolohiya sa Kalikopan"],
      "Natural Resource Management": ["Pamamahala ng Likas na Yaman", "Pagdumala sa Natural nga Kapanguhaan"],
      "Home Economics — focuses on cooking, food preparation, clothing, and household-related skills.": ["Home Economics — nakatuon sa pagluluto, paghahanda ng pagkain, pananamit, at mga kasanayan sa tahanan.", "Home Economics — nagtutok sa pagluto, pag-andam sa pagkaon, sinina, ug kahanas sa panimalay."],
      "Industrial Arts — focuses on practical skills involving tools, materials, construction, and basic technical work.": ["Industrial Arts — nakatuon sa praktikal na kasanayan sa paggamit ng kagamitan at materyales, konstruksyon, at batayang teknikal na gawain.", "Industrial Arts — nagtutok sa praktikal nga kahanas sa gamit ug materyal, konstruksyon, ug batakang teknikal nga trabaho."],
      "Computer System Servicing — focuses on computer hardware, troubleshooting, installation, and maintenance.": ["Computer System Servicing — nakatuon sa computer hardware, pag-troubleshoot, pag-install, at maintenance.", "Computer System Servicing — nagtutok sa computer hardware, pag-troubleshoot, pag-install, ug pagmintinar."],
      "Fashion and Garments — focuses on clothing design, sewing, garment production, and fashion-related skills.": ["Fashion and Garments — nakatuon sa disenyo ng damit, pananahi, paggawa ng kasuotan, at mga kasanayan sa fashion.", "Fashion and Garments — nagtutok sa disenyo sa sinina, pagtahi, paghimo og sapot, ug kahanas sa fashion."],
      "Food Service Management — focuses on food preparation, food service, and managing food businesses.": ["Food Service Management — nakatuon sa paghahanda at pagseserbisyo ng pagkain at pamamahala ng negosyong pagkain.", "Food Service Management — nagtutok sa pag-andam ug pagserbisyo sa pagkaon ug pagdumala sa negosyo sa pagkaon."],
      "Electronics Systems": ["Mga Sistemang Elektroniko", "Mga Sistema sa Electronics"],
      "Multimedia System Technology": ["Teknolohiya ng Sistemang Multimedia", "Teknolohiya sa Multimedia System"],
      "Telecommunications and Networks": ["Telekomunikasyon at mga Network", "Telekomunikasyon ug mga Network"],
      "Electrical Machines Control and Maintenance": ["Pagkontrol at Pagpapanatili ng mga Elektrikal na Makina", "Pagkontrol ug Pagmintinar sa Electrical Machine"],
      "Power System Distribution with Eco-Design": ["Distribusyon ng Power System na may Eco-Design", "Pag-apod-apod sa Power System nga adunay Eco-Design"],
      "Mechatronics and Robotics": ["Mechatronics at Robotics", "Mechatronics ug Robotics"],
      "Industrial Automation": ["Industrial Automation", "Industrial Automation"],
      "Mechanical Design and Fabrication": ["Disenyong Mekanikal at Fabrication", "Mekanikal nga Disenyo ug Fabrication"]
    };
    const result = exact[major];
    return result ? result[language === "fil" ? 0 : 1] : major;
  }

  function localizeCollegeNote(college) {
    if (language === "en" || college.id !== "com") return college.note;
    return language === "fil"
      ? "May pahina ang unibersidad tungkol sa pagtatatag at layunin ng College of Medicine, ngunit hindi kinukumpirma ng ibinigay na impormasyon ang kasalukuyang talaan ng mga degree program. Ang Doctor of Medicine ang nilalayong degree; direktang magtanong sa USTP tungkol sa kasalukuyang admission at pagkakaroon nito."
      : "Adunay pahina ang unibersidad bahin sa pagtukod ug katuyoan sa College of Medicine, apan wala makumpirma sa gihatag nga impormasyon ang kasamtangang listahan sa degree program. Ang Doctor of Medicine mao ang gituyo nga degree; pangutan-a direkta ang USTP bahin sa kasamtangang admission ug pagkaanaa niini.";
  }

  function localizeProgramNote(program) {
    if (language === "en") return program.note;
    if (program.id === "computer-engineering") {
      return language === "fil"
        ? "Ginagamit din sa BS Civil Engineering ang daglat na BSCE sa listahang ibinigay. Kumpirmahin sa kolehiyo ang tamang daglat."
        : "Gigamit usab ang BSCE alang sa BS Civil Engineering sa listahan nga gihatag. Kumpirmaha sa kolehiyo ang hustong abbreviation.";
    }
    if (program.id === "doctor-of-medicine") {
      return language === "fil"
        ? "Direktang makipag-ugnayan sa USTP bago magplano ng aplikasyon."
        : "Kontaka direkta ang USTP sa dili pa magplano sa aplikasyon.";
    }
    return program.note;
  }

  function academicsPage() {
    const filters = data.colleges.map(college => `<option value="${esc(college.id)}">${esc(college.abbreviation)} — ${esc(college.title)}</option>`).join("");
    const tabs = tabNav([["programs", "colleges"], ["admissions", "admissions"], ["scholarships", "scholarships"]]);
    const programPanel = panel("programs", `
      <div class="section-heading compact"><div><p class="eyebrow">${esc(t("collegesTitle"))}</p><h2>${data.programs.length} ${esc(t("programs"))}</h2></div><p>${esc(t("collegesIntro"))}</p></div>
      <div class="filter-tools"><label class="search-control"><span aria-hidden="true">⌕</span><span class="sr-only">${esc(t("searchPrograms"))}</span><input id="program-search" type="search" placeholder="${esc(t("searchPrograms"))}"></label><label class="select-control"><span class="sr-only">${esc(t("allColleges"))}</span><select id="college-filter"><option value="all">${esc(t("allColleges"))}</option>${filters}</select></label><p class="result-count" id="program-count" aria-live="polite"></p></div>
      <div class="college-list">${renderPrograms()}</div><p class="empty-state" id="program-empty" hidden>${esc(t("noResults"))}</p>`);
    const admissionPanel = panel("admissions", `
      <div class="section-heading compact"><div><p class="eyebrow">${esc(t("admissions"))}</p><h2>${esc(t("admissionTitle"))}</h2></div><p>${esc(t("admissionIntro"))}</p></div>
      <div class="admission-grid">
        <article class="content-card"><p class="eyebrow">01 / ${esc(t("freshman"))}</p><h3>${esc(t("requirements"))}</h3><ol class="check-list">${["applicationForm", "reportCard", "goodMoral", "schoolId", "photo", "activeEmail"].map(key => `<li>${esc(t(key))}</li>`).join("")}</ol><p>${esc(t("freshmanMinimum"))}</p></article>
        <article class="content-card"><p class="eyebrow">02 / ${esc(t("transfer"))}</p><h3>${esc(t("transferIntro"))}</h3><ol class="check-list">${["transferOne", "transferTwo", "transferThree", "transferFour", "transferFive"].map(key => `<li>${esc(t(key))}</li>`).join("")}</ol><p>${esc(t("transferDocuments"))}</p></article>
        <article class="content-card"><p class="eyebrow">03 / ${esc(t("shsAdmission"))}</p><h3>${esc(t("confirm"))}</h3><p>${esc(t("shsAdmissionText"))}</p><a class="text-link" href="mailto:${esc(data.university.email)}">${esc(data.university.email)} ↗</a></article>
      </div>
      ${notice(t("admissionIntro"))}`);
    const scholarshipPanel = panel("scholarships", `
      <div class="section-heading compact"><div><p class="eyebrow">${esc(t("scholarships"))}</p><h2>${esc(t("scholarshipsTitle"))}</h2></div><p>${esc(t("scholarshipsIntro"))}</p></div>
      <div class="scholarship-grid">${["CHED", "DOST", language === "fil" ? "Lokal na Pamahalaan" : language === "ceb" ? "Lokal nga Kagamhanan" : "Local government"].map((item, index) => `<article class="scholarship-card"><span>0${index + 1}</span><h3>${esc(item)}</h3><p>${esc(t("scholarshipVerify"))}</p></article>`).join("")}</div>
      ${notice(t("sourceNote"))}`);
    return `<div class="page-shell">${pageHeading(t("academics"), esc(t("academicsTitle")), t("academicsIntro"))}${tabs}${programPanel}${admissionPanel}${scholarshipPanel}</div>`;
  }


  function localizeOfficeLocation(location) {
    if (language === "en") return location;
    const replacements = language === "fil" ? [
      ["Gate 1: Main; Gate 2: Student Entrance; Gate 3: Exit, as supplied.", "Gate 1: Main; Gate 2: Pasukan ng Mag-aaral; Gate 3: Labasan, ayon sa ibinigay."],
      ["Campus map reference labels", "Itinatala sa sangguniang mapa ng kampus"],
      ["The supplied map labels", "Itinatala sa ibinigay na mapa"],
      ["as the", "bilang"],
      ["Room", "Silid"],
      ["Building", "Gusali"],
      ["Local", "Lokal"],
      ["Specific office location not supplied; confirm with USTP-CDO.", "Hindi tinukoy ang lokasyon ng opisina; kumpirmahin sa USTP-CDO."],
      ["Specific office location and service hours not supplied; confirm with USTP-CDO.", "Hindi tinukoy ang lokasyon at oras ng serbisyo; kumpirmahin sa USTP-CDO."],
      ["Specific location and contact details not supplied; confirm with USTP-CDO.", "Hindi tinukoy ang lokasyon at contact details; kumpirmahin sa USTP-CDO."],
      ["Specific location and service hours not supplied; confirm with USTP-CDO.", "Hindi tinukoy ang lokasyon at oras ng serbisyo; kumpirmahin sa USTP-CDO."],
      ["as supplied. Confirm current details before visiting.", "ayon sa ibinigay na impormasyon. Kumpirmahin ang kasalukuyang detalye bago bumisita."],
      ["as supplied. Confirm current office access.", "ayon sa ibinigay na impormasyon. Kumpirmahin ang kasalukuyang pagpasok sa opisina."],
      ["as supplied; confirm current office access.", "ayon sa ibinigay na impormasyon; kumpirmahin ang kasalukuyang pagpasok sa opisina."],
      ["confirm current library entrance.", "kumpirmahin ang kasalukuyang pasukan ng library."],
      ["confirm current access.", "kumpirmahin ang kasalukuyang pagpasok."],
      ["Confirm current details before visiting.", "Kumpirmahin ang kasalukuyang detalye bago bumisita."]
    ] : [
      ["Gate 1: Main; Gate 2: Student Entrance; Gate 3: Exit, as supplied.", "Gate 1: Main; Gate 2: Agianan sa Estudyante; Gate 3: Gawas, sumala sa gihatag."],
      ["Campus map reference labels", "Gipakita sa reperensiyang mapa sa kampus"],
      ["The supplied map labels", "Gipakita sa mapa nga gihatag"],
      ["as the", "isip"],
      ["Room", "Lawak"],
      ["Building", "Bilding"],
      ["Local", "Lokal"],
      ["Specific office location not supplied; confirm with USTP-CDO.", "Wala gihatag nga lokasyon sa opisina; kumpirmaha sa USTP-CDO."],
      ["Specific office location and service hours not supplied; confirm with USTP-CDO.", "Wala gihatag nga lokasyon ug oras sa serbisyo; kumpirmaha sa USTP-CDO."],
      ["Specific location and contact details not supplied; confirm with USTP-CDO.", "Wala gihatag nga lokasyon ug detalye sa kontak; kumpirmaha sa USTP-CDO."],
      ["Specific location and service hours not supplied; confirm with USTP-CDO.", "Wala gihatag nga lokasyon ug oras sa serbisyo; kumpirmaha sa USTP-CDO."],
      ["as supplied. Confirm current details before visiting.", "sumala sa gihatag. Kumpirmaha ang kasamtangang detalye sa dili pa mobisita."],
      ["as supplied. Confirm current office access.", "sumala sa gihatag. Kumpirmaha ang kasamtangang pagsulod sa opisina."],
      ["as supplied; confirm current office access.", "sumala sa gihatag; kumpirmaha ang kasamtangang pagsulod sa opisina."],
      ["confirm current library entrance.", "kumpirmaha ang kasamtangang agianan sa library."],
      ["confirm current access.", "kumpirmaha ang kasamtangang agianan."],
      ["Confirm current details before visiting.", "Kumpirmaha ang kasamtangang detalye sa dili pa mobisita."]
    ];
    return replacements.reduce((text, pair) => text.replace(pair[0], pair[1]), location);
  }

  function localizeHours(hours) {
    if (language === "en") return hours;
    return hours.replace("Monday–Friday", language === "fil" ? "Lunes–Biyernes" : "Lunes–Biyernes")
      .replace("Saturday", language === "fil" ? "Sabado" : "Sabado")
      .replace("hours supplied; confirm before visiting", language === "fil" ? "oras na ibinigay; kumpirmahin bago bumisita" : "oras nga gihatag; kumpirmaha sa dili pa mobisita");
  }

  function resourcesPage() {
    const translatedFaq = dictionary.faqs || (english.faqs || []);
    const faqs = translatedFaq.map(([question, answer, source], index) => `<details class="faq-item"><summary><span>0${index + 1}</span><strong>${esc(question)}</strong><i aria-hidden="true">+</i></summary><div class="expand-content"><p>${esc(answer)}</p><small>${esc(t("officialSource"))}: ${esc(source)}</small></div></details>`).join("");
    const eventRows = data.events.map(event => `<li class="calendar-entry" data-level="${esc(event.level)}" data-searchable="${esc(`${event.date} ${calendarDate(event.date)} ${calendarTitle(event.title)} ${calendarTerm(event.term)} ${event.level}`.toLowerCase())}"><time>${esc(calendarDate(event.date))}</time><span>${esc(calendarTitle(event.title))}</span><small>${esc(calendarTerm(event.term))} · ${esc(event.level === "UG" ? t("undergraduate") : t("graduate"))}</small></li>`).join("");
    const periods = data.calendarPeriods.map(period => `<article class="calendar-period"><span>${esc(calendarTerm(period.term))}</span><strong>${esc(calendarDate(period.start))} – ${esc(calendarDate(period.end))}</strong><small>${esc(period.days)} ${language === "fil" ? "araw ng klase" : language === "ceb" ? "adlaw sa klase" : "class days"}</small></article>`).join("");
    const tabs = tabNav([["handbook", "handbook"], ["calendar", "calendar"], ["announcements", "announcements"], ["faq", "faq"], ["forms", "forms"]]);
    return `<div class="page-shell">
      ${pageHeading(t("resources"), esc(t("resourcesTitle")), t("resourcesIntro"))}${tabs}
      ${panel("handbook", `<div class="resource-heading"><div><p class="eyebrow">${esc(t("handbook"))}</p><h2>${esc(t("handbookTitle"))}</h2><p>${esc(t("handbookText"))}</p></div><div class="resource-actions"><a class="button button-blue" href="assets/documents/student-handbook-2023.pdf" target="_blank" rel="noopener noreferrer">${esc(t("openPdf"))} ↗</a><a class="text-link" href="assets/documents/student-handbook-2023.pdf" download>${esc(t("downloadPdf"))}</a></div></div>
        <object class="pdf-frame" data="assets/documents/student-handbook-2023.pdf#view=FitH" type="application/pdf" aria-label="${esc(t("handbookTitle"))}"><p>${esc(t("handbookText"))} <a href="assets/documents/student-handbook-2023.pdf">${esc(t("openPdf"))}</a></p></object>`)}
      ${panel("calendar", `<div class="resource-heading"><div><p class="eyebrow">${esc(t("calendar"))}</p><h2>${esc(t("calendarTitle"))}</h2><p>${esc(t("calendarText"))}</p></div><div class="resource-actions"><a class="button button-blue" href="assets/documents/academic-calendar-ay-2026-2027.pdf" target="_blank" rel="noopener noreferrer">${esc(t("openPdf"))} ↗</a><a class="text-link" href="assets/documents/academic-calendar-ay-2026-2027.pdf" download>${esc(t("downloadPdf"))}</a></div></div>
        <div class="calendar-periods">${periods}</div>
        <details class="calendar-events"><summary>${data.events.length} ${esc(t("events"))}<span aria-hidden="true">＋</span></summary>
          <div class="filter-tools"><label class="search-control"><span aria-hidden="true">⌕</span><span class="sr-only">${esc(t("eventSearch"))}</span><input id="calendar-search" type="search" placeholder="${esc(t("eventSearch"))}"></label><label class="select-control"><span class="sr-only">${esc(t("all"))}</span><select id="calendar-level"><option value="all">${esc(t("all"))}</option><option value="UG">${esc(t("undergraduate"))}</option><option value="Gr">${esc(t("graduate"))}</option></select></label><p class="result-count" id="calendar-count" aria-live="polite"></p></div>
          <ul class="calendar-list" id="calendar-list">${eventRows}</ul><p class="empty-state" id="calendar-empty" hidden>${esc(t("noResults"))}</p>
        </details><p class="small muted">${esc(t("calendarPdfNote"))}</p>
        <object class="pdf-frame" data="assets/documents/academic-calendar-ay-2026-2027.pdf#view=FitH" type="application/pdf" aria-label="${esc(t("calendarTitle"))}"><p>${esc(t("calendarText"))} <a href="assets/documents/academic-calendar-ay-2026-2027.pdf">${esc(t("openPdf"))}</a></p></object>`)}
      ${panel("announcements", `<div class="section-heading compact"><div><p class="eyebrow">${esc(t("announcements"))}</p><h2>${esc(t("announcementsTitle"))}</h2></div></div><article class="announcement-card"><span class="announcement-mark" aria-hidden="true">📢</span><div><h3>${esc(t("noAnnouncements"))}</h3><p>${esc(t("sourceNote"))}</p></div><a href="${esc(officialUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("officialWebsite"))} ↗</a></article>`)}
      ${panel("faq", `<div class="section-heading compact"><div><p class="eyebrow">${esc(t("faq"))}</p><h2>${esc(t("faqTitle"))}</h2></div><p>${esc(t("faqIntro"))}</p></div><div class="faq-list">${faqs}</div>`)}
      ${panel("forms", `<div class="section-heading compact"><div><p class="eyebrow">${esc(t("forms"))}</p><h2>${esc(t("formsTitle"))}</h2></div><p>${esc(t("formsText"))}</p></div><div class="forms-card"><span aria-hidden="true">▤</span><div><h3>${esc(t("formsTitle"))}</h3><p>${esc(t("formsText"))}</p><a class="button button-blue" href="${esc(officialUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("officialWebsite"))} ↗</a></div></div>`)}
    </div>`;
  }

  function calendarTerm(term) {
    if (language === "en") return term;
    const terms = {
      "First semester": language === "fil" ? "Unang semestre" : "Unang semestre",
      "Second semester": language === "fil" ? "Ikalawang semestre" : "Ikaduhang semestre",
      "Mid-year term": language === "fil" ? "Mid-year term" : "Tunga-tungang termino"
    };
    return terms[term] || term;
  }

  function calendarDate(value) {
    if (language === "en") return value;
    const months = language === "fil"
      ? { January: "Enero", February: "Pebrero", March: "Marso", April: "Abril", May: "Mayo", June: "Hunyo", July: "Hulyo", August: "Agosto", September: "Setyembre", October: "Oktubre", November: "Nobyembre", December: "Disyembre" }
      : { January: "Enero", February: "Pebrero", March: "Marso", April: "Abril", May: "Mayo", June: "Hunyo", July: "Hulyo", August: "Agosto", September: "Septiyembre", October: "Oktubre", November: "Nobyembre", December: "Disyembre" };
    return value.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, month => months[month]);
  }

  function calendarTitle(title) {
    if (language === "en") return title;
    const phrases = language === "fil" ? [
      ["Wellness Period (Activity days for Social, Sports, Mental Awareness, etc.)", "Panahon para sa kalusugan at kagalingan (mga aktibidad sa lipunan, palakasan, kamalayang pangkaisipan, atbp.)"],
      ["University Year-End Assembly and University Fellowship", "Pagtitipon sa pagtatapos ng taon at salu-salo ng unibersidad"],
      ["Graduate Studies Orientation General Assembly", "Pangkalahatang asembliya ng oryentasyon sa Graduate Studies"],
      ["Resumption of Service for Faculty Members", "Muling pagsisimula ng serbisyo ng mga guro"],
      ["Maundy Thursday, Good Friday, and Black Saturday", "Huwebes Santo, Biyernes Santo, at Sabado de Gloria"],
      ["(especially those classes that are scheduled on Saturday)", "(lalo na ang mga klaseng nakaiskedyul tuwing Sabado)"],
      ["and CQI-Curriculum Review (Courses Level, POs & PEOs)", "at pagsusuri ng kurikulum gamit ang CQI (antas ng kurso, POs at PEOs)"],
      ["and CQI-Curriculum Review (Courses Level)", "at pagsusuri ng kurikulum gamit ang CQI (antas ng kurso)"],
      ["Admission Application for Incoming Grade 11 Senior High School", "Aplikasyon sa pagpasok ng mga papasok sa Grade 11 Senior High School"],
      ["for Transferees and Second Coursers", "para sa mga transferee at kukuha ng ikalawang kurso"],
      ["for the 1st Semester AY 2026–2027", "para sa Unang Semestre AY 2026–2027"],
      ["for the 1st Semester", "para sa Unang Semestre"],
      ["for AY 2027–2028", "para sa AY 2027–2028"],
      ["for all Levels", "para sa lahat ng antas"],
      ["for the Undergraduate Level", "para sa Undergraduate Level"],
      ["for the Graduate Level", "para sa Graduate Level"],
      ["of Graduating Students", "ng mga magtatapos"],
      ["of Undergraduate Students", "ng mga undergraduate"],
      ["of (non-graduating)", "ng mga hindi magtatapos"],
      ["Week of Welcome (WoW)", "Linggo ng Pagtanggap (WoW)"],
      ["USTP Charter Day", "Araw ng Karta ng USTP"],
      ["PRAISE AWARD", "Gawad PRAISE"],
      ["ASEAN Day", "Araw ng ASEAN"],
      ["Chinese New Year", "Bagong Taon ng mga Tsino"],
      ["Ninoy Aquino Day", "Araw ni Ninoy Aquino"],
      ["National Heroes Day", "Araw ng mga Bayani"],
      ["All Saints Day", "Araw ng mga Santo"],
      ["All Souls Day", "Araw ng mga Kaluluwa"],
      ["Bonifacio Day", "Araw ni Bonifacio"],
      ["EDSA People Power Revolution Anniversary", "Anibersaryo ng Rebolusyong People Power sa EDSA"],
      ["Philippine Independence Day", "Araw ng Kalayaan ng Pilipinas"],
      ["World Teacher’s Day", "Pandaigdigang Araw ng mga Guro"],
      ["and University Fellowship", "at salu-salo ng unibersidad"],
      ["Start of Early Enrollment for the First Semester", "Pagsisimula ng maagang pagpapatala para sa Unang Semestre"],
      ["for Regular Upperclassmen—those without midyear term class per curriculum", "para sa mga regular na upperclassman na walang klase sa midyear ayon sa kurikulum"],
      ["for Incoming Freshmen", "para sa mga bagong mag-aaral sa kolehiyo"],
      ["Application for Graduation (Undergraduate Levels)", "Aplikasyon para sa pagtatapos (undergraduate)"],
      ["Admission Application for Incoming Freshmen", "Aplikasyon para sa admission ng mga bagong mag-aaral sa kolehiyo"],
      ["Admission Application for Incoming Grade 11 Senior High School", "Aplikasyon para sa mga papasok sa Grade 11 Senior High School"],
      ["Start of Admission Application", "Pagsisimula ng aplikasyon sa admission"],
      ["Start of Classes for All Levels", "Pagsisimula ng klase para sa lahat ng antas"],
      ["Start of Classes", "Pagsisimula ng klase"],
      ["Application for Petitioned Class", "Aplikasyon para sa petitioned class"],
      ["Application for Graduation", "Aplikasyon para sa pagtatapos"],
      ["Enrollment Period", "Panahon ng pagpapatala"],
      ["Adding/Dropping of Subjects", "Pagdaragdag/pag-aalis ng mga asignatura"],
      ["Preliminary Examination Period", "Panahon ng paunang pagsusulit"],
      ["Midterm Examination Period", "Panahon ng midterm na pagsusulit"],
      ["Final Examination Period", "Panahon ng huling pagsusulit"],
      ["Final Examination", "Huling pagsusulit"],
      ["Pre-Final Examination", "Pagsusulit bago ang pinal na pagsusulit"],
      ["Examination Period", "Panahon ng pagsusulit"],
      ["Submission of Enrollment List", "Pagsusumite ng talaan ng pagpapatala"],
      ["Deadline for Submission of Final Grades", "Takdang araw ng pagsusumite ng pinal na mga marka"],
      ["Deadline for Submission of Midterm Grades", "Takdang araw ng pagsusumite ng midterm na mga marka"],
      ["Deadline for Submission of Grades", "Takdang araw ng pagsusumite ng mga marka"],
      ["Submission of the List of Graduates", "Pagsusumite ng talaan ng mga magsisipagtapos"],
      ["Submission of Promotional List", "Pagsusumite ng talaan para sa promosyon"],
      ["Announcement of Dean’s Listers of the previous semester", "Pag-aanunsyo sa Dean’s Listers noong nakaraang semestre"],
      ["Students’ Sports and Cultural Events (Intramurals)", "Mga palaro at pangkulturang aktibidad ng mga mag-aaral (Intramurals)"],
      ["Faculty Assessment & Evaluation", "Pagsusuri at ebalwasyon ng mga guro"],
      ["Faculty Evaluation", "Ebalwasyon ng mga guro"],
      ["Application for Graduation", "Aplikasyon para sa pagtatapos"],
      ["World Teacher’s Day", "Pandaigdigang Araw ng mga Guro"],
      ["Start of Christmas Break for Faculty", "Pagsisimula ng Christmas break para sa mga guro"],
      ["Last Day of Service for Faculty Members", "Huling araw ng serbisyo ng mga guro"],
      ["Regular Holiday", "Regular na holiday"],
      ["Special Non-Working Day", "Espesyal na araw na walang pasok"],
      ["Special Working Holiday", "Espesyal na working holiday"],
      ["Birthday of", "Kaarawan ni"],
      ["Death Anniversary of", "Anibersaryo ng pagkamatay ni"],
      ["Feast of the Immaculate Conception of Mary", "Kapistahan ng Immaculate Conception ni Maria"],
      ["Teacher’s Leave", "Bakasyon ng mga guro"],
      ["Commencement and Recognition Exercises", "Mga seremonya ng pagtatapos at pagkilala"],
      ["for Graduate Level", "para sa Graduate Level"],
      ["for Undergraduate Level", "para sa Undergraduate Level"],
      ["for Graduating students", "para sa mga magtatapos"],
      ["Non-graduating students", "mga hindi magtatapos"],
      ["(non-graduating)", "(hindi magtatapos)"],
      ["(as printed in the calendar)", "(ayon sa pagkakalimbag sa kalendaryo)"]
    ] : [
      ["Wellness Period (Activity days for Social, Sports, Mental Awareness, etc.)", "Panahon sa kahimsog ug kaayohan (mga kalihokan sa katilingban, isports, kahibalo sa pangisip, ug uban pa)"],
      ["University Year-End Assembly and University Fellowship", "Katigoman sa katapusan sa tuig ug panag-uban sa unibersidad"],
      ["Graduate Studies Orientation General Assembly", "Kinatibuk-ang asembliya sa oryentasyon sa Graduate Studies"],
      ["Resumption of Service for Faculty Members", "Pagbalik sa serbisyo sa mga magtutudlo"],
      ["Maundy Thursday, Good Friday, and Black Saturday", "Huwebes Santo, Biyernes Santo, ug Black Saturday"],
      ["(especially those classes that are scheduled on Saturday)", "(ilabina ang mga klase nga nakaeskedyul sa Sabado)"],
      ["and CQI-Curriculum Review (Courses Level, POs & PEOs)", "ug pagrepaso sa kurikulum gamit ang CQI (antas sa kurso, POs ug PEOs)"],
      ["and CQI-Curriculum Review (Courses Level)", "ug pagrepaso sa kurikulum gamit ang CQI (antas sa kurso)"],
      ["Admission Application for Incoming Grade 11 Senior High School", "Aplikasyon sa admission sa mosulod nga Grade 11 Senior High School"],
      ["for Transferees and Second Coursers", "alang sa transferee ug mokuha og ikaduhang kurso"],
      ["for the 1st Semester AY 2026–2027", "alang sa Unang Semestre AY 2026–2027"],
      ["for the 1st Semester", "alang sa Unang Semestre"],
      ["for AY 2027–2028", "alang sa AY 2027–2028"],
      ["for all Levels", "alang sa tanang lebel"],
      ["for the Undergraduate Level", "alang sa Undergraduate Level"],
      ["for the Graduate Level", "alang sa Graduate Level"],
      ["of Graduating Students", "sa mga mogradwar"],
      ["of Undergraduate Students", "sa mga undergraduate"],
      ["of (non-graduating)", "sa mga dili mogradwar"],
      ["Week of Welcome (WoW)", "Semana sa Pag-abiabi (WoW)"],
      ["USTP Charter Day", "Adlaw sa Charter sa USTP"],
      ["PRAISE AWARD", "Ganti sa PRAISE"],
      ["ASEAN Day", "Adlaw sa ASEAN"],
      ["Chinese New Year", "Bag-ong Tuig sa mga Tsino"],
      ["Ninoy Aquino Day", "Adlaw ni Ninoy Aquino"],
      ["National Heroes Day", "Adlaw sa mga Bayani"],
      ["All Saints Day", "Adlaw sa mga Santos"],
      ["All Souls Day", "Adlaw sa mga Kalag"],
      ["Bonifacio Day", "Adlaw ni Bonifacio"],
      ["EDSA People Power Revolution Anniversary", "Anibersaryo sa People Power Revolution sa EDSA"],
      ["Philippine Independence Day", "Adlaw sa Kagawasan sa Pilipinas"],
      ["World Teacher’s Day", "Adlaw sa mga Magtutudlo"],
      ["and University Fellowship", "ug panag-uban sa unibersidad"],
      ["Start of Early Enrollment for the First Semester", "Pagsugod sa sayong pagpalista alang sa Unang Semestre"],
      ["for Regular Upperclassmen—those without midyear term class per curriculum", "alang sa regular nga upperclassmen nga walay klase sa midyear sumala sa kurikulum"],
      ["for Incoming Freshmen", "alang sa bag-ong mosulod sa kolehiyo"],
      ["Application for Graduation (Undergraduate Levels)", "Aplikasyon sa gradwasyon (undergraduate)"],
      ["Admission Application for Incoming Freshmen", "Aplikasyon sa admission sa bag-ong mosulod sa kolehiyo"],
      ["Admission Application for Incoming Grade 11 Senior High School", "Aplikasyon sa mosulod nga Grade 11 Senior High School"],
      ["Start of Admission Application", "Pagsugod sa aplikasyon sa admission"],
      ["Start of Classes for All Levels", "Pagsugod sa klase sa tanang lebel"],
      ["Start of Classes", "Pagsugod sa klase"],
      ["Application for Petitioned Class", "Aplikasyon sa petitioned class"],
      ["Application for Graduation", "Aplikasyon sa gradwasyon"],
      ["Enrollment Period", "Panahon sa pagpalista"],
      ["Adding/Dropping of Subjects", "Pagdugang/pagtangtang og subject"],
      ["Preliminary Examination Period", "Panahon sa pasiunang eksaminasyon"],
      ["Midterm Examination Period", "Panahon sa midterm nga eksaminasyon"],
      ["Final Examination Period", "Panahon sa kataposang eksaminasyon"],
      ["Final Examination", "Kataposang eksaminasyon"],
      ["Pre-Final Examination", "Eksaminasyon sa dili pa ang kataposang eksaminasyon"],
      ["Examination Period", "Panahon sa eksaminasyon"],
      ["Submission of Enrollment List", "Pagsumite sa listahan sa enrollment"],
      ["Deadline for Submission of Final Grades", "Kataposang adlaw sa pagsumite sa kataposang grado"],
      ["Deadline for Submission of Midterm Grades", "Kataposang adlaw sa pagsumite sa midterm nga grado"],
      ["Deadline for Submission of Grades", "Kataposang adlaw sa pagsumite sa grado"],
      ["Submission of the List of Graduates", "Pagsumite sa listahan sa mga mogradwar"],
      ["Submission of Promotional List", "Pagsumite sa listahan sa promosyon"],
      ["Announcement of Dean’s Listers of the previous semester", "Pagpahibalo sa Dean’s Listers sa miaging semestre"],
      ["Students’ Sports and Cultural Events (Intramurals)", "Mga kalihokan sa isports ug kultura sa estudyante (Intramurals)"],
      ["Faculty Assessment & Evaluation", "Pagsusi ug ebalwasyon sa mga magtutudlo"],
      ["Faculty Evaluation", "Ebalwasyon sa mga magtutudlo"],
      ["World Teacher’s Day", "World Teacher’s Day"],
      ["Start of Christmas Break for Faculty", "Pagsugod sa Christmas break sa mga magtutudlo"],
      ["Last Day of Service for Faculty Members", "Kataposang adlaw sa serbisyo sa mga magtutudlo"],
      ["Regular Holiday", "Regular nga holiday"],
      ["Special Non-Working Day", "Espesyal nga adlaw nga walay trabaho"],
      ["Special Working Holiday", "Espesyal nga working holiday"],
      ["Birthday of", "Adlawng natawhan ni"],
      ["Death Anniversary of", "Anibersaryo sa pagkamatay ni"],
      ["Feast of the Immaculate Conception of Mary", "Pista sa Immaculate Conception ni Maria"],
      ["Teacher’s Leave", "Bakasyon sa mga magtutudlo"],
      ["Commencement and Recognition Exercises", "Mga seremonyas sa gradwasyon ug pag-ila"],
      ["for Graduate Level", "alang sa Graduate Level"],
      ["for Undergraduate Level", "alang sa Undergraduate Level"],
      ["for Graduating students", "alang sa mga mogradwar"],
      ["Non-graduating students", "mga dili mogradwar"],
      ["(non-graduating)", "(dili mogradwar)"],
      ["(as printed in the calendar)", "(sumala sa pagkasulat sa kalendaryo)"]
    ];
    const translated = phrases.reduce((text, pair) => text.split(pair[0]).join(pair[1]), title);
    const fragments = language === "fil" ? [
      ["World Engineering Day", "Pandaigdigang Araw ng Inhinyeriya"],
      ["Admission Application", "Aplikasyon sa admission"],
      ["for the 1st Semester", "para sa Unang Semestre"],
      ["for 1st Semester", "para sa Unang Semestre"],
      ["for Graduate Students", "para sa mga mag-aaral sa graduate"],
      ["of Graduate Students", "ng mga mag-aaral sa graduate"],
      ["upperclassmen", "mga estudyanteng nasa mataas na taon"],
      ["midyear", "kalagitnaan ng taon"],
      ["transferee", "mag-aaral na lumilipat"],
      ["intramurals", "mga palaro sa unibersidad"],
      ["working holiday", "araw na may pasok"],
      ["Intramurals", "mga palaro sa unibersidad"],
      ["Undergraduate Level", "antas undergraduate"],
      ["Graduate Level", "antas graduate"],
      ["Enrollment", "pagpapatala"],
      ["enrollment", "pagpapatala"],
      ["midterm", "panggitna"],
      ["Christmas break", "bakasyon sa Pasko"],
      ["Araw ng Kagitingan", "Araw ng Kagitingan"],
      [" for ", " para sa "],
      [" of ", " ng "],
      [" and ", " at "]
    ] : [
      ["World Engineering Day", "Adlaw sa Inhinyeriya sa Kalibotan"],
      ["Admission Application", "Aplikasyon sa admission"],
      ["for the 1st Semester", "alang sa Unang Semestre"],
      ["for 1st Semester", "alang sa Unang Semestre"],
      ["for Graduate Students", "alang sa mga graduate nga estudyante"],
      ["of Graduate Students", "sa mga graduate nga estudyante"],
      ["upperclassmen", "mga estudyanteng taas og tuig"],
      ["midyear", "tunga-tungang semestre"],
      ["transferee", "estudyanteng mobalhin"],
      ["intramurals", "mga dula sa unibersidad"],
      ["working holiday", "adlaw nga adunay trabaho"],
      ["Intramurals", "mga dula sa unibersidad"],
      ["Undergraduate Level", "antas undergraduate"],
      ["Graduate Level", "antas graduate"],
      ["Enrollment", "pagpalista"],
      ["enrollment", "pagpalista"],
      ["midterm", "tunga-tungang"],
      ["Christmas break", "bakasyon sa Pasko"],
      ["Araw ng Kagitingan", "Adlaw sa Kagitingan"],
      [" for ", " alang sa "],
      [" of ", " sa "],
      [" and ", " ug "]
    ];
    return fragments.reduce((text, pair) => text.split(pair[0]).join(pair[1]), translated);
  }

  function talaPage() {
    const prompts = language === "fil"
      ? ["Ano ang mga kailangan sa pagpasok bilang freshman?", "Saan matatagpuan ang library?", "Paano ako makikipag-ugnayan sa Scholarship Office?", "Ano ang mga petsa sa kalendaryong akademiko?"]
      : language === "ceb"
        ? ["Unsa ang kinahanglan sa freshman admission?", "Asa nahimutang ang library?", "Unsaon pagkontak sa Scholarship Office?", "Unsa ang mga petsa sa kalendaryo sa akademiko?"]
        : ["What are the freshman admission requirements?", "Where is the library?", "How do I contact the Scholarship Office?", "What are the academic calendar dates?"];
    return `<div class="page-shell">
      ${pageHeading(t("tala"), esc(t("talaTitle")), t("talaIntro"))}
      <section class="tala-layout"><div class="tala-chat">
        <div class="tala-chat-head"><div class="tala-avatar" aria-hidden="true">🤖</div><div><h2>TALA</h2><p><span class="status-dot"></span>${esc(t("talaLocal"))}</p></div><span class="local-badge">${esc(t("local"))}</span></div>
        <div class="chat-thread" id="chat-thread" aria-live="polite" aria-relevant="additions"><div class="chat-message tala-message"><p>${esc(t("talaWelcome"))}</p><small>${esc(t("talaPrivacy"))}</small></div></div>
        <form class="tala-form" id="tala-form"><label class="sr-only" for="tala-question">${esc(t("talaTitle"))}</label><input id="tala-question" type="text" maxlength="240" placeholder="${esc(t("talaPlaceholder"))}" autocomplete="off" required><button type="submit">${esc(t("send"))} ↑</button></form>
        <p class="chat-privacy">${esc(t("talaPrivacy"))}</p>
      </div><aside class="tala-aside"><p class="eyebrow">${esc(t("tryAsking"))}</p>${prompts.map(prompt => `<button class="prompt-chip" type="button" data-prompt="${esc(prompt)}">${esc(prompt)}</button>`).join("")}<div class="tala-limit"><strong>${esc(t("talaTitle"))}</strong><p>${esc(t("talaLimit"))}</p></div></aside></section>
    </div>`;
  }

  function pageContent() {
    if (page === "about") return aboutPage();
    if (page === "tala") return talaPage();
    return homePage();
  }

  let revealObserver;
  function setupReveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    main.querySelectorAll(".page-heading, .facts-grid, .editorial-section, .history-card, .official-callout, .section-heading, .quick-card, .announcement-card, .home-overview, .home-community, .closing-banner, .category-overview-card, .organization-category, .map-layout, .tala-layout, .resource-heading").forEach(target => {
      if (target.closest("[hidden]") || target.dataset.revealObserved) return;
      target.dataset.revealObserved = "true";
      target.classList.add("reveal-on-scroll");
      revealObserver.observe(target);
    });
  }

  function setupTabs() {
    const tabLinks = [...document.querySelectorAll("[data-tab-link]")];
    const panels = [...document.querySelectorAll("[data-tab-panel]")];
    if (!tabLinks.length) return;
    const activate = () => {
      const requested = location.hash.slice(1);
      const selected = tabLinks.some(tab => tab.dataset.tabLink === requested) ? requested :
        requested.startsWith("organization-category-") && tabLinks.some(tab => tab.dataset.tabLink === "organizations") ? "organizations" :
          tabLinks[0].dataset.tabLink;
      tabLinks.forEach(tab => {
        const active = tab.dataset.tabLink === selected;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-current", active ? "page" : "false");
      });
      panels.forEach(section => {
        section.hidden = section.dataset.tabPanel !== selected;
      });
      setupReveal();
      if (requested) {
        requestAnimationFrame(() => {
          const target = document.getElementById(requested);
          if (target && !target.closest("[hidden]")) target.scrollIntoView({ block: "start", behavior: "auto" });
        });
      }
    };
    window.addEventListener("hashchange", activate);
    activate();
  }

  function setupSearchFilter(inputId, selector, countId, emptyId, selectId, dataKey, defaultValue, suffix) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const items = [...document.querySelectorAll(selector)];
    const select = selectId ? document.getElementById(selectId) : null;
    const count = document.getElementById(countId);
    const empty = document.getElementById(emptyId);
    const update = () => {
      const query = input.value.trim().toLocaleLowerCase();
      let visible = 0;
      items.forEach(item => {
        const matchesQuery = !query || (item.dataset.searchable || "").includes(query);
        const matchesFilter = !select || select.value === defaultValue || item.dataset[dataKey] === select.value;
        const show = matchesQuery && matchesFilter;
        item.hidden = !show;
        if (show) visible++;
      });
      if (count) count.textContent = `${visible} ${suffix}`;
      if (empty) empty.hidden = visible > 0;
    };
    input.addEventListener("input", update);
    if (select) select.addEventListener("change", update);
    update();
  }

  function setupProgramFilters() {
    const input = document.getElementById("program-search");
    if (!input) return;
    const collegeFilter = document.getElementById("college-filter");
    const cards = [...document.querySelectorAll(".program-card")];
    const groups = [...document.querySelectorAll(".college-group")];
    const count = document.getElementById("program-count");
    const empty = document.getElementById("program-empty");
    const update = () => {
      const query = input.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const show = (!query || card.dataset.searchable.includes(query)) &&
          (collegeFilter.value === "all" || card.dataset.college === collegeFilter.value);
        card.hidden = !show;
        if (show) visible++;
      });
      groups.forEach(group => {
        group.hidden = !group.querySelector(".program-card:not([hidden])");
      });
      count.textContent = `${visible} ${t("programs")}`;
      empty.hidden = visible > 0;
    };
    input.addEventListener("input", update);
    collegeFilter.addEventListener("change", update);
    update();
  }

  function setupCalendarFilters() {
    const input = document.getElementById("calendar-search");
    if (!input) return;
    const levelFilter = document.getElementById("calendar-level");
    const events = [...document.querySelectorAll(".calendar-entry")];
    const count = document.getElementById("calendar-count");
    const empty = document.getElementById("calendar-empty");
    const update = () => {
      const query = input.value.trim().toLocaleLowerCase();
      let visible = 0;
      events.forEach(event => {
        const show = (!query || event.dataset.searchable.includes(query)) &&
          (levelFilter.value === "all" || event.dataset.level === levelFilter.value);
        event.hidden = !show;
        if (show) visible++;
      });
      count.textContent = `${visible} ${t("events")}`;
      empty.hidden = visible > 0;
    };
    input.addEventListener("input", update);
    levelFilter.addEventListener("change", update);
    update();
  }

  function setupBuildingSearch() {
    const input = document.getElementById("building-search");
    if (!input) return;
    const items = [...document.querySelectorAll(".building-item")];
    const count = document.getElementById("building-count");
    const empty = document.getElementById("building-empty");
    const update = () => {
      const query = input.value.trim().toLocaleLowerCase();
      let visible = 0;
      items.forEach(item => {
        const show = !query || item.dataset.searchable.includes(query);
        item.hidden = !show;
        if (show) visible++;
      });
      count.textContent = `${visible} ${language === "fil" ? "gusali" : language === "ceb" ? "ka bilding" : "buildings"}`;
      empty.hidden = visible > 0;
    };
    input.addEventListener("input", update);
    update();
  }

  function searchItems(query) {
    if (!query) return [];
    const searchable = [
      ...data.colleges.map(item => ({ title: item.title, subtitle: t("colleges"), description: collegeDescription(item), href: links.programs[0] })),
      ...data.programs.map(item => ({ title: item.title, subtitle: t("academics"), description: programDescription(item), href: links.programs[0] })),
      ...data.offices.map(item => ({ title: item.title, subtitle: t("offices"), description: officeDetails(item)[0], href: links.offices[0] })),
      ...[...document.querySelectorAll(".organization-card")].map(card => ({
        title: card.querySelector("summary strong")?.textContent || "",
        subtitle: card.querySelector(".organization-label")?.textContent || t("organizations"),
        description: card.querySelector(".expand-content p")?.textContent || "",
        href: links.organizations[0]
      })),
      ...data.mapBuildings.map(item => ({ title: `${language === "fil" ? "Gusali" : language === "ceb" ? "Bilding" : "Building"} ${item.id} — ${item.name}`, subtitle: t("map"), description: item.name, href: links.map[0] })),
      ...(dictionary.faqs || []).map(item => ({ title: item[0], subtitle: t("faq"), description: item[1], href: links.faq[0] }))
    ];
    return searchable.filter(item => `${item.title} ${item.subtitle} ${item.description}`.toLocaleLowerCase().includes(query)).slice(0, 30);
  }

  function renderGlobalSearch(query) {
    const container = document.getElementById("global-search-results");
    if (!query) {
      container.innerHTML = `<p class="muted">${esc(t("searchPlaceholder"))}</p>`;
      return;
    }
    const results = searchItems(query.toLocaleLowerCase());
    container.innerHTML = results.length
      ? `<p class="search-summary">${results.length} ${esc(t("resultsPlural"))}</p><div class="search-result-list">${results.map(item => `<a class="search-result" href="${item.href}"><small>${esc(item.subtitle)}</small><strong>${esc(item.title)}</strong><span>${esc(item.description)}</span></a>`).join("")}</div>`
      : `<div class="empty-state">${esc(t("noResults"))}</div>`;
  }

  function answerFor(question) {
    const q = question.toLocaleLowerCase();
    if (/admi|freshman|transf|enrol|pagpasok|pag-aplay|mosulod|pagpalista/.test(q)) return t("admissionAnswer");
    if (/scholar|dost|ched|financial aid|iskolar|pinansyal/.test(q)) return t("scholarshipAnswer");
    if (/map|building|where|direction|library|clinic|gate|asa|saan|bilding|direksyon/.test(q)) return t("mapAnswer");
    if (/calendar|date|semester|term|exam|holiday|kalendaryo|petsa|semestre|eksaminasyon/.test(q)) return t("calendarAnswer");
    if (/handbook|policy|rules|conduct|handbuk|palisiya/.test(q)) return t("handbookAnswer");
    if (/contact|phone|email|call|office hours|kontak|tawag|oras|kontaka/.test(q)) return `${t("contactAnswer")} ${data.university.contact} · ${data.university.email}`;
    const organizationCard = [...document.querySelectorAll(".organization-card")].find(card =>
      card.dataset.searchable.includes(q)
    );
    if (organizationCard) {
      const title = organizationCard.querySelector("summary strong")?.textContent || "";
      const description = organizationCard.querySelector(".expand-content p")?.textContent || "";
      if (title) return `${title}: ${description}`;
    }
    const program = data.programs.find(item => `${item.title} ${item.abbreviation}`.toLocaleLowerCase().includes(q));
    if (program) return `${program.title} (${program.abbreviation}): ${programDescription(program)}`;
    const office = data.offices.find(item => item.title.toLocaleLowerCase().includes(q));
    if (office) return `${office.title}: ${officeDetails(office)[0]}`;
    return t("searchNoAnswer");
  }

  function setupTala() {
    const form = document.getElementById("tala-form");
    if (!form) return;
    const field = document.getElementById("tala-question");
    const thread = document.getElementById("chat-thread");
    const respond = question => {
      const userMessage = document.createElement("div");
      userMessage.className = "chat-message user-message";
      const userText = document.createElement("p");
      userText.textContent = question;
      userMessage.appendChild(userText);
      thread.appendChild(userMessage);
      const result = document.createElement("div");
      result.className = "chat-message tala-message";
      const answer = document.createElement("p");
      answer.textContent = answerFor(question);
      result.appendChild(answer);
      thread.appendChild(result);
      thread.scrollTop = thread.scrollHeight;
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      const question = field.value.trim();
      if (!question) return;
      respond(question);
      field.value = "";
      field.focus();
    });
    document.querySelectorAll(".prompt-chip").forEach(button => {
      button.addEventListener("click", () => {
        field.value = button.dataset.prompt;
        field.focus();
      });
    });
  }

  document.documentElement.lang = language === "fil" ? "fil" : language === "ceb" ? "ceb" : "en";
  document.title = `${page === "home" ? "CampusGuide" : esc(t(page === "campus" ? "community" : page))} · USTP-CDO`;
  const skipLink = document.querySelector(".skip-link");
  if (skipLink) skipLink.textContent = t("skip");
  renderHeader();
  renderFooter();
  if (!["campus", "academics", "resources"].includes(page)) {
    main.innerHTML = pageContent();
  }
  setupTabs();
  setupReveal();
  if (window.CGOrganizationBehavior) window.CGOrganizationBehavior.setup();
  setupSearchFilter("office-search", ".office-card", "office-count", "office-empty", null, null, null, t("offices"));
  setupProgramFilters();
  setupCalendarFilters();
  setupBuildingSearch();
  setupTala();
})();
