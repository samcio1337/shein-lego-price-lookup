/* global browser */

const priceCache = new Map();

browser.runtime.onMessage.addListener(async (message) => {
  if (!message || message.type !== "getPromoKlockiPrice") {
    return undefined;
  }

  const legoId = String(message.legoId || "");
  if (!/^\d{5}$/.test(legoId)) {
    return { ok: false, error: "Invalid LEGO set ID" };
  }

  if (priceCache.has(legoId)) {
    return { ok: true, price: priceCache.get(legoId) };
  }

  try {
    const response = await fetch(`https://api.promoklocki.pl/price/${legoId}`);
    if (!response.ok) {
      throw new Error(`PromoKlocki returned ${response.status}`);
    }

    const data = await response.json();
    if (typeof data.price !== "number" || !Number.isFinite(data.price)) {
      throw new Error("PromoKlocki returned an invalid price");
    }

    priceCache.set(legoId, data.price);
    return { ok: true, price: data.price };
  } catch (error) {
    console.warn("SHEIN LEGO Price Lookup:", error);
    return { ok: false, error: "Could not load PromoKlocki price" };
  }
});
