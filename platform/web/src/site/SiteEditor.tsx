/**
 * SiteEditor — full-screen edit modal for a single CMS section.
 *
 * The form is auto-generated from SECTION_META[section.type].fields. Each
 * FieldSpec renders the appropriate input; list fields render a card-list
 * editor with add/remove/move. A deep-cloned draft holds all edits; Save
 * commits the draft back to the parent (which PATCHes the API).
 */
import * as Dialog from "@radix-ui/react-dialog";
import * as Switch from "@radix-ui/react-switch";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { SECTION_META } from "./sections/registry";
import type { FieldSpec, SiteSection } from "./sections/types";
import { useMediaUpload } from "./useMediaUpload";

interface SiteEditorProps {
  section: SiteSection;
  onSave: (updated: SiteSection) => void;
  onClose: () => void;
  token: string;
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeTableCell(cell: unknown): JsonObject {
  return isObject(cell) ? { ...cell } : { text: cell == null ? "" : String(cell) };
}

function normalizeTableRows(rows: unknown): unknown {
  if (!Array.isArray(rows)) return rows;
  return rows.map((row) => {
    const sourceCells = Array.isArray(row)
      ? row
      : isObject(row) && Array.isArray(row.cells)
        ? row.cells
        : [row];
    return {
      ...(isObject(row) ? row : {}),
      cells: sourceCells.map(normalizeTableCell),
    };
  });
}

function normalizeSectionForEditor(section: SiteSection): SiteSection {
  const next = clone(section);
  const props = next.props as JsonObject;
  if (next.type === "data_table") {
    props.rows = normalizeTableRows(props.rows);
  }
  if (next.type === "rich_block" && isObject(props.side)) {
    props.side = { ...props.side, rows: normalizeTableRows(props.side.rows) };
  }
  return next;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function get(obj: any, key: string): any {
  return obj?.[key];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function set(obj: any, key: string, val: any): void {
  if (obj == null) return;
  obj[key] = val;
}

type FieldPath = Array<string | number>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function setPath(obj: any, path: FieldPath, val: any): void {
  let current = obj;
  for (const [index, key] of path.slice(0, -1).entries()) {
    if (current?.[key] == null) {
      current[key] = typeof path[index + 1] === "number" ? [] : {};
    }
    current = current[key];
  }
  if (current != null && path.length) current[path[path.length - 1]] = val;
}

export function SiteEditor({
  section,
  onSave,
  onClose,
  token,
}: SiteEditorProps) {
  const meta = SECTION_META[section.type];
  const [draft, setDraft] = useState<SiteSection>(() => normalizeSectionForEditor(section));
  const upload = useMediaUpload(token);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploadPath, setUploadPath] = useState<FieldPath | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  useEffect(() => {
    setDraft(normalizeSectionForEditor(section));
  }, [section]);

  function updateProps(mut: (p: Record<string, unknown>) => void) {
    setDraft((d) => {
      const next = clone(d);
      mut(next.props as Record<string, unknown>);
      return next;
    });
  }

  function handleSave() {
    onSave(draft);
  }

  function startUpload(path: FieldPath) {
    setUploadPath(path);
    setUploadErr(null);
    fileRef.current?.click();
  }

  async function onFilePicked(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !uploadPath) return;
    try {
      const url = await upload(file);
      updateProps((p) => setPath(p, uploadPath, url));
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadPath(null);
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => {
      if (!open) onClose();
    }}>
      <Dialog.Portal>
        <Dialog.Overlay className="site-editor-overlay" />
        <Dialog.Content className="site-editor">
          <div className="site-editor-head">
            <div className="site-editor-heading">
              <Dialog.Title>{section.label}</Dialog.Title>
              <Dialog.Description>
                Edit text, images, links and visibility — changes go live only after Save. Turn Visible off to hide a section safely.
              </Dialog.Description>
            </div>
            <label className="site-edit-vis">
              <Switch.Root
                className="ui-switch"
                checked={draft.enabled}
                onCheckedChange={(checked) => setDraft({ ...draft, enabled: checked })}
                aria-label="Section visible"
              >
                <Switch.Thumb className="ui-switch-thumb" />
              </Switch.Root>
              <span>Visible</span>
            </label>
            <div className="site-editor-head-btns">
              <button type="button" className="ui-btn ui-btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="ui-btn ui-btn-primary" onClick={handleSave}>
                Save changes
              </button>
            </div>
          </div>
          <div className="site-editor-body">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              style={{ display: "none" }}
              onChange={onFilePicked}
            />
            {uploadErr && <div className="site-edit-err">{uploadErr}</div>}
            {meta?.fields.map((f) => (
              <FieldRenderer
                key={f.key}
                spec={f}
                value={get(draft.props, f.key)}
                onChange={(v) => updateProps((p) => set(p, f.key, v))}
                onUpload={(path) => startUpload(path)}
              />
            ))}
            <AnimationEditor
              animation={draft.animation}
              onChange={(a) => setDraft({ ...draft, animation: a })}
            />
          </div>
          <div className="site-editor-mobilebar">
            <button type="button" className="ui-btn ui-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="ui-btn ui-btn-primary" onClick={handleSave}>
              Save changes
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FieldRenderer({
  spec,
  value,
  onChange,
  onUpload,
}: {
  spec: FieldSpec;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (v: any) => void;
  onUpload: (path: FieldPath) => void;
}) {
  if (spec.list) {
    return (
      <ListField
        spec={spec}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        value={Array.isArray(value) ? value : ([] as any[])}
        onChange={onChange}
        onUpload={onUpload}
      />
    );
  }
  if (spec.kind === "group") {
    return (
      <GroupField
        spec={spec}
        value={value ?? {}}
        onChange={onChange}
        onUpload={onUpload}
      />
    );
  }
  return (
    <ScalarField
      spec={spec}
      value={value ?? ""}
      onChange={onChange}
      onUpload={onUpload}
    />
  );
}

function ScalarField({
  spec,
  value,
  onChange,
  onUpload,
}: {
  spec: FieldSpec;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (v: any) => void;
  onUpload: (path: FieldPath) => void;
}) {
  const label = <span>{spec.label}</span>;
  if (spec.kind === "toggle") {
    return (
      <label className="site-edit-f site-edit-toggle">
        <Switch.Root
          className="ui-switch"
          checked={!!value}
          onCheckedChange={onChange}
        >
          <Switch.Thumb className="ui-switch-thumb" />
        </Switch.Root>
        {label}
      </label>
    );
  }
  if (spec.kind === "select") {
    return (
      <label className="site-edit-f">
        {label}
        <select value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {spec.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (spec.kind === "textarea" || spec.kind === "richtext") {
    return (
      <label className="site-edit-f">
        {label}
        <textarea
          rows={spec.kind === "richtext" ? 6 : 3}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    );
  }
  if (spec.kind === "image") {
    return (
      <div className="site-edit-f site-edit-img">
        {label}
        {value ? (
          <img src={String(value)} alt={spec.label} className="site-edit-thumb" />
        ) : null}
        <div className="site-edit-img-btns">
          <button type="button" className="adm-btn adm-btn-sm" onClick={() => onUpload([spec.key])}>
            Replace image
          </button>
          <span className="site-edit-img-note">Stored in bucket storage as optimized WebP.</span>
          {value ? (
            <button type="button" className="adm-btn adm-btn-sm" onClick={() => onChange("")}>
              Clear
            </button>
          ) : null}
        </div>
      </div>
    );
  }
  const type = spec.kind === "url" ? "url" : spec.kind === "number" ? "number" : "text";
  return (
    <label className="site-edit-f">
      {label}
      <input
        type={type}
        value={String(value ?? "")}
        onChange={(e) =>
          onChange(spec.kind === "number" ? Number(e.target.value) : e.target.value)
        }
      />
    </label>
  );
}

function GroupField({
  spec,
  value,
  onChange,
  onUpload,
}: {
  spec: FieldSpec;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (v: any) => void;
  onUpload: (path: FieldPath) => void;
}) {
  return (
    <div className="site-edit-group">
      <div className="site-edit-group-hd">{spec.label}</div>
      {spec.fields?.map((f) => (
        <FieldRenderer
          key={f.key}
          spec={f}
          value={value[f.key]}
          onChange={(v) => onChange({ ...value, [f.key]: v })}
          onUpload={(path) => onUpload([spec.key, ...path])}
        />
      ))}
    </div>
  );
}

function ListField({
  spec,
  value,
  onChange,
  onUpload,
}: {
  spec: FieldSpec;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (v: any[]) => void;
  onUpload: (path: FieldPath) => void;
}) {
  function update(i: number, v: unknown) {
    const next = [...value];
    next[i] = v;
    onChange(next);
  }
  function remove(i: number) {
    onChange(value.filter((_, j) => j !== i));
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }
  function add() {
    if (!spec.itemFields?.length) {
      onChange([...value, typeof value[0] === "number" ? 0 : ""]);
      return;
    }
    const item: Record<string, unknown> = {};
    spec.itemFields.forEach((f) => {
      item[f.key] = f.kind === "toggle" ? false : f.kind === "number" ? 0 : f.list ? [] : "";
    });
    onChange([...value, item]);
  }
  return (
    <div className="site-edit-list">
      <div className="site-edit-group-hd">{spec.label}</div>
      {value.map((item, i) => (
        <div key={i} className="site-edit-card">
          <div className="site-edit-card-btns">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>
              ↑
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === value.length - 1}
            >
              ↓
            </button>
            <button type="button" onClick={() => remove(i)}>
              ✕
            </button>
          </div>
          {spec.itemFields?.length ? (
            spec.itemFields.map((f) => (
              <FieldRenderer
                key={f.key}
                spec={f}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                value={(item as any)[f.key]}
                onChange={(v) => update(i, { ...item, [f.key]: v })}
                onUpload={(path) => onUpload([spec.key, i, ...path])}
              />
            ))
          ) : (
            <label className="site-edit-f">
              <span>Value</span>
              <input
                type={typeof item === "number" ? "number" : "text"}
                value={String(item ?? "")}
                onChange={(e) =>
                  update(i, typeof item === "number" ? Number(e.target.value) : e.target.value)
                }
              />
            </label>
          )}
        </div>
      ))}
      <button type="button" className="adm-btn adm-btn-sm" onClick={add}>
        + Add item
      </button>
    </div>
  );
}

function AnimationEditor({
  animation,
  onChange,
}: {
  animation: { type: string | null; delay_ms: number; speed_s: number } | null;
  onChange: (a: { type: string | null; delay_ms: number; speed_s: number }) => void;
}) {
  const a = animation ?? { type: null, delay_ms: 0, speed_s: 30 };
  return (
    <div className="site-edit-group">
      <div className="site-edit-group-hd">Animation</div>
      <label className="site-edit-f">
        <span>Type</span>
        <select
          value={a.type ?? ""}
          onChange={(e) => onChange({ ...a, type: e.target.value || null })}
        >
          <option value="">none</option>
          <option value="fade">fade</option>
          <option value="slide">slide</option>
          <option value="marquee-ltr">marquee-ltr</option>
        </select>
      </label>
      <label className="site-edit-f">
        <span>Delay (ms)</span>
        <input
          type="number"
          value={a.delay_ms ?? 0}
          onChange={(e) => onChange({ ...a, delay_ms: Number(e.target.value) })}
        />
      </label>
      {a.type === "marquee-ltr" && (
        <label className="site-edit-f">
          <span>Speed (seconds)</span>
          <input
            type="number"
            value={a.speed_s ?? 30}
            onChange={(e) => onChange({ ...a, speed_s: Number(e.target.value) })}
          />
        </label>
      )}
    </div>
  );
}
