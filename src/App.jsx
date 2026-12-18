import { useEffect, useRef, useState } from "react";
import lottie from "lottie-web";
import "./App.css";

/* =====================================================================
   Helpers
   ===================================================================== */

let idCounter = 100;
const uid = () => ++idCounter;

// number helper: inputs may temporarily hold "" while the user is typing
const n = (v, d = 0) =>
  v === "" || v === null || v === undefined || Number.isNaN(Number(v))
    ? d
    : Number(v);
const px = (v, d = 0) => `${n(v, d)}px`;
const marginCss = (m) =>
  `${px(m.top)} ${px(m.right)} ${px(m.bottom)} ${px(m.left)}`;
const radiusCss = (r) => `${px(r.tl)} ${px(r.tr)} ${px(r.br)} ${px(r.bl)}`;
const JUSTIFY = { left: "flex-start", center: "center", right: "flex-end" };

// immutable "set value at dotted path"
function setIn(obj, path, value) {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  return { ...obj, [head]: setIn(obj[head], rest, value) };
}

const fontCss = (s) => ({
  color: s.color,
  fontFamily: s.fontFamily,
  fontSize: px(s.fontSize, 14),
  fontWeight: s.bold ? 700 : s.fontWeight,
  fontStyle: s.italic ? "italic" : "normal",
  textDecoration: s.underline ? "underline" : "none",
  textAlign: s.align,
});

const buttonCss = (b) => ({
  color: b.color,
  background: b.background,
  border: `${px(b.borderWidth)} solid ${b.borderColor}`,
  borderRadius: radiusCss(b.radius),
  fontFamily: b.fontFamily,
  fontSize: px(b.fontSize, 14),
  fontWeight: b.bold ? 700 : 500,
  fontStyle: b.italic ? "italic" : "normal",
  textDecoration: b.underline ? "underline" : "none",
  height: px(b.height, 40),
  width: b.fullWidth ? "100%" : px(b.width, 160),
  maxWidth: "100%",
  cursor: "pointer",
});

/* =====================================================================
   Default data
   ===================================================================== */

const FONTS = [
  "Arial",
  "Verdana",
  "Georgia",
  "Times New Roman",
  "Trebuchet MS",
  "Tahoma",
  "Courier New",
  "Roboto",
];
const WEIGHTS = ["300", "400", "500", "600", "700", "800"];

const makeQuestion = (index) => {
  const a = uid();
  const b = uid();
  return {
    id: uid(),
    title: `Question ${index + 1}`,
    subtitle: "Please select one of the options below",
    options: [
      { id: a, label: "Option 1" },
      { id: b, label: "Option 2" },
    ],
    commentsEnabled: false,
    submitText: "Submit",
    conditions: [],
  };
};

const textDefaults = (over = {}) => ({
  color: "#252a40",
  fontFamily: "Arial",
  fontSize: 16,
  fontWeight: "400",
  bold: false,
  italic: false,
  underline: false,
  align: "left",
  margin: { top: 0, bottom: 8, left: 0, right: 0 },
  ...over,
});

const boxDefaults = (over = {}) => ({
  borderColor: "#e6cfc8",
  color: "#252a40",
  background: "#faf1ee",
  borderWidth: 1,
  fontFamily: "Arial",
  fontSize: 14,
  fontWeight: "400",
  bold: false,
  italic: false,
  underline: false,
  align: "left",
  ...over,
});

const buttonDefaults = (over = {}) => ({
  fullWidth: true,
  borderColor: "#ff6100",
  color: "#ffffff",
  background: "#ff6100",
  fontFamily: "Arial",
  fontSize: 15,
  bold: true,
  italic: false,
  underline: false,
  height: 44,
  width: 180,
  borderWidth: 0,
  radius: { tl: 10, tr: 10, bl: 10, br: 10 },
  align: "center",
  margin: { top: 16, bottom: 0, left: 0, right: 0 },
  ...over,
});

const initialStyles = {
  appearance: {
    background: "#ffffff",
    radius: { tl: 20, tr: 20, bl: 20, br: 20 },
    delay: 0,
    backdropColor: "#000000",
    backdropOpacity: 50,
  },
  title: textDefaults({
    fontSize: 20,
    bold: true,
    fontWeight: "600",
    margin: { top: 0, bottom: 6, left: 0, right: 0 },
  }),
  subtitle: textDefaults({
    fontSize: 14,
    color: "#6b7280",
    margin: { top: 0, bottom: 16, left: 0, right: 0 },
  }),
  optionList: {
    layout: "radio",
    height: 44,
    bulletSpacing: 10,
    optionSpacing: 8,
    radius: 8,
  },
  selectedOption: boxDefaults({
    borderColor: "#ff6100",
    color: "#ff6100",
    background: "#fff1e6",
    borderWidth: 2,
    fontWeight: "600",
  }),
  unselectedOption: boxDefaults(),
  comment: boxDefaults({ background: "#ffffff" }),
  cta: buttonDefaults(),
  cross: {
    enabled: true,
    style: "classic",
    customIcon: "",
    crossColor: "#252a40",
    fillColor: "#f3f4f6",
    strokeColor: "#d1d5db",
    size: 28,
    margin: { top: 0, bottom: 4, left: 0, right: 0 },
  },
  thankTitle: textDefaults({
    fontSize: 22,
    bold: true,
    align: "center",
    margin: { top: 0, bottom: 6, left: 0, right: 0 },
  }),
  thankSubtitle: textDefaults({
    fontSize: 14,
    color: "#6b7280",
    align: "center",
    margin: { top: 0, bottom: 12, left: 0, right: 0 },
  }),
  thankImage: {
    width: 140,
    height: 120,
    margin: { top: 8, bottom: 12, left: 0, right: 0 },
  },
  thankButton: buttonDefaults(),
};

const initialThankYou = {
  enabled: true,
  mediaType: "none", // none | image | lottie
  mediaUrl: "",
  lottieData: null,
  mediaName: "",
  title: "Thank You!",
  subtitle: "Your response has been recorded.",
  ctaText: "Done",
  redirectType: "close", // none | url | close
  redirectUrl: "https://example.com",
};

/* =====================================================================
   Small reusable form controls
   ===================================================================== */

function Section({ title, children, defaultOpen = false }) {
  return (
    <details className="section" open={defaultOpen}>
      <summary>{title}</summary>
      <div className="section-body">{children}</div>
    </details>
  );
}

function Group({ title, children }) {
  return (
    <div className="group">
      <div className="group-title">{title}</div>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {children}
    </label>
  );
}

function TextField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <Field label={label}>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

function AreaField({ label, value, onChange }) {
  return (
    <Field label={label}>
      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

function NumField({ label, value, onChange, min = 0, max = 999, step = 1 }) {
  return (
    <Field label={label}>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) =>
          onChange(e.target.value === "" ? "" : Number(e.target.value))
        }
        onBlur={() => onChange(Math.min(max, Math.max(min, n(value, min))))}
      />
    </Field>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <Field label={label}>
      <div className="color-row">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </Field>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

function SwitchField({ label, checked, onChange }) {
  return (
    <label className="switch-row">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

function AlignField({ value, onChange, label = "Alignment" }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="seg">
        {["left", "center", "right"].map((a) => (
          <button
            key={a}
            type="button"
            className={value === a ? "seg-btn active" : "seg-btn"}
            onClick={() => onChange(a)}
          >
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

function FontStyleField({ bold, italic, underline, onChange }) {
  const items = [
    ["bold", "B", bold, { fontWeight: 700 }],
    ["italic", "I", italic, { fontStyle: "italic" }],
    ["underline", "U", underline, { textDecoration: "underline" }],
  ];
  return (
    <div className="field">
      <span className="field-label">Font Style</span>
      <div className="seg">
        {items.map(([key, label, on, style]) => (
          <button
            key={key}
            type="button"
            style={style}
            className={on ? "seg-btn active" : "seg-btn"}
            onClick={() => onChange(key, !on)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

const SIDES = [
  ["top", "Top"],
  ["bottom", "Bottom"],
  ["left", "Left"],
  ["right", "Right"],
];
const CORNERS = [
  ["tl", "Top Left"],
  ["tr", "Top Right"],
  ["bl", "Bottom Left"],
  ["br", "Bottom Right"],
];

function FourField({ label, value, keys, onChange, max = 200 }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="grid-4">
        {keys.map(([k, name]) => (
          <label key={k} className="mini-field">
            <span>{name}</span>
            <input
              type="number"
              min={0}
              max={max}
              value={value[k]}
              onChange={(e) =>
                onChange(k, e.target.value === "" ? "" : Number(e.target.value))
              }
              onBlur={() => onChange(k, Math.min(max, Math.max(0, n(value[k]))))}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function UploadField({ label, accept, hint, onFile, fileName, onClear }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <input
        type="file"
        accept={accept}
        onChange={(e) => {
          const f = e.target.files && e.target.files[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
      {hint && <span className="hint">{hint}</span>}
      {fileName && (
        <div className="file-chip">
          <span>{fileName}</span>
          <button type="button" className="link-danger" onClick={onClear}>
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   Style editors (path based - reused by many sections)
   ===================================================================== */

function TextStyleEditor({ path, get, set }) {
  const g = (k) => get(`${path}.${k}`);
  const s = (k, v) => set(`${path}.${k}`, v);
  return (
    <>
      <ColorField label="Color" value={g("color")} onChange={(v) => s("color", v)} />
      <SelectField label="Font Family" value={g("fontFamily")} options={FONTS} onChange={(v) => s("fontFamily", v)} />
      <div className="grid-2">
        <NumField label="Font Size (px)" value={g("fontSize")} min={8} max={80} onChange={(v) => s("fontSize", v)} />
        <SelectField label="Font Weight" value={g("fontWeight")} options={WEIGHTS} onChange={(v) => s("fontWeight", v)} />
      </div>
      <FontStyleField bold={g("bold")} italic={g("italic")} underline={g("underline")} onChange={(k, v) => s(k, v)} />
      <AlignField value={g("align")} onChange={(v) => s("align", v)} />
      <FourField label="Margin" keys={SIDES} value={g("margin")} onChange={(k, v) => s(`margin.${k}`, v)} />
    </>
  );
}

function BoxStyleEditor({ path, get, set }) {
  const g = (k) => get(`${path}.${k}`);
  const s = (k, v) => set(`${path}.${k}`, v);
  return (
    <>
      <ColorField label="Border Color" value={g("borderColor")} onChange={(v) => s("borderColor", v)} />
      <ColorField label="Text Color" value={g("color")} onChange={(v) => s("color", v)} />
      <ColorField label="Background Color" value={g("background")} onChange={(v) => s("background", v)} />
      <NumField label="Border Width (px)" value={g("borderWidth")} max={20} onChange={(v) => s("borderWidth", v)} />
      <SelectField label="Font" value={g("fontFamily")} options={FONTS} onChange={(v) => s("fontFamily", v)} />
      <div className="grid-2">
        <NumField label="Font Size (px)" value={g("fontSize")} min={8} max={60} onChange={(v) => s("fontSize", v)} />
        <SelectField label="Font Weight" value={g("fontWeight")} options={WEIGHTS} onChange={(v) => s("fontWeight", v)} />
      </div>
      <FontStyleField bold={g("bold")} italic={g("italic")} underline={g("underline")} onChange={(k, v) => s(k, v)} />
      <AlignField value={g("align")} onChange={(v) => s("align", v)} />
    </>
  );
}

function ButtonStyleEditor({ path, get, set }) {
  const g = (k) => get(`${path}.${k}`);
  const s = (k, v) => set(`${path}.${k}`, v);
  return (
    <>
      <SwitchField label="Occupy Full Width" checked={g("fullWidth")} onChange={(v) => s("fullWidth", v)} />
      <Group title="Colors">
        <ColorField label="Border" value={g("borderColor")} onChange={(v) => s("borderColor", v)} />
        <ColorField label="Text" value={g("color")} onChange={(v) => s("color", v)} />
        <ColorField label="Background" value={g("background")} onChange={(v) => s("background", v)} />
      </Group>
      <SelectField label="Font" value={g("fontFamily")} options={FONTS} onChange={(v) => s("fontFamily", v)} />
      <NumField label="Font Size (px)" value={g("fontSize")} min={8} max={60} onChange={(v) => s("fontSize", v)} />
      <FontStyleField bold={g("bold")} italic={g("italic")} underline={g("underline")} onChange={(k, v) => s(k, v)} />
      <div className="grid-2">
        <NumField label="Height (px)" value={g("height")} min={20} max={150} onChange={(v) => s("height", v)} />
        <NumField label="Width (px)" value={g("width")} min={40} max={600} onChange={(v) => s("width", v)} />
      </div>
      <NumField label="Border Width (px)" value={g("borderWidth")} max={20} onChange={(v) => s("borderWidth", v)} />
      <FourField label="Corner Radius" keys={CORNERS} value={g("radius")} max={100} onChange={(k, v) => s(`radius.${k}`, v)} />
      <AlignField value={g("align")} onChange={(v) => s("align", v)} />
      <FourField label="Margin" keys={SIDES} value={g("margin")} onChange={(k, v) => s(`margin.${k}`, v)} />
    </>
  );
}

/* =====================================================================
   Content tab
   ===================================================================== */

function ContentTab({
  pageCount,
  changePageCount,
  questions,
  updateQuestion,
  addOption,
  updateOption,
  deleteOption,
  addCondition,
  updateCondition,
  removeCondition,
  thankYou,
  updateThankYou,
  handleMedia,
  clearMedia,
}) {
  return (
    <>
      <Section title="A. Introduction Page" defaultOpen>
        <NumField
          label="Number of Survey Pages (each page = 1 question)"
          value={pageCount}
          min={1}
          max={20}
          onChange={changePageCount}
        />
        <p className="hint">
          1 → Question 1 · 2 → Question 1, Question 2 · 5 → Question 1 … Question 5.
          Changing this value creates or removes Question sections below.
        </p>
      </Section>

      <div className="tab-subheading">B. Question Pages</div>

      {questions.map((q, index) => (
        <Section key={q.id} title={`Question ${index + 1}`} defaultOpen={index === 0}>
          <TextField label="Title" value={q.title} onChange={(v) => updateQuestion(q.id, { title: v })} />
          <AreaField label="Subtitle (Question Description)" value={q.subtitle} onChange={(v) => updateQuestion(q.id, { subtitle: v })} />

          <Group title={`Options (${q.options.length}) — minimum 2`}>
            {q.options.map((o, i) => (
              <div className="option-row" key={o.id}>
                <input
                  value={o.label}
                  placeholder={`Option ${i + 1}`}
                  onChange={(e) => updateOption(q.id, o.id, e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={q.options.length <= 2}
                  title={q.options.length <= 2 ? "Minimum 2 options required" : "Delete option"}
                  onClick={() => deleteOption(q.id, o.id)}
                >
                  Delete
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-primary" onClick={() => addOption(q.id)}>
              + Add Option
            </button>
          </Group>

          <SwitchField
            label="Additional Comments"
            checked={q.commentsEnabled}
            onChange={(v) => updateQuestion(q.id, { commentsEnabled: v })}
          />

          <div className="logic-box">
            <div className="group-title">Logic</div>
            <p className="hint">Redirect users to another page based on the selected option.</p>
            {q.conditions.length === 0 && <p className="hint">No conditions added yet.</p>}
            {q.conditions.map((c) => (
              <div className="condition-row" key={c.id}>
                <SelectField
                  label="If selected option is"
                  value={String(c.optionId)}
                  onChange={(v) => updateCondition(q.id, c.id, { optionId: Number(v) })}
                  options={q.options.map((o) => ({ value: String(o.id), label: o.label || "(empty)" }))}
                />
                <SelectField
                  label="Redirect to"
                  value={String(c.goTo)}
                  onChange={(v) => updateCondition(q.id, c.id, { goTo: v })}
                  options={[
                    { value: "next", label: "Next Question" },
                    ...questions
                      .map((x, i) => ({ value: String(x.id), label: `Question ${i + 1}`, id: x.id }))
                      .filter((x) => x.id !== q.id)
                      .map(({ value, label }) => ({ value, label })),
                    { value: "thankyou", label: thankYou.enabled ? "Thank You Page" : "End Survey" },
                  ]}
                />
                <button type="button" className="btn btn-danger" onClick={() => removeCondition(q.id, c.id)}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-primary" onClick={() => addCondition(q.id)}>
              + Add Condition
            </button>
          </div>

          <TextField
            label="Submit Button Text"
            value={q.submitText}
            onChange={(v) => updateQuestion(q.id, { submitText: v })}
          />
        </Section>
      ))}

      <Section title="C. Thank You Page">
        <SwitchField
          label="Enable Thank You Page"
          checked={thankYou.enabled}
          onChange={(v) => updateThankYou({ enabled: v })}
        />
        {thankYou.enabled && (
          <>
            <UploadField
              label="Upload Media"
              accept=".png,.jpg,.jpeg,.gif,.json,image/png,image/jpeg,image/gif,application/json"
              hint="Supported: PNG, JPG, JPEG, GIF, Lottie (.json)"
              onFile={handleMedia}
              fileName={thankYou.mediaType !== "none" ? thankYou.mediaName : ""}
              onClear={clearMedia}
            />
            <TextField label="Title" value={thankYou.title} onChange={(v) => updateThankYou({ title: v })} />
            <AreaField label="Subtitle (Description)" value={thankYou.subtitle} onChange={(v) => updateThankYou({ subtitle: v })} />
            <TextField label="CTA Button Text" value={thankYou.ctaText} onChange={(v) => updateThankYou({ ctaText: v })} />
            <SelectField
              label="Redirect"
              value={thankYou.redirectType}
              onChange={(v) => updateThankYou({ redirectType: v })}
              options={[
                { value: "none", label: "No redirect" },
                { value: "url", label: "URL" },
                { value: "close", label: "Close survey" },
              ]}
            />
            {thankYou.redirectType === "url" && (
              <TextField
                label="Redirect URL"
                type="url"
                placeholder="https://example.com"
                value={thankYou.redirectUrl}
                onChange={(v) => updateThankYou({ redirectUrl: v })}
              />
            )}
          </>
        )}
      </Section>
    </>
  );
}

/* =====================================================================
   Styling tab
   ===================================================================== */

const CROSS_STYLES = [
  { value: "classic", label: "Classic ✕" },
  { value: "bold", label: "Bold ✖" },
  { value: "circle", label: "Circle" },
  { value: "square", label: "Square" },
  { value: "custom", label: "Custom upload" },
];

function StylingTab({ styles, get, set }) {
  const ed = { get, set };
  return (
    <>
      <Section title="Appearance" defaultOpen>
        <Group title="Colors">
          <ColorField label="Background Color" value={styles.appearance.background} onChange={(v) => set("appearance.background", v)} />
        </Group>
        <FourField label="Corner Radius" keys={CORNERS} value={styles.appearance.radius} max={100} onChange={(k, v) => set(`appearance.radius.${k}`, v)} />
        <Group title="Display">
          <NumField label="Delay (seconds)" value={styles.appearance.delay} min={0} max={30} step={0.5} onChange={(v) => set("appearance.delay", v)} />
        </Group>
        <Group title="Backdrop">
          <ColorField label="Backdrop Color" value={styles.appearance.backdropColor} onChange={(v) => set("appearance.backdropColor", v)} />
          <NumField label="Backdrop Opacity (%)" value={styles.appearance.backdropOpacity} min={0} max={100} onChange={(v) => set("appearance.backdropOpacity", v)} />
        </Group>
      </Section>

      <Section title="Question Title Styling">
        <TextStyleEditor path="title" {...ed} />
      </Section>

      <Section title="Subtitle Styling">
        <TextStyleEditor path="subtitle" {...ed} />
      </Section>

      <Section title="Option List Style">
        <Group title="Option Layout">
          <SelectField
            label="Layout"
            value={styles.optionList.layout}
            onChange={(v) => set("optionList.layout", v)}
            options={[
              { value: "radio", label: "Radio Style" },
              { value: "checkbox", label: "Checkbox Style (multi-select)" },
              { value: "filled", label: "Filled Option" },
              { value: "alternative", label: "Alternative Layout" },
            ]}
          />
        </Group>
        <Group title="Dimensions">
          <NumField label="Option Height (px)" value={styles.optionList.height} min={28} max={150} onChange={(v) => set("optionList.height", v)} />
        </Group>
        <Group title="Spacing">
          <div className="grid-2">
            <NumField label="Bullet Spacing (px)" value={styles.optionList.bulletSpacing} max={60} onChange={(v) => set("optionList.bulletSpacing", v)} />
            <NumField label="Option Spacing (px)" value={styles.optionList.optionSpacing} max={60} onChange={(v) => set("optionList.optionSpacing", v)} />
          </div>
        </Group>
        <Group title="Corner Radius">
          <NumField label="All Four Corners (px)" value={styles.optionList.radius} max={80} onChange={(v) => set("optionList.radius", v)} />
        </Group>
      </Section>

      <Section title="Selected Option Styling">
        <BoxStyleEditor path="selectedOption" {...ed} />
      </Section>

      <Section title="Unselected Option Styling">
        <BoxStyleEditor path="unselectedOption" {...ed} />
      </Section>

      <Section title="Additional Comment Styling">
        <BoxStyleEditor path="comment" {...ed} />
      </Section>

      <Section title="CTA Button Styling">
        <ButtonStyleEditor path="cta" {...ed} />
      </Section>

      <Section title="Cross Button Styling">
        <SwitchField label="Enable Cross Button" checked={styles.cross.enabled} onChange={(v) => set("cross.enabled", v)} />
        {styles.cross.enabled && (
          <>
            <SelectField label="Cross Button Style" value={styles.cross.style} options={CROSS_STYLES} onChange={(v) => set("cross.style", v)} />
            <UploadField
              label="Upload Custom Cross Icon"
              accept="image/png,image/jpeg,image/svg+xml,image/gif"
              hint="Choosing a file switches the style to Custom"
              fileName={styles.cross.customIcon ? "custom icon" : ""}
              onFile={(f) => {
                if (styles.cross.customIcon) URL.revokeObjectURL(styles.cross.customIcon);
                set("cross.customIcon", URL.createObjectURL(f));
                set("cross.style", "custom");
              }}
              onClear={() => {
                URL.revokeObjectURL(styles.cross.customIcon);
                set("cross.customIcon", "");
                if (styles.cross.style === "custom") set("cross.style", "classic");
              }}
            />
            <Group title="Colors">
              <ColorField label="Cross Color" value={styles.cross.crossColor} onChange={(v) => set("cross.crossColor", v)} />
              <ColorField label="Fill Color" value={styles.cross.fillColor} onChange={(v) => set("cross.fillColor", v)} />
              <ColorField label="Stroke Color" value={styles.cross.strokeColor} onChange={(v) => set("cross.strokeColor", v)} />
            </Group>
            <NumField label="Size (px)" value={styles.cross.size} min={12} max={80} onChange={(v) => set("cross.size", v)} />
            <FourField label="Margin" keys={SIDES} value={styles.cross.margin} onChange={(k, v) => set(`cross.margin.${k}`, v)} />
          </>
        )}
      </Section>

      <Section title="Thank You Page Styling">
        <Group title="Title">
          <TextStyleEditor path="thankTitle" {...ed} />
        </Group>
        <Group title="Subtitle">
          <TextStyleEditor path="thankSubtitle" {...ed} />
        </Group>
        <Group title="Image Styling">
          <div className="grid-2">
            <NumField label="Width (px)" value={styles.thankImage.width} min={20} max={400} onChange={(v) => set("thankImage.width", v)} />
            <NumField label="Height (px)" value={styles.thankImage.height} min={20} max={400} onChange={(v) => set("thankImage.height", v)} />
          </div>
          <FourField label="Margin" keys={SIDES} value={styles.thankImage.margin} onChange={(k, v) => set(`thankImage.margin.${k}`, v)} />
        </Group>
        <Group title="Thank You Button Styling">
          <ButtonStyleEditor path="thankButton" {...ed} />
        </Group>
      </Section>
    </>
  );
}

/* =====================================================================
   Live mobile preview
   ===================================================================== */

function LottiePlayer({ data, width, height }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !data) return undefined;
    const anim = lottie.loadAnimation({
      container: ref.current,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: JSON.parse(JSON.stringify(data)),
    });
    return () => anim.destroy();
  }, [data]);
  return <div ref={ref} style={{ width, height }} />;
}

function CrossButton({ cross, onClick }) {
  if (!cross.enabled) return null;
  const size = n(cross.size, 24);
  const bold = cross.style === "bold";
  const boxed = cross.style === "circle" || cross.style === "square";
  const btnStyle = {
    width: size,
    height: size,
    padding: 0,
    border: boxed ? `2px solid ${cross.strokeColor}` : "none",
    background: boxed ? cross.fillColor : "transparent",
    borderRadius: cross.style === "circle" ? "50%" : cross.style === "square" ? 6 : 0,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  };
  return (
    <div className="cross-row">
      <button
        type="button"
        aria-label="Close"
        onClick={onClick}
        style={{ ...btnStyle, margin: marginCss(cross.margin) }}
      >
        {cross.style === "custom" && cross.customIcon ? (
          <img src={cross.customIcon} alt="close" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        ) : (
          <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 10 10" aria-hidden="true">
            <path
              d="M1 1 L9 9 M9 1 L1 9"
              stroke={cross.crossColor}
              strokeWidth={bold ? 2 : 1.2}
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}

function PreviewButton({ style, children, onClick }) {
  return (
    <div
      className="btn-wrap"
      style={{ justifyContent: JUSTIFY[style.align], margin: marginCss(style.margin) }}
    >
      <button type="button" style={buttonCss(style)} onClick={onClick}>
        {children}
      </button>
    </div>
  );
}

function OptionItem({ label, selected, styles, onSelect }) {
  const layout = styles.optionList.layout;
  const o = selected ? styles.selectedOption : styles.unselectedOption;
  const bulletColor = o.borderColor;

  const style = {
    ...fontCss(o),
    background: o.background,
    border: `${layout === "filled" ? 0 : px(o.borderWidth)} solid ${o.borderColor}`,
    borderRadius: px(styles.optionList.radius),
    minHeight: px(styles.optionList.height, 44),
    gap: px(styles.optionList.bulletSpacing),
    flexDirection: layout === "alternative" ? "row-reverse" : "row",
  };

  let bullet = null;
  if (layout === "radio" || layout === "alternative") {
    bullet = (
      <span className="bullet bullet-round" style={{ borderColor: bulletColor }}>
        {selected && <span className="bullet-dot" style={{ background: bulletColor }} />}
      </span>
    );
  } else if (layout === "checkbox") {
    bullet = (
      <span
        className="bullet bullet-square"
        style={{ borderColor: bulletColor, background: selected ? bulletColor : "transparent" }}
      >
        {selected ? "✓" : ""}
      </span>
    );
  }

  return (
    <button type="button" className="option-btn" style={style} onClick={onSelect} aria-pressed={selected}>
      {bullet}
      <span className="option-text" style={{ textAlign: o.align }}>
        {label}
      </span>
    </button>
  );
}

function MobilePreview({ questions, thankYou, styles }) {
  const ap = styles.appearance;
  const [screen, setScreen] = useState(0); // question index | "thankyou"
  const [closed, setClosed] = useState(false);
  const [selected, setSelected] = useState({}); // { questionId: [optionId] }
  const [comments, setComments] = useState({});
  const [visible, setVisible] = useState(true);
  const [replay, setReplay] = useState(0);

  // keep the current screen valid when questions are removed / thank you disabled
  const current =
    screen === "thankyou"
      ? thankYou.enabled
        ? "thankyou"
        : questions.length - 1
      : Math.min(screen, questions.length - 1);

  // Display delay: the survey appears after `delay` seconds
  useEffect(() => {
    const seconds = n(ap.delay);
    if (seconds <= 0) {
      setVisible(true);
      return undefined;
    }
    setVisible(false);
    const t = setTimeout(() => setVisible(true), seconds * 1000);
    return () => clearTimeout(t);
  }, [ap.delay, replay]);

  const finish = () => {
    if (thankYou.enabled) setScreen("thankyou");
    else setClosed(true);
  };

  const submit = (index) => {
    const q = questions[index];
    const chosen = selected[q.id] || [];
    const rule = q.conditions.find((c) => chosen.includes(c.optionId));
    const target = rule ? String(rule.goTo) : "next";

    if (target === "thankyou") return finish();
    if (target !== "next") {
      const i = questions.findIndex((x) => String(x.id) === target);
      if (i !== -1) return setScreen(i);
    }
    if (index < questions.length - 1) setScreen(index + 1);
    else finish();
  };

  const selectOption = (q, optionId) => {
    setSelected((prev) => {
      const now = prev[q.id] || [];
      if (styles.optionList.layout === "checkbox") {
        return {
          ...prev,
          [q.id]: now.includes(optionId) ? now.filter((x) => x !== optionId) : [...now, optionId],
        };
      }
      return { ...prev, [q.id]: [optionId] };
    });
  };

  const thankCta = () => {
    if (thankYou.redirectType === "url" && thankYou.redirectUrl) {
      window.open(thankYou.redirectUrl, "_blank", "noopener,noreferrer");
    } else if (thankYou.redirectType === "close") {
      setClosed(true);
    }
  };

  const restart = () => {
    setClosed(false);
    setScreen(0);
    setSelected({});
    setComments({});
    setReplay((r) => r + 1);
  };

  const chips = [
    ...questions.map((_, i) => ({ label: `Q${i + 1}`, value: i })),
    ...(thankYou.enabled ? [{ label: "Thank You", value: "thankyou" }] : []),
  ];

  const q = current === "thankyou" ? null : questions[current];

  return (
    <div className="preview-wrap">
      <div className="preview-chips">
        {chips.map((c) => (
          <button
            key={c.label}
            type="button"
            className={current === c.value ? "chip active" : "chip"}
            onClick={() => {
              setClosed(false);
              setScreen(c.value);
            }}
          >
            {c.label}
          </button>
        ))}
        <button type="button" className="chip" onClick={restart} title="Reset preview and replay delay">
          ↻ Replay
        </button>
      </div>

      <div className="phone">
        <div className="phone-notch" />
        <div className="phone-screen">
          <div className="fake-app">
            <div className="fake-line w50" />
            <div className="fake-block" />
            <div className="fake-block" />
            <div className="fake-block" />
          </div>

          {closed && (
            <div className="closed-overlay">
              <button type="button" className="chip" onClick={restart}>
                Survey closed — reopen
              </button>
            </div>
          )}

          {!closed && visible && (
            <>
              <div
                className="backdrop"
                style={{ background: ap.backdropColor, opacity: n(ap.backdropOpacity, 50) / 100 }}
              />
              <div className="card-area">
                <div
                  className="sv-card"
                  style={{ background: ap.background, borderRadius: radiusCss(ap.radius) }}
                >
                  <CrossButton cross={styles.cross} onClick={() => setClosed(true)} />

                  {current === "thankyou" ? (
                    <div>
                      {thankYou.mediaType !== "none" && thankYou.mediaUrl && (
                        <div
                          className="media-wrap"
                          style={{ margin: marginCss(styles.thankImage.margin) }}
                        >
                          {thankYou.mediaType === "image" ? (
                            <img
                              src={thankYou.mediaUrl}
                              alt="Thank you"
                              style={{
                                width: px(styles.thankImage.width, 100),
                                height: px(styles.thankImage.height, 100),
                                objectFit: "contain",
                              }}
                            />
                          ) : (
                            <LottiePlayer
                              data={thankYou.lottieData}
                              width={px(styles.thankImage.width, 100)}
                              height={px(styles.thankImage.height, 100)}
                            />
                          )}
                        </div>
                      )}
                      <h3 style={{ ...fontCss(styles.thankTitle), margin: marginCss(styles.thankTitle.margin) }}>
                        {thankYou.title}
                      </h3>
                      <p style={{ ...fontCss(styles.thankSubtitle), margin: marginCss(styles.thankSubtitle.margin) }}>
                        {thankYou.subtitle}
                      </p>
                      <PreviewButton style={styles.thankButton} onClick={thankCta}>
                        {thankYou.ctaText}
                      </PreviewButton>
                    </div>
                  ) : (
                    <div>
                      <h3 style={{ ...fontCss(styles.title), margin: marginCss(styles.title.margin) }}>
                        {q.title}
                      </h3>
                      <p style={{ ...fontCss(styles.subtitle), margin: marginCss(styles.subtitle.margin) }}>
                        {q.subtitle}
                      </p>

                      <div className="options" style={{ gap: px(styles.optionList.optionSpacing) }}>
                        {q.options.map((o) => (
                          <OptionItem
                            key={o.id}
                            label={o.label}
                            styles={styles}
                            selected={(selected[q.id] || []).includes(o.id)}
                            onSelect={() => selectOption(q, o.id)}
                          />
                        ))}
                      </div>

                      {q.commentsEnabled && (
                        <textarea
                          className="comment-box"
                          rows={3}
                          placeholder="Additional comments..."
                          value={comments[q.id] || ""}
                          onChange={(e) => setComments((c) => ({ ...c, [q.id]: e.target.value }))}
                          style={{
                            ...fontCss(styles.comment),
                            background: styles.comment.background,
                            border: `${px(styles.comment.borderWidth)} solid ${styles.comment.borderColor}`,
                          }}
                        />
                      )}

                      <PreviewButton style={styles.cta} onClick={() => submit(current)}>
                        {q.submitText}
                      </PreviewButton>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <p className="hint center">Live preview · updates instantly</p>
    </div>
  );
}

/* =====================================================================
   App
   ===================================================================== */

export default function App() {
  const [activeTab, setActiveTab] = useState("content");
  const [pageCount, setPageCount] = useState(2);
  const [questions, setQuestions] = useState(() => [makeQuestion(0), makeQuestion(1)]);
  const [thankYou, setThankYou] = useState(initialThankYou);
  const [styles, setStyles] = useState(initialStyles);

  /* ----- styling helpers (dotted path get / set) ----- */
  const get = (path) => path.split(".").reduce((acc, k) => acc[k], styles);
  const set = (path, value) => setStyles((prev) => setIn(prev, path.split("."), value));

  /* ----- content helpers ----- */
  const changePageCount = (value) => {
    setPageCount(value);
    const count = Number(value);
    if (!Number.isInteger(count) || count < 1 || count > 20) return;
    setQuestions((prev) => {
      if (count <= prev.length) return prev.slice(0, count);
      const next = [...prev];
      for (let i = prev.length; i < count; i++) next.push(makeQuestion(i));
      return next;
    });
  };

  const updateQuestion = (id, patch) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));

  const addOption = (qid) =>
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qid
          ? { ...q, options: [...q.options, { id: uid(), label: `Option ${q.options.length + 1}` }] }
          : q
      )
    );

  const updateOption = (qid, oid, label) =>
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qid
          ? { ...q, options: q.options.map((o) => (o.id === oid ? { ...o, label } : o)) }
          : q
      )
    );

  const deleteOption = (qid, oid) =>
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qid && q.options.length > 2
          ? {
              ...q,
              options: q.options.filter((o) => o.id !== oid),
              conditions: q.conditions.filter((c) => c.optionId !== oid),
            }
          : q
      )
    );

  const addCondition = (qid) =>
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qid
          ? {
              ...q,
              conditions: [
                ...q.conditions,
                { id: uid(), optionId: q.options[0].id, goTo: "thankyou" },
              ],
            }
          : q
      )
    );

  const updateCondition = (qid, cid, patch) =>
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qid
          ? { ...q, conditions: q.conditions.map((c) => (c.id === cid ? { ...c, ...patch } : c)) }
          : q
      )
    );

  const removeCondition = (qid, cid) =>
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qid ? { ...q, conditions: q.conditions.filter((c) => c.id !== cid) } : q
      )
    );

  const updateThankYou = (patch) => setThankYou((prev) => ({ ...prev, ...patch }));

  const revokeIfBlob = (url) => {
    if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
  };

  const handleMedia = (file) => {
    const name = file.name.toLowerCase();
    if (/\.(png|jpe?g|gif)$/.test(name)) {
      revokeIfBlob(thankYou.mediaUrl);
      updateThankYou({
        mediaType: "image",
        mediaUrl: URL.createObjectURL(file),
        lottieData: null,
        mediaName: file.name,
      });
    } else if (name.endsWith(".json")) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (!data || !Array.isArray(data.layers)) throw new Error("not lottie");
          revokeIfBlob(thankYou.mediaUrl);
          updateThankYou({
            mediaType: "lottie",
            mediaUrl: file.name,
            lottieData: data,
            mediaName: file.name,
          });
        } catch {
          alert("This is not a valid Lottie JSON file.");
        }
      };
      reader.readAsText(file);
    } else {
      alert("Supported formats: PNG, JPG, JPEG, GIF, Lottie (.json)");
    }
  };

  const clearMedia = () => {
    revokeIfBlob(thankYou.mediaUrl);
    updateThankYou({ mediaType: "none", mediaUrl: "", lottieData: null, mediaName: "" });
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Survey Builder</h2>
        <button
          type="button"
          className={activeTab === "content" ? "active" : ""}
          onClick={() => setActiveTab("content")}
        >
          Content
        </button>
        <button
          type="button"
          className={activeTab === "styling" ? "active" : ""}
          onClick={() => setActiveTab("styling")}
        >
          Styling
        </button>
      </aside>

      <main className="main-content">
        <h1>Survey Campaign Builder</h1>
        {activeTab === "content" ? (
          <ContentTab
            pageCount={pageCount}
            changePageCount={changePageCount}
            questions={questions}
            updateQuestion={updateQuestion}
            addOption={addOption}
            updateOption={updateOption}
            deleteOption={deleteOption}
            addCondition={addCondition}
            updateCondition={updateCondition}
            removeCondition={removeCondition}
            thankYou={thankYou}
            updateThankYou={updateThankYou}
            handleMedia={handleMedia}
            clearMedia={clearMedia}
          />
        ) : (
          <StylingTab styles={styles} get={get} set={set} />
        )}
      </main>

      <aside className="preview-section">
        <h2>Live Preview</h2>
        <MobilePreview questions={questions} thankYou={thankYou} styles={styles} />
      </aside>
    </div>
  );
}