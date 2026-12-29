/* Каждый раздел размещается на отдельном листе. */
(() => {
  const { escape: e, icon, mediaCard, note } = window.AlbumUI;
  function heading(title) {
    return title ? `<div class="sheet-heading"><h2 tabindex="-1">${e(title)}</h2></div>` : "";
  }
  function wrap(id, n, total, label, content) {
    return `<section class="album-sheet sheet-${id}" id="sheet-${id}" aria-label="${e(label)}" tabindex="-1" hidden>
      <div class="sheet-binding" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="sheet-body">${content}</div>
    </section>`;
  }
  function cover(data) {
    const art = data.image
      ? `<button class="cover-image-button" type="button" data-image="${e(data.image)}" aria-label="Увеличить изображение"><img class="cover-art" src="${e(data.image)}" alt="${e(data.imageAlt)}"></button>`
      : `<img class="cover-art" src="assets/decorations/botanical-plate.svg" alt="${e(data.imageAlt)}">`;
    return `<div class="cover-layout">
      <div class="cover-copy">
        <h1 tabindex="-1">${e(data.first)} <em>${e(data.accent)}</em></h1>
        <p>${e(data.description)}</p>
      </div>
      <div class="cover-art-wrap">
        <div class="cover-back" aria-hidden="true"></div>
        <figure class="cover-print">
          <div class="paper-tape" aria-hidden="true"></div>
          ${art}
          ${data.caption ? `<figcaption>${e(data.caption)}</figcaption>` : ""}
        </figure>
        <button class="secret-flower" type="button" data-secret aria-label="Нажать на цветок">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <g fill="#dca197" stroke="#854b48" stroke-width="1.1">
              <ellipse cx="24" cy="13" rx="6" ry="10"/>
              <ellipse cx="24" cy="13" rx="6" ry="10" transform="rotate(60 24 24)"/>
              <ellipse cx="24" cy="13" rx="6" ry="10" transform="rotate(120 24 24)"/>
              <ellipse cx="24" cy="13" rx="6" ry="10" transform="rotate(180 24 24)"/>
              <ellipse cx="24" cy="13" rx="6" ry="10" transform="rotate(240 24 24)"/>
              <ellipse cx="24" cy="13" rx="6" ry="10" transform="rotate(300 24 24)"/>
            </g><circle cx="24" cy="24" r="5.5" fill="#d9ac69" stroke="#854b48"/>
          </svg>
        </button>
      </div>
    </div>`;
  }
  function intro(data) {
    return `${heading(data.title)}
      <div class="intro-layout">
        <div class="note-sheet">
          <p class="letter-text">${e(data.message)}</p>
          ${data.verse ? `<p class="sheet-verse">${e(data.verse)}</p>` : ""}
          ${data.signature ? `<div class="signature">${e(data.signature)}</div>` : ""}
        </div>
        <img class="sprig" src="assets/decorations/sprig.svg" alt="">
      </div>`;
  }
  function collage(data) {
    return `${heading(data.title)}
      ${data.verse ? `<p class="sheet-verse collage-verse">${e(data.verse)}</p>` : ""}
      <div class="collage-grid">${data.items.map(item => mediaCard(item)).join("")}</div>
      ${data.note ? note(data.note.label, data.note.text, "collage-note") : ""}`;
  }
  function moments(data) {
    return `${heading(data.title)}
      <div class="moments-grid">${data.items.map(item => `<button class="flip-card" type="button" aria-expanded="false">
        <span class="flip-front"><img src="${e(item.image)}" alt="" loading="lazy"><strong>${e(item.caption)}</strong></span>
        <span class="flip-back" hidden><strong>${e(item.caption)}</strong><span>${e(item.back)}</span></span>
      </button>`).join("")}</div>`;
  }
  function extras(data) {
    return `${heading(data.title)}
      <div class="extras-grid">${data.items.map(item => item.kind === "note"
        ? note(item.label, item.text, "extra-note")
        : mediaCard({ ...item, type: "square" }, "extra")).join("")}</div>`;
  }
  function letter(data) {
    return `${heading(data.title)}
      <div class="letter-layout">
        <button class="envelope-button" type="button" aria-label="Открыть или закрыть письмо" aria-expanded="false" aria-controls="final-letter">
          <span class="envelope" aria-hidden="true"><i></i><b>✧</b></span>
        </button>
        <div class="final-paper" id="final-letter" hidden>
          <p class="letter-text">${e(data.message)}</p>
          ${data.verse ? `<p class="sheet-verse">${e(data.verse)}</p>` : ""}
          ${data.apology ? `<p class="letter-apology">${e(data.apology)}</p>` : ""}
          ${data.signature ? `<div class="signature">${e(data.signature)}</div>` : ""}
        </div>
      </div>`;
  }
  function wishes(data) {
    return `<div class="wish-grid">${data.items.map(item => `<article class="wish-paper wish-${["poem", "greeting", "wish"].includes(item.type) ? item.type : "wish"}">
      <p>${e(item.text)}</p>
    </article>`).join("")}</div>`;
  }
  function compliments(data) {
    return `${heading(data.title)}<div class="compliment-grid">
      ${data.items.map(text => `<article class="compliment-paper"><p>${e(text)}</p></article>`).join("")}
    </div>`;
  }
  function longPoem(data) {
    return `<div class="long-poem">${data.stanzas.map(text => `<p>${e(text)}</p>`).join("")}</div>`;
  }
  window.AlbumSections = { wrap, cover, intro, collage, moments, extras, letter, compliments, longPoem, cake: data => window.AlbumCake.render(data), wishes1: wishes, wishes2: wishes, wishes3: wishes, wishes4: wishes };
})();