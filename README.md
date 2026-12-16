# Vanha · E-ink dashboards

**[Explore Living prints](https://koszoru-kristof.github.io/vanha-dashboards/)** · [reTerminal E1004](https://koszoru-kristof.github.io/vanha-dashboards/#e1004) · [All dashboard studies](https://koszoru-kristof.github.io/vanha-dashboards/#all)

Weather, daylight and electricity prices shape artwork for the home. In *The Last Light*, wind raises the waves around a lighthouse. In *Below the Sun*, a humpback swims with its calf in summer and dives beneath an iceberg in winter.

| The Last Light | The Last Light | Below the Sun | Below the Sun |
|---|---|---|---|
| ![Lighthouse under a red sun](docs/living-keeper-heat.png) | ![A wave breaks over the lighthouse](docs/living-keeper-storm.png) | ![A humpback and calf in summer sunlight](docs/living-whale-summer.png) | ![A humpback beneath a moonlit iceberg](docs/living-whale-frost.png) |
| [Summer heat](https://koszoru-kristof.github.io/vanha-dashboards/?print=keeper&data=heat&view=bare#living) | [Autumn storm](https://koszoru-kristof.github.io/vanha-dashboards/?print=keeper&data=storm&view=bare#living) | [Windy Sunday](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=summer&view=bare#living) | [Cold snap](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=frost&view=bare#living) |

## Living prints

Choose **Illustration** or **Typography**. Start with the [iceberg at noon](https://koszoru-kristof.github.io/vanha-dashboards/?print=whale&data=frost&minute=720&view=bare#living) and drag the time slider toward dusk.

- Press **← / →** or swipe to change prints. Use **↑ / ↓** to change the simulated day.
- The **chain icon** copies a link to the current scene.
- The **download arrow** saves typography and wordless prints as six-colour 1200 × 1600 PNGs for the reTerminal E1004.

The public gallery uses simulated data and a fictional floor plan. [GitHub Actions](.github/workflows/showcase.yml) publishes it after each push to `main`.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [Living prints](http://localhost:5173/dashboard.html#living), the [3D apartment](http://localhost:5173/) or the [wall panel](http://localhost:5173/panel.html). Choose **Live data** in Living prints for Finnish weather, spot prices, train departures and geomagnetic activity. Indoor readings and lights are simulated.

## Host the wall panel at home

```sh
npm run build
npm run serve
```

Open [the rotating panel](http://localhost:8080/) or [choose a fixed view](http://localhost:8080/views). For displays without a browser, the server uses Chrome or Chromium to render an [800 × 480 PNG](http://localhost:8080/panel.png).

See the hardware notes on [e-ink displays](EINK_HARDWARE.md) and [smart-home devices](HARDWARE.md).

## Data credits

Weather from FMI, Finnish spot prices via porssisahko.net and [planetary Kp from NOAA](https://www.swpc.noaa.gov/products/planetary-k-index). Train departures from [Fintraffic / Digitraffic](https://www.digitraffic.fi/en/railway-traffic/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), filtered and sorted for Leppävaara to Helsinki. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL).
