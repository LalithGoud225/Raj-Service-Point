# Raj Service Point

Website for a two-wheeler workshop, in English, Telugu and Hindi. No server, no build step and no running cost: it is plain HTML, CSS and JavaScript.

| Page | For | What it does |
|---|---|---|
| `index.html` | Customers | See-through bike, services, next-service calculator, WhatsApp booking, address and hours |
| `guide.html` | Mechanics | Step-by-step fault finding with the place shown on the bike, see-through bike with moving petrol, spark, charging and drive, bike figures, warning-light codes, shop notes |

## Fill in the shop details

Edit `js/config.js` only: WhatsApp number, phone, address, map link and hours. Until then the site shows "Coming soon", and WhatsApp asks the customer to pick a contact.

## Run it

```bash
python3 -m http.server 4173
```

Open http://localhost:4173. The live site is https://lalithgoud225.github.io/Raj-Service-Point/, served by GitHub Pages. Settings, Pages shows which branch it is published from; every push to that branch updates the site.

After the first visit the site also works without internet. On a phone, "Add to Home screen" opens the workshop guide like an app.

## Change the content

| File | Contains |
|---|---|
| `js/data-problems.js` | 19 problems, 97 checks. Each text is `[English, Telugu]` |
| `js/data-parts.js` | 18 part guides and the Honda blink codes |
| `js/data-inside.js` | Extra parts, the steps of each system, and where each check is on the bike (`WHERE`, same order as the checks) |
| `js/bike-art.js` | The two bike drawings. `data-a` is a part name, `data-f` a flow |
| `js/data-bikes.js` | Figures and service intervals per bike. `FIG_WORDS` translates the words inside the figures |
| `js/home.js` | List of services |
| `js/lang-hi.js` | The Hindi for all of the above: `"English text": "हिंदी"`. The English must match exactly, so if you change an English text, change it here too. Missing texts are shown in English |

After any change, increase `VERSION` in `sw.js` so phones pick up the new files.

## Where the figures come from

In `js/data-bikes.js`, `y(...)` marks a value read in the maker's material for that model. `q(...)` marks a value from an older or related model or a secondary copy; the site shows "check manual" beside it.

- Activa: Honda Activa 6G owner's manual (K0PA). Tappet gap is from the older SCV110 manual.
- Splendor: [Hero Splendor+ FI owner's manual, Feb 2020](https://www.heromotocorp.com/content/dam/hero-aem-website/in/service-owner-manual/Splendor+_FI_(Feb_2020).pdf)
- Passion: [Hero Passion Pro FI owner's manual, Oct 2021](https://www.heromotocorp.com/content/dam/hero-aem-website/in/service-owner-manual/Passion_Pro_FI(Oct2021).pdf). Tyre pressure is from Hero's Passion+ page.
- Shine and SP125: [Honda Shine 125 page](https://honda2wheelersindia.com/motorcycle/shine-125), plus copies of the SP125 and older Shine SP manuals.
- Blink codes: Honda service manuals for SH125, CRF250R, CB900F and NSS250S. They are a first clue only.

The bike drawings are simplified, and part positions differ by model. Battery, charging and diagnosis steps are general workshop practice. Have an experienced mechanic read the guide before staff rely on it.

Shop notes are saved in the browser of the phone they were written on. They are not shared between phones.
