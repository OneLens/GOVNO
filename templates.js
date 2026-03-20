const TEMPLATE_THEMES = {
  darkPremium: {
    id: "darkPremium",
    name: "Тёмный премиум",
    bodyBg: "#0f1115",
    emailBg: "#171a21",
    contentBg: "#1e232d",
    text: "#f3f6fb",
    muted: "#b7c0d1",
    border: "#2b3240",
    accent: "#4da3ff",
    accentText: "#ffffff",
    buttonBg: "#4da3ff",
    buttonText: "#ffffff",
    cardBg: "#202633",
    footerText: "#8f9bb3"
  },
  lightCorporate: {
    id: "lightCorporate",
    name: "Светлый корпоративный",
    bodyBg: "#eef2f7",
    emailBg: "#ffffff",
    contentBg: "#ffffff",
    text: "#1d2433",
    muted: "#5c667a",
    border: "#d9e0ea",
    accent: "#1f6fff",
    accentText: "#ffffff",
    buttonBg: "#1f6fff",
    buttonText: "#ffffff",
    cardBg: "#f6f9fc",
    footerText: "#7a8598"
  },
  editorialMinimal: {
    id: "editorialMinimal",
    name: "Минималистичный",
    bodyBg: "#f5f2eb",
    emailBg: "#fffdf8",
    contentBg: "#fffdf8",
    text: "#24211c",
    muted: "#6d665d",
    border: "#e7dfd2",
    accent: "#111111",
    accentText: "#ffffff",
    buttonBg: "#111111",
    buttonText: "#ffffff",
    cardBg: "#faf6ef",
    footerText: "#857d74"
  }
};

const CONTENT_VARIANTS = {
  titles: [
    "Более умный способ показать предложение",
    "Формат, который превращает внимание в действие",
    "Чистое и гибкое письмо для вашей аудитории"
  ],
  leads: [
    "Собирайте письма из независимых блоков быстро и удобно.",
    "Используйте модульные секции для гибкой сборки email-шаблонов.",
    "Создавайте аккуратные письма из переиспользуемых блоков за минуты."
  ],
  ctas: [
    "Открыть предложение",
    "Посмотреть детали",
    "Начать"
  ],
  notes: [
    "Количество мест или товара может быть ограничено.",
    "Условия предложения могут измениться без уведомления.",
    "Перед запуском проверьте актуальные детали."
  ]
};

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getTheme(templateId) {
  return TEMPLATE_THEMES[templateId] || TEMPLATE_THEMES.darkPremium;
}

function getDefaultBlocks() {
  return [
    { id: "logo", type: "logo", label: "Логотип", enabled: true },
    { id: "hero", type: "hero", label: "Главное изображение", enabled: true },
    { id: "brand", type: "brand", label: "Бренд", enabled: false },
    { id: "divider", type: "divider", label: "Разделитель", enabled: false },
    { id: "badge", type: "badge", label: "Бейдж", enabled: true },
    { id: "title", type: "title", label: "Заголовок", enabled: true },
    { id: "lead", type: "lead", label: "Подзаголовок", enabled: true },
    { id: "info", type: "info", label: "Инфоблок", enabled: true },
    { id: "contentImage", type: "contentImage", label: "Изображение в контенте", enabled: false },
    { id: "button", type: "button", label: "Кнопка", enabled: true },
    { id: "note", type: "note", label: "Примечание", enabled: true },
    { id: "directLink", type: "directLink", label: "Прямая ссылка", enabled: false },
    { id: "cards", type: "cards", label: "Карточки", enabled: true },
    { id: "footer", type: "footer", label: "Футер", enabled: true }
  ];
}

function renderEmail(config, blocks) {
  const theme = getTheme(config.template);
  const enabledBlocks = blocks.filter(block => block.enabled);
  const contentHtml = enabledBlocks
    .map(block => renderBlock(block.type, config, theme))
    .join("");

  return `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Email Builder</title>
</head>
<body style="margin:0;padding:0;background:${theme.bodyBg};font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    ${escapeHtml(config.preheader || "")}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${theme.bodyBg};margin:0;padding:24px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="width:640px;max-width:640px;background:${theme.emailBg};border:1px solid ${theme.border};border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:0 24px 24px 24px;background:${theme.emailBg};">
              ${contentHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function renderBlock(type, config, theme) {
  switch (type) {
    case "logo":
      return renderBlockLogo(config, theme);
    case "hero":
      return renderBlockHero(config, theme);
    case "brand":
      return renderBlockBrand(config, theme);
    case "divider":
      return renderBlockDivider(config, theme);
    case "badge":
      return renderBlockBadge(config, theme);
    case "title":
      return renderBlockTitle(config, theme);
    case "lead":
      return renderBlockLead(config, theme);
    case "info":
      return renderBlockInfo(config, theme);
    case "contentImage":
      return renderBlockContentImage(config, theme);
    case "button":
      return renderBlockButton(config, theme);
    case "note":
      return renderBlockNote(config, theme);
    case "directLink":
      return renderBlockDirectLink(config, theme);
    case "cards":
      return renderBlockCards(config, theme);
    case "footer":
      return renderBlockFooter(config, theme);
    default:
      return "";
  }
}

function renderBlockLogo(config) {
  if (!config.logoUrl) return "";
  return `
    <div style="padding:24px 0 16px 0;text-align:left;">
      <img src="${escapeHtml(config.logoUrl)}" alt="Логотип" style="max-width:160px;height:auto;display:block;border:0;" />
    </div>
  `;
}

function renderBlockHero(config) {
  if (!config.heroUrl) return "";
  return `
    <div style="padding:0 0 20px 0;">
      <img src="${escapeHtml(config.heroUrl)}" alt="Главное изображение" style="width:100%;max-width:592px;height:auto;display:block;border:0;border-radius:14px;" />
    </div>
  `;
}

function renderBlockBrand(config, theme) {
  if (!config.brandText) return "";
  return `
    <div style="padding:6px 0 14px 0;color:${theme.muted};font-size:13px;line-height:18px;letter-spacing:1.2px;text-transform:uppercase;">
      ${escapeHtml(config.brandText)}
    </div>
  `;
}

function renderBlockDivider(config, theme) {
  return `
    <div style="padding:8px 0 16px 0;">
      <div style="height:1px;background:${theme.border};font-size:0;line-height:0;">&nbsp;</div>
    </div>
  `;
}

function renderBlockBadge(config, theme) {
  if (!config.badgeText) return "";
  return `
    <div style="padding:10px 0 12px 0;">
      <span style="display:inline-block;background:${theme.cardBg};color:${theme.accent};border:1px solid ${theme.border};border-radius:999px;padding:8px 12px;font-size:12px;font-weight:700;line-height:12px;">
        ${escapeHtml(config.badgeText)}
      </span>
    </div>
  `;
}

function renderBlockTitle(config, theme) {
  if (!config.title) return "";
  return `
    <div style="padding:4px 0 10px 0;color:${theme.text};font-size:30px;line-height:38px;font-weight:700;">
      ${escapeHtml(config.title)}
    </div>
  `;
}

function renderBlockLead(config, theme) {
  if (!config.lead) return "";
  return `
    <div style="padding:0 0 18px 0;color:${theme.muted};font-size:16px;line-height:26px;">
      ${escapeHtml(config.lead)}
    </div>
  `;
}

function renderBlockInfo(config, theme) {
  if (!config.infoText) return "";
  return `
    <div style="padding:18px 20px;margin:0 0 20px 0;background:${theme.contentBg};border:1px solid ${theme.border};border-radius:14px;color:${theme.text};font-size:15px;line-height:24px;">
      ${escapeHtml(config.infoText).replace(/\n/g, "<br>")}
    </div>
  `;
}

function renderBlockContentImage(config) {
  if (!config.contentImageUrl) return "";
  return `
    <div style="padding:0 0 20px 0;">
      <img src="${escapeHtml(config.contentImageUrl)}" alt="Изображение" style="width:100%;max-width:592px;height:auto;display:block;border:0;border-radius:14px;" />
    </div>
  `;
}

function renderBlockButton(config, theme) {
  if (!config.buttonText || !config.buttonUrl) return "";
  return `
    <div style="padding:0 0 20px 0;">
      <a href="${escapeHtml(config.buttonUrl)}" style="display:inline-block;background:${theme.buttonBg};color:${theme.buttonText};text-decoration:none;padding:14px 22px;border-radius:12px;font-size:15px;font-weight:700;">
        ${escapeHtml(config.buttonText)}
      </a>
    </div>
  `;
}

function renderBlockNote(config, theme) {
  if (!config.noteText) return "";
  return `
    <div style="padding:0 0 18px 0;color:${theme.muted};font-size:13px;line-height:20px;">
      ${escapeHtml(config.noteText)}
    </div>
  `;
}

function renderBlockDirectLink(config, theme) {
  if (!config.directLinkUrl) return "";
  return `
    <div style="padding:0 0 20px 0;color:${theme.muted};font-size:14px;line-height:22px;">
      Или откройте напрямую:
      <br />
      <a href="${escapeHtml(config.directLinkUrl)}" style="color:${theme.accent};word-break:break-all;text-decoration:underline;">
        ${escapeHtml(config.directLinkUrl)}
      </a>
    </div>
  `;
}

function renderBlockCards(config, theme) {
  const cards = Array.isArray(config.cards) ? config.cards.filter(card => card.title || card.text) : [];
  if (!cards.length) return "";

  const cardsHtml = cards.map(card => `
    <div style="padding:16px 18px;margin:0 0 12px 0;background:${theme.cardBg};border:1px solid ${theme.border};border-radius:14px;">
      <div style="color:${theme.text};font-size:16px;line-height:22px;font-weight:700;padding-bottom:6px;">
        ${escapeHtml(card.title || "")}
      </div>
      <div style="color:${theme.muted};font-size:14px;line-height:22px;">
        ${escapeHtml(card.text || "")}
      </div>
    </div>
  `).join("");

  return `
    <div style="padding:0 0 16px 0;">
      ${cardsHtml}
    </div>
  `;
}

function renderBlockFooter(config, theme) {
  if (!config.footerText) return "";
  return `
    <div style="padding:16px 0 0 0;border-top:1px solid ${theme.border};color:${theme.footerText};font-size:12px;line-height:20px;">
      ${escapeHtml(config.footerText).replace(/\n/g, "<br>")}
    </div>
  `;
}

function generateVariantId(config, blocks) {
  const theme = getTheme(config.template);
  const enabledKeys = blocks
    .filter(block => block.enabled)
    .map(block => block.type)
    .join("-");

  return [
    theme.id,
    `title${config.titleVariantIndex + 1}`,
    `cta${config.ctaVariantIndex + 1}`,
    `lead${config.leadVariantIndex + 1}`,
    enabledKeys
  ].join("_");
}

function exportProjectConfig(state) {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    config: structuredClone(state.config),
    blocks: structuredClone(state.blocks)
  };
}

function importProjectConfig(data) {
  const safeBlocks = Array.isArray(data.blocks) ? data.blocks : getDefaultBlocks();
  return {
    config: {
      ...structuredClone({
        template: "darkPremium",
        preheader: "",
        logoUrl: "",
        heroUrl: "",
        contentImageUrl: "",
        brandText: "",
        badgeText: "",
        title: "",
        lead: "",
        infoText: "",
        buttonText: "",
        buttonUrl: "",
        noteText: "",
        directLinkUrl: "",
        footerText: "",
        cards: [
          { title: "", text: "" },
          { title: "", text: "" },
          { title: "", text: "" }
        ],
        titleVariantIndex: 0,
        leadVariantIndex: 0,
        ctaVariantIndex: 0
      }),
      ...(data.config || {})
    },
    blocks: safeBlocks.map(block => ({
      id: block.id,
      type: block.type,
      label: block.label,
      enabled: Boolean(block.enabled)
    }))
  };
}

function buildBatchVariantId(config, blocks, batchIndex) {
  return `${generateVariantId(config, blocks)}_batch${String(batchIndex + 1).padStart(3, "0")}`;
}