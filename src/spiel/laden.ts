import type Phaser from "phaser";

/** Bilder und Masse, die jede Szene braucht. Zweimal laden schadet nicht: Phaser ueberspringt Bekanntes. */
export function allesLaden(szene: Phaser.Scene): void {
  szene.load.atlas("wolf", "wolf.png", "wolf.json");
  szene.load.json("wolf-info", "wolf-animationen.json");
  szene.load.atlas("kulisse", "kulisse.png", "kulisse.json");
  szene.load.json("kulisse-info", "kulisse-teile.json");
}
