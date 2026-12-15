# Smart-home sandbox for a Finnish flat

A digital twin of a 45.5 m² apartment in Espoo for prototyping smart-home ideas before buying any hardware. The flat is rebuilt as an interactive 3D model from its listing floorplan, populated with 41 simulated devices, and paired with a set of e-ink dashboard designs that render the same live device state. Everything reads and writes one state bus, so the mock data source can be swapped for MQTT or Home Assistant in a single file.

There is also a real wall panel: live FMI weather and forecast, live Nord Pool electricity prices, and a small home server that serves the page and renders it to PNG for an e-ink display. See [The real panel](#the-real-panel) and [Hosting it at home](#hosting-it-at-home).

**[Explore the gallery](https://koszoru-kristof.github.io/vanha-dashboards/)** · [Living prints](#living-prints) turns weather, daylight and the seasons into artwork for the reTerminal E1004. In *The Last Light*, wind raises the sea around a lighthouse. In *Below the Sun*, a humpback swims with its calf in summer and dives beneath an iceberg in winter.

| The Last Light | The Last Light | Below the Sun | Below the Sun |
|---|---|---|---|
| ![A lighthouse on a calm sea under a red sun](docs/living-keeper-heat.png) | ![A breaking wave rises above the lighthouse in driving rain](docs/living-keeper-storm.png) | ![A humpback and calf swim through shafts of summer sunlight](docs/living-whale-summer.png) | ![A lone humpback passes a moonlit iceberg](docs/living-whale-frost.png) |
| [Summer heat](https://koszoru-kristof.github.io/vanha-dashboards/?print=keeper&data=heat&view=bare#living) | [Autumn storm](https://koszoru-kristof.github.io/vanha-dashboards/?print=keeper&data=storm&view=bare#living) | [Windy Sunday](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=summer&view=bare#living) | [Cold snap](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=frost&view=bare#living) |

Select a caption to open that scene in the public gallery. Try the [iceberg at noon](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=frost&minute=720&view=bare#living), then drag the time slider to see the moon rise. Use **← / →** to switch prints, **↑ / ↓** to change the simulated day, and the **chain icon** to copy a link to the current view.

**Other dashboard studies**

| | |
|---|---|
| ![Neighbourhood in a storm](docs/dash-art-map-storm.png) | ![Horizon on a negative-price Sunday](docs/dash-art-horizon-summer.png) |
| Neighbourhood · autumn storm | Horizon · windy Sunday, prices below zero |
| ![Forecast hours](docs/dash-fc-hours.png) | ![Riso in a storm](docs/dash-art-riso-storm.png) |
| Forecast · Hours (1-bit, live data) | Riso · autumn storm |

The physical side of the project, choosing real sensors and radios, lives in [HARDWARE.md](HARDWARE.md).

## Quick start

```sh
npm install
npm run dev        # 3D flat at http://localhost:5173, dashboards at /dashboard.html
```

The 2D poster proposals are tabs on the dashboards page; see [Poster studies](#poster-studies-2d-design-proposals) for direct links.

Requirements: Node (Vite 8, three.js r186). Python 3 stdlib only if you rebuild the floorplan geometry. Poppler (`pdfimages`) only if you re-extract the plan from the brochure PDF, which is not in git.

---

### Public gallery

GitHub Pages serves the design studies with simulated data and a fictional floor plan. The 3D model, panel page and live feeds stay in the home build. To preview the static site locally, run `npm run build:showcase` followed by `npm run preview -- --mode showcase`.

[Publish design gallery](.github/workflows/showcase.yml) runs after pushes to `main`. It copies only `dist-showcase/` to the root of `gh-pages` and requests a Pages build. The workflow can also be run manually from GitHub Actions.

## 1. The 3D apartment

![Dollhouse view of the flat](docs/preview.png)

A cut-away dollhouse model of the flat with every light, sensor, appliance and opening as a clickable device.

### Controls

| Action | Effect |
|---|---|
| drag / scroll | orbit and zoom |
| click a marker | toggle that device |
| `cut` slider | raise or lower the section plane through the walls |

`window.bus`, `window.plan`, `window.scene` and `window.view` are exposed in the devtools console:

```js
bus.set('light.sauna', { on: true })
bus.set('contact.front_door', { open: true })
bus.snapshot()
```

### Devices

41 devices across 8 rooms: dimmable ceiling lights, blinds, door and window contacts, motion, temperature and humidity, radiator valves, the sauna heater, bathroom underfloor heating, appliance power, water-leak sensors, smoke alarms, and supply and extract ventilation.

Each device has an `id` such as `light.living`, a `kind`, a world position and a list of `controls` the side panel renders generically. Adding a device is one entry in `src/devices.js`. `src/automations.js` holds example rules: motion lighting, humidity boost, leak alarm.

### Geometry

The floorplan in the brochure is an 800×600 raster, not vector art, so the geometry is traced from pixels:

1. `pdfimages` extracts the plan at native resolution.
2. Wall pixels are isolated by colour and decomposed into axis-aligned rectangles.
3. Those rectangles are the constants in `tools/derive_floorplan.py`.
4. Scale is solved from the listed 45.5 m² living area, giving 22.42 mm per source pixel and a 6.46 × 7.09 m interior.

`npm run floorplan` regenerates `data/floorplan.json`. The script refuses to write if any two solids interpenetrate, because coplanar overlapping faces z-fight and the fixture visibly flickers. Touching is fine.

### Connecting real devices

Nothing outside `src/adapters/` knows where state comes from. `src/adapters/mqtt.js` implements the topic convention `flat/<deviceId>/state` inbound and `flat/<deviceId>/set` outbound, but is not wired in yet. To use it:

```sh
brew install mosquitto
# /opt/homebrew/etc/mosquitto/mosquitto.conf:
#   listener 1883
#   listener 9001
#   protocol websockets
#   allow_anonymous true
brew services start mosquitto
npm install mqtt
```

Then in `src/main.js` replace `startMock(bus)` with:

```js
import { connectMqtt } from './adapters/mqtt.js';
await connectMqtt(bus, { url: 'ws://localhost:9001' });
```

A Home Assistant WebSocket client and an `entity_id → device id` map would go in the same place.

---

## 2. E-ink dashboards

| | |
|---|---|
| ![Lead](docs/dash-lead.png) | ![Dots](docs/dash-dots.png) |
| Lead | Dots |
| ![Plan](docs/dash-plan.png) | ![Drift](docs/dash-drift.png) |
| Plan | Drift |
| ![Verdict](docs/dash-verdict.png) | ![Hours](docs/dash-hours.png) |
| Verdict | Hours |
| ![Ribbon](docs/dash-ribbon.png) | ![Lead + price](docs/dash-lead-price.png) |
| Ribbon | Lead + price |

`dashboard.html` renders candidate layouts for a 7.5″ 800×480 1-bit e-ink panel. They are driven by the same device registry and mock feed as the 3D view, plus live Nord Pool spot prices, so every number on them is real state rather than a mockup. The captures above are 1:1 exports.

The first two tabs, Climate and Electricity, answer two questions. Forecast, Colour and Colour, fresh come after them.

### Climate: how is the flat doing?

| Design | Character |
|---|---|
| **Lead** | Hero outdoor figure + 24 h trend, rooms as a KPI strip |
| **Ledger** | Pure typography, no marks. Least ink, fastest refresh |
| **Split** | Outdoor block beside per-room comfort meters (18–24 °C band) |
| **Grid** | Six equal stat tiles with sparklines |
| **Bare** | One number plus a thin strip of context |
| **Dots** | Every room on one shared 16–28 °C track, comfort band heavier |
| **Plan** | The floorplan, each room carrying its own reading |
| **Thermal** | Rooms filled with an ordered hatch, denser is warmer |
| **Drift** | Deviation from a 21 °C setpoint, hatch direction carries the sign |
| **Atlas** | Small plan as an orientation key beside a value column |

The plan-based designs draw `data/floorplan.json` through `src/dashboard/plan2d.js`, a flat SVG renderer with no three.js dependency, which keeps the dashboard bundle around 11 kB. Only rooms with their own sensor get a number. Kitchen and hall are shaded from the living-room sensor, because they share that open volume, but are not labelled.

### Electricity: is now a good time to heat the sauna?

Finland is a single Nord Pool zone and the day-ahead price swings by an order of magnitude within a day, so the answer is mostly "when", not "whether".

| Design | Character |
|---|---|
| **Verdict** | The answer in words as the hero; three stat tiles behind it |
| **Hours** | Today and tomorrow as hourly columns; the sauna window framed |
| **Ribbon** | One cell per hour, classed cheap / normal / dear. A timetable, not a chart |
| **Session** | The price of one sauna in euros, and what waiting would save |
| **Lead + price** | The Lead climate layout with today's ribbon and the verdict along the bottom |
| **Plan + price** | The Plan layout with the right column split between outdoor and electricity |

Data flow:

- `src/adapters/porssisahko.js` fetches the FI day-ahead series from [api.porssisahko.net](https://porssisahko.net), c/kWh incl. 25.5 % VAT, 48 h rolling, folded to hourly means. `vite.config.js` proxies `/api/porssisahko/*` in dev because the API sends no CORS header. On failure it substitutes a shaped synthetic day and the footers say so.
- Tomorrow's prices appear around 14:00 Finnish time. Before that the designs say so rather than drawing nothing.
- `src/prices.js` holds the store and the decision model. Tunable constants: `BANDS` (cheap ≤ 5 c, dear > 15 c), `FIXED_C_PER_KWH` (transfer + tax, 7.5 c, replace with your bill), and `SAUNA` (1.5 h at 70 % duty on the 6 kW `heater.sauna`, ≈ 6.3 kWh, 2 h window, start hours 07–22).

The verdict compares the next two hours with the cheapest remaining window today and tomorrow. A window only wins if it is at least 30 % and 1 c cheaper, so on a near-zero day the answer is simply "now". States: `now`, `wait`, `tomorrow`, `later`, `done`.

### Design rules for 1-bit e-ink

- **Temperatures are headline numbers, not charts.** Climate designs use stat tiles, KPI rows and hero figures. The only plotted marks are sparklines, each beside its current value with high and low labelled. Prices are a schedule you read the shape of, so Hours and Ribbon do plot them, but still print the verdict in words.
- **No greys.** A 1-bit panel dithers them and thin text falls apart. Areas are black, white, or a 45° hatch.
- **Hatch lines are 2 px.** A 1 px hatch antialiases to mid-grey and disappears when the panel driver thresholds at 50 %. Rendering and hard-thresholding the designs is part of checking them.
- Nothing below 15 px, hairlines at exactly 1 px, no sub-pixel geometry.
- **Labels fit the room, never the reverse.** An oversized label pill punches a hole in the wall fill and reads as a doorway.
- Drift is mostly white, so it refreshes faster and ghosts less than Thermal, and it answers "does anything need attention?" directly.
- Outdoor comes from `climate.outdoor`, a weather feed. The glazed balcony runs about 3 °C warm and is deliberately not used as a stand-in.

URL parameters: `?only=<id>` renders one panel at 1:1 with no page chrome, for capture or for the device. `?at=HH:MM` freezes the clock so other verdicts can be inspected.

### Forecast: what will the rest of the day do?

The Forecast tab keeps Lead + price and replaces its "last 24 hours" block with the rest of the day. Outdoor now and the forecast are real FMI data for the chosen place (Leppävaara unless you pick another, see below). The big figure stays the observed temperature. Under it, the high and low are for the calendar day, observed since midnight plus forecast to midnight, followed by the wind.

| Design | Character |
|---|---|
| **Today** | 00–24 as one line: observed solid and hatched, forecast dashed, rain as black bars. The scale spans at least 8 °C, so a flat day draws flat |
| **Hours** | The next 18 h as six 3-hourly columns: time, icon, temperature, rain |
| **Parts** | The next three parts of the day as tiles. The night shows its low, the others their high |
| **Words** | The one change in the next 12 h as a sentence ("Rain until 22:00"), plus tomorrow on one line |

| | |
|---|---|
| ![Forecast · Hours](docs/dash-fc-hours.png) | ![Forecast · Words](docs/dash-fc-words.png) |
| Hours | Words |

`src/weather.js` holds the forecast model (`outlook`, `todayRange`, `dayParts`, `tomorrow`), and `src/dashboard/wicons.js` the 1-bit weather icons.

### Colour: the same designs on a colour e-ink panel

The Colour tab renders the wall designs for a six-ink Spectra 6 panel (black, white, red, yellow, blue, green; the 7.3″ version is also 800×480). The preview uses the pigments' real, muted tones. Colour has exactly four roles, set in `src/dashboard/palette.js`:

| Role | Ink | Where |
|---|---|---|
| sun | yellow | the sun disc in weather icons, with a black edge because yellow alone is faint |
| rain | blue | drops and flakes in icons, the rain bars on Today |
| dear | red | hours over 15 c on the price ribbon |
| go | green | the recommended sauna window bracket |

![Colour · Hours](docs/dash-colour-hours.png)

Text, numbers, rules and the hero stay black, so every design still reads if the colour is thresholded away. `MUTED` is the on-screen preview. `PURE` holds the primaries to send the panel driver, which maps each pixel to its nearest ink.

### Colour, fresh: layered, artistic proposals

Four designs for a colour panel, each built as one SVG painted back to front, so the layers are literal. They use soft tints (which the Spectra 6 driver dithers from its six inks), Jost (bundled via `@fontsource-variable/jost`), and ink text that never goes below 15 px. The only exception is the map credit. Every design carries the electricity price and the sauna recommendation.

| Design | Layers |
|---|---|
| **Neighbourhood** | The streets, buildings, parks and water around the chosen place, with the weather painted over them: a sun the roads run across, rain streaks, snow, fog banks, wind strokes, or the same map by night with stars. Power is a transit line: stops are hours, the line's colour is the tariff, and the sauna window is a ringed stop |
| **Horizon** | A landscape. The sky's bands show time of day and weather. The sun or moon sits on its real sunrise–sunset arc. The hills are the next 24 h of prices: fields coloured by tariff, a lake where the price goes below zero, a pale plain where prices are not yet published, and a sauna cabin smoking at the cheapest window |
| **Dial** | A 24 h clock face with noon at the top. From the inside out: temperature as a polar line, rain ticks, daylight arc, then price as radial bars. One hand shows now, and the sauna window is a green arc on the rim |
| **Riso** | A risograph poster: two inks overprint where they cross, plus an off-register halftone. The temperature is set huge and the outlook as stacked words. The tariff is a ticket stub and the sauna is a rubber stamp |

Negative prices get their own colour (blue), apart from cheap.

| | |
|---|---|
| ![Neighbourhood, storm](docs/dash-art-map-storm.png) | ![Neighbourhood, cold snap](docs/dash-art-map-frost.png) |
| Neighbourhood · autumn storm | Neighbourhood · cold snap, after dark |
| ![Horizon, storm](docs/dash-art-horizon-storm.png) | ![Horizon, summer](docs/dash-art-horizon-summer.png) |
| Horizon · storm at dusk, sauna tomorrow | Horizon · price lake below zero |
| ![Dial, summer](docs/dash-art-dial-summer.png) | ![Riso, storm](docs/dash-art-riso-storm.png) |
| Dial · windy Sunday | Riso · autumn storm |

**Scenarios.** One live afternoon only shows one of the states a design has to handle, so the tab renders every design across synthetic days from `src/dashboard/scenarios.js`:

| Scenario | Moment | What it tests |
|---|---|---|
| Autumn storm | October, 17:40 | Heavy rain and gusts at dusk, a 30 c evening price spike, sauna tomorrow |
| Cold snap | January, 16:20 | −20 °C after dark, 50 c power all day |
| Windy Sunday | June, 13:10 | 23 °C sun, negative midday prices, tomorrow not yet published |
| Spring sleet | April, 08:15 | Sleet through the morning price peak |
| Still fog | November, 07:05 | Fog before dawn, flat prices |

Each scenario fills the same stores the live adapters do, so sunrise and sunset, the outlook sentence and the sauna verdict all come out of the real code. Pick one with the chips, or use `?scenario=<id>|all|live`. `?only=<design>--<scenario>` captures one panel.

**The map** is baked by `tools/fetch_osm.mjs --place <id>` into `data/<id>-map.json` (~200 kB each, one SVG path per layer; the page loads only the chosen one). Each covers 2.4 × 1.45 km at exactly the panel's aspect ratio, centred on the place — for Tapiola that is the public FMI station, not the flat. Map data © OpenStreetMap contributors, ODbL; the panel prints the credit.

**The place.** Both pages take `?place=<id>` — `leppavaara` (the default), `tapiola`, `matinkyla`, `espoon-keskus` or `helsinki`, listed in `src/places.js` — and the studies page has a chooser at its head; the choice is remembered in localStorage. The forecast (a gridded model sampled at a point), sunrise and sunset, and the map are for the place itself. Observations can only come from a real thermometer, so each place is served by the nearest station in FMI's weather-station network: Leppävaara has an HSY air-quality monitor but no FMI thermometer, so its "outdoor now" comes from Espoo Tapiola, 4.6 km away, and the posters print the station beside the source credit. Adding a place is one line in `src/places.js` plus one run of the map tool.

### Poster studies (2D design proposals)

The artistic 2D proposals for the living-room wall live on the same page as the other studies, one tab per series. Start the dev server and open a tab directly:

```sh
npm install
npm run dev
```

| Tab | URL | What it is |
|---|---|---|
| Posters | http://localhost:5173/dashboard.html#posters | Typographic posters in the panel's six flat inks, then the soft-ink "Art set" |
| Prints | http://localhost:5173/dashboard.html#prints | Bolder single-idea prints: stripes, shadow, tide, tartan, eclipse |
| Bauhaus style | http://localhost:5173/dashboard.html#bauhaus | Cream-and-green Bauhaus reproductions driven by sun, wind, rooms, moon, map |
| Primary colours | http://localhost:5173/dashboard.html#primary | Red, yellow, blue, black and white only: the Spectra 6 panel's own inks, no dithering |
| reTerminal E1004 | http://localhost:5173/dashboard.html#e1004 | A studio for the Seeed reTerminal E1004 (13.3″, 1200×1600, 3:4): options on the left (design, data, 3:4 or old 3:5 layout, on the wall or bare pixels, mat, fit or 1:1), the poster on the right in a to-scale mock-up with its black frame and white mat. Up/down arrows step through the designs; every choice is kept in the URL. `?only=e1004-<id>&exact` gives the bare 1200×1600 pixels for capture; code in `src/dashboard/device.js` and `studio.js` |
| Living prints | http://localhost:5173/dashboard.html#living | Twenty illustrated 3:4 prints for the E1004, with a choice of framed or bare views. |

#### Living prints

The first eleven prints leave the readings off the artwork. Use **↑ / ↓** to see how the same picture responds to different conditions.

Drag the time slider on a preset to follow the sun, weather and electricity prices through the day. The time stays fixed across prints and presets until you choose **Reset time**. Apartment readings, wind direction, Kp and train offsets stay at the preset values. Live mode uses the app clock. The five seasonal pieces use quarter-hour steps for the sun and clock, with seasons based on the local calendar month.

| Print | What changes | Try comparing |
|---|---|---|
| [Below the Sun](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=summer#living) | Wind scatters the shoal and breaks up the light over a humpback. Summer brings a calf. In winter, sunlight and moonlight reach the whale through a gap beside an iceberg. | Windy Sunday and Cold snap |
| [Uncharted](https://koszoru-kristof.github.io/vanha-dashboards/?print=atlas&data=morning#living) | Wind and Kp shape drifting contours while the spot price swells each island’s core. | Bright morning and Autumn storm |
| [The Far Shore](https://koszoru-kristof.github.io/vanha-dashboards/?print=islet&data=frost#living) | The same tree bends with wind, blooms in spring and sheds its leaves in winter. The moon follows its phase. | Bright morning and Cold snap |
| [Drifting Lanterns](https://koszoru-kristof.github.io/vanha-dashboards/?print=lanterns&data=storm#living) | Wind bends the tentacles. Daylight sets the depth and Kp sets the size of the gathering. | Still fog and Snowy commute |
| [Day Loom](https://koszoru-kristof.github.io/vanha-dashboards/?print=loom&data=cloudy#living) | Wind reroutes the weave, sunlight reverses colours and higher prices thicken the bands. | Summer heat and Cold snap |
| [Silk & Ash](https://koszoru-kristof.github.io/vanha-dashboards/?print=moth&data=summer#living) | Warmth spreads the wings. Day length stretches the tails. Precipitation in the next six hours enlarges the eyespots. | Windy Sunday and Snowy commute |
| [The Warmest Seat](https://koszoru-kristof.github.io/vanha-dashboards/?print=cat&data=morning#living) | The cat curls up below 21 °C and sprawls at 23 °C or above. The lamp follows the living room light. | Quiet night, Bright morning and Summer heat |
| [Murmuration](https://koszoru-kristof.github.io/vanha-dashboards/?print=flock&data=storm#living) | More expensive electricity brings more birds. A red sky marks the high price band. An empty sky means the price is missing. | Windy Sunday and Autumn storm |
| [The Last Light](https://koszoru-kristof.github.io/vanha-dashboards/?print=keeper&data=storm#living) | Wind lifts and turns the waves. The lighthouse shines through darkness, fog and precipitation. | Autumn storm and Still fog |
| [Field Lines](https://koszoru-kristof.github.io/vanha-dashboards/?print=field&data=frost#living) | The orbit folds with planetary Kp. At Kp 5 the background turns dark. | Still fog and Cold snap |
| [The Bathhouse](https://koszoru-kristof.github.io/vanha-dashboards/?print=bath&data=sauna#living) | Bathroom humidity lifts the swan up the steps. Warmer air changes the walls from green to yellow to red. | Cold snap and Sauna evening |

Use the **download arrow** on these wordless prints to save a single 1200 × 1600 PNG without the frame. The gallery approximates ink on paper. The file uses pure black, white, red, yellow, green and blue for the panel loader, so it looks brighter on a monitor. These are still images. For a physical installation, refresh on a schedule or a meaningful change. [Seeed's E1004 guidance](https://wiki.seeedstudio.com/reterminal_e10xx_tesserae/) puts a full refresh at about 40 seconds. The browser does not drive the panel.

In **Living prints**, the wind moves a sailboat in *Archipelago*, room humidity opens the poppies in *In Bloom*, and hourly electricity prices colour the ripples in *Under Current*. *Nocturne* follows the moon. Tap a window in *Across the Street* to try a light pattern without changing the apartment bus.

**Eastbound** follows the next three commuter trains from Leppävaara to Helsinki. The train moves towards the right edge as departure approaches. Times use live estimates when available. Timetable data comes from [Fintraffic / Digitraffic](https://www.digitraffic.fi/en/railway-traffic/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), filtered and sorted for this route. **Foxfire** draws an aurora from the [NOAA planetary Kp index](https://www.swpc.noaa.gov/products/planetary-k-index). It depicts global geomagnetic activity. **Windborne** follows FMI wind speed and direction. **Seven Volumes** turns the week’s forecast into a row of books.

In **Living prints**, use **← / →** to change the print and **↑ / ↓** to change the data source while keeping the print and zoom. Both wrap around. The same arrows are available on screen. A horizontal swipe changes prints, or pans the image at 1:1.

The gallery opens on Windy Sunday. The other presets cover a bright morning with showers later, a cloudy workday, steady rain, an autumn storm, still fog, a snowy commute, a cold snap, spring sleet, summer heat, a sauna evening and a quiet night. Each freezes the weather, electricity prices, departure times, Kp and apartment readings together. Try [Snowy commute](https://koszoru-kristof.github.io/vanha-dashboards/?print=archipelago&data=snow#living) or [Sauna evening](https://koszoru-kristof.github.io/vanha-dashboards/?print=bloom&data=sauna#living).

On the dev or home server, choose **Live data** for FMI, Finnish spot prices, trains and Kp. Only the live gallery and corresponding standalone views request the new feeds. The dev and home servers cache timetables for 30 seconds and Kp readings for ten minutes. Indoor readings and lights are simulated in every mode. Bookmark the current view or use **Print only** and the open icon for the 1200 × 1600 panel. For example, [open the live coast](http://localhost:5173/dashboard.html?only=archipelago&scenario=live&exact). The designs live in `src/dashboard/living/`.

Code for the contact sheets is in `src/dashboard/posters/`, `prints/`, `bauhaus/` and `primary/`; each folder's `index.js` lists its designs and a `*kit.js` holds its palette and colour meanings.

The first four tabs show every design as a contact sheet across the five scenarios. Click a thumbnail to open it at 1:1. Useful URL parameters, which combine:

| Parameter | Effect |
|---|---|
| `?scenario=live` | Real FMI weather and Nord Pool prices instead of the synthetic days |
| `?scenario=storm` | One scenario only: `storm`, `frost`, `summer`, `sleet` or `fog` |
| `?place=tapiola` | The place the live data is for (also the chooser at the top of the page) |
| `?only=bh-sunset-p--storm` | One poster alone at 1:1, for screenshots; the id is the design id plus `--` and a scenario |
| `?at=21:30` | Freeze the clock, for the sauna verdict at another time of day |

For example, the Bauhaus sunset on live data for Leppävaara:

```
http://localhost:5173/dashboard.html?only=bh-sunset-p&scenario=live&place=leppavaara
```

Portrait posters are 480×800 and landscape ones 800×480, the 7.3″ panel turned either way.

### The real panel

`panel.html` shows Lead + price and the four forecast views on live data. It is the page meant for the wall:

| Part | Source |
|---|---|
| Outdoor now, 24 h trend, high / low, humidity | FMI open-data observations from the weather station nearest the chosen place (Espoo Tapiola, fmisid 874863, for the default Leppävaara), 10 min steps. `src/adapters/fmi.js`, `src/places.js` |
| Price ribbon, current price, sauna verdict | Nord Pool FI day-ahead via porssisahko.net, as above |
| Forecast views | FMI edited point forecast for the place itself, hourly |
| Indoor strip | Still the mock, labelled **Indoor · simulated** until the room sensors exist |

By default the page cycles through the views, one per minute (`?every=<seconds>` changes that). `/views/<id>` or `?view=<id>` pins one view, and `/views` lists them. In a browser, a click or the arrow keys step to the next view. The view is picked from the clock, so a browser and `/panel.png` show the same one.

If a feed is down or has no data, the header says `No weather` or `No prices` beside the clock, and missing readings print as `–`. It never shows a made-up number as if it were live. In dev it is at `http://localhost:5173/panel.html`.

### Hosting it at home

`server/index.mjs` is a small Node server with no dependencies. It serves the built pages, relays FMI and porssisahko with a cache (on an upstream outage it keeps serving the last good answer), and renders the panel to a PNG:

```sh
npm run build
PORT=8080 npm run serve
```

| URL | For |
|---|---|
| `http://<host>:8080/` | e-ink devices with a browser (Boox, a jailbroken Kindle, an old tablet). Cycles through the views and redraws once a minute |
| `http://<host>:8080/views/<id>` | one view, pinned |
| `http://<host>:8080/panel.png` | devices without one (ESP32 + Waveshare 7.5″, Inkplate, TRMNL in BYOS mode). An 800×480 screenshot, regenerated at most once a minute. Takes `?view=` and `?every=` too |
| `http://<host>:8080/healthz` | upstream and renderer status |

The PNG needs Chrome or Chromium on the host (`sudo apt install chromium` on a Pi; set `CHROME=/path` if it is somewhere unusual). It renders in `Europe/Helsinki` time (override with `PANEL_TZ`). It is still an RGB image with antialiased glyph edges, so the device thresholds it to 1-bit. The designs are drawn to survive that.

To keep it running on a Raspberry Pi or other Linux box, `/etc/systemd/system/eink-panel.service`:

```ini
[Unit]
Description=E-ink panel server
After=network-online.target

[Service]
WorkingDirectory=/home/pi/smarthome_stuff
ExecStart=/usr/bin/node server/index.mjs
Environment=PORT=8080
Restart=always
User=pi

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now eink-panel
```

---

## 3. Findings so far

What building the live panel and the studies turned up, recorded so it is not rediscovered:

**Data**

- **FMI open data is enough for outdoor.** Espoo Tapiola (fmisid 874863) gives 10-minute observations with 24 h of history, and the edited point forecast gives hourly values a week ahead if you ask for an `endtime`; the default is only three days. No API key is needed. FMI does not supply sunrise and sunset, so `sunTimes()` computes them.
- **The newest FMI row can be empty.** A row for the current 10 minutes appears before its value. Take the latest row that has a temperature, or the panel shows a gap as a reading.
- **porssisahko.net has no CORS header**, so the page cannot call it directly. The dev server and `server/index.mjs` relay it, and FMI is relayed too so the page talks to one origin. The feed is a rolling 48 h window, so today's first hour may already be gone. The ribbon leaves past, unpriced hours blank on purpose.
- **Tomorrow's prices only exist after ~14:00.** Every design has to show "not yet published" instead of a cliff, a flat line or a stretched axis.
- **A dev server started before a proxy was added falls back to `index.html` for the new path with HTTP 200.** A status-code check passes while the data is missing, so check the response body.

**Design**

- **The past 24 hours did not earn their space.** Nobody acts on yesterday. The forecast views put the rest of today there, with the day's high and low combining what has been observed since midnight with what is forecast until midnight.
- **Auto-scaled lines exaggerate calm days.** A 2 °C day filled the same height as a 10 °C one. The forecast and colour charts now span at least 6–8 °C.
- **Designs need scenarios, not one live afternoon.** A single cheap, rainy day never showed red prices, negative prices, night, fog or a "tomorrow" sauna window. Running the same real code on synthetic days (`src/dashboard/scenarios.js`) caught bugs a live check could not: a tomorrow window labelled as today, labels hidden behind hills, fog that turned into white stripes at night, notes running off the edge.
- **Negative prices are a state of their own.** Below zero means you are paid to use power, so the colour designs show it in blue rather than as "very cheap".
- **1-bit and colour want different rules.** 1-bit designs forbid greys and dithering. On a Spectra 6 panel, soft dithered tints are what make the commercial weather frames look calm. Text stays in pure ink either way, because small dithered type breaks up.
- **Colour studies are previews, not proofs.** Every colour is an on-screen stand-in for a dithered pigment. Before choosing, check them on a real Spectra 6 panel, or at least with its six-ink dither simulated.

**Hosting**

- **Headless Chrome often writes the screenshot and then never exits.** The server polls for the file and stops Chrome itself, and uses a fresh profile per render so a second Chrome does not attach to the first.
- **The view is picked from the clock, not from state,** so a browser showing the cycle and a device fetching `/panel.png` always agree without talking to each other.
