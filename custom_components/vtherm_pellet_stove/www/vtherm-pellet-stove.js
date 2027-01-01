const Me = ["top_tab", "tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], Lt = [1, 2, 3, "full"], Dt = [1, 2, 3];
class Ht extends Error {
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
const Ft = ["top_tab", "tab_page", "global_page", "general_config", "thermostat_config"], jt = ["tab_page", "global_page", "global_widget", "general_config", "thermostat_config", "thermostat_widget"], de = ["first", "last", "before", "after", "replace", "remove"], zt = ["order", "priority", "position", "weight"];
function T(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function S(n) {
  return typeof n == "string" && n.trim() !== "";
}
function b(n) {
  return typeof n == "string" ? JSON.stringify(n) : String(n);
}
function qt(n, e, t) {
  if (!T(n))
    return t.push({ path: e, message: "The placement must be an object with one form: first, last, before, after, replace or remove" }), !1;
  const i = Object.keys(n), s = i.filter((a) => !de.includes(a));
  for (const a of s)
    t.push({ path: `${e}.${a}`, message: `Unknown placement form '${a}', expected one of ${de.join(", ")}. A numeric order is not supported` });
  const o = i.filter((a) => de.includes(a));
  if (o.length !== 1)
    return t.push({ path: e, message: `A placement has exactly one form, found ${o.length === 0 ? "none" : o.join(" and ")}` }), !1;
  const r = o[0], c = n[r];
  return (r === "first" || r === "last") && c !== !0 ? (t.push({ path: `${e}.${r}`, message: `The value of '${r}' must be true, got ${b(c)}` }), !1) : r !== "first" && r !== "last" && !S(c) ? (t.push({ path: `${e}.${r}`, message: `The value of '${r}' must be the identifier of a contribution, got ${b(c)}` }), !1) : s.length === 0;
}
function Ie(n, e, t, i) {
  e in n && !S(n[e]) && i.push({ path: `${t}.${e}`, message: `'${e}' must be a non-empty string, got ${b(n[e])}` });
}
function ce(n, e, t, i, s) {
  S(n[e]) || i.push({ path: `${t}.${e}`, message: `'${e}' is required: ${s}` });
}
const ne = ["general_config", "thermostat_config"];
function Gt(n, e, t, i) {
  ne.includes(n) ? e !== "component" && e !== "dashboard" && i.push({ path: t, message: `'save_actions' must be "component" or "dashboard", got ${b(e)}` }) : i.push({ path: t, message: `'save_actions' is only accepted by the contributions of ${ne.join(" and ")}` });
}
function Ue(n, e, t, i, s) {
  ne.includes(n) ? s !== void 0 && i.push({ path: `${t}.${e}`, message: s }) : i.push({ path: `${t}.${e}`, message: `'${e}' is only accepted by the contributions of ${ne.join(" and ")}` });
}
const Le = ["global_widget", "thermostat_widget"], De = ["columns", "rows"];
function Kt(n, e, t, i) {
  if (!Le.includes(n)) {
    i.push({ path: t, message: `'size' is only accepted by the contributions of ${Le.join(" and ")}` });
    return;
  }
  if (!T(e)) {
    i.push({ path: t, message: `'size' must be an object with 'columns' and 'rows', got ${b(e)}` });
    return;
  }
  for (const s of Object.keys(e).filter((o) => !De.includes(o)))
    i.push({ path: `${t}.${s}`, message: `Unknown key '${s}' of 'size', expected ${De.join(" or ")}` });
  "columns" in e && !Lt.includes(e.columns) && i.push({ path: `${t}.columns`, message: `'columns' must be 1, 2, 3 or "full", got ${b(e.columns)}` }), "rows" in e && !Dt.includes(e.rows) && i.push({ path: `${t}.rows`, message: `'rows' must be 1, 2 or 3, got ${b(e.rows)}` });
}
function Bt(n, e, t, i, s) {
  if (!T(t)) {
    s.push({ path: i, message: "A contribution must be an object" });
    return;
  }
  const o = `${n}.`, r = t.id;
  S(r) ? (!r.startsWith(o) || r.length === o.length) && s.push({ path: `${i}.id`, message: `The identifier ${b(r)} must start with the identifier of the plugin and a dot, followed by a name (${o}<name>)` }) : s.push({ path: `${i}.id`, message: "'id' is required and must be a non-empty string" });
  for (const a of zt)
    a in t && s.push({ path: `${i}.${a}`, message: "A numeric order is not supported, declare the position with 'placement'" });
  let c = !1;
  return "placement" in t && (qt(t.placement, `${i}.placement`, s), c = T(t.placement) && "remove" in t.placement), "on_missing" in t && t.on_missing !== "last" && t.on_missing !== "skip" && s.push({ path: `${i}.on_missing`, message: `'on_missing' must be "last" or "skip", got ${b(t.on_missing)}` }), "visible" in t && typeof t.visible != "function" && s.push({ path: `${i}.visible`, message: "'visible' must be a function" }), c || (Ft.includes(e) && ce(t, "title", i, s, "the key of the title in the translation catalog of the plugin"), jt.includes(e) && ce(t, "component", i, s, "the tag name of the custom element"), e === "tab_page" && ce(t, "tab", i, s, "the identifier of the top tab where the entry is shown"), e === "top_tab" && "zone" in t && t.zone !== "start" && t.zone !== "end" && s.push({ path: `${i}.zone`, message: `'zone' must be "start" or "end", got ${b(t.zone)}` }), "save_actions" in t && Gt(e, t.save_actions, `${i}.save_actions`, s), "status" in t && Ue(e, "status", i, s, typeof t.status == "function" ? void 0 : "'status' must be a function"), "feature" in t && Ue(e, "feature", i, s, S(t.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in t && Kt(e, t.size, `${i}.size`, s), Ie(t, "icon", i, s), Ie(t, "group", i, s)), S(r) ? r : void 0;
}
function Vt(n) {
  const e = [];
  if (!T(n))
    return [{ path: "definition", message: "The definition must be an object with an 'id' and 'contributions'" }];
  const t = n.id;
  S(t) || e.push({ path: "id", message: "'id' is required and must be a non-empty string" });
  const i = n.translations;
  (!T(i) || !T(i.english)) && e.push({ path: "translations", message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog" });
  const s = n.contributions;
  if (!T(s))
    return e.push({ path: "contributions", message: "'contributions' is required and must be an object with the contributions by hook" }), e;
  for (const [o, r] of Object.entries(s)) {
    if (!Me.includes(o)) {
      e.push({ path: `contributions.${o}`, message: `Unknown hook '${o}', expected one of ${Me.join(", ")}` });
      continue;
    }
    if (!Array.isArray(r)) {
      e.push({ path: `contributions.${o}`, message: "The contributions of a hook must be a list" });
      continue;
    }
    const c = /* @__PURE__ */ new Map();
    r.forEach((a, h) => {
      const l = `contributions.${o}[${h}]`, u = Bt(S(t) ? t : "", o, a, l, e);
      if (u !== void 0) {
        const m = c.get(u);
        m !== void 0 ? e.push({ path: `${l}.id`, message: `The identifier ${b(u)} is already used by contributions.${o}[${m}]` }) : c.set(u, h);
      }
    });
  }
  return e;
}
function Wt(n) {
  const e = Vt(n);
  if (e.length > 0)
    throw new Ht(e);
}
class Yt extends Error {
  constructor() {
    super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
  }
}
const Zt = "VThermUiPluginRegistry";
function Jt() {
  const n = globalThis[Zt];
  if (n === void 0)
    throw new Yt();
  return n;
}
function Xt(n) {
  Wt(n), Jt().register(n);
}
function me(n) {
  return n.trim().toLowerCase().replace(/_/g, "-");
}
function He(n) {
  const e = me(n), t = e.split("-")[0] ?? e;
  return [...new Set([e, t, "en"].filter((i) => i !== ""))];
}
function Qt(n) {
  return typeof n == "function";
}
function en(n) {
  const e = Object.keys(n), t = n.default, i = Object.prototype.toString.call(n) === "[object Module]" && "default" in n, s = e.length === 1 && e[0] === "default" && typeof t == "object" && t !== null && typeof t.other != "string";
  return i || s ? t : n;
}
function tn(n, e, t) {
  const i = new Intl.PluralRules(e).select(t);
  return n[i] ?? n.other;
}
function nn(n, e = {}) {
  const t = /* @__PURE__ */ new Map([["en", n]]), i = /* @__PURE__ */ new Map();
  for (const [h, l] of Object.entries(e))
    Qt(l) ? i.set(me(h), l) : t.set(me(h), l);
  const s = [], o = /* @__PURE__ */ new Set();
  let r = "en";
  const c = (h) => {
    const l = `${h.code}|${h.language}|${h.key}|${h.detail ?? ""}`;
    o.has(l) || (o.add(l), s.push(h));
  }, a = (h, l, u = {}) => {
    const m = He(h);
    for (const g of m) {
      const y = t.get(g)?.[l];
      if (y === void 0)
        continue;
      g === "en" && m.some((_) => _ !== "en" && t.has(_)) && c({ code: "fallback", language: h, key: l });
      let w;
      if (typeof y == "string")
        w = y;
      else {
        const _ = u.count;
        typeof _ != "number" && c({ code: "missing_param", language: h, key: l, detail: "count" }), w = tn(y, g, typeof _ == "number" ? _ : Number.NaN);
      }
      return w.replace(/\{(\w+)\}/g, (_, R) => {
        const M = u[R];
        return M === void 0 ? (c({ code: "missing_param", language: h, key: l, detail: R }), _) : String(M);
      });
    }
    return c({ code: "missing_key", language: h, key: l }), l;
  };
  return {
    english: n,
    catalogs: e,
    t: (h, l) => a(r, h, l),
    get language() {
      return r;
    },
    async setLanguage(h) {
      r = h, await Promise.all(He(h).filter((l) => i.has(l) && !t.has(l)).map(async (l) => {
        try {
          const u = await i.get(l)();
          t.set(l, en(u));
        } catch (u) {
          i.delete(l), c({ code: "load_failed", language: l, key: "", detail: u instanceof Error ? u.message : String(u) });
        }
      }));
    },
    resolve: a,
    get warnings() {
      return s;
    }
  };
}
const Fe = {
  features: "core:features"
}, lt = "versatile_thermostat", je = Object.freeze({ deviceId: void 0, entities: Object.freeze([]), climate: void 0, byKey: Object.freeze({}) });
function sn(n, e) {
  const t = n.devices, i = n.entities;
  if (t === void 0 || i === void 0 || typeof e != "string" || e === "")
    return je;
  const s = Object.values(t).find((a) => (a.identifiers ?? []).some((h) => h[0] === lt && h[1] === e));
  if (s === void 0)
    return je;
  const o = [], r = {};
  let c;
  for (const a of Object.values(i)) {
    if (a.device_id !== s.id)
      continue;
    const h = a.entity_id.slice(0, Math.max(0, a.entity_id.indexOf("."))), l = typeof a.translation_key == "string" && a.translation_key !== "" ? a.translation_key : void 0;
    o.push({ entityId: a.entity_id, domain: h, translationKey: l, platform: a.platform }), l !== void 0 && !(l in r) && (r[l] = a.entity_id), h === "climate" && c === void 0 && (c = a.entity_id);
  }
  return { deviceId: s.id, entities: o, climate: c, byKey: r };
}
const on = ["sensor", "binary_sensor"];
function ze(n) {
  const e = n.domains ?? [], t = n.device_classes ?? [];
  if (t.length === 0)
    return e.length === 0 ? void 0 : [{ domain: [...e] }];
  const i = n.device_class_domains ?? on, s = e.length === 0 ? [...i] : e.filter((r) => i.includes(r)), o = e.filter((r) => !i.includes(r));
  return [
    ...s.length === 0 ? [] : [{ domain: s, device_class: [...t] }],
    ...o.length === 0 ? [] : [{ domain: o }]
  ];
}
function H(n, e) {
  return e === void 0 ? {} : { [n]: e };
}
function rn(n) {
  switch (n.type) {
    case "boolean":
      return { boolean: {} };
    case "number":
    case "integer":
      return {
        number: {
          ...H("min", n.min),
          ...H("max", n.max),
          step: n.step ?? (n.type === "integer" ? 1 : "any"),
          mode: "box",
          ...H("unit_of_measurement", n.unit)
        }
      };
    case "text":
      return { text: n.multiline === !0 ? { multiline: !0 } : {} };
    case "text_list":
      return { text: { multiple: !0 } };
    case "entity":
      return { entity: { ...H("filter", ze(n)) } };
    case "entity_list":
      return { entity: { multiple: !0, reorder: n.reorder ?? !0, ...H("filter", ze(n)) } };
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
const dt = [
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
], an = /* @__PURE__ */ new Set(["ha-progress-button"]), ct = () => dt.filter((n) => !an.has(n)), qe = ["ha-spinner", "ha-circular-progress"], ln = ["home-assistant", "home-assistant-main", "partial-panel-resolver"];
let Ge;
function he(n = customElements) {
  const e = [...dt, ...qe], t = Object.fromEntries(e.map((i) => [i, n.get(i) !== void 0]));
  return { loaded: t["ha-selector"], defined: t, spinner: qe.find((i) => t[i]) };
}
const dn = (n) => ct().every((e) => n.defined[e]) && n.spinner !== void 0, Ke = (n) => new Promise((e) => setTimeout(e, n));
async function cn(n) {
  try {
    const e = document.createElement("partial-panel-resolver");
    if (typeof e.getRoutes != "function")
      return;
    await e.getRoutes([{ component_name: "config", url_path: "a" }]).routes?.a?.load?.(), await n.whenDefined("ha-panel-config"), await document.createElement("ha-panel-config").routerOptions?.routes?.automation?.load?.();
  } catch {
  }
}
async function hn(n, e) {
  const t = he(n);
  if (dn(t) || !ln.some((o) => n.get(o) !== void 0))
    return t;
  const i = ct().filter((o) => !t.defined[o]), s = Promise.all(i.map((o) => n.whenDefined(o)));
  return await Promise.race([s, Ke(e)]), he(n).loaded || (await cn(n), await Promise.race([n.whenDefined("ha-selector"), Ke(e / 2)])), he(n);
}
function un(n = {}) {
  return Ge ??= hn(n.registry ?? customElements, n.timeout ?? 1e4), Ge;
}
const te = globalThis, xe = te.ShadowRoot && (te.ShadyCSS === void 0 || te.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ae = /* @__PURE__ */ Symbol(), Be = /* @__PURE__ */ new WeakMap();
let ht = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== Ae) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (xe && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Be.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Be.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const fn = (n) => new ht(typeof n == "string" ? n : n + "", void 0, Ae), Ee = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, s, o) => i + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + n[o + 1], n[0]);
  return new ht(t, n, Ae);
}, pn = (n, e) => {
  if (xe) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = te.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, n.appendChild(i);
  }
}, Ve = xe ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return fn(t);
})(n) : n;
const { is: mn, defineProperty: _n, getOwnPropertyDescriptor: gn, getOwnPropertyNames: vn, getOwnPropertySymbols: yn, getPrototypeOf: $n } = Object, re = globalThis, We = re.trustedTypes, bn = We ? We.emptyScript : "", wn = re.reactiveElementPolyfillSupport, K = (n, e) => n, _e = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? bn : null;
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
} }, ut = (n, e) => !mn(n, e), Ye = { attribute: !0, type: String, converter: _e, reflect: !1, useDefault: !1, hasChanged: ut };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), re.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let I = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Ye) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && _n(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: o } = gn(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const c = s?.call(this);
      o?.call(this, r), this.requestUpdate(e, c, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Ye;
  }
  static _$Ei() {
    if (this.hasOwnProperty(K("elementProperties"))) return;
    const e = $n(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(K("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(K("properties"))) {
      const t = this.properties, i = [...vn(t), ...yn(t)];
      for (const s of i) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, s] of t) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const s = this._$Eu(t, i);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) t.unshift(Ve(s));
    } else e !== void 0 && t.push(Ve(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return pn(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const o = (i.converter?.toAttribute !== void 0 ? i.converter : _e).toAttribute(t, i.type);
      this._$Em = e, o == null ? this.removeAttribute(s) : this.setAttribute(s, o), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const o = i.getPropertyOptions(s), r = typeof o.converter == "function" ? { fromAttribute: o.converter } : o.converter?.fromAttribute !== void 0 ? o.converter : _e;
      this._$Em = s;
      const c = r.fromAttribute(t, o.type);
      this[s] = c ?? this._$Ej?.get(s) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, o) {
    if (e !== void 0) {
      const r = this.constructor;
      if (s === !1 && (o = this[e]), i ??= r.getPropertyOptions(e), !((i.hasChanged ?? ut)(o, t) || i.useDefault && i.reflect && o === this._$Ej?.get(e) && !this.hasAttribute(r._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: o }, r) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), o !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        for (const [s, o] of this._$Ep) this[s] = o;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [s, o] of i) {
        const { wrapped: r } = o, c = this[s];
        r !== !0 || this._$AL.has(s) || c === void 0 || this.C(s, void 0, o, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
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
I.elementStyles = [], I.shadowRootOptions = { mode: "open" }, I[K("elementProperties")] = /* @__PURE__ */ new Map(), I[K("finalized")] = /* @__PURE__ */ new Map(), wn?.({ ReactiveElement: I }), (re.reactiveElementVersions ??= []).push("2.1.2");
const Te = globalThis, Ze = (n) => n, ie = Te.trustedTypes, Je = ie ? ie.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, ft = "$lit$", A = `lit$${Math.random().toFixed(9).slice(2)}$`, pt = "?" + A, xn = `<${pt}>`, C = document, V = () => C.createComment(""), W = (n) => n === null || typeof n != "object" && typeof n != "function", Se = Array.isArray, An = (n) => Se(n) || typeof n?.[Symbol.iterator] == "function", ue = `[ 	
\f\r]`, F = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Xe = /-->/g, Qe = />/g, O = RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), et = /'/g, tt = /"/g, mt = /^(?:script|style|textarea|title)$/i, _t = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), f = _t(1), J = _t(2), U = /* @__PURE__ */ Symbol.for("lit-noChange"), p = /* @__PURE__ */ Symbol.for("lit-nothing"), nt = /* @__PURE__ */ new WeakMap(), N = C.createTreeWalker(C, 129);
function gt(n, e) {
  if (!Se(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Je !== void 0 ? Je.createHTML(e) : e;
}
const En = (n, e) => {
  const t = n.length - 1, i = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = F;
  for (let c = 0; c < t; c++) {
    const a = n[c];
    let h, l, u = -1, m = 0;
    for (; m < a.length && (r.lastIndex = m, l = r.exec(a), l !== null); ) m = r.lastIndex, r === F ? l[1] === "!--" ? r = Xe : l[1] !== void 0 ? r = Qe : l[2] !== void 0 ? (mt.test(l[2]) && (s = RegExp("</" + l[2], "g")), r = O) : l[3] !== void 0 && (r = O) : r === O ? l[0] === ">" ? (r = s ?? F, u = -1) : l[1] === void 0 ? u = -2 : (u = r.lastIndex - l[2].length, h = l[1], r = l[3] === void 0 ? O : l[3] === '"' ? tt : et) : r === tt || r === et ? r = O : r === Xe || r === Qe ? r = F : (r = O, s = void 0);
    const g = r === O && n[c + 1].startsWith("/>") ? " " : "";
    o += r === F ? a + xn : u >= 0 ? (i.push(h), a.slice(0, u) + ft + a.slice(u) + A + g) : a + A + (u === -2 ? c : g);
  }
  return [gt(n, o + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class Y {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const c = e.length - 1, a = this.parts, [h, l] = En(e, t);
    if (this.el = Y.createElement(h, i), N.currentNode = this.el.content, t === 2 || t === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (s = N.nextNode()) !== null && a.length < c; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const u of s.getAttributeNames()) if (u.endsWith(ft)) {
          const m = l[r++], g = s.getAttribute(u).split(A), y = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: o, name: y[2], strings: g, ctor: y[1] === "." ? Sn : y[1] === "?" ? On : y[1] === "@" ? kn : ae }), s.removeAttribute(u);
        } else u.startsWith(A) && (a.push({ type: 6, index: o }), s.removeAttribute(u));
        if (mt.test(s.tagName)) {
          const u = s.textContent.split(A), m = u.length - 1;
          if (m > 0) {
            s.textContent = ie ? ie.emptyScript : "";
            for (let g = 0; g < m; g++) s.append(u[g], V()), N.nextNode(), a.push({ type: 2, index: ++o });
            s.append(u[m], V());
          }
        }
      } else if (s.nodeType === 8) if (s.data === pt) a.push({ type: 2, index: o });
      else {
        let u = -1;
        for (; (u = s.data.indexOf(A, u + 1)) !== -1; ) a.push({ type: 7, index: o }), u += A.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const i = C.createElement("template");
    return i.innerHTML = e, i;
  }
}
function L(n, e, t = n, i) {
  if (e === U) return e;
  let s = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const o = W(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== o && (s?._$AO?.(!1), o === void 0 ? s = void 0 : (s = new o(n), s._$AT(n, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = s : t._$Cl = s), s !== void 0 && (e = L(n, s._$AS(n, e.values), s, i)), e;
}
class Tn {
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
    const { el: { content: t }, parts: i } = this._$AD, s = (e?.creationScope ?? C).importNode(t, !0);
    N.currentNode = s;
    let o = N.nextNode(), r = 0, c = 0, a = i[0];
    for (; a !== void 0; ) {
      if (r === a.index) {
        let h;
        a.type === 2 ? h = new Z(o, o.nextSibling, this, e) : a.type === 1 ? h = new a.ctor(o, a.name, a.strings, this, e) : a.type === 6 && (h = new Nn(o, this, e)), this._$AV.push(h), a = i[++c];
      }
      r !== a?.index && (o = N.nextNode(), r++);
    }
    return N.currentNode = C, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class Z {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = p, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    e = L(this, e, t), W(e) ? e === p || e == null || e === "" ? (this._$AH !== p && this._$AR(), this._$AH = p) : e !== this._$AH && e !== U && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : An(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== p && W(this._$AH) ? this._$AA.nextSibling.data = e : this.T(C.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = Y.createElement(gt(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === s) this._$AH.p(t);
    else {
      const o = new Tn(s, this), r = o.u(this.options);
      o.p(t), this.T(r), this._$AH = o;
    }
  }
  _$AC(e) {
    let t = nt.get(e.strings);
    return t === void 0 && nt.set(e.strings, t = new Y(e)), t;
  }
  k(e) {
    Se(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const o of e) s === t.length ? t.push(i = new Z(this.O(V()), this.O(V()), this, this.options)) : i = t[s], i._$AI(o), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = Ze(e).nextSibling;
      Ze(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class ae {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, o) {
    this.type = 1, this._$AH = p, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = p;
  }
  _$AI(e, t = this, i, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) e = L(this, e, t, 0), r = !W(e) || e !== this._$AH && e !== U, r && (this._$AH = e);
    else {
      const c = e;
      let a, h;
      for (e = o[0], a = 0; a < o.length - 1; a++) h = L(this, c[i + a], t, a), h === U && (h = this._$AH[a]), r ||= !W(h) || h !== this._$AH[a], h === p ? e = p : e !== p && (e += (h ?? "") + o[a + 1]), this._$AH[a] = h;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === p ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Sn extends ae {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === p ? void 0 : e;
  }
}
class On extends ae {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== p);
  }
}
class kn extends ae {
  constructor(e, t, i, s, o) {
    super(e, t, i, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = L(this, e, t, 0) ?? p) === U) return;
    const i = this._$AH, s = e === p && i !== p || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, o = e !== p && (i === p || s);
    s && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Nn {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    L(this, e);
  }
}
const Cn = Te.litHtmlPolyfillSupport;
Cn?.(Y, Z), (Te.litHtmlVersions ??= []).push("3.3.3");
const Pn = (n, e, t) => {
  const i = t?.renderBefore ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const o = t?.renderBefore ?? null;
    i._$litPart$ = s = new Z(e.insertBefore(V(), o), o, void 0, t ?? {});
  }
  return s._$AI(n), s;
};
const Oe = globalThis;
class B extends I {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Pn(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return U;
  }
}
B._$litElement$ = !0, B.finalized = !0, Oe.litElementHydrateSupport?.({ LitElement: B });
const Rn = Oe.litElementPolyfillSupport;
Rn?.({ LitElement: B });
(Oe.litElementVersions ??= []).push("4.2.2");
const vt = {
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
  "config.advanced": "Advanced settings ({count})",
  // -- Groups of fields ---------------------------------------------------
  "group.hysteresis": "Hysteresis",
  "group.guardrails": "Pellet guard-rails",
  "group.power": "Power level control",
  "group.advanced": "Advanced settings",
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
  "field.power_min_level_interval_min": "Minimum interval between power changes",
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
  "field.power_default_level_index.helper": "The level used when the room temperature is unavailable.",
  "field.power_min_level_interval_min.helper": "Minimum minutes between power commands. Zero disables the delay; a setpoint change releases it.",
  "field.power_boost_enabled.helper": "Ask for the highest level for a while after the target rises.",
  "field.power_boost_duration_min.helper": "How long the boost lasts before returning to the usual level.",
  // -- Option labels ------------------------------------------------------
  "option.fan_mode": "Fan mode",
  "option.preset_mode": "Preset mode",
  // -- Diagram of the cycle ----------------------------------------------
  "diagram.title": "Hysteresis and minimum cycle durations",
  "diagram.target": "Target",
  "diagram.on_threshold": "Start threshold",
  "diagram.off_threshold": "Stop threshold",
  "diagram.axis_temperature": "Temperature relative to target",
  "diagram.axis_time": "Time (min)",
  "diagram.minimum_durations": "Minimum durations",
  "diagram.minimum_burn": "Minimum burn",
  "diagram.minimum_off": "Minimum off",
  "diagram.cooldown": "Cooldown",
  "diagram.note": "Schematic only: the thresholds act on measured temperature; this is not a temperature forecast.",
  "diagram.none": "The thresholds and minimum durations are not all available yet.",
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
}, Mn = {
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
  "config.advanced": "Paramètres avancés ({count})",
  "group.hysteresis": "Hystérésis",
  "group.guardrails": "Garde-fous du poêle",
  "group.power": "Pilotage du niveau de puissance",
  "group.advanced": "Paramètres avancés",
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
  "field.power_min_level_interval_min": "Délai minimal entre changements de puissance",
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
  "field.power_default_level_index.helper": "Le niveau utilisé lorsque la température ambiante est indisponible.",
  "field.power_min_level_interval_min.helper": "Délai minimal en minutes entre commandes de puissance. Zéro désactive le délai ; un changement de consigne le libère.",
  "field.power_boost_enabled.helper": "Demander le niveau le plus haut pendant un moment après une hausse de consigne.",
  "field.power_boost_duration_min.helper": "Combien de temps dure le boost avant le retour au niveau habituel.",
  "option.fan_mode": "Mode ventilateur",
  "option.preset_mode": "Mode préréglage",
  // -- Graphique du cycle -------------------------------------------------
  "diagram.title": "Hystérésis et durées minimales du cycle",
  "diagram.target": "Consigne",
  "diagram.on_threshold": "Seuil de démarrage",
  "diagram.off_threshold": "Seuil d'arrêt",
  "diagram.axis_temperature": "Température par rapport à la consigne",
  "diagram.axis_time": "Temps (min)",
  "diagram.minimum_durations": "Durées minimales",
  "diagram.minimum_burn": "Combustion minimale",
  "diagram.minimum_off": "Arrêt minimal",
  "diagram.cooldown": "Refroidissement",
  "diagram.note": "Schéma indicatif : les seuils s'appliquent à la température mesurée ; ce n'est pas une prévision thermique.",
  "diagram.none": "Les seuils et les durées minimales ne sont pas tous disponibles.",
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
}, D = nn(vt, { fr: Mn }), d = D.t;
function le(n) {
  return n in vt;
}
function j(n, e) {
  return le(n) ? d(n) : d(e);
}
function yt(n) {
  return le(n) ? d(n) : void 0;
}
const Pe = class Pe extends B {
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
    e === void 0 || e === D.language || D.setLanguage(e).then(() => {
      this.requestUpdate();
    });
  }
};
Pe.properties = {
  hass: { attribute: !1 },
  narrow: { attribute: !1, type: Boolean }
};
let P = Pe;
const In = "vtherm_pellet_stove/config/get", Un = "vtherm_pellet_stove/config/save", Ln = "vtherm_pellet_stove/config/scope";
async function Dn(n, e) {
  return n.callWS({
    type: In,
    temperature_unit: "system",
    thermostat: e ?? null
  });
}
async function Dn(n, { thermostat: e, temperature_unit: t = "°C" }, s) {
  return n.callWS({
    type: Un,
    temperature_unit: t,
    thermostat: e,
    values: s
  });
}
async function Fn(n, e, t) {
  return n.callWS({
    type: Ln,
    temperature_unit: "system",
    thermostat: e,
    scope: t
  });
}
function X(n) {
  if (typeof n != "object" || n === null)
    return;
  const e = n, t = e.code;
  if (typeof t == "string" && t !== "")
    return t;
  const i = e.data;
  if (typeof i == "object" && i !== null) {
    const s = i.code;
    if (typeof s == "string" && s !== "")
      return s;
  }
}
const jn = "group.more", $t = [
  {
    title: "group.hysteresis",
    keys: ["hysteresis_on", "hysteresis_off"]
  },
  {
    title: "group.guardrails",
    keys: [
      "min_on_duration_min",
      "min_off_duration_min",
      "cooldown_duration_min"
    ]
  },
  {
    title: "group.power",
    keys: [
      "power_control_enabled",
      "power_control_attribute",
      "power_levels",
      "power_default_level_index",
      "power_min_level_interval_min",
      "power_boost_enabled",
      "power_boost_duration_min"
    ]
  },
  {
    title: "group.advanced",
    keys: ["min_on_percent", "max_on_percent", "safety_room_temp"],
    advanced: !0
  }
], zn = $t.flatMap(
  (n) => n.keys
), bt = "power_control_enabled", wt = "power_boost_enabled", xt = [
  "power_control_attribute",
  "power_levels",
  "power_default_level_index",
  "power_min_level_interval_min",
  "power_boost_enabled",
  "power_boost_duration_min"
], At = [
  "power_boost_duration_min"
];
function qn(n) {
  const e = new Set(n), t = [];
  for (const s of $t) {
    const o = s.keys.filter((r) => e.has(r));
    o.length > 0 && t.push({ ...s, keys: o });
  }
  const i = n.filter((s) => !zn.includes(s));
  return i.length > 0 && t.push({ title: jn, keys: i }), t;
}
function Gn(n) {
  return `field.${n}`;
}
function Kn(n) {
  const e = `field.${n}.helper`;
  return le(e) ? e : void 0;
}
function Bn(n, e) {
  const t = Gn(n);
  return le(t) ? e(t) : n;
}
function Et(n) {
  return n === "number" || n === "integer";
}
const Vn = "pellet_debug", Tt = "phase", Wn = "is_heating", Yn = "on_percent", Zn = "current_level", Jn = "elapsed_on_min", Xn = "elapsed_off_min", St = "next_action_allowed_at", Ot = "last_reason", Qn = "boost_active", ei = "boost_until", ti = "hysteresis_on", ni = "hysteresis_off", ii = "min_on_duration_min", si = "min_off_duration_min", oi = "cooldown_duration_min", ri = "safety_room_temp", ai = ["off", "igniting", "burning", "cooldown"];
function li(n) {
  return n !== void 0 && ai.includes(n);
}
function kt(n) {
  return li(n) ? `phase.${n}` : "phase.unknown";
}
function di(n, e) {
  return At.includes(n) && e[wt] === !1 ? !0 : xt.includes(n) ? e[bt] === !1 : !1;
}
function ci(n, e) {
  return xt.includes(n) && n !== "power_min_level_interval_min" && e[bt] === !1;
}
const hi = "pellet_regulation";
function ke(n, e) {
  try {
    return sn(n, e);
  } catch {
    return { deviceId: void 0, entities: [], climate: void 0, byKey: {} };
  }
}
function Ne(n, e) {
  return ke(n, e).climate;
}
function Nt(n, e) {
  return ke(n, e).byKey[Vn];
}
function ui(n, e) {
  const t = Ne(n, e);
  if (t === void 0)
    return;
  const s = n.states[t]?.attributes?.configuration;
  if (typeof s != "object" || s === null)
    return;
  const o = s.proportional_function;
  return typeof o == "string" ? o : void 0;
}
function ge(n, e) {
  return e === "" ? !1 : Nt(n, e) !== void 0 ? !0 : ui(n, e) === hi;
}
function Ct(n) {
  const e = n.devices;
  if (e === void 0)
    return [];
  const t = [];
  for (const i of Object.values(e))
    for (const s of i.identifiers ?? []) {
      if (s[0] !== lt)
        continue;
      const o = s[1];
      ge(n, o) && !t.includes(o) && t.push(o);
      break;
    }
  return t.sort((i, s) => {
    const o = ve(n, i), r = ve(n, s);
    return o.localeCompare(r, n.language);
  });
}
function ve(n, e) {
  const t = ke(n, e).deviceId, i = t === void 0 ? void 0 : n.devices?.[t]?.name;
  if (typeof i == "string" && i !== "")
    return i;
  const s = Ne(n, e), o = s === void 0 ? void 0 : n.states[s]?.attributes.friendly_name;
  return typeof o == "string" && o !== "" ? o : e;
}
function Pt(n, e) {
  const t = Nt(n, e);
  if (t !== void 0)
    return n.states[t]?.attributes;
}
function fi(n) {
  if (n === void 0)
    return !1;
  const e = n.trim();
  return e !== "" && Number.isFinite(Number(e));
}
function x(n, e) {
  const t = n?.[e];
  if (typeof t == "number" && Number.isFinite(t))
    return t;
  if (typeof t == "string" && fi(t))
    return Number(t);
}
function it(n, e) {
  const t = n?.[e];
  return typeof t == "boolean" ? t : void 0;
}
function E(n, e) {
  const t = n?.[e];
  if (typeof t == "string" && t !== "")
    return t;
}
const st = 560, ot = 226, v = 58, pi = 18, z = 18, Q = 126, mi = 166, fe = 176, pe = 12;
function _i(n) {
  const e = q(n.hysteresis_on), t = q(n.hysteresis_off), i = q(n.min_on_duration_min), s = q(n.min_off_duration_min), o = q(n.cooldown_duration_min);
  if (!(e === void 0 || t === void 0 || i === void 0 || s === void 0 || o === void 0))
    return {
      hysteresis_on: e,
      hysteresis_off: t,
      min_on_duration_min: i,
      min_off_duration_min: s,
      cooldown_duration_min: o
    };
}
function gi(n) {
  return n.hysteresis_on >= 0 && n.hysteresis_off >= 0 && n.min_on_duration_min >= 0 && n.min_off_duration_min >= 0 && n.cooldown_duration_min >= 0;
}
function vi(n) {
  return [
    {
      id: "burning",
      label: d("diagram.minimum_burn"),
      minutes: n.min_on_duration_min
    },
    {
      id: "off",
      label: d("diagram.minimum_off"),
      minutes: n.min_off_duration_min
    },
    {
      id: "cooldown",
      label: d("diagram.cooldown"),
      minutes: n.cooldown_duration_min
    }
  ];
}
function yi(n, e) {
  const t = st - v - pi, i = vi(n), s = i.reduce((_, R) => _ + R.minutes, 0), o = Math.max(s, 1), r = Math.max((n.hysteresis_on + n.hysteresis_off) * 0.2, 0.2), c = -n.hysteresis_on - r, a = n.hysteresis_off + r, h = Math.max(a - c, 0.1), l = z + Q, u = (_) => v + _ / o * t, m = (_) => z + (a - _) / h * Q, g = m(-n.hysteresis_on), y = m(0), w = m(n.hysteresis_off);
  return f`
    <svg
      class="cycle"
      viewBox="0 0 ${st} ${ot}"
      role="img"
      aria-label=${d("diagram.title")}
    >
      ${J`
        <line class="axis" x1=${v} x2=${v} y1=${z} y2=${l} />
        <line class="axis" x1=${v} x2=${v + t} y1=${l} y2=${l} />
        <rect class="band" x=${v} y=${w} width=${t} height=${g - w} />
        <line
          class="threshold stop"
          x1=${v} x2=${v + t}
          y1=${w} y2=${w}
        />
        <line
          class="threshold target"
          x1=${v} x2=${v + t}
          y1=${y} y2=${y}
        />
        <line
          class="threshold start"
          x1=${v} x2=${v + t}
          y1=${g} y2=${g}
        />
        <text class="label" x=${v - 7} y=${w + 3} text-anchor="end">
          ${ee(n.hysteresis_off, e, !0)}
        </text>
        <text class="label" x=${v - 7} y=${y + 3} text-anchor="end">
          0
        </text>
        <text class="label" x=${v - 7} y=${g + 3} text-anchor="end">
          ${ee(n.hysteresis_on, e, !1)}
        </text>
      `}
      <text
        class="label axis-label"
        x="12"
        y=${z + Q / 2}
        text-anchor="middle"
        transform="rotate(-90 12 ${z + Q / 2})"
      >${d("diagram.axis_temperature")}</text>
      ${J`
        <text class="label" x=${v + 4} y=${mi}>
          ${d("diagram.minimum_durations")}
        </text>
      `}
      ${i.map((_, R) => {
    const M = i.slice(0, R).reduce((It, Ut) => It + Ut.minutes, 0), Mt = u(M + _.minutes) - u(M);
    return J`
          <rect
            class="phase ${_.id}"
            x=${u(M)} y=${fe}
            width=${Mt} height=${pe}
          />
        `;
  })}
      ${J`
        <text class="label" x=${v} y=${fe + pe + 14}>
          0
        </text>
        <text class="label" x=${v + t} y=${fe + pe + 14} text-anchor="end">
          ${s} min
        </text>
        <text class="label" x=${v + t / 2} y=${ot - 3} text-anchor="middle">
          ${d("diagram.axis_time")}
        </text>
      `}
    </svg>
    <div class="diagram-legend">
      <span><i class="swatch start"></i>${d("diagram.on_threshold")}: ${ee(n.hysteresis_on, e, !1)}</span>
      <span><i class="swatch stop"></i>${d("diagram.off_threshold")}: ${ee(n.hysteresis_off, e, !0)}</span>
      ${i.map(
    (_) => f`<span><i class="swatch ${_.id}"></i>${_.label}: ${_.minutes} min</span>`
  )}
    </div>
    <p class="diagram-note">${d("diagram.note")}</p>
  `;
}
function $i() {
  return f`<p class="diagram-note">${d("diagram.none")}</p>`;
}
function ee(n, e, t) {
  const s = Math.round(Math.abs(n) * 1e3) / 1e3;
  return `${t ? "+" : "−"}${s} ${e}`;
}
function q(n) {
  if (typeof n == "number")
    return Number.isFinite(n) ? n : void 0;
  if (typeof n == "string" && n.trim() !== "") {
    const e = Number(n);
    return Number.isFinite(e) ? e : void 0;
  }
}
function bi(n, e) {
  if (Et(n.kind))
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
      return { type: "select", key: n.key, options: wi(n, e) };
    case "text":
      return { type: "text", key: n.key };
    default:
      return { type: "text", key: n.key };
  }
}
function wi(n, e) {
  return (n.options ?? []).map((t) => ({ value: t, label: e(t) }));
}
function xi(n, e) {
  return rn(bi(n, e));
}
const rt = "vtherm_pellet_stove", Ai = "reset", se = class se extends P {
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
    for (const [t, i] of Object.entries(this._draft))
      Ei(i, this._values[t]) || (e[t] = i);
    return e;
  }
  /** Whether the draft holds unsaved changes. */
  get _dirty() {
    return Object.keys(this._changes).length > 0;
  }
  render() {
    return this.hass === void 0 ? f`` : this._loadError !== void 0 ? f`<ha-card>
        <div class="card-content"><p class="error">${this._loadError}</p></div>
      </ha-card>` : this._payload === void 0 ? f`` : f`
      <ha-card>
        <div class="card-content">
          <h2>${d("config.title")}</h2>
          ${this._renderScope(this._payload)} ${this._renderNotice()}
          ${this._renderFields(this._payload)}
          ${this._renderCycleDiagram(this._payload)}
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
    const t = e.scope === "global", i = d("config.scope"), s = d(
      t ? "config.scope.global" : "config.scope.dedicated"
    ), o = this._isGeneral ? p : f`
          <button
            ?disabled=${this._busy}
            @click=${() => this._toggleScope(e.scope)}
          >
            ${this._busy ? d("config.scope.pending") : d(t ? "config.scope.enable" : "config.scope.disable")}
          </button>
        `;
    return f`
      <h3>${i}</h3>
      <p>${s}</p>
      ${t && !this._isGeneral ? f`<p>
            <a href="/config/integrations/integration/${rt}"
              >${d("config.scope.open_global")}</a
            >
          </p>` : p}
      <p>${d("config.scope.immediate")}</p>
      <div class="actions">${o}</div>
    `;
  }
  // -------------------------------------------------------------------
  // Fields
  // -------------------------------------------------------------------
  /** Draw the fields, grouped, in the order the integration sent them. */
  _renderFields(e) {
    const t = new Map(
      e.fields.map((r) => [r.key, r])
    ), i = e.fields.map((r) => r.key), s = qn(i), o = (r) => {
      const c = r.keys.filter(
        (u) => !ci(u, this._draft)
      ), a = r.title === "group.power" ? c.filter(
        (u) => u === wt || At.includes(u)
      ) : [], h = c.filter(
        (u) => !a.includes(u)
      ), l = (u) => u.map((m) => {
        const g = t.get(m);
        return g === void 0 ? p : this._renderField(g);
      });
      return f`
        <div class="fields">
          ${l(h)}
          ${a.length === 0 ? p : f`<div class="fields power-boost-fields">
                ${l(a)}
              </div>`}
        </div>
      `;
    };
    return f`
      ${s.map(
      (r) => r.advanced ? f`<details class="advanced">
                <summary>${d("config.advanced", { count: r.keys.length })}</summary>
                ${o(r)}
              </details>` : f`<h3>${d(r.title)}</h3>${o(r)}`
    )}
    `;
  }
  /** Draw the cycle diagram from the current draft. */
  _renderCycleDiagram(e) {
    const t = _i(this._draft), i = e.fields.find((s) => s.key === "hysteresis_on")?.unit ?? "°C";
    return f`
      <h3>${d("diagram.title")}</h3>
      <div class="diagram">
        ${t === void 0 || !gi(t) ? $i() : yi(t, i)}
      </div>
    `;
  }
  /** Draw one field with its selector, its helper and its refusal. */
  _renderField(e) {
    const t = this.hass;
    if (t === void 0)
      return f``;
    const i = this._draft[e.key], s = Kn(e.key), o = this._errors[e.key], r = di(e.key, this._draft);
    return f`
      <div class="field">
        <ha-selector
          .hass=${t}
          .selector=${xi(
      e,
      (c) => yt(`option.${c}`) ?? c
    )}
          .value=${i}
          .label=${Bn(e.key, d)}
          .helper=${s === void 0 ? "" : d(s)}
          .disabled=${this._readOnly || this._busy || r}
          @value-changed=${(c) => this._onFieldChanged(e, c)}
        ></ha-selector>
        ${o === void 0 ? p : f`<div class="error">
              ${j(`error.${o}`, "error.unknown")}
            </div>`}
      </div>
    `;
  }
  /** Record a change in the draft. Nothing is written before the save action. */
  _onFieldChanged(e, t) {
    t.stopPropagation();
    const i = Ti(e, t.detail.value);
    if (this._draft = { ...this._draft, [e.key]: i }, this._errors[e.key] !== void 0) {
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
    return e === void 0 ? p : f`<div class="notice ${e.kind}">${e.text}</div>`;
  }
  /** The actions of the card: save, discard, and the reset on a thermostat. */
  _renderActions(e) {
    const t = !this._readOnly && this._dirty && !this._busy;
    return f`
      <div class="card-actions actions">
        ${this._isGeneral ? p : f`<button
              class="danger"
              ?disabled=${this._busy || e.entry_id === null}
              @click=${() => this._reset()}
            >
              ${d("config.reset")}
            </button>`}
        <button
          ?disabled=${!this._dirty || this._busy}
          @click=${() => this._discard()}
        >
          ${d("config.discard")}
        </button>
        <button
          class="primary"
          ?disabled=${!t}
          @click=${() => this._save()}
        >
          ${this._busy ? d("config.saving") : d("config.save")}
        </button>
      </div>
      ${this._dirty ? f`<p>${d("config.dirty")}</p>` : p}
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
        const t = await Dn(
          e,
          this._isGeneral ? void 0 : this.thermostatId
        );
        this._apply(t);
      } catch (t) {
        this._loadError = j(
          `error.${X(t) ?? ""}`,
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
        const i = await Hn(
          e,
          this._payload,
          t
        );
        i.saved ? (this._apply(i), this._notice = { kind: "success", text: d("config.saved") }) : (this._payload = i, this._errors = i.errors);
      } catch (i) {
        this._notice = {
          kind: "error",
          text: j(`error.${X(i) ?? ""}`, "error.unknown")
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
    const i = e === "global" ? "dedicated" : "global";
    this._busy = !0, this._notice = void 0, this.requestUpdate();
    try {
      const s = await Fn(t, this.thermostatId, i);
      this._apply(s);
    } catch (s) {
      this._notice = {
        kind: "error",
        text: j(`error.${X(s) ?? ""}`, "error.unknown")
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
    const t = Ne(e, this.thermostatId);
    if (t === void 0) {
      this._notice = { kind: "error", text: d("error.invalid_reset_target") }, this.requestUpdate();
      return;
    }
    this._busy = !0, this._notice = void 0, this.requestUpdate();
    try {
      await e.callService(rt, Ai, { entity_id: t }), this._notice = { kind: "success", text: d("config.reset.success") }, await this._load();
    } catch (i) {
      this._notice = {
        kind: "error",
        text: j(`error.${X(i) ?? ""}`, "error.unknown")
      };
    } finally {
      this._busy = !1, this.requestUpdate();
    }
  }
};
se.properties = {
  ...P.properties,
  thermostatId: { attribute: !1, type: String }
}, se.styles = Ee`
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
      min-width: 0;
    }
    /* The fields of a section are tiles: the grid adds columns with the width,
       and a tile is at least 300 px wide, so that a name fits on one line next
       to its control. This is the grid of the native configuration sections. */
    .fields {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
      column-gap: 16px;
      align-items: start;
      margin: 12px 0 0;
    }
    .power-boost-fields {
      grid-column: 1 / -1;
      max-width: 632px;
      margin-top: 0;
    }
    /* A field with a long control, such as a list of levels or a block of
       commands, takes the whole width of the grid. */
    .field.wide {
      grid-column: 1 / -1;
    }
    /* The advanced settings are closed at first, with their number: they are set
       once, and opening them is a deliberate act. */
    .advanced {
      margin: 12px 0;
      padding: 0 12px;
      background-color: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      border-radius: var(--ha-card-border-radius, 8px);
    }
    .advanced > summary {
      display: flex;
      align-items: center;
      min-height: 44px;
      font-weight: 500;
      cursor: pointer;
      list-style: none;
    }
    .advanced > summary::-webkit-details-marker {
      display: none;
    }
    .advanced > summary::after {
      content: "";
      width: 8px;
      height: 8px;
      flex: 0 0 8px;
      margin-left: auto;
      border-right: 2px solid currentColor;
      border-bottom: 2px solid currentColor;
      transform: rotate(45deg);
      transition: transform 150ms ease;
    }
    .advanced[open] > summary::after {
      transform: rotate(225deg);
    }
    .advanced[open] > summary {
      margin-bottom: 4px;
      border-bottom: 1px solid var(--divider-color);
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
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px 16px;
    }
    .card-actions .danger {
      margin-right: auto;
    }
    /* The diagram of the cycle: drawn as an inline SVG, with the colors of the
       theme. It scales with the width of the card. */
    .diagram {
      margin: 12px 0;
    }
    .diagram svg {
      display: block;
      width: 100%;
      max-width: 560px;
      height: auto;
      overflow: visible;
    }
    .diagram .threshold {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      stroke-dasharray: 4 3;
    }
    .diagram .threshold.target {
      stroke-dasharray: 1 3;
      opacity: 0.65;
    }
    .diagram .band {
      fill: var(--primary-color);
      opacity: 0.08;
    }
    .diagram .axis {
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .diagram .phase {
      stroke-width: 0;
    }
    .diagram .phase.burning {
      fill: var(--primary-color);
      opacity: 0.75;
    }
    .diagram .phase.off {
      fill: var(--secondary-text-color);
      opacity: 0.45;
    }
    .diagram .phase.cooldown {
      fill: var(--warning-color, var(--secondary-text-color));
      opacity: 0.75;
    }
    .diagram .label {
      font-size: 11px;
      fill: var(--secondary-text-color);
    }
    .diagram-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      font-size: 0.8125rem;
    }
    .diagram-legend > span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .diagram-legend .swatch {
      width: 10px;
      height: 10px;
      flex: 0 0 10px;
      background: var(--secondary-text-color);
    }
    .diagram-legend .swatch.start,
    .diagram-legend .swatch.stop {
      height: 2px;
      background: var(--primary-color);
    }
    .diagram-legend .swatch.off {
      opacity: 0.45;
    }
    .diagram-legend .swatch.cooldown {
      background: var(--warning-color, var(--secondary-text-color));
    }
    .diagram-note {
      color: var(--secondary-text-color);
    }
  `;
let ye = se;
function Ei(n, e) {
  return Array.isArray(n) && Array.isArray(e) ? n.length === e.length && n.every((t, i) => t === e[i]) : n === e;
}
function Ti(n, e) {
  if (Et(n.kind)) {
    if (typeof e == "number")
      return n.kind === "integer" ? Math.round(e) : e;
    if (typeof e == "string") {
      const t = e.trim();
      if (t === "")
        return;
      const i = Number(t);
      if (Number.isFinite(i))
        return n.kind === "integer" ? Math.round(i) : i;
    }
    return e;
  }
  return e;
}
function $() {
  return D.t("overview.none");
}
function Si(n, e, t = 2) {
  if (n === void 0 || !Number.isFinite(n))
    return $();
  try {
    return new Intl.NumberFormat(e.locale?.language ?? e.language, {
      maximumFractionDigits: t
    }).format(n);
  } catch {
    return String(n);
  }
}
function k(n, e, t, i = 2) {
  const s = Si(n, t, i);
  return s === $() ? s : `${s} ${e}`;
}
function $e(n, e) {
  if (n === void 0)
    return $();
  const t = new Date(n);
  if (Number.isNaN(t.getTime()))
    return $();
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
function at(n) {
  return n === void 0 ? $() : D.t(n ? "common.yes" : "common.no");
}
function Rt(n, e) {
  return n === void 0 ? $() : yt(`${e}.${n}`) ?? n;
}
const oe = class oe extends P {
  constructor() {
    super(), this.thermostatId = "";
  }
  render() {
    const e = this.hass;
    if (e === void 0 || this.thermostatId === "")
      return f``;
    const t = Pt(e, this.thermostatId);
    return t === void 0 ? f`<p>${d("diagnostics.no_sensor")}</p>` : f`
      <h2>${d("contribution.diagnostics.title")}</h2>
      ${this._renderState(e, t)} ${this._renderGuardrails(e, t)}
    `;
  }
  /** What the regulation decided: its phase, its reason and its timing. */
  _renderState(e, t) {
    const i = E(t, Tt), s = E(t, Ot), o = E(t, St), r = it(t, Wn), c = x(t, Yn), a = E(t, Zn), h = x(t, Jn) ?? x(t, Xn), l = it(t, Qn), u = E(t, ei);
    return f`
      <dl>
        ${this._entry(d("diagnostics.phase"), d(kt(i)))}
        ${this._entry(d("diagnostics.heating"), at(r))}
        ${this._entry(
      d("diagnostics.on_percent"),
      c === void 0 ? $() : `${Math.round(c * 100)} %`
    )}
        ${this._entry(d("diagnostics.level"), a ?? $())}
        ${this._entry(
      d("diagnostics.elapsed"),
      h === void 0 ? $() : `${k(h, "min", e, 1)}`
    )}
        ${this._entry(d("diagnostics.reason"), Rt(s, "reason"))}
        ${this._entry(d("diagnostics.next"), $e(o, e))}
        ${this._entry(
      d("diagnostics.boost"),
      l === !0 ? `${d("common.yes")} — ${$e(u, e)}` : at(l)
    )}
      </dl>
    `;
  }
  /** The guard-rails the regulation applied, read from what it published. */
  _renderGuardrails(e, t) {
    const i = x(t, ti), s = x(t, ni), o = x(t, ii), r = x(t, si), c = x(t, oi), a = x(t, ri);
    return f`
      <h3>${d("diagnostics.guardrails")}</h3>
      <dl>
        ${this._entry(
      d("diagnostics.hysteresis"),
      i === void 0 || s === void 0 ? $() : `${k(i, "°C", e, 2)} / ${k(
        s,
        "°C",
        e,
        2
      )}`
    )}
        ${this._entry(
      d("diagnostics.min_on_off"),
      o === void 0 || r === void 0 ? $() : `${k(o, "min", e, 0)} / ${k(
        r,
        "min",
        e,
        0
      )}`
    )}
        ${this._entry(d("diagnostics.cooldown"), k(c, "min", e, 0))}
        ${this._entry(
      d("diagnostics.safety"),
      k(a, "°C", e, 1)
    )}
      </dl>
    `;
  }
  /** One label-value pair, marked as missing when the value is. */
  _entry(e, t) {
    return f`
      <dt>${e}</dt>
      <dd class=${t === $() ? "missing" : p}>${t}</dd>
    `;
  }
};
oe.properties = {
  ...P.properties,
  thermostatId: { attribute: !1, type: String }
}, oe.styles = Ee`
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
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 4px 12px;
      margin: 0;
    }
    dt, dd {
      overflow-wrap: anywhere;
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
let be = oe;
const Re = class Re extends P {
  render() {
    const e = this.hass;
    if (e === void 0)
      return f``;
    const t = Ct(e);
    return t.length === 0 ? f`` : f`
      <h2>${d("overview.title")}</h2>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th>${d("overview.column.thermostat")}</th>
              <th>${d("overview.column.phase")}</th>
              <th>${d("overview.column.reason")}</th>
              <th>${d("overview.column.next")}</th>
            </tr>
          </thead>
          <tbody>
            ${t.map((i) => Oi(e, i))}
          </tbody>
        </table>
      </div>
    `;
  }
};
Re.styles = Ee`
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
let we = Re;
function Oi(n, e) {
  const t = Pt(n, e), i = E(t, Tt), s = E(t, Ot), o = E(t, St);
  return f`
    <tr>
      <td>${ve(n, e)}</td>
      <td>${d(kt(i))}</td>
      <td class=${s === void 0 ? "missing" : ""}>
        ${Rt(s, "reason")}
      </td>
      <td class=${o === void 0 ? "missing" : ""}>
        ${$e(o, n)}
      </td>
    </tr>
  `;
}
const G = "vtherm_pellet_stove";
function Ce(n, e) {
  customElements.get(n) === void 0 && customElements.define(n, e);
}
Ce("vtherm-pellet-config", ye);
Ce("vtherm-pellet-overview", we);
Ce("vtherm-pellet-diagnostics", be);
un();
Xt({
  id: G,
  translations: D,
  contributions: {
    global_widget: [
      {
        id: `${G}.widget.overview`,
        component: "vtherm-pellet-overview",
        // Two columns read as "the whole row" on a dashboard of two columns,
        // while a one-column layout keeps the table usable instead of
        // squeezing it into a full-width block it does not need.
        size: { columns: 2 },
        placement: { last: !0 },
        // The widget answers "which stoves do I have": an installation without
        // one must not see an empty card, so it is hidden rather than drawn
        // empty.
        visible: ({ hass: n }) => Ct(n).length > 0
      }
    ],
    thermostat_widget: [
      {
        id: `${G}.widget.diagnostics`,
        component: "vtherm-pellet-diagnostics",
        size: { columns: 1, rows: 2 },
        placement: { last: !0 },
        visible: ({ hass: n, thermostatId: e }) => ge(n, e)
      }
    ],
    thermostat_config: [
      {
        id: `${G}.tab.settings`,
        title: "contribution.card.title",
        icon: "mdi:stove",
        component: "vtherm-pellet-config",
        group: Fe.features,
        placement: { last: !0 },
        // The card owns its cycle: the dashboard's draft cannot save our
        // fields, so it must draw no save bar of its own.
        save_actions: "component",
        visible: ({ hass: n, thermostatId: e }) => ge(n, e)
      }
    ],
    general_config: [
      {
        id: `${G}.tab.global`,
        title: "contribution.card.title",
        icon: "mdi:stove",
        component: "vtherm-pellet-config",
        group: Fe.features,
        placement: { last: !0 },
        save_actions: "component"
      }
    ]
  }
});
