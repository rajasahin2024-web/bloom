import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SECTION_META } from "./registry";
import type { FieldSpec } from "./types";

type SeedFile = { sections: { id: string; type: string; props: Record<string, unknown> }[] };
const seeds = ["home_sections.json", "ielts_sections.json", "site_chrome_sections.json"].map(
  (file) =>
    JSON.parse(
      readFileSync(resolve(__dirname, `../../../../api/app/seed/${file}`), "utf-8"),
    ) as SeedFile,
);
const seed = { sections: seeds.flatMap((item) => item.sections) };

function specMap(fields: FieldSpec[] | undefined): Map<string, FieldSpec> {
  return new Map((fields ?? []).map((field) => [field.key, field]));
}

describe("home, ielts and shared-chrome seed editability", () => {
  it("exposes every seeded top-level prop in the generated editor", () => {
    const missing: string[] = [];
    for (const section of seed.sections) {
      const fields = specMap(SECTION_META[section.type]?.fields);
      for (const key of Object.keys(section.props ?? {}).sort()) {
        if (!fields.has(key)) missing.push(`${section.id}.${key}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("exposes nested group and list item keys in the generated editor", () => {
    const missing: string[] = [];

    function checkObject(
      object: Record<string, unknown>,
      fields: Map<string, FieldSpec>,
      path: string,
    ): void {
      for (const key of Object.keys(object).sort()) {
        const field = fields.get(key);
        const childPath = `${path}.${key}`;
        if (!field) {
          missing.push(childPath);
          continue;
        }
        const value = object[key];
        if (Array.isArray(value) && !field.list) {
          missing.push(`${childPath} (array value is not declared list:true)`);
        }
        if (field.list && value !== undefined && !Array.isArray(value)) {
          missing.push(`${childPath} (declared list:true but value is not an array)`);
        }
        if (field.kind === "group" && value && typeof value === "object" && !Array.isArray(value)) {
          checkObject(value as Record<string, unknown>, specMap(field.fields), childPath);
        }
        if (field.list && field.itemFields?.length && Array.isArray(value)) {
          for (const item of value) {
            if (item && typeof item === "object" && !Array.isArray(item)) {
              checkObject(item as Record<string, unknown>, specMap(field.itemFields), `${childPath}[]`);
            }
          }
        }
      }
    }

    for (const section of seed.sections) {
      checkObject(section.props ?? {}, specMap(SECTION_META[section.type]?.fields), section.id);
    }
    expect(missing).toEqual([]);
  });
});
