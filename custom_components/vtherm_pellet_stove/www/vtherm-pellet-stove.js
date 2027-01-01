// node_modules/@vtherm/dashboard-sdk/dist/types.js
var er = [
	"top_tab",
	"tab_page",
	"global_page",
	"global_widget",
	"general_config",
	"thermostat_config",
	"thermostat_widget"
], tr = [
	1,
	2,
	3,
	"full"
], rr = [
	1,
	2,
	3
], 
// node_modules/@vtherm/dashboard-sdk/dist/validation.js
or = class extends Error {
	issues;
	constructor(e) {
		super(`The plugin definition is not valid:
${e.map((e) => `  ${e.path}: ${e.message}`).join("\n")}`), this.name = "UiPluginValidationError", this.issues = e;
	}
}, i = [
	"top_tab",
	"tab_page",
	"global_page",
	"general_config",
	"thermostat_config"
], a = [
	"tab_page",
	"global_page",
	"global_widget",
	"general_config",
	"thermostat_config",
	"thermostat_widget"
], o = [
	"first",
	"last",
	"before",
	"after",
	"replace",
	"remove"
], s = [
	"order",
	"priority",
	"position",
	"weight"
];
function c(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function l(e) {
	return typeof e == "string" && e.trim() !== "";
}
function u(e) {
	return typeof e == "string" ? JSON.stringify(e) : String(e);
}
function d(e, t, n, r) {
	t in e && !l(e[t]) && r.push({
		path: `${n}.${t}`,
		message: `'${t}' must be a non-empty string, got ${u(e[t])}`
	});
}
function f(e, t, n, r, i) {
	l(e[t]) || r.push({
		path: `${n}.${t}`,
		message: `'${t}' is required: ${i}`
	});
}
var p = ["general_config", "thermostat_config"];
function ee(e, t, n, r, i) {
	p.includes(e) ? i !== void 0 && r.push({
		path: `${n}.${t}`,
		message: i
	}) : r.push({
		path: `${n}.${t}`,
		message: `'${t}' is only accepted by the contributions of ${p.join(" and ")}`
	});
}
var te = ["global_widget", "thermostat_widget"], ne = ["columns", "rows"];
function m(e, t, n, r, m) {
	if (!c(n)) {
		m.push({
			path: r,
			message: "A contribution must be an object"
		});
		return;
	}
	let h = `${e}.`, g = n.id;
	l(g) ? g.startsWith(h) && g.length !== h.length || m.push({
		path: `${r}.id`,
		message: `The identifier ${u(g)} must start with the identifier of the plugin and a dot, followed by a name (${h}<name>)`
	}) : m.push({
		path: `${r}.id`,
		message: "'id' is required and must be a non-empty string"
	});
	for (let e of s) e in n && m.push({
		path: `${r}.${e}`,
		message: "A numeric order is not supported, declare the position with 'placement'"
	});
	let _ = !1;
	return "placement" in n && (function(e, t, n) {
		if (!c(e)) return n.push({
			path: t,
			message: "The placement must be an object with one form: first, last, before, after, replace or remove"
		}), !1;
		let r = Object.keys(e), i = r.filter((e) => !o.includes(e));
		for (let e of i) n.push({
			path: `${t}.${e}`,
			message: `Unknown placement form '${e}', expected one of ${o.join(", ")}. A numeric order is not supported`
		});
		let a = r.filter((e) => o.includes(e));
		if (a.length !== 1) return n.push({
			path: t,
			message: `A placement has exactly one form, found ${a.length === 0 ? "none" : a.join(" and ")}`
		}), !1;
		let s = a[0], d = e[s];
		return (s === "first" || s === "last") && d !== !0 ? (n.push({
			path: `${t}.${s}`,
			message: `The value of '${s}' must be true, got ${u(d)}`
		}), !1) : s !== "first" && s !== "last" && !l(d) ? (n.push({
			path: `${t}.${s}`,
			message: `The value of '${s}' must be the identifier of a contribution, got ${u(d)}`
		}), !1) : i.length === 0;
	}(n.placement, `${r}.placement`, m), _ = c(n.placement) && "remove" in n.placement), "on_missing" in n && n.on_missing !== "last" && n.on_missing !== "skip" && m.push({
		path: `${r}.on_missing`,
		message: `'on_missing' must be "last" or "skip", got ${u(n.on_missing)}`
	}), "visible" in n && typeof n.visible != "function" && m.push({
		path: `${r}.visible`,
		message: "'visible' must be a function"
	}), _ || (i.includes(t) && f(n, "title", r, m, "the key of the title in the translation catalog of the plugin"), a.includes(t) && f(n, "component", r, m, "the tag name of the custom element"), t === "tab_page" && f(n, "tab", r, m, "the identifier of the top tab where the entry is shown"), t === "top_tab" && "zone" in n && n.zone !== "start" && n.zone !== "end" && m.push({
		path: `${r}.zone`,
		message: `'zone' must be "start" or "end", got ${u(n.zone)}`
	}), "save_actions" in n && function(e, t, n, r) {
		p.includes(e) ? t !== "component" && t !== "dashboard" && r.push({
			path: n,
			message: `'save_actions' must be "component" or "dashboard", got ${u(t)}`
		}) : r.push({
			path: n,
			message: `'save_actions' is only accepted by the contributions of ${p.join(" and ")}`
		});
	}(t, n.save_actions, `${r}.save_actions`, m), "status" in n && ee(t, "status", r, m, typeof n.status == "function" ? void 0 : "'status' must be a function"), "feature" in n && ee(t, "feature", r, m, l(n.feature) ? void 0 : "'feature' must be a non-empty string: the key of the value that turns the feature on"), "size" in n && function(e, t, n, r) {
		if (!te.includes(e)) r.push({
			path: n,
			message: `'size' is only accepted by the contributions of ${te.join(" and ")}`
		});
		else if (!c(t)) r.push({
			path: n,
			message: `'size' must be an object with 'columns' and 'rows', got ${u(t)}`
		});
		else {
			for (let e of Object.keys(t).filter((e) => !ne.includes(e))) r.push({
				path: `${n}.${e}`,
				message: `Unknown key '${e}' of 'size', expected ${ne.join(" or ")}`
			});
			"columns" in t && !tr.includes(t.columns) && r.push({
				path: `${n}.columns`,
				message: `'columns' must be 1, 2, 3 or "full", got ${u(t.columns)}`
			}), "rows" in t && !rr.includes(t.rows) && r.push({
				path: `${n}.rows`,
				message: `'rows' must be 1, 2 or 3, got ${u(t.rows)}`
			});
		}
	}(t, n.size, `${r}.size`, m), d(n, "icon", r, m), d(n, "group", r, m)), l(g) ? g : void 0;
}
// node_modules/@vtherm/dashboard-sdk/dist/registry.js
var h = class extends Error {
	constructor() {
		super("The Versatile Thermostat dashboard was not found in this page: window.VThermUiPluginRegistry is missing. A plugin module must be loaded by the dashboard."), this.name = "DashboardNotFoundError";
	}
};
// node_modules/@vtherm/dashboard-sdk/dist/translations.js
function g(e) {
	return e.trim().toLowerCase().replace(/_/g, "-");
}
function _(e) {
	let t = g(e), n = t.split("-")[0] ?? t;
	return [...new Set([
		t,
		n,
		"en"
	].filter((e) => e !== ""))];
}
function re(e) {
	return typeof e == "function";
}
function ie(e) {
	let t = Object.keys(e), n = e.default, r = Object.prototype.toString.call(e) === "[object Module]" && "default" in e, i = t.length === 1 && t[0] === "default" && typeof n == "object" && !!n && typeof n.other != "string";
	return r || i ? n : e;
}
function ae(e, t, n) {
	return e[new Intl.PluralRules(t).select(n)] ?? e.other;
}
var oe = Object.freeze({
	deviceId: void 0,
	entities: Object.freeze([]),
	climate: void 0,
	byKey: Object.freeze({})
});
function se(e, t) {
	let n = e.devices, r = e.entities;
	if (n === void 0 || r === void 0 || typeof t != "string" || t === "") return oe;
	let i = Object.values(n).find((e) => (e.identifiers ?? []).some((e) => e[0] === "versatile_thermostat" && e[1] === t));
	if (i === void 0) return oe;
	let a = [], o = {}, s;
	for (let e of Object.values(r)) {
		if (e.device_id !== i.id) continue;
		let t = e.entity_id.slice(0, Math.max(0, e.entity_id.indexOf("."))), n = typeof e.translation_key == "string" && e.translation_key !== "" ? e.translation_key : void 0;
		a.push({
			entityId: e.entity_id,
			domain: t,
			translationKey: n,
			platform: e.platform
		}), n !== void 0 && !(n in o) && (o[n] = e.entity_id), t === "climate" && s === void 0 && (s = e.entity_id);
	}
	return {
		deviceId: i.id,
		entities: a,
		climate: s,
		byKey: o
	};
}
// node_modules/@vtherm/dashboard-sdk/dist/fields.js
var ce = ["sensor", "binary_sensor"];
function le(e) {
	let t = e.domains ?? [], n = e.device_classes ?? [];
	if (n.length === 0) return t.length === 0 ? void 0 : [{ domain: [...t] }];
	let r = e.device_class_domains ?? ce, i = t.length === 0 ? [...r] : t.filter((e) => r.includes(e)), a = t.filter((e) => !r.includes(e));
	return [...i.length === 0 ? [] : [{
		domain: i,
		device_class: [...n]
	}], ...a.length === 0 ? [] : [{ domain: a }]];
}
function v(e, t) {
	return t === void 0 ? {} : { [e]: t };
}
// node_modules/@vtherm/dashboard-sdk/dist/ha-controls.js
var ue = [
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
	"ha-list-base",
	"ha-list-item-button",
	"ha-progress-button"
], de = /* @__PURE__ */ new Set([
	"ha-progress-button",
	"ha-list-base",
	"ha-list-item-button"
]), et = () => ue.filter((e) => !de.has(e)), tt = ["ha-spinner", "ha-circular-progress"], nt = [
	"home-assistant",
	"home-assistant-main",
	"partial-panel-resolver"
], rt;
function it(e = customElements) {
	let t = [...ue, ...tt], n = Object.fromEntries(t.map((t) => [t, e.get(t) !== void 0]));
	return {
		loaded: n["ha-selector"],
		defined: n,
		spinner: tt.find((e) => n[e])
	};
}
var at = (e) => et().every((t) => e.defined[t]) && e.spinner !== void 0, ot = (e) => new Promise((t) => setTimeout(t, e));
async function st(e) {
	try {
		let t = document.createElement("partial-panel-resolver");
		if (typeof t.getRoutes != "function") return;
		await t.getRoutes([{
			component_name: "config",
			url_path: "a"
		}]).routes?.a?.load?.(), await e.whenDefined("ha-panel-config"), await document.createElement("ha-panel-config").routerOptions?.routes?.automation?.load?.();
	} catch {}
}
async function ct(e, t) {
	let n = it(e);
	if (at(n) || !nt.some((t) => e.get(t) !== void 0)) return n;
	let r = et().filter((e) => !n.defined[e]), i = Promise.all(r.map((t) => e.whenDefined(t)));
	return await Promise.race([i, ot(t)]), it(e).loaded || (await st(e), await Promise.race([e.whenDefined("ha-selector"), ot(t / 2)])), it(e);
}
// node_modules/@lit/reactive-element/css-tag.js
var y = globalThis, lt = y.ShadowRoot && (y.ShadyCSS === void 0 || y.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ut = Symbol(), dt = /* @__PURE__ */ new WeakMap(), en = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== ut) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (lt && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = dt.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && dt.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, tn = (e) => new en(typeof e == "string" ? e : e + "", void 0, ut), nn = (e, ...t) => new en(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, ut), rn = (e, t) => {
	if (lt) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = y.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, an = lt ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return tn(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: on, defineProperty: sn, getOwnPropertyDescriptor: cn, getOwnPropertyNames: ln, getOwnPropertySymbols: un, getPrototypeOf: dn } = Object, e = globalThis, t = e.trustedTypes, nr = t ? t.emptyScript : "", n = e.reactiveElementPolyfillSupport, b = (e, t) => e, x = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? nr : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ir = (e, t) => !on(e, t), ar = {
	attribute: !0,
	type: String,
	converter: x,
	reflect: !1,
	useDefault: !1,
	hasChanged: ir
};
Symbol.metadata ??= Symbol("metadata"), e.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var S = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ar) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && sn(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = cn(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ar;
	}
	static _$Ei() {
		if (this.hasOwnProperty(b("elementProperties"))) return;
		let e = dn(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(b("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(b("properties"))) {
			let e = this.properties, t = [...ln(e), ...un(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(an(e));
		} else e !== void 0 && t.push(an(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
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
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return rn(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? x : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? x : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ir)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
S.elementStyles = [], S.shadowRootOptions = { mode: "open" }, S[b("elementProperties")] = /* @__PURE__ */ new Map(), S[b("finalized")] = /* @__PURE__ */ new Map(), n?.({ ReactiveElement: S }), (e.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var r = globalThis, sr = (e) => e, C = r.trustedTypes, cr = C ? C.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, lr = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, ur = "?" + w, dr = `<${ur}>`, T = document, E = () => T.createComment(""), D = (e) => e === null || typeof e != "object" && typeof e != "function", ei = Array.isArray, ti = "[ 	\n\f\r]", O = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ni = /-->/g, ri = />/g, k = RegExp(`>|${ti}(?:([^\\s"'>=/]+)(${ti}*=${ti}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ii = /'/g, ai = /"/g, oi = /^(?:script|style|textarea|title)$/i, si = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), A = si(1), j = si(2), M = Symbol.for("lit-noChange"), N = Symbol.for("lit-nothing"), ci = /* @__PURE__ */ new WeakMap(), P = T.createTreeWalker(T, 129);
function li(e, t) {
	if (!ei(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return cr === void 0 ? t : cr.createHTML(t);
}
var ui = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = O;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === O ? c[1] === "!--" ? o = ni : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = k) : (oi.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = k) : o = ri : o === k ? c[0] === ">" ? (o = i ?? O, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? k : c[3] === "\"" ? ai : ii) : o === ai || o === ii ? o = k : o === ni || o === ri ? o = O : (o = k, i = void 0);
		let d = o === k && e[t + 1].startsWith("/>") ? " " : "";
		a += o === O ? n + dr : l >= 0 ? (r.push(s), n.slice(0, l) + lr + n.slice(l) + w + d) : n + w + (l === -2 ? t : d);
	}
	return [li(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, di = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ui(t, n);
		if (this.el = e.createElement(l, r), P.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = P.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(lr)) {
					let t = u[o++], n = i.getAttribute(e).split(w), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? ta : r[1] === "?" ? na : r[1] === "@" ? ra : L
					}), i.removeAttribute(e);
				} else e.startsWith(w) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (oi.test(i.tagName)) {
					let e = i.textContent.split(w), t = e.length - 1;
					if (t > 0) {
						i.textContent = C ? C.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], E()), P.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], E());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ur) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(w, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += w.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = T.createElement("template");
		return n.innerHTML = e, n;
	}
};
function F(e, t, n = e, r) {
	if (t === M) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = D(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = F(e, i._$AS(e, t.values), i, r)), t;
}
var ea = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? T).importNode(t, !0);
		P.currentNode = r;
		let i = P.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new I(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new ia(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = P.nextNode(), a++);
		}
		return P.currentNode = T, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, I = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = N, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = F(this, e, t), D(e) ? e === N || e == null || e === "" ? (this._$AH !== N && this._$AR(), this._$AH = N) : e !== this._$AH && e !== M && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ((e) => ei(e) || typeof e?.[Symbol.iterator] == "function")(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== N && D(this._$AH) ? this._$AA.nextSibling.data = e : this.T(T.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = di.createElement(li(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new ea(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ci.get(e.strings);
		return t === void 0 && ci.set(e.strings, t = new di(e)), t;
	}
	k(t) {
		ei(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(E()), this.O(E()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = sr(e).nextSibling;
			sr(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, L = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = N, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = N;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = F(this, e, t, 0), (a = !D(e) || e !== this._$AH && e !== M) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = F(this, r[n + o], t, o)) === M && (s = this._$AH[o]), a ||= !D(s) || s !== this._$AH[o], s === N ? e = N : e !== N && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === N ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, ta = class extends L {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === N ? void 0 : e;
	}
}, na = class extends L {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== N);
	}
}, ra = class extends L {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = F(this, e, t, 0) ?? N) === M) return;
		let n = this._$AH, r = e === N && n !== N || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== N && (n === N || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, ia = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		F(this, e);
	}
};
(0, r.litHtmlPolyfillSupport)?.(di, I), (r.litHtmlVersions ??= []).push("3.3.3");
var aa = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new I(t.insertBefore(E(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
oa = globalThis, R = class extends S {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = aa(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return M;
	}
};
R._$litElement$ = !0, R.finalized = !0, oa.litElementHydrateSupport?.({ LitElement: R }), (0, oa.litElementPolyfillSupport)?.({ LitElement: R }), (oa.litElementVersions ??= []).push("4.2.2");
// src/translations.ts
var sa = {
	"contribution.card.title": "Pellet Stove",
	"contribution.card.group": "Pellet regulation",
	"contribution.overview.title": "Pellet Stove",
	"contribution.diagnostics.title": "Pellet regulation diagnostics",
	"overview.title": "Pellet stoves",
	"overview.column.thermostat": "Thermostat",
	"overview.column.phase": "Phase",
	"overview.column.reason": "Last reason",
	"overview.column.next": "Next action allowed",
	"overview.empty": "No thermostat uses the pellet regulation.",
	"overview.none": "—",
	"common.yes": "Yes",
	"common.no": "No",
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
	"phase.off": "Off",
	"phase.igniting": "Igniting",
	"phase.burning": "Burning",
	"phase.cooldown": "Cooldown",
	"phase.unknown": "Unknown",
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
	"group.hysteresis": "Hysteresis",
	"group.guardrails": "Pellet guard-rails",
	"group.power": "Power level control",
	"group.advanced": "Advanced settings",
	"group.more": "Other settings",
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
	"option.fan_mode": "Fan mode",
	"option.preset_mode": "Preset mode",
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
}, z = function(e, t = {}) {
	let n = /* @__PURE__ */ new Map([["en", e]]), r = /* @__PURE__ */ new Map();
	for (let [e, i] of Object.entries(t)) re(i) ? r.set(g(e), i) : n.set(g(e), i);
	let i = [], a = /* @__PURE__ */ new Set(), o = "en", s = (e) => {
		let t = `${e.code}|${e.language}|${e.key}|${e.detail ?? ""}`;
		a.has(t) || (a.add(t), i.push(e));
	}, c = (e, t, r = {}) => {
		let i = _(e);
		for (let a of i) {
			let o = n.get(a)?.[t], c;
			if (o !== void 0) {
				if (a === "en" && i.some((e) => e !== "en" && n.has(e)) && s({
					code: "fallback",
					language: e,
					key: t
				}), typeof o == "string") c = o;
				else {
					let n = r.count;
					typeof n != "number" && s({
						code: "missing_param",
						language: e,
						key: t,
						detail: "count"
					}), c = ae(o, a, typeof n == "number" ? n : NaN);
				}
				return c.replace(/\{(\w+)\}/g, (n, i) => {
					let a = r[i];
					return a === void 0 ? (s({
						code: "missing_param",
						language: e,
						key: t,
						detail: i
					}), n) : String(a);
				});
			}
		}
		return s({
			code: "missing_key",
			language: e,
			key: t
		}), t;
	};
	return {
		english: e,
		catalogs: t,
		t: (e, t) => c(o, e, t),
		get language() {
			return o;
		},
		async setLanguage(e) {
			o = e, await Promise.all(_(e).filter((e) => r.has(e) && !n.has(e)).map(async (e) => {
				try {
					let t = await r.get(e)();
					n.set(e, ie(t));
				} catch (t) {
					r.delete(e), s({
						code: "load_failed",
						language: e,
						key: "",
						detail: t instanceof Error ? t.message : String(t)
					});
				}
			}));
		},
		resolve: c,
		get warnings() {
			return i;
		}
	};
}(sa, { fr: {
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
} }), B = z.t;
function V(e) {
	return e in sa;
}
function H(e, t) {
	return V(e) ? B(e) : B(t);
}
function ca(e) {
	return V(e) ? B(e) : void 0;
}
// src/base.ts
var U = class extends R {
	static {
		this.properties = {
			hass: { attribute: !1 },
			narrow: {
				attribute: !1,
				type: Boolean
			}
		};
	}
	constructor() {
		super(), this.narrow = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this._syncLanguage();
	}
	updated(e) {
		super.updated(e), e.has("hass") && this._syncLanguage();
	}
	_syncLanguage() {
		let e = this.hass?.language;
		e !== void 0 && e !== z.language && z.setLanguage(e).then(() => {
			this.requestUpdate();
		});
	}
}, 
// src/config-api.ts
la = "vtherm_pellet_stove/config/get", ua = "vtherm_pellet_stove/config/save", da = "vtherm_pellet_stove/config/scope";
async function eo(e, t) {
	return e.callWS({
		type: la,
		temperature_unit: "system",
		thermostat: t ?? null
	});
}
async function to(e, { thermostat: t, temperature_unit: n = "°C" }, r) {
	return e.callWS({
		type: ua,
		temperature_unit: n,
		thermostat: t,
		values: r
	});
}
async function no(e, t, n) {
	return e.callWS({
		type: da,
		temperature_unit: "system",
		thermostat: t,
		scope: n
	});
}
function W(e) {
	if (typeof e != "object" || !e) return;
	let t = e.code;
	if (typeof t == "string" && t !== "") return t;
	let n = e.data;
	if (typeof n == "object" && n) {
		let e = n.code;
		if (typeof e == "string" && e !== "") return e;
	}
}
// src/keys.ts
var ro = "group.more", io = [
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
		keys: [
			"min_on_percent",
			"max_on_percent",
			"safety_room_temp"
		],
		advanced: !0
	}
], ao = io.flatMap((e) => e.keys), oo = "power_control_enabled", so = [
	"power_control_attribute",
	"power_levels",
	"power_default_level_index",
	"power_min_level_interval_min",
	"power_boost_enabled",
	"power_boost_duration_min"
], co = ["power_boost_duration_min"];
function lo(e) {
	return e === "number" || e === "integer";
}
var uo = "pellet_debug", es = "phase", ts = "is_heating", ns = "on_percent", rs = "current_level", is = "next_action_allowed_at", as = "last_reason", os = "boost_active", ss = "boost_until", cs = "hysteresis_on", ls = "hysteresis_off", us = "min_on_duration_min", ds = "min_off_duration_min", ec = "cooldown_duration_min", tc = "safety_room_temp", nc = [
	"off",
	"igniting",
	"burning",
	"cooldown"
];
function rc(e) {
	return e !== void 0 && nc.includes(e) ? `phase.${e}` : "phase.unknown";
}
// src/entities.ts
var ic = "pellet_regulation";
function ac(e, t) {
	try {
		return se(e, t);
	} catch {
		return {
			deviceId: void 0,
			entities: [],
			climate: void 0,
			byKey: {}
		};
	}
}
function oc(e, t) {
	return ac(e, t).climate;
}
function sc(e, t) {
	return ac(e, t).byKey[uo];
}
function cc(e, t) {
	return t === "" ? !1 : sc(e, t) !== void 0 || function(e, t) {
		let n = oc(e, t);
		if (n === void 0) return;
		let r = e.states[n]?.attributes?.configuration;
		if (typeof r != "object" || !r) return;
		let i = r.proportional_function;
		return typeof i == "string" ? i : void 0;
	}(e, t) === ic;
}
function lc(e) {
	let t = e.devices;
	if (t === void 0) return [];
	let n = [];
	for (let r of Object.values(t)) for (let t of r.identifiers ?? []) {
		if (t[0] !== "versatile_thermostat") continue;
		let r = t[1];
		cc(e, r) && !n.includes(r) && n.push(r);
		break;
	}
	return n.sort((t, n) => {
		let r = uc(e, t), i = uc(e, n);
		return r.localeCompare(i, e.language);
	});
}
function uc(e, t) {
	let n = ac(e, t).deviceId, r = n === void 0 ? void 0 : e.devices?.[n]?.name;
	if (typeof r == "string" && r !== "") return r;
	let i = oc(e, t), a = i === void 0 ? void 0 : e.states[i]?.attributes.friendly_name;
	return typeof a == "string" && a !== "" ? a : t;
}
function dc(e, t) {
	let n = sc(e, t);
	if (n !== void 0) return e.states[n]?.attributes;
}
function G(e, t) {
	let n = e?.[t];
	if (typeof n == "number" && Number.isFinite(n)) return n;
	if (typeof n == "string" && function(e) {
		if (e === void 0) return !1;
		let t = e.trim();
		return t !== "" && Number.isFinite(Number(t));
	}(n)) return Number(n);
}
function el(e, t) {
	let n = e?.[t];
	return typeof n == "boolean" ? n : void 0;
}
function K(e, t) {
	let n = e?.[t];
	if (typeof n == "string" && n !== "") return n;
}
// src/cycle-diagram.ts
var tl = 560, nl = 226, q = 58, rl = 18, il = 126, al = 166, ol = 176, sl = 12;
function J(e, t, n) {
	let r = Math.round(Math.abs(e) * 1e3) / 1e3;
	return `${n ? "+" : "−"}${r} ${t}`;
}
function Y(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : void 0;
	}
}
function cl(e, t) {
	return (e.options ?? []).map((e) => ({
		value: e,
		label: t(e)
	}));
}
// src/config-card.ts
var ll = "vtherm_pellet_stove", ul = "reset", dl = class extends U {
	static {
		this.properties = {
			...U.properties,
			thermostatId: {
				attribute: !1,
				type: String
			}
		};
	}
	static {
		this.styles = nn`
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
	}
	constructor() {
		super(), this._draft = {}, this._errors = {}, this._busy = !1, this.thermostatId = "", this._payload = void 0, this._notice = void 0, this._loadError = void 0;
	}
	connectedCallback() {
		super.connectedCallback(), this._load();
	}
	updated(e) {
		super.updated(e), e.has("hass") && this._payload === void 0 && this._load(), e.has("thermostatId") && this._payload !== void 0 && this._load();
	}
	get _isGeneral() {
		return this.thermostatId === "";
	}
	get _readOnly() {
		return this._payload === void 0 || this._payload.entry_id === null || !this._isGeneral && this._payload.scope === "global";
	}
	get _values() {
		return this._payload?.values ?? {};
	}
	get _changes() {
		let e = {};
		for (let [t, n] of Object.entries(this._draft)) eu(n, this._values[t]) || (e[t] = n);
		return e;
	}
	get _dirty() {
		return Object.keys(this._changes).length > 0;
	}
	render() {
		return this.hass === void 0 ? A`` : this._loadError === void 0 ? this._payload === void 0 ? A`` : A`
      <ha-card>
        <div class="card-content">
          <h2>${B("config.title")}</h2>
          ${this._renderScope(this._payload)} ${this._renderNotice()}
          ${this._renderFields(this._payload)}
          ${this._renderCycleDiagram(this._payload)}
        </div>
        ${this._renderActions(this._payload)}
      </ha-card>
    ` : A`<ha-card>
        <div class="card-content"><p class="error">${this._loadError}</p></div>
      </ha-card>`;
	}
	_renderScope(e) {
		let t = e.scope === "global", n = B("config.scope"), r = B(t ? "config.scope.global" : "config.scope.dedicated"), i = this._isGeneral ? N : A`
          <button
            ?disabled=${this._busy}
            @click=${() => this._toggleScope(e.scope)}
          >
            ${this._busy ? B("config.scope.pending") : B(t ? "config.scope.enable" : "config.scope.disable")}
          </button>
        `;
		return A`
      <h3>${n}</h3>
      <p>${r}</p>
      ${t && !this._isGeneral ? A`<p>
            <a href="/config/integrations/integration/${ll}"
              >${B("config.scope.open_global")}</a
            >
          </p>` : N}
      <p>${B("config.scope.immediate")}</p>
      <div class="actions">${i}</div>
    `;
	}
	_renderFields(e) {
		let t = new Map(e.fields.map((e) => [e.key, e])), n = function(e) {
			let t = new Set(e), n = [];
			for (let e of io) {
				let r = e.keys.filter((e) => t.has(e));
				r.length > 0 && n.push({
					...e,
					keys: r
				});
			}
			let r = e.filter((e) => !ao.includes(e));
			return r.length > 0 && n.push({
				title: ro,
				keys: r
			}), n;
		}(e.fields.map((e) => e.key)), r = (e) => {
			let n = e.keys.filter((e) => !function(e, t) {
				return so.includes(e) && e !== "power_min_level_interval_min" && t.power_control_enabled === !1;
			}(e, this._draft)), r = e.title === "group.power" ? n.filter((e) => e === "power_boost_enabled" || co.includes(e)) : [], i = n.filter((e) => !r.includes(e)), a = (e) => e.map((e) => {
				let n = t.get(e);
				return n === void 0 ? N : this._renderField(n);
			});
			return A`
        <div class="fields">
          ${a(i)}
          ${r.length === 0 ? N : A`<div class="fields power-boost-fields">
                ${a(r)}
              </div>`}
        </div>
      `;
		};
		return A`
      ${n.map((e) => e.advanced ? A`<details class="advanced">
                <summary>${B("config.advanced", { count: e.keys.length })}</summary>
                ${r(e)}
              </details>` : A`<h3>${B(e.title)}</h3>${r(e)}`)}
    `;
	}
	_renderCycleDiagram(e) {
		let t = function(e) {
			let t = Y(e.hysteresis_on), n = Y(e.hysteresis_off), r = Y(e.min_on_duration_min), i = Y(e.min_off_duration_min), a = Y(e.cooldown_duration_min);
			if (t !== void 0 && n !== void 0 && r !== void 0 && i !== void 0 && a !== void 0) return {
				hysteresis_on: t,
				hysteresis_off: n,
				min_on_duration_min: r,
				min_off_duration_min: i,
				cooldown_duration_min: a
			};
		}(this._draft), n = e.fields.find((e) => e.key === "hysteresis_on")?.unit ?? "°C";
		return A`
      <h3>${B("diagram.title")}</h3>
      <div class="diagram">
        ${t === void 0 || !(t.hysteresis_on >= 0 && t.hysteresis_off >= 0 && t.min_on_duration_min >= 0 && t.min_off_duration_min >= 0 && t.cooldown_duration_min >= 0) ? A`<p class="diagram-note">${B("diagram.none")}</p>` : function(e, t) {
			let n = [
				{
					id: "burning",
					label: B("diagram.minimum_burn"),
					minutes: e.min_on_duration_min
				},
				{
					id: "off",
					label: B("diagram.minimum_off"),
					minutes: e.min_off_duration_min
				},
				{
					id: "cooldown",
					label: B("diagram.cooldown"),
					minutes: e.cooldown_duration_min
				}
			], r = n.reduce((e, t) => e + t.minutes, 0), i = Math.max(r, 1), a = Math.max((e.hysteresis_on + e.hysteresis_off) * .2, .2), o = -e.hysteresis_on - a, s = e.hysteresis_off + a, c = Math.max(s - o, .1), l = (e) => q + e / i * 484, u = (e) => rl + (s - e) / c * il, d = u(-e.hysteresis_on), f = u(0), p = u(e.hysteresis_off);
			return A`
    <svg
      class="cycle"
      viewBox="0 0 ${tl} ${nl}"
      role="img"
      aria-label=${B("diagram.title")}
    >
      ${j`
        <line class="axis" x1=${q} x2=${q} y1=${rl} y2=${144} />
        <line class="axis" x1=${q} x2=${542} y1=${144} y2=${144} />
        <rect class="band" x=${q} y=${p} width=${484} height=${d - p} />
        <line
          class="threshold stop"
          x1=${q} x2=${542}
          y1=${p} y2=${p}
        />
        <line
          class="threshold target"
          x1=${q} x2=${542}
          y1=${f} y2=${f}
        />
        <line
          class="threshold start"
          x1=${q} x2=${542}
          y1=${d} y2=${d}
        />
        <text class="label" x=${51} y=${p + 3} text-anchor="end">
          ${J(e.hysteresis_off, t, !0)}
        </text>
        <text class="label" x=${51} y=${f + 3} text-anchor="end">
          0
        </text>
        <text class="label" x=${51} y=${d + 3} text-anchor="end">
          ${J(e.hysteresis_on, t, !1)}
        </text>
      `}
      <text
        class="label axis-label"
        x="12"
        y=${81}
        text-anchor="middle"
        transform="rotate(-90 12 ${81})"
      >${B("diagram.axis_temperature")}</text>
      ${j`
        <text class="label" x=${62} y=${al}>
          ${B("diagram.minimum_durations")}
        </text>
      `}
      ${n.map((e, t) => {
				let r = n.slice(0, t).reduce((e, t) => e + t.minutes, 0), i = l(r + e.minutes) - l(r);
				return j`
          <rect
            class="phase ${e.id}"
            x=${l(r)} y=${ol}
            width=${i} height=${sl}
          />
        `;
			})}
      ${j`
        <text class="label" x=${q} y=${202}>
          0
        </text>
        <text class="label" x=${542} y=${202} text-anchor="end">
          ${r} min
        </text>
        <text class="label" x=${300} y=${223} text-anchor="middle">
          ${B("diagram.axis_time")}
        </text>
      `}
    </svg>
    <div class="diagram-legend">
      <span><i class="swatch start"></i>${B("diagram.on_threshold")}: ${J(e.hysteresis_on, t, !1)}</span>
      <span><i class="swatch stop"></i>${B("diagram.off_threshold")}: ${J(e.hysteresis_off, t, !0)}</span>
      ${n.map((e) => A`<span><i class="swatch ${e.id}"></i>${e.label}: ${e.minutes} min</span>`)}
    </div>
    <p class="diagram-note">${B("diagram.note")}</p>
  `;
		}(t, n)}
      </div>
    `;
	}
	_renderField(e) {
		let t = this.hass;
		if (t === void 0) return A``;
		let n = this._draft[e.key], r = function(e) {
			let t = `field.${e}.helper`;
			return V(t) ? t : void 0;
		}(e.key), i = this._errors[e.key], a = function(e, t) {
			return co.includes(e) && t.power_boost_enabled === !1 ? !0 : so.includes(e) ? t[oo] === !1 : !1;
		}(e.key, this._draft);
		return A`
      <div class="field">
        <ha-selector
          .hass=${t}
          .selector=${function(e, t) {
			return function(e) {
				switch (e.type) {
					case "boolean": return { boolean: {} };
					case "number":
					case "integer": return { number: {
						...v("min", e.min),
						...v("max", e.max),
						step: e.step ?? (e.type === "integer" ? 1 : "any"),
						mode: "box",
						...v("unit_of_measurement", e.unit)
					} };
					case "text": return { text: e.multiline === !0 ? { multiline: !0 } : {} };
					case "text_list": return { text: { multiple: !0 } };
					case "entity": return { entity: { ...v("filter", le(e)) } };
					case "entity_list": return { entity: {
						multiple: !0,
						reorder: e.reorder ?? !0,
						...v("filter", le(e))
					} };
					case "select": return { select: {
						options: e.options.map((e) => ({
							value: e.value,
							label: e.label
						})),
						mode: e.mode ?? "dropdown"
					} };
					case "duration": return { duration: {} };
					case "time": return { time: {} };
					case "template": return { template: {} };
				}
			}((
			// src/fields.ts
			function(e, t) {
				if (lo(e.kind)) return {
					type: e.kind === "integer" ? "integer" : "number",
					key: e.key,
					...e.min === void 0 ? {} : { min: e.min },
					...e.max === void 0 ? {} : { max: e.max },
					...e.step === void 0 ? {} : { step: e.step },
					...e.unit === void 0 ? {} : { unit: e.unit }
				};
				switch (e.kind) {
					case "boolean": return {
						type: "boolean",
						key: e.key
					};
					case "text_list": return {
						type: "text_list",
						key: e.key
					};
					case "select": return {
						type: "select",
						key: e.key,
						options: cl(e, t)
					};
					default: return {
						type: "text",
						key: e.key
					};
				}
			})(e, t));
		}(e, (e) => ca(`option.${e}`) ?? e)}
          .value=${n}
          .label=${function(e, t) {
			let n = function(e) {
				return `field.${e}`;
			}(e);
			return V(n) ? t(n) : e;
		}(e.key, B)}
          .helper=${r === void 0 ? "" : B(r)}
          .disabled=${this._readOnly || this._busy || a}
          @value-changed=${(t) => this._onFieldChanged(e, t)}
        ></ha-selector>
        ${i === void 0 ? N : A`<div class="error">
              ${H(`error.${i}`, "error.unknown")}
            </div>`}
      </div>
    `;
	}
	_onFieldChanged(e, t) {
		t.stopPropagation();
		let n = function(e, t) {
			if (lo(e.kind)) {
				if (typeof t == "number") return e.kind === "integer" ? Math.round(t) : t;
				if (typeof t == "string") {
					let n = t.trim();
					if (n === "") return;
					let r = Number(n);
					if (Number.isFinite(r)) return e.kind === "integer" ? Math.round(r) : r;
				}
				return t;
			}
			return t;
		}(e, t.detail.value);
		if (this._draft = {
			...this._draft,
			[e.key]: n
		}, this._errors[e.key] !== void 0) {
			let t = { ...this._errors };
			delete t[e.key], this._errors = t;
		}
		this._notice = void 0, this.requestUpdate();
	}
	_renderNotice() {
		let e = this._notice;
		return e === void 0 ? N : A`<div class="notice ${e.kind}">${e.text}</div>`;
	}
	_renderActions(e) {
		let t = !this._readOnly && this._dirty && !this._busy;
		return A`
      <div class="card-actions actions">
        ${this._isGeneral ? N : A`<button
              class="danger"
              ?disabled=${this._busy || e.entry_id === null}
              @click=${() => this._reset()}
            >
              ${B("config.reset")}
            </button>`}
        <button
          ?disabled=${!this._dirty || this._busy}
          @click=${() => this._discard()}
        >
          ${B("config.discard")}
        </button>
        <button
          class="primary"
          ?disabled=${!t}
          @click=${() => this._save()}
        >
          ${this._busy ? B("config.saving") : B("config.save")}
        </button>
      </div>
      ${this._dirty ? A`<p>${B("config.dirty")}</p>` : N}
    `;
	}
	async _load() {
		let e = this.hass;
		if (e !== void 0) {
			this._loadError = void 0;
			try {
				let t = await eo(e, this._isGeneral ? void 0 : this.thermostatId);
				this._apply(t);
			} catch (e) {
				this._loadError = H(`error.${W(e) ?? ""}`, "error.unknown"), this.requestUpdate();
			}
		}
	}
	_apply(e) {
		this._payload = e, this._draft = { ...e.values }, this._errors = {}, this.requestUpdate();
	}
	async _save() {
		let e = this.hass;
		if (e === void 0 || this._payload === void 0) return;
		let t = this._changes;
		if (Object.keys(t).length !== 0) {
			this._busy = !0, this._notice = void 0, this.requestUpdate();
			try {
				let n = await to(e, this._payload, t);
				n.saved ? (this._apply(n), this._notice = {
					kind: "success",
					text: B("config.saved")
				}) : (this._payload = n, this._errors = n.errors);
			} catch (e) {
				this._notice = {
					kind: "error",
					text: H(`error.${W(e) ?? ""}`, "error.unknown")
				};
			} finally {
				this._busy = !1, this.requestUpdate();
			}
		}
	}
	_discard() {
		this._draft = { ...this._values }, this._errors = {}, this._notice = void 0, this.requestUpdate();
	}
	async _toggleScope(e) {
		let t = this.hass;
		if (t === void 0) return;
		let n = e === "global" ? "dedicated" : "global";
		this._busy = !0, this._notice = void 0, this.requestUpdate();
		try {
			let e = await no(t, this.thermostatId, n);
			this._apply(e);
		} catch (e) {
			this._notice = {
				kind: "error",
				text: H(`error.${W(e) ?? ""}`, "error.unknown")
			};
		} finally {
			this._busy = !1, this.requestUpdate();
		}
	}
	async _reset() {
		let e = this.hass;
		if (e === void 0) return;
		let t = oc(e, this.thermostatId);
		if (t === void 0) this._notice = {
			kind: "error",
			text: B("error.invalid_reset_target")
		}, this.requestUpdate();
		else {
			this._busy = !0, this._notice = void 0, this.requestUpdate();
			try {
				await e.callService(ll, ul, { entity_id: t }), this._notice = {
					kind: "success",
					text: B("config.reset.success")
				}, await this._load();
			} catch (e) {
				this._notice = {
					kind: "error",
					text: H(`error.${W(e) ?? ""}`, "error.unknown")
				};
			} finally {
				this._busy = !1, this.requestUpdate();
			}
		}
	}
};
function eu(e, t) {
	return Array.isArray(e) && Array.isArray(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e === t;
}
// src/format.ts
function X() {
	return z.t("overview.none");
}
function tu(e, t, n = 2) {
	if (e === void 0 || !Number.isFinite(e)) return X();
	try {
		return new Intl.NumberFormat(t.locale?.language ?? t.language, { maximumFractionDigits: n }).format(e);
	} catch {
		return String(e);
	}
}
function Z(e, t, n, r = 2) {
	let i = tu(e, n, r);
	return i === X() ? i : `${i} ${t}`;
}
function Q(e, t) {
	if (e === void 0) return X();
	let n = new Date(e);
	if (Number.isNaN(n.getTime())) return X();
	try {
		return new Intl.DateTimeFormat(t.locale?.language ?? t.language, {
			hour: "2-digit",
			minute: "2-digit",
			...t.locale?.time_format === "12" ? { hour12: !0 } : {}
		}).format(n);
	} catch {
		return e;
	}
}
function nu(e) {
	return e === void 0 ? X() : z.t(e ? "common.yes" : "common.no");
}
function ru(e, t) {
	return e === void 0 ? X() : ca(`${t}.${e}`) ?? e;
}
// src/diagnostics-widget.ts
var iu = class extends U {
	static {
		this.properties = {
			...U.properties,
			thermostatId: {
				attribute: !1,
				type: String
			}
		};
	}
	static {
		this.styles = nn`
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
	}
	constructor() {
		super(), this.thermostatId = "";
	}
	render() {
		let e = this.hass;
		if (e === void 0 || this.thermostatId === "") return A``;
		let t = dc(e, this.thermostatId);
		return t === void 0 ? A`<p>${B("diagnostics.no_sensor")}</p>` : A`
      <h2>${B("contribution.diagnostics.title")}</h2>
      ${this._renderState(e, t)} ${this._renderGuardrails(e, t)}
    `;
	}
	_renderState(e, t) {
		let n = K(t, es), r = K(t, as), i = K(t, is), a = el(t, ts), o = G(t, ns), s = K(t, rs), c = G(t, "elapsed_on_min") ?? G(t, "elapsed_off_min"), l = el(t, os), u = K(t, ss);
		return A`
      <dl>
        ${this._entry(B("diagnostics.phase"), B(rc(n)))}
        ${this._entry(B("diagnostics.heating"), nu(a))}
        ${this._entry(B("diagnostics.on_percent"), o === void 0 ? X() : `${Math.round(o * 100)} %`)}
        ${this._entry(B("diagnostics.level"), s ?? X())}
        ${this._entry(B("diagnostics.elapsed"), c === void 0 ? X() : `${Z(c, "min", e, 1)}`)}
        ${this._entry(B("diagnostics.reason"), ru(r, "reason"))}
        ${this._entry(B("diagnostics.next"), Q(i, e))}
        ${this._entry(B("diagnostics.boost"), l === !0 ? `${B("common.yes")} — ${Q(u, e)}` : nu(l))}
      </dl>
    `;
	}
	_renderGuardrails(e, t) {
		let n = G(t, cs), r = G(t, ls), i = G(t, us), a = G(t, ds), o = G(t, ec), s = G(t, tc);
		return A`
      <h3>${B("diagnostics.guardrails")}</h3>
      <dl>
        ${this._entry(B("diagnostics.hysteresis"), n === void 0 || r === void 0 ? X() : `${Z(n, "°C", e, 2)} / ${Z(r, "°C", e, 2)}`)}
        ${this._entry(B("diagnostics.min_on_off"), i === void 0 || a === void 0 ? X() : `${Z(i, "min", e, 0)} / ${Z(a, "min", e, 0)}`)}
        ${this._entry(B("diagnostics.cooldown"), Z(o, "min", e, 0))}
        ${this._entry(B("diagnostics.safety"), Z(s, "°C", e, 1))}
      </dl>
    `;
	}
	_entry(e, t) {
		return A`
      <dt>${e}</dt>
      <dd class=${t === X() ? "missing" : N}>${t}</dd>
    `;
	}
}, 
// src/overview-widget.ts
au = class extends U {
	static {
		this.styles = nn`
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
	}
	render() {
		let e = this.hass;
		if (e === void 0) return A``;
		let t = lc(e);
		return t.length === 0 ? A`` : A`
      <h2>${B("overview.title")}</h2>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th>${B("overview.column.thermostat")}</th>
              <th>${B("overview.column.phase")}</th>
              <th>${B("overview.column.reason")}</th>
              <th>${B("overview.column.next")}</th>
            </tr>
          </thead>
          <tbody>
            ${t.map((t) => function(e, t) {
			let n = dc(e, t), r = K(n, es), i = K(n, as), a = K(n, is);
			return A`
    <tr>
      <td>${uc(e, t)}</td>
      <td>${B(rc(r))}</td>
      <td class=${i === void 0 ? "missing" : ""}>
        ${ru(i, "reason")}
      </td>
      <td class=${a === void 0 ? "missing" : ""}>
        ${Q(a, e)}
      </td>
    </tr>
  `;
		}(e, t))}
          </tbody>
        </table>
      </div>
    `;
	}
}, 
// src/main.ts
$ = "vtherm_pellet_stove";
function ou(e, t) {
	customElements.get(e) === void 0 && customElements.define(e, t);
}
ou("vtherm-pellet-config", dl), ou("vtherm-pellet-overview", au), ou("vtherm-pellet-diagnostics", iu), function(e = {}) {
	return rt ??= ct(e.registry ?? customElements, e.timeout ?? 1e4);
}(), function(e) {
	(function(e) {
		let t = function(e) {
			let t = [];
			if (!c(e)) return [{
				path: "definition",
				message: "The definition must be an object with an 'id' and 'contributions'"
			}];
			let n = e.id;
			l(n) || t.push({
				path: "id",
				message: "'id' is required and must be a non-empty string"
			});
			let r = e.translations;
			c(r) && c(r.english) || t.push({
				path: "translations",
				message: "'translations' is required and must be made with defineTranslations: a plugin needs at least an English catalog"
			});
			let i = e.contributions;
			if (!c(i)) return t.push({
				path: "contributions",
				message: "'contributions' is required and must be an object with the contributions by hook"
			}), t;
			for (let [e, r] of Object.entries(i)) {
				if (!er.includes(e)) {
					t.push({
						path: `contributions.${e}`,
						message: `Unknown hook '${e}', expected one of ${er.join(", ")}`
					});
					continue;
				}
				if (!Array.isArray(r)) {
					t.push({
						path: `contributions.${e}`,
						message: "The contributions of a hook must be a list"
					});
					continue;
				}
				let i = /* @__PURE__ */ new Map();
				r.forEach((r, a) => {
					let o = `contributions.${e}[${a}]`, s = m(l(n) ? n : "", e, r, o, t);
					if (s !== void 0) {
						let n = i.get(s);
						n === void 0 ? i.set(s, a) : t.push({
							path: `${o}.id`,
							message: `The identifier ${u(s)} is already used by contributions.${e}[${n}]`
						});
					}
				});
			}
			return t;
		}(e);
		if (t.length > 0) throw new or(t);
	})(e), function() {
		let e = globalThis.VThermUiPluginRegistry;
		if (e === void 0) throw new h();
		return e;
	}().register(e);
}({
	id: $,
	translations: z,
	contributions: {
		global_widget: [{
			id: `${$}.widget.overview`,
			component: "vtherm-pellet-overview",
			size: { columns: 2 },
			placement: { last: !0 },
			visible: ({ hass: e }) => lc(e).length > 0
		}],
		thermostat_widget: [{
			id: `${$}.widget.diagnostics`,
			component: "vtherm-pellet-diagnostics",
			size: {
				columns: 1,
				rows: 2
			},
			placement: { last: !0 },
			visible: ({ hass: e, thermostatId: t }) => cc(e, t)
		}],
		thermostat_config: [{
			id: `${$}.tab.settings`,
			title: "contribution.card.title",
			icon: "mdi:stove",
			component: "vtherm-pellet-config",
			group: "core:features",
			placement: { last: !0 },
			save_actions: "component",
			visible: ({ hass: e, thermostatId: t }) => cc(e, t)
		}],
		general_config: [{
			id: `${$}.tab.global`,
			title: "contribution.card.title",
			icon: "mdi:stove",
			component: "vtherm-pellet-config",
			group: "core:features",
			placement: { last: !0 },
			save_actions: "component"
		}]
	}
});
