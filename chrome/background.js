const priceCache = new Map();

async function getPromoKlockiPrice(legoId) {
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
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "getPromoKlockiPrice") {
    return false;
  }

  const legoId = String(message.legoId || "");
  if (!/^\d{5}$/.test(legoId)) {
    sendResponse({ ok: false, error: "Invalid LEGO set ID" });
    return false;
  }

  getPromoKlockiPrice(legoId).then(sendResponse);
  return true;
});
