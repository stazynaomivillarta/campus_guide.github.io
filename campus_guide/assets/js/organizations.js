(function (root) {
  "use strict";

  root.CGOrganizationBehavior = {
    setup() {
      const input = document.getElementById("organization-search");
      if (!input) return;

      const filter = document.getElementById("organization-category");
      const cards = [...document.querySelectorAll(".organization-card")];
      const sections = [...document.querySelectorAll(".organization-category")];
      const categoryLinks = [...document.querySelectorAll("[data-category-nav]")];
      const count = document.getElementById("organization-count");
      const empty = document.getElementById("organization-empty");

      const update = () => {
        const query = input.value.trim().toLocaleLowerCase();
        let shown = 0;

        cards.forEach(card => {
          const matches = (!query || card.dataset.searchable.includes(query)) &&
            (filter.value === "all" || card.dataset.category === filter.value);
          const wasHidden = card.hidden;
          card.hidden = !matches;
          if (matches && wasHidden) card.classList.add("filter-enter");
          if (!matches) card.classList.remove("filter-enter");
          if (matches) shown++;
        });

        sections.forEach(section => {
          section.hidden = !section.querySelector(".organization-card:not([hidden])");
        });
        categoryLinks.forEach(link => {
          const categorySection = document.getElementById(`organization-category-${link.dataset.categoryNav}`);
          link.hidden = Boolean(categorySection && categorySection.hidden);
        });

        const language = document.documentElement.lang;
        count.textContent = `${shown} ${language === "fil" ? "kinalabasan" : language === "ceb" ? "resulta" : "results"}`;
        empty.hidden = shown > 0;
      };

      input.addEventListener("input", update);
      filter.addEventListener("change", update);
      update();
    }
  };
})(window);
