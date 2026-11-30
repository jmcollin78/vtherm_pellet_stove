const xe = ["top_tab", "tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], yt = [1, 2, 3, "full"], bt = [1, 2, 3];
class $t extends Error {
  /** The problems of the definition. */
  issues;
  /**
   * @param issues - The problems of the definition.
   */
  constructor(e) {
    super(`The plugin definition is not valid:
${e.map((t) => `  ${t.path}: ${t.message}`).join(`
`)}`), this.name = "UiPluginValidationError", this.issues = e;
  }
}
const wt = ["top_tab", "tab_page", "global_page", "general_config", "thermostat_config"], At = ["tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], te = ["first", "last", "before", "after", "replace", "remove"], Et = ["order", "priority", "position", "weight"];
function E(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function S(n) {
  return typeof n == "string" && n.trim() !== "";
}
function v(n) {
  return typeof n == "string" ? JSON.stringify(n) : String(n);
}
function St(n, e, t) {
  if (!E(n))
    return t.push({ path: e, message: "The placement must be an object with one form: first, last, before, after, replace or remove" }), !1;
  const o = Object.keys(n), s = o.filter((a) => !te.includes(a));
  for (const a of s)
    t.push({ path: `${e}.${a}`, message: `Unknown placement form '${a}', expected one of ${te.join(", ")}. A numeric order is not supported` });
  const i = o.filter((a) => te.includes(a));
  if (i.length !== 1)
    return t.push({ path: e, message: `A placement has exactly one form, found ${i.length === 0 ? "none" : i.join(" and ")}` }), !1;
  const r = i[0], l = n[r];
  return (r === "first" || r === "last") && l !== !0 ? (t.push({ path: `${e}.${r}`, message: `The value of '${r}' must be true, got ${v(l)}` }), !1) : r !== "first" && r !== "last" && !S(l) ? (t.push({ path: `${e}.${r}`, message: `The value of '${r}' must be the identifier of a contribution, got ${v(l)}` }), !1) : s.length === 0;
}
function Te(n, e, t, o) {
  e in n && !S(n[e]) && o.push({ path: `${t}.${e}`, message: `'${e}' must be a non-empty string, got ${v(n[e])}` });
}
function ne(n, e, t, o, s) {
  S(n[e]) || o.push({ path: `${t}.${e}`, message: `'${e}' is required: ${s}` });
}
const V = ["general_config", "thermostat_config"];
function xt(n, e, t, o) {
  V.includes(n) ? e !== "component" && e !== "dashboard" && o.push({ path: t, message: `'save_actions' must be "component" or "dashboard", got ${v(e)}` }) : o.push({ path: t, message: `'save_actions' is only accepted by the contributions of ${V.join(" and ")}` });
}
function Oe(n, e, t, o, s) {
  V.includes(n) ? s !== void 0 && o.push({ path: `${t}.${e}`, message: s }) : o.push({ path: `${t}.${e}`, message: `'${e}' is only accepted by the contributions of ${V.join(" and ")}` });
}
const Ne = ["global_widget", "thermostat_widget"], ke = ["columns", "rows"];
function Tt(n, e, t, o) {
  if (!Ne.includes(n)) {
    o.push({ path: t, message: `'size' is only accepted by the contributions of ${Ne.join(" and ")}` });
    return;
  }
  if (!E(e)) {
    o.push({ path: t, message: `'size' must be an object with 'columns' and 'rows', got ${v(e)}` });
    return;
  }
  for (const s of Object.keys(e).filter((i) => !ke.includes(i)))
    o.push({ path: `${t}.${s}`, message: `Unknown key '${s}' of 'size', expected ${ke.join(" or ")}` });
  "columns" in e && !yt.includes(e.columns) && o.push({ path: `${t}.columns`, message: `'columns' must be 1, 2, 3 or "full", got ${v(e.columns)}` }), "rows" in e && !bt.includes(e.rows) && o.push({ path: `${t}.rows`, message: `'rows' must be 1, 2 or 3, got ${v(e.rows)}` });
}
function Ot(n, e, t, o, s) {
  if (!E(t)) {
    s.push({ path: o, message: "A contribution must be an object" });
    return;
  }
  const i = `${n}.`, r = t.id;
  S(r) ? (!r.startsWith(i) || r.length === i.length) && s.push({ path: `${o}.id`, message: `The identifier ${v(r)} must start with the identifier of the plugin and a dot, followed by a name (${i}<name>)` }) : s.push({ path: `${o}.id`, message: "'id' is required and must be a non-empty string" });
  for (const a of Et)
    a in t && s.push({ path: `${o}.${a}`, message: "A numeric order is not supported, declare the position with 'placement'" });
  let l = !1;
  return "placement" in t && (St(t.placement, `${o}.placement`, s), l = E(t.placement) && "remove" in t.placement), "on_missing" in t && t.on_missing !== "last" && t.on_missing !== "skip" && s.push({ path: `${o}.on_missing`, message: `'on_missing' must be "last" or "skip", got ${v(t.on_missing)}` }), "visible" in t && typeof t.visible != "function" && s.push({ path: `${o}.visible`, message: "'visible' must be a function" }), l || (wt.includes(e) && ne(t, "title", o, s, "the key of the title in the translation catalog of the plugin"), At.includes(e) && ne(t, "component", o, s, "the tag name of the custom element"), e === "tab_page" && ne(t, "tab", o, s, "the identifier of the top tab where the entry is shown"), e === "top_tab" && "zone" in t && t.zone !== "start" && t.zone !== "end" && s.push({ path: `${o}.zone`, message: `'zone' must be "start" or "end", got ${v(t.zone)}` }), "save_actions" in t && xt(e, t.save_actions, `${o}.save_actions`, s), "status" in t && Oe(e, "status", o, s, typeof t.status == "function" ? void 0 : "'status' must be a function"), "feature" in t && Oe(e, "feature", o, s, S(t.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in t && Tt(e, t.size, `${o}.size`, s), Te(t, "icon", o, s), Te(t, "group", o, s)), S(r) ? r : void 0;
}
function Nt(n) {
  const e = [];
  if (!E(n))
    return [{ path: "definition", message: "The definition must be an object with an 'id' and 'contributions'" }];
  const t = n.id;
  S(t) || e.push({ path: "id", message: "'id' is required and must be a non-empty string" });
  const o = n.translations;
  (!E(o) || !E(o.english)) && e.push({ path: "translations", message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog" });
  const s = n.contributions;
  if (!E(s))
    return e.push({ path: "contributions", message: "'contributions' is required and must be an object with the contributions by hook" }), e;
  for (const [i, r] of Object.entries(s)) {
    if (!xe.includes(i)) {
      e.push({ path: `contributions.${i}`, message: `Unknown hook '${i}', expected one of ${xe.join(", ")}` });
      continue;
    }
    if (!Array.isArray(r)) {
      e.push({ path: `contributions.${i}`, message: "The contributions of a hook must be a list" });
      continue;
    }
    const l = /* @__PURE__ */ new Map();
    r.forEach((a, d) => {
      const c = `contributions.${i}[${d}]`, h = Ot(S(t) ? t : "", i, a, c, e);
      if (h !== void 0) {
        const _ = l.get(h);
        _ !== void 0 ? e.push({ path: `${c}.id`, message: `The identifier ${v(h)} is already used by contributions.${i}[${_}]` }) : l.set(h, d);
      }
    });
  }
  return e;
}
function kt(n) {
  const e = Nt(n);
  if (e.length > 0)
    throw new $t(e);
}
class Pt extends Error {
  constructor() {
    super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
  }
}
const Ct = "VThermUiPluginRegistry";
function Rt() {
  const n = globalThis[Ct];
  if (n === void 0)
    throw new Pt();
  return n;
}
function Ut(n) {
  kt(n), Rt().register(n);
}
function ie(n) {
  return n.trim().toLowerCase().replace(/_/g, "-");
}
function Pe(n) {
  const e = ie(n), t = e.split("-")[0] ?? e;
  return [...new Set([e, t, "en"].filter((o) => o !== ""))];
}
function Mt(n) {
  return typeof n == "function";
}
function It(n) {
  const e = Object.keys(n), t = n.default, o = Object.prototype.toString.call(n) === "[object Module]" && "default" in n, s = e.length === 1 && e[0] === "default" && typeof t == "object" && t !== null && typeof t.other != "string";
  return o || s ? t : n;
}
function Lt(n, e, t) {
  const o = new Intl.PluralRules(e).select(t);
  return n[o] ?? n.other;
}
function Dt(n, e = {}) {
  const t = /* @__PURE__ */ new Map([["en", n]]), o = /* @__PURE__ */ new Map();
  for (const [d, c] of Object.entries(e))
    Mt(c) ? o.set(ie(d), c) : t.set(ie(d), c);
  const s = [], i = /* @__PURE__ */ new Set();
  let r = "en";
  const l = (d) => {
    const c = `${d.code}|${d.language}|${d.key}|${d.detail ?? ""}`;
    i.has(c) || (i.add(c), s.push(d));
  }, a = (d, c, h = {}) => {
    const _ = Pe(d);
    for (const m of _) {
      const y = t.get(m)?.[c];
      if (y === void 0)
        continue;
      m === "en" && _.some(($) => $ !== "en" && t.has($)) && l({ code: "fallback", language: d, key: c });
      let ee;
      if (typeof y == "string")
        ee = y;
      else {
        const $ = h.count;
        typeof $ != "number" && l({ code: "missing_param", language: d, key: c, detail: "count" }), ee = Lt(y, m, typeof $ == "number" ? $ : Number.NaN);
      }
      return ee.replace(/\{(\w+)\}/g, ($, Ee) => {
        const Se = h[Ee];
        return Se === void 0 ? (l({ code: "missing_param", language: d, key: c, detail: Ee }), $) : String(Se);
      });
    }
    return l({ code: "missing_key", language: d, key: c }), c;
  };
  return {
    english: n,
    catalogs: e,
    t: (d, c) => a(r, d, c),
    get language() {
      return r;
    },
    async setLanguage(d) {
      r = d, await Promise.all(Pe(d).filter((c) => o.has(c) && !t.has(c)).map(async (c) => {
        try {
          const h = await o.get(c)();
          t.set(c, It(h));
        } catch (h) {
          o.delete(c), l({ code: "load_failed", language: c, key: "", detail: h instanceof Error ? h.message : String(h) });
        }
      }));
    },
    resolve: a,
    get warnings() {
      return s;
    }
  };
}
const Ce = {
  features: "core:features"
}, Xe = "versatile_thermostat", Re = Object.freeze({ deviceId: void 0, entities: Object.freeze([]), climate: void 0, byKey: Object.freeze({}) });
function Ht(n, e) {
  const t = n.devices, o = n.entities;
  if (t === void 0 || o === void 0 || typeof e != "string" || e === "")
    return Re;
  const s = Object.values(t).find((a) => (a.identifiers ?? []).some((d) => d[0] === Xe && d[1] === e));
  if (s === void 0)
    return Re;
  const i = [], r = {};
  let l;
  for (const a of Object.values(o)) {
    if (a.device_id !== s.id)
      continue;
    const d = a.entity_id.slice(0, Math.max(0, a.entity_id.indexOf("."))), c = typeof a.translation_key == "string" && a.translation_key !== "" ? a.translation_key : void 0;
    i.push({ entityId: a.entity_id, domain: d, translationKey: c, platform: a.platform }), c !== void 0 && !(c in r) && (r[c] = a.entity_id), d === "climate" && l === void 0 && (l = a.entity_id);
  }
  return { deviceId: s.id, entities: i, climate: l, byKey: r };
}
const jt = ["sensor", "binary_sensor"];
function Ue(n) {
  const e = n.domains ?? [], t = n.device_classes ?? [];
  if (t.length === 0)
    return e.length === 0 ? void 0 : [{ domain: [...e] }];
  const o = n.device_class_domains ?? jt, s = e.length === 0 ? [...o] : e.filter((r) => o.includes(r)), i = e.filter((r) => !o.includes(r));
  return [
    ...s.length === 0 ? [] : [{ domain: s, device_class: [...t] }],
    ...i.length === 0 ? [] : [{ domain: i }]
  ];
}
function M(n, e) {
  return e === void 0 ? {} : { [n]: e };
}
function Ft(n) {
  switch (n.type) {
    case "boolean":
      return { boolean: {} };
    case "number":
    case "integer":
      return {
        number: {
          ...M("min", n.min),
          ...M("max", n.max),
          step: n.step ?? (n.type === "integer" ? 1 : "any"),
          mode: "box",
          ...M("unit_of_measurement", n.unit)
        }
      };
    case "text":
      return { text: n.multiline === !0 ? { multiline: !0 } : {} };
    case "text_list":
      return { text: { multiple: !0 } };
    case "entity":
      return { entity: { ...M("filter", Ue(n)) } };
    case "entity_list":
      return { entity: { multiple: !0, reorder: n.reorder ?? !0, ...M("filter", Ue(n)) } };
    case "select":
      return { select: { options: n.options.map((e) => ({ value: e.value, label: e.label })), mode: n.mode ?? "dropdown" } };
    case "duration":
      return { duration: {} };
    case "time":
      return { time: {} };
    case "template":
      return { template: {} };
  }
}
const Qe = [
  "ha-selector",
  "ha-switch",
  "ha-button",
  "ha-icon",
  "ha-alert",
  "ha-card",
  "ha-dialog",
  "ha-expansion-panel",
  "ha-service-picker",
  "ha-data-table",
  "ha-md-list-item",
  "ha-progress-button"
], zt = /* @__PURE__ */ new Set(["ha-progress-button"]), et = () => Qe.filter((n) => !zt.has(n)), Me = ["ha-spinner", "ha-circular-progress"], qt = ["home-assistant", "home-assistant-main", "partial-panel-resolver"];
let Ie;
function oe(n = customElements) {
  const e = [...Qe, ...Me], t = Object.fromEntries(e.map((o) => [o, n.get(o) !== void 0]));
  return { loaded: t["ha-selector"], defined: t, spinner: Me.find((o) => t[o]) };
}
const Gt = (n) => et().every((e) => n.defined[e]) && n.spinner !== void 0, Le = (n) => new Promise((e) => setTimeout(e, n));
async function Kt(n) {
  try {
    const e = document.createElement("partial-panel-resolver");
    if (typeof e.getRoutes != "function")
      return;
    await e.getRoutes([{ component_name: "config", url_path: "a" }]).routes?.a?.load?.(), await n.whenDefined("ha-panel-config"), await document.createElement("ha-panel-config").routerOptions?.routes?.automation?.load?.();
  } catch {
  }
}
async function Bt(n, e) {
  const t = oe(n);
  if (Gt(t) || !qt.some((i) => n.get(i) !== void 0))
    return t;
  const o = et().filter((i) => !t.defined[i]), s = Promise.all(o.map((i) => n.whenDefined(i)));
  return await Promise.race([s, Le(e)]), oe(n).loaded || (await Kt(n), await Promise.race([n.whenDefined("ha-selector"), Le(e / 2)])), oe(n);
}
function Vt(n = {}) {
  return Ie ??= Bt(n.registry ?? customElements, n.timeout ?? 1e4), Ie;
}
const B = globalThis, pe = B.ShadowRoot && (B.ShadyCSS === void 0 || B.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, fe = /* @__PURE__ */ Symbol(), De = /* @__PURE__ */ new WeakMap();
let tt = class {
  constructor(e, t, o) {
    if (this._$cssResult$ = !0, o !== fe) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (pe && e === void 0) {
      const o = t !== void 0 && t.length === 1;
      o && (e = De.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), o && De.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Wt = (n) => new tt(typeof n == "string" ? n : n + "", void 0, fe), _e = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((o, s, i) => o + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[i + 1], n[0]);
  return new tt(t, n, fe);
}, Yt = (n, e) => {
  if (pe) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const o = document.createElement("style"), s = B.litNonce;
    s !== void 0 && o.setAttribute("nonce", s), o.textContent = t.cssText, n.appendChild(o);
  }
}, He = pe ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const o of e.cssRules) t += o.cssText;
  return Wt(t);
})(n) : n;
const { is: Zt, defineProperty: Jt, getOwnPropertyDescriptor: Xt, getOwnPropertyNames: Qt, getOwnPropertySymbols: en, getPrototypeOf: tn } = Object, J = globalThis, je = J.trustedTypes, nn = je ? je.emptyScript : "", on = J.reactiveElementPolyfillSupport, H = (n, e) => n, re = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? nn : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, e) {
  let t = n;
  switch (e) {
    case Boolean:
      t = n !== null;
      break;
    case Number:
      t = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(n);
      } catch {
        t = null;
      }
  }
  return t;
} }, nt = (n, e) => !Zt(n, e), Fe = { attribute: !0, type: String, converter: re, reflect: !1, useDefault: !1, hasChanged: nt };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), J.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let P = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Fe) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const o = /* @__PURE__ */ Symbol(), s = this.getPropertyDescriptor(e, o, t);
      s !== void 0 && Jt(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, o) {
    const { get: s, set: i } = Xt(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const l = s?.call(this);
      i?.call(this, r), this.requestUpdate(e, l, o);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Fe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(H("elementProperties"))) return;
    const e = tn(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(H("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(H("properties"))) {
      const t = this.properties, o = [...Qt(t), ...en(t)];
      for (const s of o) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [o, s] of t) this.elementProperties.set(o, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, o] of this.elementProperties) {
      const s = this._$Eu(t, o);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const o = new Set(e.flat(1 / 0).reverse());
      for (const s of o) t.unshift(He(s));
    } else e !== void 0 && t.push(He(e));
    return t;
  }
  static _$Eu(e, t) {
    const o = t.attribute;
    return o === !1 ? void 0 : typeof o == "string" ? o : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
  }
  addController(e) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
  }
  removeController(e) {
    this._$EO?.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const o of t.keys()) this.hasOwnProperty(o) && (e.set(o, this[o]), delete this[o]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Yt(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, o) {
    this._$AK(e, o);
  }
  _$ET(e, t) {
    const o = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, o);
    if (s !== void 0 && o.reflect === !0) {
      const i = (o.converter?.toAttribute !== void 0 ? o.converter : re).toAttribute(t, o.type);
      this._$Em = e, i == null ? this.removeAttribute(s) : this.setAttribute(s, i), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const o = this.constructor, s = o._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const i = o.getPropertyOptions(s), r = typeof i.converter == "function" ? { fromAttribute: i.converter } : i.converter?.fromAttribute !== void 0 ? i.converter : re;
      this._$Em = s;
      const l = r.fromAttribute(t, i.type);
      this[s] = l ?? this._$Ej?.get(s) ?? l, this._$Em = null;
    }
  }
  requestUpdate(e, t, o, s = !1, i) {
    if (e !== void 0) {
      const r = this.constructor;
      if (s === !1 && (i = this[e]), o ??= r.getPropertyOptions(e), !((o.hasChanged ?? nt)(i, t) || o.useDefault && o.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(r._$Eu(e, o)))) return;
      this.C(e, t, o);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: o, reflect: s, wrapped: i }, r) {
    o && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), i !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || o || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [s, i] of this._$Ep) this[s] = i;
        this._$Ep = void 0;
      }
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [s, i] of o) {
        const { wrapped: r } = i, l = this[s];
        r !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, i, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((o) => o.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (o) {
      throw e = !1, this._$EM(), o;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((t) => t.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq &&= this._$Eq.forEach((t) => this._$ET(t, this[t])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
P.elementStyles = [], P.shadowRootOptions = { mode: "open" }, P[H("elementProperties")] = /* @__PURE__ */ new Map(), P[H("finalized")] = /* @__PURE__ */ new Map(), on?.({ ReactiveElement: P }), (J.reactiveElementVersions ??= []).push("2.1.2");
const me = globalThis, ze = (n) => n, W = me.trustedTypes, qe = W ? W.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, ot = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, st = "?" + w, sn = `<${st}>`, N = document, F = () => N.createComment(""), z = (n) => n === null || typeof n != "object" && typeof n != "function", ge = Array.isArray, rn = (n) => ge(n) || typeof n?.[Symbol.iterator] == "function", se = `[ 	
\f\r]`, I = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ge = /-->/g, Ke = />/g, x = RegExp(`>|${se}(?:([^\\s"'>=/]+)(${se}*=${se}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Be = /'/g, Ve = /"/g, it = /^(?:script|style|textarea|title)$/i, an = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), p = an(1), C = /* @__PURE__ */ Symbol.for("lit-noChange"), f = /* @__PURE__ */ Symbol.for("lit-nothing"), We = /* @__PURE__ */ new WeakMap(), O = N.createTreeWalker(N, 129);
function rt(n, e) {
  if (!ge(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return qe !== void 0 ? qe.createHTML(e) : e;
}
const ln = (n, e) => {
  const t = n.length - 1, o = [];
  let s, i = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = I;
  for (let l = 0; l < t; l++) {
    const a = n[l];
    let d, c, h = -1, _ = 0;
    for (; _ < a.length && (r.lastIndex = _, c = r.exec(a), c !== null); ) _ = r.lastIndex, r === I ? c[1] === "!--" ? r = Ge : c[1] !== void 0 ? r = Ke : c[2] !== void 0 ? (it.test(c[2]) && (s = RegExp("</" + c[2], "g")), r = x) : c[3] !== void 0 && (r = x) : r === x ? c[0] === ">" ? (r = s ?? I, h = -1) : c[1] === void 0 ? h = -2 : (h = r.lastIndex - c[2].length, d = c[1], r = c[3] === void 0 ? x : c[3] === '"' ? Ve : Be) : r === Ve || r === Be ? r = x : r === Ge || r === Ke ? r = I : (r = x, s = void 0);
    const m = r === x && n[l + 1].startsWith("/>") ? " " : "";
    i += r === I ? a + sn : h >= 0 ? (o.push(d), a.slice(0, h) + ot + a.slice(h) + w + m) : a + w + (h === -2 ? l : m);
  }
  return [rt(n, i + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), o];
};
class q {
  constructor({ strings: e, _$litType$: t }, o) {
    let s;
    this.parts = [];
    let i = 0, r = 0;
    const l = e.length - 1, a = this.parts, [d, c] = ln(e, t);
    if (this.el = q.createElement(d, o), O.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = O.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(ot)) {
          const _ = c[r++], m = s.getAttribute(h).split(w), y = /([.?@])?(.*)/.exec(_);
          a.push({ type: 1, index: i, name: y[2], strings: m, ctor: y[1] === "." ? dn : y[1] === "?" ? un : y[1] === "@" ? hn : X }), s.removeAttribute(h);
        } else h.startsWith(w) && (a.push({ type: 6, index: i }), s.removeAttribute(h));
        if (it.test(s.tagName)) {
          const h = s.textContent.split(w), _ = h.length - 1;
          if (_ > 0) {
            s.textContent = W ? W.emptyScript : "";
            for (let m = 0; m < _; m++) s.append(h[m], F()), O.nextNode(), a.push({ type: 2, index: ++i });
            s.append(h[_], F());
          }
        }
      } else if (s.nodeType === 8) if (s.data === st) a.push({ type: 2, index: i });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(w, h + 1)) !== -1; ) a.push({ type: 7, index: i }), h += w.length - 1;
      }
      i++;
    }
  }
  static createElement(e, t) {
    const o = N.createElement("template");
    return o.innerHTML = e, o;
  }
}
function R(n, e, t = n, o) {
  if (e === C) return e;
  let s = o !== void 0 ? t._$Co?.[o] : t._$Cl;
  const i = z(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== i && (s?._$AO?.(!1), i === void 0 ? s = void 0 : (s = new i(n), s._$AT(n, t, o)), o !== void 0 ? (t._$Co ??= [])[o] = s : t._$Cl = s), s !== void 0 && (e = R(n, s._$AS(n, e.values), s, o)), e;
}
class cn {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: o } = this._$AD, s = (e?.creationScope ?? N).importNode(t, !0);
    O.currentNode = s;
    let i = O.nextNode(), r = 0, l = 0, a = o[0];
    for (; a !== void 0; ) {
      if (r === a.index) {
        let d;
        a.type === 2 ? d = new G(i, i.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(i, a.name, a.strings, this, e) : a.type === 6 && (d = new pn(i, this, e)), this._$AV.push(d), a = o[++l];
      }
      r !== a?.index && (i = O.nextNode(), r++);
    }
    return O.currentNode = N, s;
  }
  p(e) {
    let t = 0;
    for (const o of this._$AV) o !== void 0 && (o.strings !== void 0 ? (o._$AI(e, o, t), t += o.strings.length - 2) : o._$AI(e[t])), t++;
  }
}
class G {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, o, s) {
    this.type = 2, this._$AH = f, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = o, this.options = s, this._$Cv = s?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = R(this, e, t), z(e) ? e === f || e == null || e === "" ? (this._$AH !== f && this._$AR(), this._$AH = f) : e !== this._$AH && e !== C && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : rn(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== f && z(this._$AH) ? this._$AA.nextSibling.data = e : this.T(N.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: o } = e, s = typeof o == "number" ? this._$AC(e) : (o.el === void 0 && (o.el = q.createElement(rt(o.h, o.h[0]), this.options)), o);
    if (this._$AH?._$AD === s) this._$AH.p(t);
    else {
      const i = new cn(s, this), r = i.u(this.options);
      i.p(t), this.T(r), this._$AH = i;
    }
  }
  _$AC(e) {
    let t = We.get(e.strings);
    return t === void 0 && We.set(e.strings, t = new q(e)), t;
  }
  k(e) {
    ge(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let o, s = 0;
    for (const i of e) s === t.length ? t.push(o = new G(this.O(F()), this.O(F()), this, this.options)) : o = t[s], o._$AI(i), s++;
    s < t.length && (this._$AR(o && o._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const o = ze(e).nextSibling;
      ze(e).remove(), e = o;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class X {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, o, s, i) {
    this.type = 1, this._$AH = f, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = i, o.length > 2 || o[0] !== "" || o[1] !== "" ? (this._$AH = Array(o.length - 1).fill(new String()), this.strings = o) : this._$AH = f;
  }
  _$AI(e, t = this, o, s) {
    const i = this.strings;
    let r = !1;
    if (i === void 0) e = R(this, e, t, 0), r = !z(e) || e !== this._$AH && e !== C, r && (this._$AH = e);
    else {
      const l = e;
      let a, d;
      for (e = i[0], a = 0; a < i.length - 1; a++) d = R(this, l[o + a], t, a), d === C && (d = this._$AH[a]), r ||= !z(d) || d !== this._$AH[a], d === f ? e = f : e !== f && (e += (d ?? "") + i[a + 1]), this._$AH[a] = d;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === f ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class dn extends X {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === f ? void 0 : e;
  }
}
class un extends X {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== f);
  }
}
class hn extends X {
  constructor(e, t, o, s, i) {
    super(e, t, o, s, i), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = R(this, e, t, 0) ?? f) === C) return;
    const o = this._$AH, s = e === f && o !== f || e.capture !== o.capture || e.once !== o.once || e.passive !== o.passive, i = e !== f && (o === f || s);
    s && this.element.removeEventListener(this.name, this, o), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class pn {
  constructor(e, t, o) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = o;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    R(this, e);
  }
}
const fn = me.litHtmlPolyfillSupport;
fn?.(q, G), (me.litHtmlVersions ??= []).push("3.3.3");
const _n = (n, e, t) => {
  const o = t?.renderBefore ?? e;
  let s = o._$litPart$;
  if (s === void 0) {
    const i = t?.renderBefore ?? null;
    o._$litPart$ = s = new G(e.insertBefore(F(), i), i, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
const ve = globalThis;
class j extends P {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = _n(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return C;
  }
}
j._$litElement$ = !0, j.finalized = !0, ve.litElementHydrateSupport?.({ LitElement: j });
const mn = ve.litElementPolyfillSupport;
mn?.({ LitElement: j });
(ve.litElementVersions ??= []).push("4.2.2");
const at = {
  // -- Contribution titles ------------------------------------------------
  "contribution.card.title": "Pellet Stove",
  "contribution.card.group": "Pellet regulation",
  "contribution.overview.title": "Pellet Stove",
  "contribution.diagnostics.title": "Pellet regulation diagnostics",
  // -- Overview widget ----------------------------------------------------
  "overview.title": "Pellet stoves",
  "overview.column.thermostat": "Thermostat",
  "overview.column.phase": "Phase",
  "overview.column.reason": "Last reason",
  "overview.column.next": "Next action allowed",
  "overview.empty": "No thermostat uses the pellet regulation.",
  "overview.none": "—",
  "common.yes": "Yes",
  "common.no": "No",
  // -- Diagnostics widget -------------------------------------------------
  "diagnostics.phase": "Phase",
  "diagnostics.heating": "Heating",
  "diagnostics.on_percent": "On percent",
  "diagnostics.level": "Current level",
  "diagnostics.elapsed": "Elapsed",
  "diagnostics.boost": "Boost",
  "diagnostics.next": "Next action allowed",
  "diagnostics.reason": "Last reason",
  "diagnostics.guardrails": "Guard-rails",
  "diagnostics.hysteresis": "Hysteresis ON / OFF",
  "diagnostics.min_on_off": "Minimum ON / OFF",
  "diagnostics.cooldown": "Cooldown",
  "diagnostics.safety": "Safety cutoff",
  "diagnostics.no_sensor": "This thermostat does not publish its pellet diagnostics yet.",
  // -- Phases -------------------------------------------------------------
  "phase.off": "Off",
  "phase.igniting": "Igniting",
  "phase.burning": "Burning",
  "phase.cooldown": "Cooldown",
  "phase.unknown": "Unknown",
  // -- Reasons of the regulation ------------------------------------------
  "reason.init": "Starting up",
  "reason.reset": "Reset",
  "reason.safety": "Safety cutoff",
  "reason.hvac_off": "Thermostat is off",
  "reason.hold_in_band": "Within the hysteresis band",
  "reason.below_on_threshold": "Below the start threshold",
  "reason.above_off_threshold": "Above the stop threshold",
  "reason.locked_on": "Minimum burn duration not reached",
  "reason.locked_off": "Minimum off duration not reached",
  "reason.physical_state_not_confirmed_off": "The stove did not confirm it is off",
  // -- Configuration card -------------------------------------------------
  "config.title": "Pellet regulation",
  "config.scope": "Scope of the values",
  "config.scope.global": "These values come from the global entry. Personalise the thermostat to change them.",
  "config.scope.dedicated": "These values come from an entry dedicated to this thermostat.",
  "config.scope.enable": "Personalise this thermostat",
  "config.scope.disable": "Use the global values",
  "config.scope.pending": "Switching scope…",
  "config.scope.open_global": "Open the global Pellet Stove settings",
  "config.scope.immediate": "The scope change takes effect immediately, without waiting for a save.",
  "config.readonly": "The fields are read-only while the values come from the global entry.",
  "config.save": "Save",
  "config.discard": "Discard",
  "config.saving": "Saving…",
  "config.dirty": "Unsaved changes.",
  "config.saved": "Values saved.",
  "config.reset": "Reset regulation",
  "config.reset.running": "Resetting…",
  "config.reset.success": "Regulation reset.",
  "config.no_entry": "No configuration entry exists yet. Create the global Pellet Stove entry first.",
  // -- Groups of fields ---------------------------------------------------
  "group.hysteresis": "Hysteresis",
  "group.guardrails": "Pellet guard-rails",
  "group.power": "Power level control",
  "group.more": "Other settings",
  // -- Field labels -------------------------------------------------------
  "field.hysteresis_on": "Heating start threshold",
  "field.hysteresis_off": "Heating stop threshold",
  "field.min_on_percent": "on_percent value when OFF",
  "field.max_on_percent": "on_percent value when ON",
  "field.min_on_duration_min": "Minimum burn duration",
  "field.min_off_duration_min": "Minimum off duration",
  "field.cooldown_duration_min": "Cooldown added to minimum off",
  "field.safety_room_temp": "Safety cut-off room temperature",
  "field.power_control_enabled": "Enable power level control",
  "field.power_control_attribute": "Power level attribute",
  "field.power_levels": "Power levels",
  "field.power_default_level_index": "Default power level index",
  "field.power_boost_enabled": "Enable boost after setpoint increase",
  "field.power_boost_duration_min": "Boost duration",
  // -- Field helpers ------------------------------------------------------
  "field.hysteresis_on.helper": "The stove starts when the room temperature falls this far below the target.",
  "field.hysteresis_off.helper": "The stove stops when the room temperature rises this far above the target.",
  "field.min_on_percent.helper": "The share of the cycle used while the regulation asks for OFF.",
  "field.max_on_percent.helper": "The share of the cycle used while the regulation asks for ON.",
  "field.min_on_duration_min.helper": "A stop is refused until the stove has burned this long. Include ignition time.",
  "field.min_off_duration_min.helper": "An ignition is refused until the stove has been off this long.",
  "field.cooldown_duration_min.helper": "Extra rest added to the minimum off duration to cover the shutdown.",
  "field.safety_room_temp.helper": "The stove is forced off above this room temperature.",
  "field.power_control_enabled.helper": "Pilot the power level of the stove through its fan mode or its preset.",
  "field.power_control_attribute.helper": "Which attribute of the underlying climate carries the power level.",
  "field.power_levels.helper": "The values accepted by the attribute, weakest first.",
  "field.power_default_level_index.helper": "The level used when the temperature slope gives no better answer.",
  "field.power_boost_enabled.helper": "Ask for the highest level for a while after the target rises.",
  "field.power_boost_duration_min.helper": "How long the boost lasts before returning to the usual level.",
  // -- Option labels ------------------------------------------------------
  "option.fan_mode": "Fan mode",
  "option.preset_mode": "Preset mode",
  // -- Errors -------------------------------------------------------------
  "error.out_of_range": "This value is outside the allowed range.",
  "error.invalid_type": "This value is not of the expected kind.",
  "error.unknown_field": "This setting is not known by the integration.",
  "error.no_global_entry": "Create the global Pellet Stove entry before personalising a thermostat.",
  "error.no_config_entry": "No configuration entry owns the settings of this thermostat.",
  "error.unauthorized": "This action requires an administrator.",
  "error.reset_refused": "The reset was refused.",
  "error.reset_not_off": "The thermostat did not switch to OFF. Check whether it is locked.",
  "error.reset_not_ready": "The thermostat is not ready or has been unloaded. No reset was performed.",
  "error.reset_save_failed": "The regulation was reset but the new state could not be saved.",
  "error.invalid_reset_target": "The selected thermostat does not use the pellet regulation.",
  "error.reset_target_unavailable": "The selected thermostat is unavailable. No reset was performed.",
  "error.unknown": "The action was refused."
}, gn = {
  "contribution.card.title": "Poêle à pellets",
  "contribution.card.group": "Régulation pellet",
  "contribution.overview.title": "Poêle à pellets",
  "contribution.diagnostics.title": "Diagnostic de la régulation pellet",
  "overview.title": "Poêles à pellets",
  "overview.column.thermostat": "Thermostat",
  "overview.column.phase": "Phase",
  "overview.column.reason": "Dernier motif",
  "overview.column.next": "Prochaine action autorisée",
  "overview.empty": "Aucun thermostat n'utilise la régulation pellet.",
  "overview.none": "—",
  "common.yes": "Oui",
  "common.no": "Non",
  "diagnostics.phase": "Phase",
  "diagnostics.heating": "En chauffe",
  "diagnostics.on_percent": "Part de marche",
  "diagnostics.level": "Niveau courant",
  "diagnostics.elapsed": "Durée écoulée",
  "diagnostics.boost": "Boost",
  "diagnostics.next": "Prochaine action autorisée",
  "diagnostics.reason": "Dernier motif",
  "diagnostics.guardrails": "Garde-fous",
  "diagnostics.hysteresis": "Hystérésis ON / OFF",
  "diagnostics.min_on_off": "Marche / arrêt minimum",
  "diagnostics.cooldown": "Refroidissement",
  "diagnostics.safety": "Coupure de sécurité",
  "diagnostics.no_sensor": "Ce thermostat ne publie pas encore son diagnostic pellet.",
  "phase.off": "Arrêt",
  "phase.igniting": "Allumage",
  "phase.burning": "Combustion",
  "phase.cooldown": "Refroidissement",
  "phase.unknown": "Inconnue",
  "reason.init": "Démarrage",
  "reason.reset": "Réinitialisation",
  "reason.safety": "Coupure de sécurité",
  "reason.hvac_off": "Thermostat à l'arrêt",
  "reason.hold_in_band": "Dans la bande d'hystérésis",
  "reason.below_on_threshold": "Sous le seuil de démarrage",
  "reason.above_off_threshold": "Au-dessus du seuil d'arrêt",
  "reason.locked_on": "Durée de combustion minimale non atteinte",
  "reason.locked_off": "Durée d'arrêt minimale non atteinte",
  "reason.physical_state_not_confirmed_off": "Le poêle n'a pas confirmé son extinction",
  "config.title": "Régulation pellet",
  "config.scope": "Portée des valeurs",
  "config.scope.global": "Ces valeurs viennent de l'entrée globale. Personnalisez le thermostat pour les modifier.",
  "config.scope.dedicated": "Ces valeurs viennent d'une entrée dédiée à ce thermostat.",
  "config.scope.enable": "Personnaliser ce thermostat",
  "config.scope.disable": "Utiliser les valeurs globales",
  "config.scope.pending": "Changement de portée…",
  "config.scope.open_global": "Ouvrir les réglages globaux Pellet Stove",
  "config.scope.immediate": "Le changement de portée prend effet immédiatement, sans attendre l'enregistrement.",
  "config.readonly": "Les champs sont en lecture seule tant que les valeurs viennent de l'entrée globale.",
  "config.save": "Enregistrer",
  "config.discard": "Annuler",
  "config.saving": "Enregistrement…",
  "config.dirty": "Modifications non enregistrées.",
  "config.saved": "Valeurs enregistrées.",
  "config.reset": "Réinitialiser la régulation",
  "config.reset.running": "Réinitialisation…",
  "config.reset.success": "Régulation réinitialisée.",
  "config.no_entry": "Aucune entrée de configuration n'existe encore. Créez d'abord l'entrée globale Pellet Stove.",
  "group.hysteresis": "Hystérésis",
  "group.guardrails": "Garde-fous du poêle",
  "group.power": "Pilotage du niveau de puissance",
  "group.more": "Autres réglages",
  "field.hysteresis_on": "Seuil de démarrage",
  "field.hysteresis_off": "Seuil d'arrêt",
  "field.min_on_percent": "Valeur d'on_percent à l'arrêt",
  "field.max_on_percent": "Valeur d'on_percent en marche",
  "field.min_on_duration_min": "Durée de combustion minimale",
  "field.min_off_duration_min": "Durée d'arrêt minimale",
  "field.cooldown_duration_min": "Refroidissement ajouté à l'arrêt minimal",
  "field.safety_room_temp": "Température de coupure de sécurité",
  "field.power_control_enabled": "Activer le pilotage du niveau",
  "field.power_control_attribute": "Attribut du niveau de puissance",
  "field.power_levels": "Niveaux de puissance",
  "field.power_default_level_index": "Index du niveau par défaut",
  "field.power_boost_enabled": "Activer le boost après hausse de consigne",
  "field.power_boost_duration_min": "Durée du boost",
  "field.hysteresis_on.helper": "Le poêle démarre quand la température descend de cette valeur sous la consigne.",
  "field.hysteresis_off.helper": "Le poêle s'arrête quand la température dépasse la consigne de cette valeur.",
  "field.min_on_percent.helper": "La part du cycle utilisée quand la régulation demande l'arrêt.",
  "field.max_on_percent.helper": "La part du cycle utilisée quand la régulation demande la marche.",
  "field.min_on_duration_min.helper": "Un arrêt est refusé tant que le poêle n'a pas brûlé aussi longtemps. Incluez l'allumage.",
  "field.min_off_duration_min.helper": "Un allumage est refusé tant que le poêle n'est pas resté arrêté aussi longtemps.",
  "field.cooldown_duration_min.helper": "Repos supplémentaire ajouté à la durée d'arrêt minimale pour couvrir l'extinction.",
  "field.safety_room_temp.helper": "Le poêle est forcé à l'arrêt au-dessus de cette température ambiante.",
  "field.power_control_enabled.helper": "Piloter le niveau de puissance du poêle via son mode de ventilation ou son préréglage.",
  "field.power_control_attribute.helper": "L'attribut du climate sous-jacent qui porte le niveau de puissance.",
  "field.power_levels.helper": "Les valeurs acceptées par l'attribut, de la plus faible à la plus forte.",
  "field.power_default_level_index.helper": "Le niveau utilisé quand la pente de température ne donne pas de meilleure réponse.",
  "field.power_boost_enabled.helper": "Demander le niveau le plus haut pendant un moment après une hausse de consigne.",
  "field.power_boost_duration_min.helper": "Combien de temps dure le boost avant le retour au niveau habituel.",
  "option.fan_mode": "Mode de ventilation",
  "option.preset_mode": "Préréglage",
  "error.out_of_range": "Cette valeur est hors de la plage autorisée.",
  "error.invalid_type": "Cette valeur n'est pas du type attendu.",
  "error.unknown_field": "Ce réglage n'est pas connu de l'intégration.",
  "error.no_global_entry": "Créez d'abord l'entrée globale Pellet Stove avant de personnaliser un thermostat.",
  "error.no_config_entry": "Aucune entrée de configuration ne porte les réglages de ce thermostat.",
  "error.unauthorized": "Cette action demande un administrateur.",
  "error.reset_refused": "La réinitialisation a été refusée.",
  "error.reset_not_off": "Le thermostat n'est pas passé sur OFF. Vérifiez s'il est verrouillé.",
  "error.reset_not_ready": "Le thermostat n'est pas prêt ou a été déchargé. Aucune réinitialisation effectuée.",
  "error.reset_save_failed": "La régulation a été réinitialisée mais le nouvel état n'a pas pu être enregistré.",
  "error.invalid_reset_target": "Le thermostat sélectionné n'utilise pas la régulation pellet.",
  "error.reset_target_unavailable": "Le thermostat sélectionné est indisponible. Aucune réinitialisation effectuée.",
  "error.unknown": "L'action a été refusée."
}, U = Dt(at, { fr: gn }), u = U.t;
function Q(n) {
  return n in at;
}
function L(n, e) {
  return Q(n) ? u(n) : u(e);
}
function lt(n) {
  return Q(n) ? u(n) : void 0;
}
const we = class we extends j {
  constructor() {
    super(), this.narrow = !1;
  }
  connectedCallback() {
    super.connectedCallback(), this._syncLanguage();
  }
  updated(e) {
    super.updated(e), e.has("hass") && this._syncLanguage();
  }
  /**
   * Adopt the language of the dashboard.
   *
   * The catalogs are loaded by `defineTranslations`; `setLanguage` is
   * asynchronous so that a catalog declared as a lazy loader is fetched, which
   * is why the redraw waits for it.
   */
  _syncLanguage() {
    const e = this.hass?.language;
    e === void 0 || e === U.language || U.setLanguage(e).then(() => {
      this.requestUpdate();
    });
  }
};
we.properties = {
  hass: { attribute: !1 },
  narrow: { attribute: !1, type: Boolean }
};
let k = we;
const vn = "vtherm_pellet_stove/config/get", yn = "vtherm_pellet_stove/config/save", bn = "vtherm_pellet_stove/config/scope";
async function $n(n, e) {
  return n.callWS({
    type: vn,
    thermostat: e ?? null
  });
}
async function wn(n, e, t) {
  return n.callWS({
    type: yn,
    thermostat: e ?? null,
    values: t
  });
}
async function An(n, e, t) {
  return n.callWS({
    type: bn,
    thermostat: e,
    scope: t
  });
}
function K(n) {
  if (typeof n != "object" || n === null)
    return;
  const e = n, t = e.code;
  if (typeof t == "string" && t !== "")
    return t;
  const o = e.data;
  if (typeof o == "object" && o !== null) {
    const s = o.code;
    if (typeof s == "string" && s !== "")
      return s;
  }
}
const En = "group.more", ct = [
  {
    title: "group.hysteresis",
    keys: [
      "hysteresis_on",
      "hysteresis_off",
      "min_on_percent",
      "max_on_percent"
    ]
  },
  {
    title: "group.guardrails",
    keys: [
      "min_on_duration_min",
      "min_off_duration_min",
      "cooldown_duration_min",
      "safety_room_temp"
    ]
  },
  {
    title: "group.power",
    keys: [
      "power_control_enabled",
      "power_control_attribute",
      "power_levels",
      "power_default_level_index",
      "power_boost_enabled",
      "power_boost_duration_min"
    ]
  }
], Sn = ct.flatMap(
  (n) => n.keys
), xn = "power_control_enabled", Tn = "power_boost_enabled", On = [
  "power_control_attribute",
  "power_levels",
  "power_default_level_index",
  "power_boost_enabled",
  "power_boost_duration_min"
], Nn = [
  "power_boost_duration_min"
];
function kn(n) {
  const e = new Set(n), t = [];
  for (const s of ct) {
    const i = s.keys.filter((r) => e.has(r));
    i.length > 0 && t.push({ title: s.title, keys: i });
  }
  const o = n.filter((s) => !Sn.includes(s));
  return o.length > 0 && t.push({ title: En, keys: o }), t;
}
function Pn(n) {
  return `field.${n}`;
}
function Cn(n) {
  const e = `field.${n}.helper`;
  return Q(e) ? e : void 0;
}
function Rn(n, e) {
  const t = Pn(n);
  return Q(t) ? e(t) : n;
}
function dt(n) {
  return n === "number" || n === "integer";
}
const Un = "pellet_debug", ut = "phase", Mn = "is_heating", In = "on_percent", Ln = "current_level", Dn = "elapsed_on_min", Hn = "elapsed_off_min", ht = "next_action_allowed_at", pt = "last_reason", jn = "boost_active", Fn = "boost_until", zn = "hysteresis_on", qn = "hysteresis_off", Gn = "min_on_duration_min", Kn = "min_off_duration_min", Bn = "cooldown_duration_min", Vn = "safety_room_temp", Wn = ["off", "igniting", "burning", "cooldown"];
function Yn(n) {
  return n !== void 0 && Wn.includes(n);
}
function ft(n) {
  return Yn(n) ? `phase.${n}` : "phase.unknown";
}
function Zn(n, e) {
  return Nn.includes(n) && e[Tn] === !1 ? !0 : On.includes(n) ? e[xn] === !1 : !1;
}
const Jn = "pellet_regulation";
function ye(n, e) {
  try {
    return Ht(n, e);
  } catch {
    return { deviceId: void 0, entities: [], climate: void 0, byKey: {} };
  }
}
function be(n, e) {
  return ye(n, e).climate;
}
function _t(n, e) {
  return ye(n, e).byKey[Un];
}
function Xn(n, e) {
  const t = be(n, e);
  if (t === void 0)
    return;
  const s = n.states[t]?.attributes?.configuration;
  if (typeof s != "object" || s === null)
    return;
  const i = s.proportional_function;
  return typeof i == "string" ? i : void 0;
}
function ae(n, e) {
  return e === "" ? !1 : _t(n, e) !== void 0 ? !0 : Xn(n, e) === Jn;
}
function mt(n) {
  const e = n.devices;
  if (e === void 0)
    return [];
  const t = [];
  for (const o of Object.values(e))
    for (const s of o.identifiers ?? []) {
      if (s[0] !== Xe)
        continue;
      const i = s[1];
      ae(n, i) && !t.includes(i) && t.push(i);
      break;
    }
  return t.sort((o, s) => {
    const i = le(n, o), r = le(n, s);
    return i.localeCompare(r, n.language);
  });
}
function le(n, e) {
  const t = ye(n, e).deviceId, o = t === void 0 ? void 0 : n.devices?.[t]?.name;
  if (typeof o == "string" && o !== "")
    return o;
  const s = be(n, e), i = s === void 0 ? void 0 : n.states[s]?.attributes.friendly_name;
  return typeof i == "string" && i !== "" ? i : e;
}
function gt(n, e) {
  const t = _t(n, e);
  if (t !== void 0)
    return n.states[t]?.attributes;
}
function Qn(n) {
  if (n === void 0)
    return !1;
  const e = n.trim();
  return e !== "" && Number.isFinite(Number(e));
}
function b(n, e) {
  const t = n?.[e];
  if (typeof t == "number" && Number.isFinite(t))
    return t;
  if (typeof t == "string" && Qn(t))
    return Number(t);
}
function Ye(n, e) {
  const t = n?.[e];
  return typeof t == "boolean" ? t : void 0;
}
function A(n, e) {
  const t = n?.[e];
  if (typeof t == "string" && t !== "")
    return t;
}
function eo(n, e) {
  if (dt(n.kind))
    return {
      type: n.kind === "integer" ? "integer" : "number",
      key: n.key,
      ...n.min === void 0 ? {} : { min: n.min },
      ...n.max === void 0 ? {} : { max: n.max },
      ...n.step === void 0 ? {} : { step: n.step },
      ...n.unit === void 0 ? {} : { unit: n.unit }
    };
  switch (n.kind) {
    case "boolean":
      return { type: "boolean", key: n.key };
    case "text_list":
      return { type: "text_list", key: n.key };
    case "select":
      return { type: "select", key: n.key, options: to(n, e) };
    case "text":
      return { type: "text", key: n.key };
    default:
      return { type: "text", key: n.key };
  }
}
function to(n, e) {
  return (n.options ?? []).map((t) => ({ value: t, label: e(t) }));
}
function no(n, e) {
  return Ft(eo(n, e));
}
const Ze = "vtherm_pellet_stove", oo = "reset", Y = class Y extends k {
  constructor() {
    super(), this._draft = {}, this._errors = {}, this._busy = !1, this.thermostatId = "", this._payload = void 0, this._notice = void 0, this._loadError = void 0;
  }
  connectedCallback() {
    super.connectedCallback(), this._load();
  }
  updated(e) {
    super.updated(e), e.has("hass") && this._payload === void 0 && this._load(), e.has("thermostatId") && this._payload !== void 0 && this._load();
  }
  /** Whether the card is the general one, which edits the global entry. */
  get _isGeneral() {
    return this.thermostatId === "";
  }
  /** Whether the fields may be edited. */
  get _readOnly() {
    return this._payload === void 0 || this._payload.entry_id === null ? !0 : !this._isGeneral && this._payload.scope === "global";
  }
  /** The values the card shows. */
  get _values() {
    return this._payload?.values ?? {};
  }
  /** The config keys that differ from the saved values. */
  get _changes() {
    const e = {};
    for (const [t, o] of Object.entries(this._draft))
      so(o, this._values[t]) || (e[t] = o);
    return e;
  }
  /** Whether the draft holds unsaved changes. */
  get _dirty() {
    return Object.keys(this._changes).length > 0;
  }
  render() {
    return this.hass === void 0 ? p`` : this._loadError !== void 0 ? p`<ha-card>
        <div class="card-content"><p class="error">${this._loadError}</p></div>
      </ha-card>` : this._payload === void 0 ? p`` : p`
      <ha-card>
        <div class="card-content">
          <h2>${u("config.title")}</h2>
          ${this._renderScope(this._payload)} ${this._renderNotice()}
          ${this._renderFields(this._payload)}
        </div>
        ${this._renderActions(this._payload)}
      </ha-card>
    `;
  }
  // -------------------------------------------------------------------
  // Scope
  // -------------------------------------------------------------------
  /** Tell where the values come from, and offer the one immediate action. */
  _renderScope(e) {
    const t = e.scope === "global", o = u("config.scope"), s = u(
      t ? "config.scope.global" : "config.scope.dedicated"
    ), i = this._isGeneral ? f : p`
          <button
            ?disabled=${this._busy}
            @click=${() => this._toggleScope(e.scope)}
          >
            ${this._busy ? u("config.scope.pending") : u(t ? "config.scope.enable" : "config.scope.disable")}
          </button>
        `;
    return p`
      <h3>${o}</h3>
      <p>${s}</p>
      ${t && !this._isGeneral ? p`<p>
            <a href="/config/integrations/integration/${Ze}"
              >${u("config.scope.open_global")}</a
            >
          </p>` : f}
      <p>${u("config.scope.immediate")}</p>
      <div class="actions">${i}</div>
    `;
  }
  // -------------------------------------------------------------------
  // Fields
  // -------------------------------------------------------------------
  /** Draw the fields, grouped, in the order the integration sent them. */
  _renderFields(e) {
    const t = new Map(
      e.fields.map((i) => [i.key, i])
    ), o = e.fields.map((i) => i.key), s = kn(o);
    return p`
      ${s.map(
      (i) => p`
          <h3>${u(i.title)}</h3>
          ${i.keys.map((r) => {
        const l = t.get(r);
        return l === void 0 ? f : this._renderField(l);
      })}
        `
    )}
    `;
  }
  /** Draw one field with its selector, its helper and its refusal. */
  _renderField(e) {
    const t = this.hass;
    if (t === void 0)
      return p``;
    const o = this._draft[e.key], s = Cn(e.key), i = this._errors[e.key], r = Zn(e.key, this._draft);
    return p`
      <div class="field">
        <ha-selector
          .hass=${t}
          .selector=${no(
      e,
      (l) => lt(`option.${l}`) ?? l
    )}
          .value=${o}
          .label=${Rn(e.key, u)}
          .helper=${s === void 0 ? "" : u(s)}
          .disabled=${this._readOnly || this._busy || r}
          @value-changed=${(l) => this._onFieldChanged(e, l)}
        ></ha-selector>
        ${i === void 0 ? f : p`<div class="error">
              ${L(`error.${i}`, "error.unknown")}
            </div>`}
      </div>
    `;
  }
  /** Record a change in the draft. Nothing is written before the save action. */
  _onFieldChanged(e, t) {
    t.stopPropagation();
    const o = io(e, t.detail.value);
    if (this._draft = { ...this._draft, [e.key]: o }, this._errors[e.key] !== void 0) {
      const s = { ...this._errors };
      delete s[e.key], this._errors = s;
    }
    this._notice = void 0, this.requestUpdate();
  }
  // -------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------
  /** The notice, when there is one. */
  _renderNotice() {
    const e = this._notice;
    return e === void 0 ? f : p`<div class="notice ${e.kind}">${e.text}</div>`;
  }
  /** The actions of the card: save, discard, and the reset on a thermostat. */
  _renderActions(e) {
    const t = !this._readOnly && this._dirty && !this._busy;
    return p`
      <div class="card-actions actions">
        ${this._isGeneral ? f : p`<button
              class="danger"
              ?disabled=${this._busy || e.entry_id === null}
              @click=${() => this._reset()}
            >
              ${u("config.reset")}
            </button>`}
        <span class="spacer"></span>
        <button
          ?disabled=${!this._dirty || this._busy}
          @click=${() => this._discard()}
        >
          ${u("config.discard")}
        </button>
        <button
          class="primary"
          ?disabled=${!t}
          @click=${() => this._save()}
        >
          ${this._busy ? u("config.saving") : u("config.save")}
        </button>
      </div>
      ${this._dirty ? p`<p>${u("config.dirty")}</p>` : f}
    `;
  }
  // -------------------------------------------------------------------
  // Commands
  // -------------------------------------------------------------------
  /** Read the effective values and reset the draft from them. */
  async _load() {
    const e = this.hass;
    if (e !== void 0) {
      this._loadError = void 0;
      try {
        const t = await $n(
          e,
          this._isGeneral ? void 0 : this.thermostatId
        );
        this._apply(t);
      } catch (t) {
        this._loadError = L(
          `error.${K(t) ?? ""}`,
          "error.unknown"
        ), this.requestUpdate();
      }
    }
  }
  /** Adopt a payload: the saved values become the new draft. */
  _apply(e) {
    this._payload = e, this._draft = { ...e.values }, this._errors = {}, this.requestUpdate();
  }
  /** Write the changed values, in one batch. */
  async _save() {
    const e = this.hass;
    if (e === void 0 || this._payload === void 0)
      return;
    const t = this._changes;
    if (Object.keys(t).length !== 0) {
      this._busy = !0, this._notice = void 0, this.requestUpdate();
      try {
        const o = await wn(
          e,
          this._isGeneral ? void 0 : this.thermostatId,
          t
        );
        o.saved ? (this._apply(o), this._notice = { kind: "success", text: u("config.saved") }) : (this._payload = o, this._errors = o.errors);
      } catch (o) {
        this._notice = {
          kind: "error",
          text: L(`error.${K(o) ?? ""}`, "error.unknown")
        };
      } finally {
        this._busy = !1, this.requestUpdate();
      }
    }
  }
  /** Drop the draft, without confirmation: nothing has been written yet. */
  _discard() {
    this._draft = { ...this._values }, this._errors = {}, this._notice = void 0, this.requestUpdate();
  }
  /** Switch between the global entry and a dedicated entry, at once. */
  async _toggleScope(e) {
    const t = this.hass;
    if (t === void 0)
      return;
    const o = e === "global" ? "dedicated" : "global";
    this._busy = !0, this._notice = void 0, this.requestUpdate();
    try {
      const s = await An(t, this.thermostatId, o);
      this._apply(s);
    } catch (s) {
      this._notice = {
        kind: "error",
        text: L(`error.${K(s) ?? ""}`, "error.unknown")
      };
    } finally {
      this._busy = !1, this.requestUpdate();
    }
  }
  /** Reset the regulation of the thermostat, and report why it was refused. */
  async _reset() {
    const e = this.hass;
    if (e === void 0)
      return;
    const t = be(e, this.thermostatId);
    if (t === void 0) {
      this._notice = { kind: "error", text: u("error.invalid_reset_target") }, this.requestUpdate();
      return;
    }
    this._busy = !0, this._notice = void 0, this.requestUpdate();
    try {
      await e.callService(Ze, oo, { entity_id: t }), this._notice = { kind: "success", text: u("config.reset.success") }, await this._load();
    } catch (o) {
      this._notice = {
        kind: "error",
        text: L(`error.${K(o) ?? ""}`, "error.unknown")
      };
    } finally {
      this._busy = !1, this.requestUpdate();
    }
  }
};
Y.properties = {
  ...k.properties,
  thermostatId: { attribute: !1, type: String }
}, Y.styles = _e`
    /* The section sits where a native configuration section sits: the same
       margin around it, and a card of the same width. The dashboard adds no
       frame around a plugin's contribution, so this element draws the padding
       that the native sections draw around theirs. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    /* The card uses the width of the page, up to a width that stays readable,
       as the card of a native section does. */
    ha-card {
      display: block;
      max-width: 1240px;
    }
    h2 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 16px 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    p {
      margin: 0 0 12px;
      color: var(--secondary-text-color);
    }
    .field {
      margin-bottom: 12px;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin-top: 4px;
    }
    .notice {
      border-radius: var(--ha-card-border-radius, 8px);
      padding: 8px 12px;
      margin: 12px 0;
      font-size: 0.875rem;
    }
    .notice.success {
      color: var(--success-color, var(--primary-color));
      border: 1px solid var(--success-color, var(--primary-color));
    }
    .notice.error {
      color: var(--error-color);
      border: 1px solid var(--error-color);
    }
    /* The frame is a ha-card, as in the native sections of the dashboard: the
       content and the actions use the same paddings. A version of Home Assistant
       without ha-card still renders the children, only without the frame. */
    .card-content {
      padding: 16px;
    }
    .card-actions {
      padding: 8px 16px 16px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      border-top: 1px solid var(--divider-color);
    }
    button {
      font: inherit;
      padding: 8px 16px;
      border-radius: var(--ha-card-border-radius, 8px);
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-color);
      cursor: pointer;
    }
    button.primary {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button.danger {
      color: var(--error-color);
      border-color: var(--error-color);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    a {
      color: var(--primary-color);
    }
  `;
let ce = Y;
function so(n, e) {
  return Array.isArray(n) && Array.isArray(e) ? n.length === e.length && n.every((t, o) => t === e[o]) : n === e;
}
function io(n, e) {
  if (dt(n.kind)) {
    if (typeof e == "number")
      return n.kind === "integer" ? Math.round(e) : e;
    if (typeof e == "string") {
      const t = e.trim();
      if (t === "")
        return;
      const o = Number(t);
      if (Number.isFinite(o))
        return n.kind === "integer" ? Math.round(o) : o;
    }
    return e;
  }
  return e;
}
function g() {
  return U.t("overview.none");
}
function ro(n, e, t = 2) {
  if (n === void 0 || !Number.isFinite(n))
    return g();
  try {
    return new Intl.NumberFormat(e.locale?.language ?? e.language, {
      maximumFractionDigits: t
    }).format(n);
  } catch {
    return String(n);
  }
}
function T(n, e, t, o = 2) {
  const s = ro(n, t, o);
  return s === g() ? s : `${s} ${e}`;
}
function de(n, e) {
  if (n === void 0)
    return g();
  const t = new Date(n);
  if (Number.isNaN(t.getTime()))
    return g();
  try {
    return new Intl.DateTimeFormat(e.locale?.language ?? e.language, {
      hour: "2-digit",
      minute: "2-digit",
      ...e.locale?.time_format === "12" ? { hour12: !0 } : {}
    }).format(t);
  } catch {
    return n;
  }
}
function Je(n) {
  return n === void 0 ? g() : U.t(n ? "common.yes" : "common.no");
}
function vt(n, e) {
  return n === void 0 ? g() : lt(`${e}.${n}`) ?? n;
}
const Z = class Z extends k {
  constructor() {
    super(), this.thermostatId = "";
  }
  render() {
    const e = this.hass;
    if (e === void 0 || this.thermostatId === "")
      return p``;
    const t = gt(e, this.thermostatId);
    return t === void 0 ? p`<p>${u("diagnostics.no_sensor")}</p>` : p`
      <h2>${u("contribution.diagnostics.title")}</h2>
      ${this._renderState(e, t)} ${this._renderGuardrails(e, t)}
    `;
  }
  /** What the regulation decided: its phase, its reason and its timing. */
  _renderState(e, t) {
    const o = A(t, ut), s = A(t, pt), i = A(t, ht), r = Ye(t, Mn), l = b(t, In), a = A(t, Ln), d = b(t, Dn) ?? b(t, Hn), c = Ye(t, jn), h = A(t, Fn);
    return p`
      <dl>
        ${this._entry(u("diagnostics.phase"), u(ft(o)))}
        ${this._entry(u("diagnostics.heating"), Je(r))}
        ${this._entry(
      u("diagnostics.on_percent"),
      l === void 0 ? g() : `${Math.round(l * 100)} %`
    )}
        ${this._entry(u("diagnostics.level"), a ?? g())}
        ${this._entry(
      u("diagnostics.elapsed"),
      d === void 0 ? g() : `${T(d, "min", e, 1)}`
    )}
        ${this._entry(u("diagnostics.reason"), vt(s, "reason"))}
        ${this._entry(u("diagnostics.next"), de(i, e))}
        ${this._entry(
      u("diagnostics.boost"),
      c === !0 ? `${u("common.yes")} — ${de(h, e)}` : Je(c)
    )}
      </dl>
    `;
  }
  /** The guard-rails the regulation applied, read from what it published. */
  _renderGuardrails(e, t) {
    const o = b(t, zn), s = b(t, qn), i = b(t, Gn), r = b(t, Kn), l = b(t, Bn), a = b(t, Vn);
    return p`
      <h3>${u("diagnostics.guardrails")}</h3>
      <dl>
        ${this._entry(
      u("diagnostics.hysteresis"),
      o === void 0 || s === void 0 ? g() : `${T(o, "°C", e, 2)} / ${T(
        s,
        "°C",
        e,
        2
      )}`
    )}
        ${this._entry(
      u("diagnostics.min_on_off"),
      i === void 0 || r === void 0 ? g() : `${T(i, "min", e, 0)} / ${T(
        r,
        "min",
        e,
        0
      )}`
    )}
        ${this._entry(u("diagnostics.cooldown"), T(l, "min", e, 0))}
        ${this._entry(
      u("diagnostics.safety"),
      T(a, "°C", e, 1)
    )}
      </dl>
    `;
  }
  /** One label-value pair, marked as missing when the value is. */
  _entry(e, t) {
    return p`
      <dt>${e}</dt>
      <dd class=${t === g() ? "missing" : f}>${t}</dd>
    `;
  }
};
Z.properties = {
  ...k.properties,
  thermostatId: { attribute: !1, type: String }
}, Z.styles = _e`
    /* The dashboard draws the card around a widget: this element only adds the
       padding of that card, so that the title of the widget sits at the same
       distance from the border as the title of a native one. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 4px 12px;
      margin: 0;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      text-align: right;
    }
    dd.missing {
      color: var(--secondary-text-color);
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 12px 0 4px;
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
  `;
let ue = Z;
const Ae = class Ae extends k {
  render() {
    const e = this.hass;
    if (e === void 0)
      return p``;
    const t = mt(e);
    return t.length === 0 ? p`` : p`
      <h2>${u("overview.title")}</h2>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th>${u("overview.column.thermostat")}</th>
              <th>${u("overview.column.phase")}</th>
              <th>${u("overview.column.reason")}</th>
              <th>${u("overview.column.next")}</th>
            </tr>
          </thead>
          <tbody>
            ${t.map((o) => ao(e, o))}
          </tbody>
        </table>
      </div>
    `;
  }
};
Ae.styles = _e`
    /* The dashboard draws the card around a widget: this element only adds the
       padding of that card, so that the title of the widget sits at the same
       distance from the border as the title of a native one. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    /* The table scrolls on a narrow screen rather than squeezing its rows. */
    .scroll {
      overflow-x: auto;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th,
    td {
      text-align: left;
      padding: 6px 8px;
      white-space: nowrap;
      border-bottom: 1px solid var(--divider-color);
    }
    th {
      font-weight: 500;
      color: var(--secondary-text-color);
      font-size: 0.875rem;
    }
    td.missing {
      color: var(--secondary-text-color);
    }
    tbody tr:last-child td {
      border-bottom: none;
    }
  `;
let he = Ae;
function ao(n, e) {
  const t = gt(n, e), o = A(t, ut), s = A(t, pt), i = A(t, ht);
  return p`
    <tr>
      <td>${le(n, e)}</td>
      <td>${u(ft(o))}</td>
      <td class=${s === void 0 ? "missing" : ""}>
        ${vt(s, "reason")}
      </td>
      <td class=${i === void 0 ? "missing" : ""}>
        ${de(i, n)}
      </td>
    </tr>
  `;
}
const D = "vtherm_pellet_stove";
function $e(n, e) {
  customElements.get(n) === void 0 && customElements.define(n, e);
}
$e("vtherm-pellet-config", ce);
$e("vtherm-pellet-overview", he);
$e("vtherm-pellet-diagnostics", ue);
Vt();
Ut({
  id: D,
  translations: U,
  contributions: {
    global_widget: [
      {
        id: `${D}.widget.overview`,
        component: "vtherm-pellet-overview",
        // Two columns read as "the whole row" on a dashboard of two columns,
        // while a one-column layout keeps the table usable instead of
        // squeezing it into a full-width block it does not need.
        size: { columns: 2 },
        placement: { last: !0 },
        // The widget answers "which stoves do I have": an installation without
        // one must not see an empty card, so it is hidden rather than drawn
        // empty.
        visible: ({ hass: n }) => mt(n).length > 0
      }
    ],
    thermostat_widget: [
      {
        id: `${D}.widget.diagnostics`,
        component: "vtherm-pellet-diagnostics",
        size: { columns: 1, rows: 2 },
        placement: { last: !0 },
        visible: ({ hass: n, thermostatId: e }) => ae(n, e)
      }
    ],
    thermostat_config: [
      {
        id: `${D}.tab.settings`,
        title: "contribution.card.title",
        icon: "mdi:stove",
        component: "vtherm-pellet-config",
        group: Ce.features,
        placement: { last: !0 },
        // The card owns its cycle: the dashboard's draft cannot save our
        // fields, so it must draw no save bar of its own.
        save_actions: "component",
        visible: ({ hass: n, thermostatId: e }) => ae(n, e)
      }
    ],
    general_config: [
      {
        id: `${D}.tab.global`,
        title: "contribution.card.title",
        icon: "mdi:stove",
        component: "vtherm-pellet-config",
        group: Ce.features,
        placement: { last: !0 },
        save_actions: "component"
      }
    ]
  }
});
