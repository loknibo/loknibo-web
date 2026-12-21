import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const resourcesDirectory = path.join(process.cwd(), "src", "i18n", "resources");
const locales = ["en", "bn"] as const;

function collectLeafKeys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return prefix ? [prefix] : [];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    collectLeafKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

let hasMissingKeys = false;
const englishFiles = fs
  .readdirSync(path.join(resourcesDirectory, "en"))
  .filter((file) => file.endsWith(".json"))
  .sort();
const banglaFiles = fs
  .readdirSync(path.join(resourcesDirectory, "bn"))
  .filter((file) => file.endsWith(".json"))
  .sort();

for (const englishFile of englishFiles) {
  const english = JSON.parse(
    fs.readFileSync(path.join(resourcesDirectory, "en", englishFile), "utf8"),
  ) as unknown;
  const banglaPath = path.join(resourcesDirectory, "bn", englishFile);

  if (!fs.existsSync(banglaPath)) {
    console.error(`Missing Bangla resource: ${englishFile}`);
    hasMissingKeys = true;
    continue;
  }

  for (const banglaFile of banglaFiles) {
    if (!englishFiles.includes(banglaFile)) {
      console.error(`Missing English resource: ${banglaFile}`);
      hasMissingKeys = true;
    }
  }

  const bangla = JSON.parse(fs.readFileSync(banglaPath, "utf8")) as unknown;
  const englishKeys = new Set(collectLeafKeys(english));
  const banglaKeys = new Set(collectLeafKeys(bangla));

  for (const key of englishKeys) {
    if (!banglaKeys.has(key)) {
      console.error(`${englishFile}: missing Bangla key "${key}"`);
      hasMissingKeys = true;
    }
  }

  for (const key of banglaKeys) {
    if (!englishKeys.has(key)) {
      console.error(`${englishFile}: missing English key "${key}"`);
      hasMissingKeys = true;
    }
  }
}

for (const locale of locales) {
  const names = fs
    .readdirSync(path.join(resourcesDirectory, locale))
    .filter((file) => file.endsWith(".json"))
    .sort();
  console.log(`${locale}: ${names.length} resources`);
}

if (hasMissingKeys) {
  process.exitCode = 1;
} else {
  console.log("Translation resources match.");
}
