# Cosmic Explorer

An interactive 3D solar system and deep-space browser built on NASA's public APIs. React Three
Fiber on the front end, a small Express API in front of NASA's services on the back.

**Live:** https://nasa-explorer-frontend-henna.vercel.app/

## What it does

**Solar system** — a navigable 3D scene with the eight planets plus Pluto, orbiting a central sun.
Click a planet to open its detail page. Orbit, zoom and pan with the mouse, or drag and pinch on
touch. Orbits can be shown or hidden and the animation paused.

**Planet pages** — physical and orbital characteristics, atmosphere, composition, notable features,
mission history and NASA imagery for each body, served from a curated dataset in the API and
enriched with live results from the NASA image library.

**Dashboard** — Astronomy Picture of the Day, near-Earth objects for the current date, recent solar
flare activity from DONKI, EPIC Earth imagery and a list of active missions.

**Deep space** — the 500 nearest confirmed exoplanets from the NASA Exoplanet Archive, plus nebula,
galaxy, black hole, supernova and star cluster imagery from the NASA image library.

Every view is laid out for mobile as well as desktop.

### Honest limits

- **The solar system is not to scale.** Planet sizes and orbital distances are hand-chosen so the
  scene is legible; real distances span a ratio of about 1:77 from Mercury to Neptune, these span
  about 1:6. Orbital speeds are relative and simplified, not computed from real ephemerides.
- Several endpoints fall back to a small set of hard-coded records or stock photography when NASA's
  services are slow or unavailable, so what you see is not always live data. Where that happens the
  API includes a `service_note` field.
- There are no tests.

## Stack

**Client** — React 19, Vite 7, React Three Fiber and Drei over Three.js, Tailwind CSS 3, React
Router 7, axios.

**API** — Express 4 with axios and cors, deployed as a Vercel serverless function.

**Deployment** — both halves on Vercel, deployed from this repository.

Data comes from NASA's [APOD](https://api.nasa.gov), NEO, DONKI, EPIC and
[image library](https://images.nasa.gov) APIs, and from the
[NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) at Caltech.

## Running it locally

You will need Node 20+ and a free NASA API key from [api.nasa.gov](https://api.nasa.gov).

```bash
git clone https://github.com/ryjord/Nasa-explorer.git
cd Nasa-explorer
```

Start the API:

```bash
cd backend
npm install
cp .env.example .env      # then put your NASA key in it
npm start                 # listens on http://localhost:3001
```

Then, in a second terminal, the client:

```bash
cd client
npm install
VITE_API_BASE_URL=http://localhost:3001/api npm run dev
```

The client opens on http://localhost:5173. Without `VITE_API_BASE_URL` it talks to the deployed API
instead, which is fine if you only want to work on the front end.

Other scripts: `npm run build`, `npm run preview`, `npm run lint` in `client/`.

## API

All routes are prefixed with `/api`.

| Route | Returns |
|---|---|
| `GET /health` | Service status |
| `GET /planets` | The full curated planet dataset |
| `GET /planet/:name` | One planet, plus NASA imagery and the current APOD |
| `GET /apod` | Astronomy Picture of the Day |
| `GET /neo` | Near-Earth objects for today |
| `GET /space-weather` | Solar flares from the last 7 days |
| `GET /earth` | EPIC Earth imagery |
| `GET /exoplanets` | The 500 nearest confirmed exoplanets |
| `GET /deep-space/:category` | Imagery for nebula, galaxy, black-hole, supernova, hubble, webb or star-cluster |
| `GET /search?q=` | NASA image library search |
| `GET /missions` | Active mission list |
| `GET /image-proxy?url=` | Proxies a third-party image so the browser can load it |

NASA's image hosts do not send CORS headers, so images that need them are routed through
`/image-proxy` rather than requested directly.

## License

MIT — see [LICENSE](LICENSE).
