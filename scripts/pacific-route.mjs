// Run only when the game route changes. Keep normal website builds independent.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const game = resolve(process.env.PACIFIC_65_DIR || "../pacific-65");
const { places } = await import(pathToFileURL(resolve(game, "src/planner.js")));
const { length, points } = JSON.parse(
  await readFile(resolve(game, "public/data/route.json"), "utf8"),
);

// The game measures south from Carmel. Read the route north from Big Sur
// and mirror the horizontal coordinate to match the in-game planner.
const [x0, , z0] = points[0];
const [x1, , z1] = points.at(-1);
const angle = Math.atan2(z1 - z0, x1 - x0);
const scale = 284 / Math.hypot(x1 - x0, z1 - z0);
const c = Math.cos(angle) * scale;
const s = Math.sin(angle) * scale;
const round = (n) => Math.round(n * 10) / 10;
const map = ([x, , z]) => [
  round(292 - c * (x - x0) - s * (z - z0)),
  round(8 + c * (z - z0) - s * (x - x0)),
];
const profile = (m, height) => [
  round((500 * m) / length),
  round(80 - height * 0.43),
];
const stops = [...places].reverse().map(([metres, name]) => {
  const point = points[metres / 2];
  const [x, y] = map(point);
  const [u, v] = profile(length - metres, point[1]);
  return {
    name,
    miles: round((length - metres) / 1609.344),
    feet: Math.round(point[1] / 0.3048),
    x,
    y,
    u,
    v,
  };
});

// Sample the two-metre centreline at display resolution and keep the landmarks.
const stations = new Set(places.map(([metres]) => metres));
const road = [],
  elevation = [];
points.reverse().forEach((point, i) => {
  if (i % 48 && !stations.has(length - i * 2)) return;
  road.push(map(point));
  elevation.push(profile(i * 2, point[1]));
});
const data = { stops, road: road.join(" "), elevation: elevation.join(" ") };
await writeFile(
  "src/components/pacific/route.json",
  JSON.stringify(data, null, 2) + "\n",
);
