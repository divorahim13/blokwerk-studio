"use client";

import { useState } from "react";
import { buildStoryblokManagementJson } from "@/domain/cmsEngine";
import type {
  Locale,
  SbComponentKey,
  SbComponentSchema,
  SbFieldType,
} from "@/domain/storyblokTypes";
import { Check, Copy, Database, Plus } from "lucide-react";

interface ContentModelLabProps {
  schemas: ReadonlyArray<SbComponentSchema>;
  locale: Locale;
  onSchemasUpdated: (nextSchemas: SbComponentSchema[]) => void;
}

export function ContentModelLab({
  schemas,
  locale,
  onSchemasUpdated,
}: ContentModelLabProps) {
  const [selectedName, setSelectedName] = useState<SbComponentKey>(
    schemas[0]?.name ?? "hero_editorial",
  );
  const [newKey, setNewKey] = useState("badge_tag");
  const [newLabelDe, setNewLabelDe] = useState("Auszeichnungs-Label");
  const [newLabelEn, setNewLabelEn] = useState("Award Badge Tag");
  const [newType, setNewType] = useState<SbFieldType>("text");
  const [newRequired, setNewRequired] = useState(false);
  const [newTranslatable, setNewTranslatable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeSchema = schemas.find((s) => s.name === selectedName) ?? schemas[0]!;
  const mgmtJson = JSON.stringify(buildStoryblokManagementJson(activeSchema), null, 2);

  const handleAddField = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/spaces/components", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          componentName: activeSchema.name,
          key: newKey.trim(),
          labelDe: newLabelDe.trim(),
          labelEn: newLabelEn.trim(),
          type: newType,
          required: newRequired,
          translatable: newTranslatable,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        schemas?: SbComponentSchema[];
        error?: string;
      };
      if (res.ok && data.ok && data.schemas) {
        onSchemasUpdated(data.schemas);
        setStatusMsg(
          locale === "de"
            ? `Feld "${newKey}" im Content-Modell gespeichert.`
            : `Registered "${newKey}" in Content-Model schema.`,
        );
      } else {
        setStatusMsg(data.error ?? "Schema validation error");
      }
    } catch {
      setStatusMsg("Network error updating schema");
    }
    setSaving(false);
  };

  const handleCopy = () => {
    void navigator.clipboard?.writeText(mgmtJson).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bw-fade-in grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left: Registered Content-Modelle Directory */}
      <aside className="lg:col-span-4 bw-card p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2.5">
          <Database className="w-4 h-4 text-[#00B3B0]" />
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#161616]">
              Content-Modelle ({schemas.length})
            </h2>
            <p className="font-mono-tech text-[10px] text-[#6E6B64]">
              Storyblok Bloks Registry
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          {schemas.map((sc) => {
            const active = sc.name === activeSchema.name;
            return (
              <button
                key={sc.name}
                type="button"
                data-testid={`schema-item-${sc.name}`}
                onClick={() => setSelectedName(sc.name)}
                className={`bw-btn w-full rounded-lg border px-3 py-2 text-left flex items-center justify-between cursor-pointer ${
                  active
                    ? "border-[#00B3B0] bg-[#00B3B0]/8"
                    : "border-[#E5E7EB] bg-[#F6F7F9]/70 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="text-xs font-semibold text-[#161616]">
                    {sc.displayName}
                  </div>
                  <div className="font-mono-tech text-[10px] text-[#6E6B64]">
                    {sc.name} · {sc.fields.length} Felder
                  </div>
                </div>
                <span className="font-mono-tech text-[9.5px] rounded border border-[#E5E7EB] bg-white px-1.5 py-0.5 text-[#6E6B64]">
                  {sc.category}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right: Schema Table + Custom Field Form + Storyblok Management JSON */}
      <section className="lg:col-span-8 space-y-4">
        <div className="bw-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
            <div>
              <h3 className="text-[15px] font-bold text-[#161616]">
                {activeSchema.displayName}{" "}
                <span className="font-mono-tech text-xs font-normal text-[#007B79]">
                  ({activeSchema.name})
                </span>
              </h3>
              <p className="text-xs text-[#6E6B64]">
                {locale === "de"
                  ? "Definierte Felder, Typen und Übersetzbarkeit im Content-Modell"
                  : "Schema field definitions, validation flags, and localization settings"}
              </p>
            </div>
            <span className="font-mono-tech text-[10.5px] rounded-full border border-[#00B3B0]/35 bg-[#00B3B0]/10 px-2.5 py-0.5 text-[#007B79] font-semibold">
              nestable: {String(activeSchema.isNestable)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] font-mono-tech text-[10px] uppercase text-[#6E6B64]">
                  <th className="py-2 pr-3">Key</th>
                  <th className="py-2 pr-3">Label</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Flags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {activeSchema.fields.map((field) => (
                  <tr key={field.key}>
                    <td className="py-2 pr-3 font-mono-tech font-semibold text-[#161616]">
                      {field.key}
                    </td>
                    <td className="py-2 pr-3 text-[#6E6B64]">
                      {locale === "de" ? field.labelDe : field.labelEn}
                    </td>
                    <td className="py-2 pr-3">
                      <span className="font-mono-tech text-[10.5px] rounded border border-[#E5E7EB] bg-[#F6F7F9] px-1.5 py-0.5">
                        {field.type}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-mono-tech text-[10px] text-[#6E6B64]">
                      {field.required ? "required" : "optional"} ·{" "}
                      {field.translatable ? "i18n" : "shared"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Custom Field Form */}
          <form
            onSubmit={(e) => void handleAddField(e)}
            className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3.5 space-y-3"
          >
            <div className="text-xs font-bold text-[#161616]">
              {locale === "de"
                ? "Neues Feld per Management API ergänzen"
                : "Register Custom Schema Field"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="snake_case_key"
                className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1.5 font-mono-tech text-xs"
              />
              <input
                type="text"
                value={newLabelDe}
                onChange={(e) => setNewLabelDe(e.target.value)}
                placeholder="Deutsches Label"
                className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newLabelEn}
                onChange={(e) => setNewLabelEn(e.target.value)}
                placeholder="English Label"
                className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
              />
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as SbFieldType)}
                className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1.5 font-mono-tech text-xs"
              >
                <option value="text">text</option>
                <option value="textarea">textarea</option>
                <option value="asset">asset</option>
                <option value="option">option</option>
                <option value="boolean">boolean</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-4 text-xs text-[#6E6B64]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newRequired}
                    onChange={(e) => setNewRequired(e.target.checked)}
                    className="accent-[#00B3B0]"
                  />
                  <span>Required</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTranslatable}
                    onChange={(e) => setNewTranslatable(e.target.checked)}
                    className="accent-[#00B3B0]"
                  />
                  <span>Translatable (DE/EN)</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={saving}
                data-testid="add-schema-field-btn"
                className="bw-btn inline-flex items-center gap-1.5 rounded-lg bg-[#161616] hover:bg-[#2c2c2c] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{saving ? "Speichere..." : "Add Field to Schema"}</span>
              </button>
            </div>
            {statusMsg && (
              <div className="font-mono-tech text-[11px] text-[#007B79] font-semibold">
                {statusMsg}
              </div>
            )}
          </form>
        </div>

        {/* Live Storyblok Management API JSON Preview */}
        <div className="bw-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] font-semibold text-[#161616]">
              Storyblok Management API JSON · POST /v1/spaces/:space_id/components
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="bw-btn inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-[#F6F7F9] px-2.5 py-1 font-mono-tech text-[10.5px] cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-[#00B3B0]" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? "Copied" : "Copy Schema JSON"}</span>
            </button>
          </div>
          <pre
            data-testid="schema-json-preview"
            className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3 font-mono-tech text-[11px] text-[#161616] overflow-x-auto max-h-[260px]"
          >
            {mgmtJson}
          </pre>
        </div>
      </section>
    </div>
  );
}
