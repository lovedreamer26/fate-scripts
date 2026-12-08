import type { CatalogEntry } from "./catalog";
import { validateWorkshopPackage, type WorkshopPackage } from "./workshop-package";
import initialPackage from "./workshop-package.json";

const packageKey = "fate-scripts.workshop.package.v1";

function entries(payload: WorkshopPackage): CatalogEntry[] {
  return payload.entries.map(entry => ({
    name: entry.originalTitle,
    description: entry.description,
    original: {title:entry.originalTitle,description:entry.originalDescription,system:entry.system},
    translated: {title:entry.title,description:entry.description,instructions:entry.instructions,requirements:entry.requirements},
    author: entry.author,
    category: entry.category,
    system: entry.system,
    rulesEdition: entry.rules === "unknown" ? undefined : entry.rules,
    code: entry.code,
    enriched: true,
    compatibility: "Совместимость с Foundry v14 не проверена",
    license: payload.licenses[entry.license].spdx,
    licenseText: payload.licenses[entry.license].text,
    repo: entry.repo,
    path: entry.path,
    commit: entry.commit,
    sourceUrl: `https://github.com/${entry.repo}/blob/${entry.commit}/${entry.path.split("/").map(encodeURIComponent).join("/")}`,
    sourceHash: entry.sourceHash,
    dependencies: entry.dependencies,
    descriptionSource: "Подготовлено для библиотеки Fate & Roll",
    analysis: {description:entry.details,requirements:[],changes:[entry.changes],partial:false,standalone:true},
    executionInputs: entry.executionInputs,
    requiresCanvas: entry.requiresCanvas,
    curatedId: entry.id,
    curatedVersion: entry.version,
  }));
}

export const workshopLibrary = entries(initialPackage as WorkshopPackage);

export async function readWorkshopLibrary(): Promise<CatalogEntry[]> {
  try {
    const saved = localStorage.getItem(packageKey);
    if (saved) {
      const payload = await validateWorkshopPackage(saved);
      if (payload.version > initialPackage.version) return entries(payload);
    }
  } catch {
    // The built-in snapshot remains available if a saved update is unreadable.
  }
  return workshopLibrary;
}

export async function installWorkshopPackage(raw: string): Promise<CatalogEntry[]> {
  const payload = await validateWorkshopPackage(raw);
  let currentVersion = initialPackage.version;
  const saved = localStorage.getItem(packageKey);
  if (saved) {
    try {
      currentVersion = Math.max(currentVersion,(await validateWorkshopPackage(saved)).version);
    } catch {
      // A valid update can replace an invalid local snapshot.
    }
  }
  if (payload.version <= currentVersion) throw Error("В пакете должна быть более новая версия библиотеки.");
  localStorage.setItem(packageKey,raw);
  return entries(payload);
}
