(() => {
  const data = window.AlbumContent;
  const ui = window.AlbumUI;
  const pages = window.AlbumSections;
  const order = [...new Set(data.order)].filter(id => id !== "wrap" && Object.hasOwn(pages, id));
  if (!order.length) return;
  const sheets = document.querySelector("#sheets");
  const tabs = document.querySelector("#sheet-tabs");
  const prev = document.querySelector("#prev-page");
  const next = document.querySelector("#next-page");
  const dialog = document.querySelector("#lightbox");
  const secretDialog = document.querySelector("#secret-dialog");
  const lightImage = document.querySelector("#lightbox-image");
  const lightCaption = document.querySelector("#lightbox-caption");
  let current = 0;
  let lastTrigger;

  prev.innerHTML = ui.icon("arrow");
  next.innerHTML = ui.icon("arrow");
  sheets.innerHTML = order.map((id, i) => {
    const content = id === "cover"
      ? pages.cover(data.cover, order[i + 1])
      : pages[id](data[id], data.labels[id]);
    return pages.wrap(id, i + 1, order.length, data.labels[id], content);
  }).join("");
  tabs.innerHTML = order.map((id, i) => `<button class="sheet-tab" type="button" data-go="${id}" aria-label="${ui.escape(data.labels[id])}">${ui.number(i + 1)}</button>`).join("");
  const sheetElements = [...sheets.querySelectorAll(".album-sheet")];
  const tabElements = [...tabs.querySelectorAll(".sheet-tab")];

  function show(index, animate = false) {
    if (index < 0 || index >= order.length) return;
    const old = current;
    if (order[old] === "cake" && index !== old) window.AlbumCake.stop();
    current = index;
    sheetElements.forEach((sheet, i) => {
      sheet.hidden = i !== index;
      sheet.classList.remove("turn-forward", "turn-back");
    });
    const sheet = sheetElements[index];
    if (animate && old !== index) {
      void sheet.offsetWidth;
      sheet.classList.add(index > old ? "turn-forward" : "turn-back");
      (sheet.querySelector("h1, h2") || sheet).focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    tabElements.forEach((tab, i) => {
      if (i === index) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
    prev.disabled = index === 0;
    next.disabled = index === order.length - 1;
  }
  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const index = order.indexOf(id);
    return index < 0 ? 0 : index;
  }
  function go(index) {
    if (index < 0 || index >= order.length || index === current) return;
    location.hash = order[index];
    show(index, true);
  }
  window.addEventListener("hashchange", () => {
    const index = fromHash();
    if (index !== current) show(index, true);
  });
  prev.addEventListener("click", () => go(current - 1));
  next.addEventListener("click", () => go(current + 1));
  document.addEventListener("keydown", event => {
    if (dialog.open || secretDialog.open || event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|BUTTON/.test(event.target.tagName)) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); go(current - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); go(current + 1); }
  });
  document.addEventListener("click", event => {
    const flower = event.target.closest("[data-secret]");
    if (flower) {
      document.querySelector("#secret-message").textContent = data.secret.message;
      secretDialog.showModal();
      document.body.classList.add("dialog-open");
      return;
    }
    const goButton = event.target.closest("[data-go]");
    if (goButton) { go(order.indexOf(goButton.dataset.go)); return; }
    const imageButton = event.target.closest("[data-image]");
    if (imageButton) {
      lastTrigger = imageButton;
      lightImage.src = imageButton.dataset.image;
      lightImage.alt = imageButton.dataset.caption || "Изображение альбома";
      lightCaption.textContent = [imageButton.dataset.caption, imageButton.dataset.text].filter(Boolean).join(" · ");
      lightCaption.hidden = !lightCaption.textContent;
      dialog.showModal();
      document.body.classList.add("dialog-open");
      return;
    }
    const flip = event.target.closest(".flip-card");
    if (flip) {
      const flipped = flip.getAttribute("aria-expanded") !== "true";
      flip.setAttribute("aria-expanded", String(flipped));
      flip.querySelector(".flip-front").hidden = flipped;
      flip.querySelector(".flip-back").hidden = !flipped;
      return;
    }
    const noteButton = event.target.closest(".note-toggle");
    if (noteButton) {
      const expanded = noteButton.getAttribute("aria-expanded") !== "true";
      noteButton.setAttribute("aria-expanded", String(expanded));
      noteButton.nextElementSibling.hidden = !expanded;
      return;
    }
    const letterButton = event.target.closest(".envelope-button");
    if (letterButton) {
      const expanded = letterButton.getAttribute("aria-expanded") !== "true";
      letterButton.setAttribute("aria-expanded", String(expanded));
      document.querySelector("#final-letter").hidden = !expanded;

    }
  });
  secretDialog.querySelector(".secret-close").addEventListener("click", () => secretDialog.close());
  secretDialog.addEventListener("click", event => { if (event.target === secretDialog) secretDialog.close(); });
  secretDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    lightImage.removeAttribute("src");
    lastTrigger?.focus();
  });
  sheets.addEventListener("error", event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const button = image.closest("[data-image]");
    if (!button) return;
    if (button.classList.contains("cover-image-button")) {
      button.outerHTML = '<img class="cover-art" src="assets/decorations/botanical-plate.svg" alt="Ботаническая иллюстрация">';
    } else {
      button.outerHTML = `<div class="media-placeholder"><span class="placeholder-icon">${ui.icon("image")}</span><span>Файл не найден</span></div>`;
    }
  }, true);
  window.AlbumCake.init();
  show(fromHash());
})();
