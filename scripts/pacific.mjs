// Combine the two static builds locally. No git, FTP or credentials needed.
import { execFileSync } from "node:child_process";
import { access, cp } from "node:fs/promises";
import { resolve } from "node:path";

const game = resolve(process.env.PACIFIC_65_DIR || "../pacific-65");
const dest = "dist/pacific-65/play";
await access("dist/pacific-65/index.html");
execFileSync("npm", ["run", "build:site"], { cwd: game, stdio: "inherit" });
await cp(resolve(game, "dist-site"), dest, { recursive: true });
await access(dest + "/index.html");
console.log("Pacific ’65 is ready in " + dest);
