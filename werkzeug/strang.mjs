#!/usr/bin/env node
/**
 * ARBEITSSTRAENGE - je einer ein eigener Worktree.
 *
 *   node werkzeug/strang.mjs anlegen <name> [<zweig>]   Worktree ../fehntjer-woelfe-spiel-<name>
 *   node werkzeug/strang.mjs liste
 *   node werkzeug/strang.mjs entfernen <name>
 *
 * Warum es das gibt: Mehrere Messungen und Umbauten gleichzeitig im selben
 * Verzeichnis vertragen sich nicht. Vite laedt bei jeder Quellaenderung die
 * Seite neu (HMR) - auch die Seite, auf der gerade eine Messung laeuft. Am
 * 17.12. hat genau das eine falsche Weite (78,6) erzeugt.
 *
 * Je Strang darum:
 *  - ein eigener Git-Worktree auf eigenem Zweig `strang/<name>`,
 *  - `node_modules` als VERZEICHNISVERKNUEPFUNG zum Hauptrepo (Junction,
 *    keine Rechte noetig) - die Abhaengigkeiten sind ueberall dieselben,
 *  - `ausgabe/atlas` als KOPIE, nicht als Verknuepfung: Ein Strang, der den
 *    Atlas neu baut (Fussmessung), wuerde sonst allen anderen die Bilder
 *    unter den Fuessen austauschen.
 *
 * Den Spielserver startet man im Worktree mit eigenem Port, ohne den
 * Atlasbau davor:  npx vite --port 5191 --strictPort
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, symlinkSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HAUPT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [, , was, name, zweigArg] = process.argv;
const git = (...a) => execFileSync("git", ["-C", HAUPT, ...a], { encoding: "utf8" }).trim();

if (was === "liste") {
  console.log(git("worktree", "list"));
  process.exit(0);
}
if (!name || !/^[a-z0-9-]+$/.test(name) || !["anlegen", "entfernen"].includes(was)) {
  console.error("Aufruf: strang.mjs anlegen|entfernen <name> [<zweig>] | liste");
  process.exit(2);
}
const ziel = resolve(HAUPT, "..", `fehntjer-woelfe-spiel-${name}`);
const zweig = zweigArg ?? `strang/${name}`;

if (was === "entfernen") {
  // Die Verknuepfung zuerst loesen, sonst folgt das Loeschen ihr ins Hauptrepo.
  const nm = join(ziel, "node_modules");
  if (existsSync(nm)) rmSync(nm, { recursive: false, force: true });
  git("worktree", "remove", "--force", ziel);
  console.log(`Worktree ${ziel} entfernt. Zweig ${zweig} bleibt bestehen.`);
  process.exit(0);
}

if (existsSync(ziel)) { console.error(`${ziel} gibt es schon.`); process.exit(1); }
const zweigDa = git("branch", "--list", zweig) !== "";
git("worktree", "add", ...(zweigDa ? [ziel, zweig] : ["-b", zweig, ziel]));
symlinkSync(join(HAUPT, "node_modules"), join(ziel, "node_modules"), "junction");
mkdirSync(join(ziel, "ausgabe"), { recursive: true });
cpSync(join(HAUPT, "ausgabe", "atlas"), join(ziel, "ausgabe", "atlas"), { recursive: true });
console.log(`Strang ${name}: ${ziel} auf Zweig ${zweig}`);
console.log(`  Spielserver:  cd ${ziel} && npx vite --port <PORT> --strictPort`);
