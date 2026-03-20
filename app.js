const state = {
  config: {
    template: "darkPremium",
    preheader: "Письмо, собранное из независимых блоков.",
    logoUrl: "",
    heroUrl: "",
    contentImageUrl: "",
    brandText: "Premium update",
    badgeText: "Новый формат",
    title: CONTENT_VARIANTS.titles[0],
    lead: CONTENT_VARIANTS.leads[0],
    infoText: "Это письмо собирается из отдельных блоков. Можно менять порядок секций, отключать их и комбинировать контент.",
    buttonText: CONTENT_VARIANTS.ctas[0],
    buttonUrl: "https://example.com",
    noteText: CONTENT_VARIANTS.notes[0],
    directLinkUrl: "https://example.com/direct",
    footerText: "Вы получили это письмо, потому что подписались на обновления.\nНазвание компании • Город • Страна",
    cards: [
      { title: "Переиспользуемые блоки", text: "Собрал один раз — переставляй как угодно." },
      { title: "Вариативность", text: "Комбинируй тексты и собирай разные версии." },
      { title: "Локальная работа", text: "Всё работает прямо в браузере." }
    ],
    titleVariantIndex: 0,
    leadVariantIndex: 0,
    ctaVariantIndex: 0
  },
  blocks: getDefaultBlocks(),
  generatedHtml: "",
  selectedBlockId: "logo"
};

document.addEventListener("DOMContentLoaded", () => {
  cacheDom();
  bindEvents();
  renderAll();
});

let dom = {};

function cacheDom() {
  dom.template = document.getElementById("template");

  dom.titleVariant = document.getElementById("titleVariant");
  dom.leadVariant = document.getElementById("leadVariant");
  dom.ctaVariant = document.getElementById("ctaVariant");

  dom.blocksManager = document.getElementById("blocksManager");
  dom.selectedBlockEditor = document.getElementById("selectedBlockEditor");
  dom.previewFrame = document.getElementById("previewFrame");
  dom.htmlOutput = document.getElementById("htmlOutput");
  dom.variantId = document.getElementById("variantId");
  dom.editorTitle = document.getElementById("editorTitle");

  dom.copyHtmlBtn = document.getElementById("copyHtmlBtn");
  dom.downloadHtmlBtn = document.getElementById("downloadHtmlBtn");
  dom.exportConfigBtn = document.getElementById("exportConfigBtn");
  dom.importConfigInput = document.getElementById("importConfigInput");
  dom.randomizeVariantsBtn = document.getElementById("randomizeVariantsBtn");
  dom.resetBlocksBtn = document.getElementById("resetBlocksBtn");

  dom.batchSize = document.getElementById("batchSize");
  dom.batchShuffleTitle = document.getElementById("batchShuffleTitle");
  dom.batchShuffleLead = document.getElementById("batchShuffleLead");
  dom.batchShuffleCta = document.getElementById("batchShuffleCta");
  dom.batchShuffleNote = document.getElementById("batchShuffleNote");
  dom.generateBatchBtn = document.getElementById("generateBatchBtn");

  dom.menuTriggers = document.querySelectorAll("[data-menu-trigger]");
  dom.menuGroups = document.querySelectorAll("[data-menu-group]");
}

function bindEvents() {
  dom.template.addEventListener("change", e => {
    state.config.template = e.target.value;
    renderAll();
  });

  dom.titleVariant.addEventListener("change", e => {
    const idx = Number(e.target.value);
    state.config.titleVariantIndex = idx;
    state.config.title = CONTENT_VARIANTS.titles[idx];
    renderAll();
  });

  dom.leadVariant.addEventListener("change", e => {
    const idx = Number(e.target.value);
    state.config.leadVariantIndex = idx;
    state.config.lead = CONTENT_VARIANTS.leads[idx];
    renderAll();
  });

  dom.ctaVariant.addEventListener("change", e => {
    const idx = Number(e.target.value);
    state.config.ctaVariantIndex = idx;
    state.config.buttonText = CONTENT_VARIANTS.ctas[idx];
    renderAll();
  });

  dom.randomizeVariantsBtn.addEventListener("click", randomizeVariants);
  dom.copyHtmlBtn.addEventListener("click", copyHtml);
  dom.downloadHtmlBtn.addEventListener("click", downloadHtml);
  dom.exportConfigBtn.addEventListener("click", exportConfig);
  dom.importConfigInput.addEventListener("change", importConfigFile);
  dom.resetBlocksBtn.addEventListener("click", resetBlocks);
  dom.generateBatchBtn.addEventListener("click", generateBatchZip);

  dom.menuTriggers.forEach(trigger => {
    trigger.addEventListener("click", () => {
      const groupId = trigger.dataset.menuTrigger;
      openSingleMenu(groupId);
    });
  });
}

function openSingleMenu(groupId) {
  dom.menuGroups.forEach(group => {
    const isTarget = group.dataset.menuGroup === groupId;
    group.classList.toggle("is-open", isTarget);
  });
}

function renderAll() {
  syncControlsFromState();
  renderBlocksManager();
  renderSelectedBlockEditor();
  buildHtml();
  renderPreview();
  renderHtmlOutput();
  renderVariantId();
}

function syncControlsFromState() {
  dom.template.value = state.config.template;
  dom.titleVariant.value = String(state.config.titleVariantIndex);
  dom.leadVariant.value = String(state.config.leadVariantIndex);
  dom.ctaVariant.value = String(state.config.ctaVariantIndex);
}

function renderBlocksManager() {
  dom.blocksManager.innerHTML = state.blocks.map((block, index) => {
    const isActive = block.id === state.selectedBlockId;

    return `
      <div class="block-row ${block.enabled ? "" : "is-disabled"} ${isActive ? "is-active" : ""}">
        <div class="block-head">
          <div class="block-title-wrap">
            <button type="button" class="block-title-btn" data-action="select-block" data-id="${block.id}">
              ${block.label}
            </button>
            <div class="block-meta">${getBlockTypeText(block.type)}</div>
          </div>

          <label class="block-toggle">
            <input
              type="checkbox"
              data-action="toggle-block"
              data-id="${block.id}"
              ${block.enabled ? "checked" : ""}
            />
            <span>Показ</span>
          </label>
        </div>

        <div class="block-actions">
          <button type="button" data-action="move-up" data-id="${block.id}" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" data-action="move-down" data-id="${block.id}" ${index === state.blocks.length - 1 ? "disabled" : ""}>↓</button>
        </div>
      </div>
    `;
  }).join("");

  dom.blocksManager.querySelectorAll("[data-action='select-block']").forEach(el => {
    el.addEventListener("click", e => {
      state.selectedBlockId = e.currentTarget.dataset.id;
      renderAll();
    });
  });

  dom.blocksManager.querySelectorAll("[data-action='toggle-block']").forEach(el => {
    el.addEventListener("change", e => {
      toggleBlock(e.target.dataset.id);
    });
  });

  dom.blocksManager.querySelectorAll("[data-action='move-up']").forEach(el => {
    el.addEventListener("click", e => {
      moveBlock(e.currentTarget.dataset.id, -1);
    });
  });

  dom.blocksManager.querySelectorAll("[data-action='move-down']").forEach(el => {
    el.addEventListener("click", e => {
      moveBlock(e.currentTarget.dataset.id, 1);
    });
  });
}

function renderSelectedBlockEditor() {
  const block = state.blocks.find(item => item.id === state.selectedBlockId);

  if (!block) {
    dom.editorTitle.textContent = "Настройки блока";
    dom.selectedBlockEditor.innerHTML = `<div class="editor-empty">Выбери блок слева, чтобы редактировать его настройки.</div>`;
    return;
  }

  dom.editorTitle.textContent = block.label;

  dom.selectedBlockEditor.innerHTML = `
    <div class="editor-card">
      <h3 class="editor-card-title">${block.label}</h3>
      ${getBlockEditorHtml(block)}
    </div>
  `;

  bindSelectedBlockEditorEvents();
}

function getBlockEditorHtml(block) {
  switch (block.type) {
    case "logo":
      return `
        ${renderTextInput("logoUrl", "Ссылка на логотип", state.config.logoUrl)}
        ${renderTextarea("preheader", "Прехедер", state.config.preheader)}
        <div class="editor-hint">Следующим шагом сюда добавим ширину, выравнивание и отступы.</div>
      `;

    case "hero":
      return `
        ${renderTextInput("heroUrl", "Ссылка на главное изображение", state.config.heroUrl)}
        <div class="editor-hint">Сейчас редактируется URL. Дальше можно добавить ширину, высоту и радиус.</div>
      `;

    case "brand":
      return `
        ${renderTextInput("brandText", "Текст бренда", state.config.brandText)}
      `;

    case "divider":
      return `
        <div class="editor-empty">У разделителя пока нет отдельных параметров. Он просто вставляет линию между блоками.</div>
      `;

    case "badge":
      return `
        ${renderTextInput("badgeText", "Текст бейджа", state.config.badgeText)}
      `;

    case "title":
      return `
        ${renderSelect("titleVariantInline", "Вариант заголовка", [
          { value: "0", text: "Вариант 1" },
          { value: "1", text: "Вариант 2" },
          { value: "2", text: "Вариант 3" }
        ], String(state.config.titleVariantIndex))}
        ${renderTextarea("title", "Заголовок", state.config.title)}
      `;

    case "lead":
      return `
        ${renderSelect("leadVariantInline", "Вариант подзаголовка", [
          { value: "0", text: "Вариант 1" },
          { value: "1", text: "Вариант 2" },
          { value: "2", text: "Вариант 3" }
        ], String(state.config.leadVariantIndex))}
        ${renderTextarea("lead", "Подзаголовок", state.config.lead)}
      `;

    case "info":
      return `
        ${renderTextarea("infoText", "Текст инфоблока", state.config.infoText)}
      `;

    case "contentImage":
      return `
        ${renderTextInput("contentImageUrl", "Ссылка на изображение в контенте", state.config.contentImageUrl)}
      `;

    case "button":
      return `
        ${renderSelect("ctaVariantInline", "Вариант кнопки", [
          { value: "0", text: "Вариант 1" },
          { value: "1", text: "Вариант 2" },
          { value: "2", text: "Вариант 3" }
        ], String(state.config.ctaVariantIndex))}
        ${renderTextInput("buttonText", "Текст кнопки", state.config.buttonText)}
        ${renderTextInput("buttonUrl", "Ссылка кнопки", state.config.buttonUrl)}
      `;

    case "note":
      return `
        ${renderTextarea("noteText", "Текст примечания", state.config.noteText)}
      `;

    case "directLink":
      return `
        ${renderTextInput("directLinkUrl", "Прямая ссылка", state.config.directLinkUrl)}
      `;

    case "cards":
      return `
        ${renderTextInput("card1Title", "Карточка 1 — заголовок", state.config.cards[0].title)}
        ${renderTextarea("card1Text", "Карточка 1 — текст", state.config.cards[0].text)}
        ${renderTextInput("card2Title", "Карточка 2 — заголовок", state.config.cards[1].title)}
        ${renderTextarea("card2Text", "Карточка 2 — текст", state.config.cards[1].text)}
        ${renderTextInput("card3Title", "Карточка 3 — заголовок", state.config.cards[2].title)}
        ${renderTextarea("card3Text", "Карточка 3 — текст", state.config.cards[2].text)}
      `;

    case "footer":
      return `
        ${renderTextarea("footerText", "Текст футера", state.config.footerText)}
      `;

    default:
      return `<div class="editor-empty">Для этого блока редактор пока не создан.</div>`;
  }
}

function bindSelectedBlockEditorEvents() {
  const root = dom.selectedBlockEditor;

  bindInput(root, "logoUrl", value => state.config.logoUrl = value);
  bindInput(root, "preheader", value => state.config.preheader = value);
  bindInput(root, "heroUrl", value => state.config.heroUrl = value);
  bindInput(root, "brandText", value => state.config.brandText = value);
  bindInput(root, "badgeText", value => state.config.badgeText = value);
  bindInput(root, "title", value => state.config.title = value);
  bindInput(root, "lead", value => state.config.lead = value);
  bindInput(root, "infoText", value => state.config.infoText = value);
  bindInput(root, "contentImageUrl", value => state.config.contentImageUrl = value);
  bindInput(root, "buttonText", value => state.config.buttonText = value);
  bindInput(root, "buttonUrl", value => state.config.buttonUrl = value);
  bindInput(root, "noteText", value => state.config.noteText = value);
  bindInput(root, "directLinkUrl", value => state.config.directLinkUrl = value);
  bindInput(root, "footerText", value => state.config.footerText = value);

  bindInput(root, "card1Title", value => state.config.cards[0].title = value);
  bindInput(root, "card1Text", value => state.config.cards[0].text = value);
  bindInput(root, "card2Title", value => state.config.cards[1].title = value);
  bindInput(root, "card2Text", value => state.config.cards[1].text = value);
  bindInput(root, "card3Title", value => state.config.cards[2].title = value);
  bindInput(root, "card3Text", value => state.config.cards[2].text = value);

  bindChange(root, "titleVariantInline", value => {
    const idx = Number(value);
    state.config.titleVariantIndex = idx;
    state.config.title = CONTENT_VARIANTS.titles[idx];
  });

  bindChange(root, "leadVariantInline", value => {
    const idx = Number(value);
    state.config.leadVariantIndex = idx;
    state.config.lead = CONTENT_VARIANTS.leads[idx];
  });

  bindChange(root, "ctaVariantInline", value => {
    const idx = Number(value);
    state.config.ctaVariantIndex = idx;
    state.config.buttonText = CONTENT_VARIANTS.ctas[idx];
  });
}

function bindInput(root, id, setter) {
  const el = root.querySelector(`#${id}`);
  if (!el) return;

  const handler = e => {
    setter(e.target.value);
    renderAll();
  };

  el.addEventListener("input", handler);
  el.addEventListener("change", handler);
}

function bindChange(root, id, setter) {
  const el = root.querySelector(`#${id}`);
  if (!el) return;

  el.addEventListener("change", e => {
    setter(e.target.value);
    renderAll();
  });
}

function renderTextInput(id, label, value) {
  return `
    <label>
      <span>${label}</span>
      <input id="${id}" type="text" value="${escapeAttr(value)}" />
    </label>
  `;
}

function renderTextarea(id, label, value) {
  return `
    <label>
      <span>${label}</span>
      <textarea id="${id}">${escapeHtml(value)}</textarea>
    </label>
  `;
}

function renderSelect(id, label, options, selectedValue) {
  return `
    <label>
      <span>${label}</span>
      <select id="${id}">
        ${options.map(option => `
          <option value="${option.value}" ${option.value === selectedValue ? "selected" : ""}>
            ${option.text}
          </option>
        `).join("")}
      </select>
    </label>
  `;
}

function escapeAttr(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function getBlockTypeText(type) {
  const map = {
    logo: "Изображение",
    hero: "Главный баннер",
    brand: "Текст бренда",
    divider: "Разделительная линия",
    badge: "Метка",
    title: "Основной заголовок",
    lead: "Подзаголовок",
    info: "Инфоблок",
    contentImage: "Изображение внутри контента",
    button: "Кнопка действия",
    note: "Примечание",
    directLink: "Обычная ссылка",
    cards: "Набор карточек",
    footer: "Нижняя часть письма"
  };

  return map[type] || type;
}

function toggleBlock(id) {
  state.blocks = state.blocks.map(block =>
    block.id === id ? { ...block, enabled: !block.enabled } : block
  );
  renderAll();
}

function moveBlock(id, direction) {
  const index = state.blocks.findIndex(block => block.id === id);
  if (index === -1) return;

  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= state.blocks.length) return;

  const updated = [...state.blocks];
  [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
  state.blocks = updated;
  renderAll();
}

function buildHtml() {
  state.generatedHtml = renderEmail(state.config, state.blocks);
}

function renderPreview() {
  dom.previewFrame.srcdoc = state.generatedHtml;
}

function renderHtmlOutput() {
  dom.htmlOutput.value = state.generatedHtml;
}

function renderVariantId() {
  dom.variantId.textContent = generateVariantId(state.config, state.blocks);
}

async function copyHtml() {
  try {
    await navigator.clipboard.writeText(state.generatedHtml);
    alert("HTML скопирован.");
  } catch (error) {
    alert("Не удалось скопировать HTML.");
  }
}

function downloadHtml() {
  const blob = new Blob([state.generatedHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${generateVariantId(state.config, state.blocks)}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function randomizeVariants() {
  const titleIndex = randomIndex(CONTENT_VARIANTS.titles.length);
  const leadIndex = randomIndex(CONTENT_VARIANTS.leads.length);
  const ctaIndex = randomIndex(CONTENT_VARIANTS.ctas.length);

  state.config.titleVariantIndex = titleIndex;
  state.config.leadVariantIndex = leadIndex;
  state.config.ctaVariantIndex = ctaIndex;

  state.config.title = CONTENT_VARIANTS.titles[titleIndex];
  state.config.lead = CONTENT_VARIANTS.leads[leadIndex];
  state.config.buttonText = CONTENT_VARIANTS.ctas[ctaIndex];
  state.config.noteText = CONTENT_VARIANTS.notes[randomIndex(CONTENT_VARIANTS.notes.length)];

  renderAll();
}

function resetBlocks() {
  state.blocks = getDefaultBlocks();
  state.selectedBlockId = state.blocks[0]?.id || "logo";
  renderAll();
}

function randomIndex(max) {
  return Math.floor(Math.random() * max);
}

function exportConfig() {
  const data = exportProjectConfig(state);
  const pretty = JSON.stringify(data, null, 2);
  const blob = new Blob([pretty], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${generateVariantId(state.config, state.blocks)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function importConfigFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const json = JSON.parse(text);
    const imported = importProjectConfig(json);

    state.config = imported.config;
    state.blocks = imported.blocks;
    state.selectedBlockId = imported.blocks[0]?.id || "logo";

    renderAll();
    alert("Конфиг импортирован.");
  } catch (error) {
    console.error(error);
    alert("Не удалось импортировать конфиг.");
  } finally {
    event.target.value = "";
  }
}

async function generateBatchZip() {
  if (typeof JSZip === "undefined") {
    alert("JSZip не загружен. Проверь подключение библиотеки в index.html.");
    return;
  }

  const batchSize = clampNumber(Number(dom.batchSize.value), 1, 200);
  const shuffleTitle = dom.batchShuffleTitle.value === "1";
  const shuffleLead = dom.batchShuffleLead.value === "1";
  const shuffleCta = dom.batchShuffleCta.value === "1";
  const shuffleNote = dom.batchShuffleNote.value === "1";

  const zip = new JSZip();
  const manifest = [];

  for (let i = 0; i < batchSize; i++) {
    const batchConfig = buildBatchConfig({
      baseConfig: state.config,
      shuffleTitle,
      shuffleLead,
      shuffleCta,
      shuffleNote
    });

    const html = renderEmail(batchConfig, state.blocks);
    const variantId = buildBatchVariantId(batchConfig, state.blocks, i);

    zip.file(`${variantId}.html`, html);

    manifest.push({
      file: `${variantId}.html`,
      variantId,
      template: batchConfig.template,
      title: batchConfig.title,
      lead: batchConfig.lead,
      buttonText: batchConfig.buttonText,
      noteText: batchConfig.noteText
    });
  }

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));

  try {
    dom.generateBatchBtn.disabled = true;
    dom.generateBatchBtn.textContent = "Сборка ZIP...";

    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `email_batch_${Date.now()}.zip`);

    alert(`Готово. Сгенерировано ${batchSize} писем.`);
  } catch (error) {
    console.error(error);
    alert("Не удалось собрать ZIP.");
  } finally {
    dom.generateBatchBtn.disabled = false;
    dom.generateBatchBtn.textContent = "Собрать ZIP";
  }
}

function buildBatchConfig({
  baseConfig,
  shuffleTitle,
  shuffleLead,
  shuffleCta,
  shuffleNote
}) {
  const config = structuredClone(baseConfig);

  if (shuffleTitle) {
    const idx = randomIndex(CONTENT_VARIANTS.titles.length);
    config.titleVariantIndex = idx;
    config.title = CONTENT_VARIANTS.titles[idx];
  }

  if (shuffleLead) {
    const idx = randomIndex(CONTENT_VARIANTS.leads.length);
    config.leadVariantIndex = idx;
    config.lead = CONTENT_VARIANTS.leads[idx];
  }

  if (shuffleCta) {
    const idx = randomIndex(CONTENT_VARIANTS.ctas.length);
    config.ctaVariantIndex = idx;
    config.buttonText = CONTENT_VARIANTS.ctas[idx];
  }

  if (shuffleNote) {
    const idx = randomIndex(CONTENT_VARIANTS.notes.length);
    config.noteText = CONTENT_VARIANTS.notes[idx];
  }

  return config;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function clampNumber(value, min, max) {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, value));
}