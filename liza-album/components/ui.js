/* Небольшие общие компоненты альбома. */
(() => {
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const icons = {
    book: '<path d="M12 6c-3-2.3-6.2-2.6-9-1.3v12.6c3-1.2 6-1 9 1.5 3-2.5 6-2.7 9-1.5V4.7c-2.8-1.3-6-1-9 1.3Zm0 0v12.8"/><path d="M5.5 8c1.6-.4 3.2 0 4.5 1m4 0c1.3-1 2.9-1.4 4.5-1M5.5 11.5c1.6-.4 3.2 0 4.5 1m4 0c1.3-1 2.9-1.4 4.5-1"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 3.5 3 3.5-4 5 6"/>',
    screen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 7h10M7 11h7m-7 4h10"/>',
    note: '<path d="M5 3h14v13l-5 5H5z"/><path d="M14 21v-5h5M8 8h8m-8 4h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    star: '<path d="m12 2 1.8 7.2L21 11l-7.2 1.8L12 20l-1.8-7.2L3 11l7.2-1.8z"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>'
  };
  const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ""}</svg>`;
  const number = n => String(n).padStart(2, "0");
  const seal = () => `<svg class="cover-seal" viewBox="0 0 100 100" aria-hidden="true">
    <defs><path id="seal-circle" d="M50 50m-34 0a34 34 0 1 1 68 0a34 34 0 1 1-68 0"/></defs>
    <circle cx="50" cy="50" r="48" fill="#f6ead8" stroke="currentColor" stroke-width="1.2"/>
    <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width=".7"/>
    <text fill="currentColor" font-size="8.4" font-family="Georgia, serif" letter-spacing="1.5"><textPath href="#seal-circle" startOffset="0%">ЛИЧНЫЙ АЛЬБОМ · ДЛЯ ЛИЗЫ · </textPath></text>
    <path d="M50 31 53 43 65 38 57 48 69 52 56 54 61 66 51 58 46 70 44 57 32 62 41 52 29 47 43 46 38 34 48 43Z" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <circle cx="50" cy="50" r="3" fill="currentColor"/>
  </svg>`;
  function sectionHeading(n, label, title, description = "") {
    return `<div class="section-heading" data-reveal>
      <div class="section-kicker"><span>${number(n)}</span><i></i>${escape(label)}</div>
      <h2>${escape(title)}</h2>${description ? `<p>${escape(description)}</p>` : ""}
    </div>`;
  }
  function mediaCard(item, variant = "collage") {
    const type = ["portrait", "landscape", "square", "polaroid"].includes(item.type) ? item.type : "square";
    const kind = item.kind || "image";
    const label = kind === "screenshot" ? "Добавить скриншот" : "Добавить фотографию";
    const glyph = kind === "screenshot" ? "screen" : "image";
    const caption = item.caption || "";
    const position = /^[\w% .-]+$/.test(item.position || "") ? item.position : "center";
    const media = item.image
      ? `<button class="media-open" type="button" data-image="${escape(item.image)}" data-caption="${escape(caption)}" data-text="${escape(item.text)}" aria-label="${escape(caption || "Открыть изображение")}">
          <img src="${escape(item.image)}" alt="${escape(caption || (kind === "screenshot" ? "Скриншот" : "Фотография"))}" loading="lazy" decoding="async" style="object-position:${escape(position)}">
          <span class="expand-mark">${icon("expand")}</span>
        </button>`
      : `<div class="media-placeholder"><span class="placeholder-icon">${icon(glyph)}</span><span>${label}</span></div>`;
    return `<figure class="media-card type-${type} in-${variant}" data-reveal>
      <div class="paper-tape" aria-hidden="true"></div>
      <div class="media-window">${media}</div>
      ${caption || item.date ? `<figcaption><span class="card-caption">${escape(caption)}</span>${item.date ? `<time>${escape(item.date)}</time>` : ""}</figcaption>` : ""}
      ${item.text ? `<p class="card-text">${escape(item.text)}</p>` : ""}
    </figure>`;
  }
  let noteCount = 0;
  function note(label, text, extraClass = "") {
    const id = "note-content-" + (++noteCount);
    return `<div class="fold-note ${extraClass}" data-reveal>
      <button class="note-toggle" type="button" aria-expanded="false" aria-controls="${id}">
        ${icon("note")}<span>${escape(label)}</span>${icon("chevron", "note-chevron")}
      </button>
      <div class="note-content" id="${id}" hidden>${escape(text || "Здесь будет текст записки.")}</div>
    </div>`;
  }
  window.AlbumUI = { escape, icon, number, seal, sectionHeading, mediaCard, note };
})();
