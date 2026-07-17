/* global browser, chrome */

const extensionApi = globalThis.browser || globalThis.chrome;

const CARD_SELECTOR = ".product-card__bottom-wrapper";
const TITLE_LINK_SELECTOR = "a.goods-title-link--jump.goods-title-link";
const SHEIN_PRICE_SELECTOR = "p.product-item__camecase-wrap";
const PROCESSED_ATTRIBUTE = "data-promoklocki-price-checked";

function getLegoId(href) {
  // SHEIN product URLs include the set number between hyphens, e.g. -21061-.
  const match = href.match(/-(\d{5})(?=-)/);
  return match ? match[1] : null;
}

function formatPrice(price) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN"
  }).format(price);
}

function getSheinPrice(element) {
  // Handles formats such as "123,45 zł", "PLN 123.45", and prices split by markup.
  const value = (element.textContent || "")
    .replace(/\s/g, "")
    .replace(/[^\d,.-]/g, "")
    .replace(",", ".");
  const price = Number.parseFloat(value);
  return Number.isFinite(price) ? price : null;
}

function getPriceClass(sheinPrice, promoKlockiPrice) {
  if (sheinPrice === null || promoKlockiPrice <= 0) return "promoklocki-price--unknown";

  const difference = ((sheinPrice - promoKlockiPrice) / promoKlockiPrice) * 100;
  if (difference < 0) {
    const discount = -difference;
    if (discount < 10) return "promoklocki-price--deal-0-10";
    if (discount < 20) return "promoklocki-price--deal-10-20";
    return "promoklocki-price--deal-20-plus";
  }
  if (difference > 50) return "promoklocki-price--over-50";
  if (difference >= 40) return "promoklocki-price--40-50";
  if (difference >= 30) return "promoklocki-price--30-40";
  if (difference >= 20) return "promoklocki-price--20-30";
  if (difference >= 10) return "promoklocki-price--10-20";
  return "promoklocki-price--0-10";
}

function createPriceElement(legoId, promoKlockiPrice, sheinPrice) {
  const element = document.createElement("span");
  const isDeal = sheinPrice !== null && sheinPrice < promoKlockiPrice;
  const priceClass = getPriceClass(sheinPrice, promoKlockiPrice);
  const fireCount = priceClass === "promoklocki-price--deal-20-plus" ? 3 : isDeal ? 1 : 0;
  const fireEmojis = "🔥".repeat(fireCount);
  element.className = `promoklocki-price ${priceClass}`;
  element.dataset.promoklockiLegoId = legoId;
  element.textContent = `${fireEmojis}${fireEmojis ? " " : ""}PromoKlocki: ${formatPrice(promoKlockiPrice)}${fireEmojis ? ` ${fireEmojis}` : ""}`;
  element.title = `Cena rynkowa zestawu LEGO ${legoId} według PromoKlocki`;
  return element;
}

async function enhanceCard(card) {
  if (card.hasAttribute(PROCESSED_ATTRIBUTE)) return;

  const titleLink = card.querySelector(TITLE_LINK_SELECTOR);
  const sheinPrice = card.querySelector(SHEIN_PRICE_SELECTOR);
  if (!titleLink || !sheinPrice) return;

  card.setAttribute(PROCESSED_ATTRIBUTE, "");

  const legoId = getLegoId(titleLink.getAttribute("href") || "");
  if (!legoId) return;

  const result = await extensionApi.runtime.sendMessage({
    type: "getPromoKlockiPrice",
    legoId
  });

  if (!result || !result.ok || sheinPrice.parentElement?.querySelector(".promoklocki-price")) {
    return;
  }

  sheinPrice.insertAdjacentElement(
    "afterend",
    createPriceElement(legoId, result.price, getSheinPrice(sheinPrice))
  );
}

function enhanceVisibleCards(root = document) {
  root.querySelectorAll(CARD_SELECTOR).forEach((card) => {
    void enhanceCard(card);
  });
}

enhanceVisibleCards();

// SHEIN loads more listings and often replaces page content without a reload.
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (!(node instanceof Element)) continue;
      if (node.matches(CARD_SELECTOR)) void enhanceCard(node);
      enhanceVisibleCards(node);
    }
  }
});

observer.observe(document.documentElement, { childList: true, subtree: true });
