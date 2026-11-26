import { z } from "zod";
import { translationKey, type Metadata, type Translation } from "./catalog-metadata.ts";

export const catalogTranslationLimit = 2 * 1024 * 1024;
const translationFields = z.object({
  title:z.string().max(200).optional(), description:z.string().max(4000).optional(),
  instructions:z.string().max(4000).optional(), requirements:z.string().max(4000).optional(),
  category:z.string().max(80).optional(),
});
const translations = z.record(z.string(),translationFields);

export function parseCatalogTranslationPackage(text: string): Record<string, Translation> {
  if (new TextEncoder().encode(text).byteLength > catalogTranslationLimit) throw new Error("Файл переводов больше 2 МБ.");
  return translations.parse(JSON.parse(text));
}

export function catalogTranslationPackage(entries: {repo: string; path: string; original?: Metadata}[]) {
  const rows: [string, Translation][] = [];
  for (const {repo,path,original} of entries) {
    if (!original?.title) continue;
    rows.push([translationKey(repo,path,original),translationFields.parse({
      title:original.title.slice(0,200), description:original.description?.slice(0,4000),
      instructions:original.instructions?.slice(0,4000), requirements:original.requirements?.slice(0,4000),
      category:original.category?.slice(0,80),
    })]);
  }
  const text = JSON.stringify(Object.fromEntries(rows),null,2);
  if (new TextEncoder().encode(text).byteLength > catalogTranslationLimit) {
    throw new Error("Пакет больше 2 МБ. Выберите один репозиторий и повторите экспорт.");
  }
  return text;
}
