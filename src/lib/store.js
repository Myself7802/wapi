import fs from "fs";
import path from "path";
import { DATA_DIR } from "../config.js";

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

// Tiny JSON-file collection store. Fine for an MVP; swap for a real DB later.
export function readCollection(name) {
  ensureDataDir();
  const file = filePath(name);
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}

export function writeCollection(name, rows) {
  ensureDataDir();
  fs.writeFileSync(filePath(name), JSON.stringify(rows, null, 2));
}

export function appendToCollection(name, row, max = 5000) {
  const rows = readCollection(name);
  rows.push(row);
  writeCollection(name, rows.slice(-max));
  return row;
}
