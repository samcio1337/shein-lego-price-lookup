# SHEIN LEGO Price Lookup

> Spot LEGO deals hiding in SHEIN listings — at a glance.

Firefox extension that compares SHEIN LEGO prices with the current market price from [PromoKlocki](https://promoklocki.pl/), directly in product cards.

![Firefox extension](https://img.shields.io/badge/Firefox-extension-FF7139?logo=firefox-browser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-v2-4B8BBE)
![License](https://img.shields.io/badge/license-MIT-green)

## How it works

SHEIN product URLs include the LEGO set number, such as `-21061-`. The extension extracts that five-digit ID, asks the PromoKlocki API for the market price, and adds the result beside SHEIN's own price. It also watches for infinite-scroll listings and processes new cards automatically.

The extension only reads product-card links and prices on SHEIN. It does not collect, store, or transmit browsing data.

## Price colors

Colors compare the SHEIN price to the PromoKlocki price:

| Difference | Color | Meaning |
| --- | --- | --- |
| SHEIN cheaper | 🔥 bright red | Potential deal |
| 0–10% higher | green | Very close to market |
| 10–20% higher | blue | Slight premium |
| 20–30% higher | yellow | Moderate premium |
| 30–40% higher | orange | High premium |
| 40–50% higher | light gray | Very high premium |
| Over 50% higher | gray | Extreme premium |

This temporary Firefox extension adds the current PromoKlocki market price next to the SHEIN price for LEGO product cards.

## Install in Firefox

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on**.
3. Choose the `manifest.json` file in this folder.
4. Open a SHEIN search or category page containing LEGO listings.

Temporary add-ons remain installed until Firefox is restarted. For a permanent signed installation, package these files as a ZIP/XPI and submit it through Firefox Add-ons.

## Install in Chrome

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked**.
3. Select the `chrome` folder in this repository.

The Chrome build uses Manifest V3 and a service worker. A ready-to-install ZIP is also available as `shein-lego-price-lookup-chrome.zip`.

## Development

The project is intentionally dependency-free: plain JavaScript, CSS, and a Firefox WebExtension manifest. Run the syntax checks with:

```sh
node --check background.js
node --check content.js
```

## License

MIT. PromoKlocki is an independent service; please respect its API and terms when using this extension.
