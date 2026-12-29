import { UmbLitElement as he } from "@umbraco-cms/backoffice/lit-element";
import { css as Y, property as B, state as y, customElement as q, LitElement as ue, nothing as z, html as c, repeat as G } from "@umbraco-cms/backoffice/external/lit";
import { UMB_NOTIFICATION_CONTEXT as de } from "@umbraco-cms/backoffice/notification";
import { umbConfirmModal as pe } from "@umbraco-cms/backoffice/modal";
const g = "/umbraco/management/api/v1/cache-manager", f = {
  credentials: "include",
  headers: { Accept: "application/json" }
};
class fe {
  async getCaches() {
    const t = await fetch(`${g}/caches`, f);
    if (!t.ok)
      throw new Error(`Failed to load caches (HTTP ${t.status}).`);
    return await t.json();
  }
  async clearKey(t, a) {
    const s = `store=${encodeURIComponent(t)}&key=${encodeURIComponent(a)}`, r = await fetch(`${g}/key?${s}`, {
      ...f,
      method: "DELETE"
    });
    if (!r.ok)
      throw new Error(`Failed to clear '${a}' (HTTP ${r.status}).`);
    return await r.json();
  }
  /**
   * Clears an explicit batch in ONE request. Deliberately not a client-side loop over clearKey:
   * the server clears a whole batch in two cache enumerations per store, where N requests would
   * cost 2N, and a mid-loop failure would leave the view inconsistent until the next refresh.
   */
  async clearKeys(t) {
    const a = await fetch(`${g}/keys`, {
      ...f,
      method: "DELETE",
      headers: { ...f.headers, "Content-Type": "application/json" },
      body: JSON.stringify({ items: t })
    });
    if (!a.ok)
      throw new Error(`Failed to clear the selected entries (HTTP ${a.status}).`);
    return await a.json();
  }
  async clearAll() {
    const t = await fetch(`${g}/all`, {
      ...f,
      method: "DELETE"
    });
    if (!t.ok)
      throw new Error(`Failed to clear all caches (HTTP ${t.status}).`);
    return await t.json();
  }
  async clearCustom(t) {
    const a = t ? `?store=${encodeURIComponent(t)}` : "", s = await fetch(`${g}/custom${a}`, {
      ...f,
      method: "DELETE"
    });
    if (!s.ok)
      throw new Error(`Failed to clear your cache (HTTP ${s.status}).`);
    return await s.json();
  }
  /**
   * The complement of clearCustom. Weaker than clearAll by construction — the server can only
   * remove entries it can enumerate, where clearAll uses each store's native Clear().
   */
  async clearSystem(t) {
    const a = t ? `?store=${encodeURIComponent(t)}` : "", s = await fetch(`${g}/system${a}`, {
      ...f,
      method: "DELETE"
    });
    if (!s.ok)
      throw new Error(`Failed to clear the Umbraco & system cache (HTTP ${s.status}).`);
    return await s.json();
  }
}
const ye = 50;
function me(e, t, a = ye) {
  const s = Math.max(1, Math.ceil(e.length / a)), r = Math.min(Math.max(t, 0), s - 1), o = r * a;
  return {
    items: e.slice(o, o + a),
    // 0-based, matching the `_pages` record. <uui-pagination> counts from 1; the dashboard converts
    // at that one boundary rather than making every index here ambiguous.
    page: r,
    pageCount: s
  };
}
const ge = "\0", u = (e, t) => `${e}${ge}${t}`;
function we(e, t) {
  const a = /* @__PURE__ */ new Set();
  for (const s of t)
    for (const r of s.entries)
      a.add(u(s.store, r.key));
  return new Set([...e].filter((s) => a.has(s)));
}
function be(e) {
  return new Set(e.map((t) => u(t.store, t.key)));
}
function ke(e, t, a) {
  const s = new Set(e);
  for (const r of t)
    s.delete(u(r.store, r.key));
  for (const r of be(a))
    s.add(r);
  return s;
}
function _e(e, t) {
  if (!e) return null;
  const a = Date.parse(e);
  return Number.isNaN(a) ? null : a - t;
}
function ve(e, t) {
  if (t === "none") return "never";
  if (t === "unknown" || e === null) return "—";
  if (e <= 0) return "expired";
  const a = Math.floor(e / 1e3);
  if (a < 60) return `${a}s`;
  const s = Math.floor(a / 60), r = a % 60;
  if (s < 60) return `${s}m ${String(r).padStart(2, "0")}s`;
  const o = Math.floor(s / 60), l = s % 60;
  if (o < 24) return `${o}h ${l}m`;
  const M = Math.floor(o / 24), ce = o % 24;
  return `${M}d ${ce}h`;
}
function $e(e, t) {
  return t === "none" || t === "unknown" || e === null ? !1 : e > 0 && e < 6e4;
}
const C = /* @__PURE__ */ new Set();
let x;
function Ce(e) {
  C.add(e), x ??= setInterval(() => {
    for (const a of [...C])
      a();
  }, 1e3);
  let t = !1;
  return () => {
    t || (t = !0, C.delete(e), C.size === 0 && x !== void 0 && (clearInterval(x), x = void 0));
  };
}
var xe = Object.defineProperty, Ee = Object.getOwnPropertyDescriptor, J = (e) => {
  throw TypeError(e);
}, T = (e, t, a, s) => {
  for (var r = s > 1 ? void 0 : s ? Ee(t, a) : t, o = e.length - 1, l; o >= 0; o--)
    (l = e[o]) && (r = (s ? l(t, a, r) : l(r)) || r);
  return s && r && xe(t, a, r), r;
}, Q = (e, t, a) => t.has(e) || J("Cannot " + a), Te = (e, t, a) => (Q(e, t, "read from private field"), a ? a.call(e) : t.get(e)), Se = (e, t, a) => t.has(e) ? J("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), W = (e, t, a, s) => (Q(e, t, "write to private field"), t.set(e, a), a), k;
let w = class extends ue {
  constructor() {
    super(...arguments), this.kind = "unknown", this._now = Date.now(), Se(this, k);
  }
  connectedCallback() {
    super.connectedCallback(), this._now = Date.now(), W(this, k, Ce(() => {
      this._now = Date.now();
    }));
  }
  disconnectedCallback() {
    var e;
    (e = Te(this, k)) == null || e.call(this), W(this, k, void 0), super.disconnectedCallback();
  }
  render() {
    const e = _e(this.expiresAt, this._now);
    return c`
      <span class=${$e(e, this.kind) ? "expiry soon" : "expiry"}
        >${ve(e, this.kind)}</span
      >
      ${this.kind === "sliding" ? c`<span class="sliding" title="The clock resets each time the entry is read"
            >(sliding)</span
          >` : z}
    `;
  }
};
k = /* @__PURE__ */ new WeakMap();
w.styles = Y`
    :host {
      /* Countdown and its "(sliding)" note are one reading — keep them on a single line rather
         than letting the note drop under the time and make the row twice as tall. */
      white-space: nowrap;
    }
    .expiry {
      font-variant-numeric: tabular-nums;
    }
    .expiry.soon {
      color: var(--uui-color-danger);
      font-weight: bold;
    }
    .sliding {
      color: var(--uui-color-text-alt);
      font-size: var(--uui-type-small-size);
      margin-left: var(--uui-size-space-2);
    }
  `;
T([
  B({ attribute: !1 })
], w.prototype, "expiresAt", 2);
T([
  B({ attribute: !1 })
], w.prototype, "kind", 2);
T([
  y()
], w.prototype, "_now", 2);
w = T([
  q("cache-manager-expiry")
], w);
var Me = Object.defineProperty, Pe = Object.getOwnPropertyDescriptor, V = (e) => {
  throw TypeError(e);
}, m = (e, t, a, s) => {
  for (var r = s > 1 ? void 0 : s ? Pe(t, a) : t, o = e.length - 1, l; o >= 0; o--)
    (l = e[o]) && (r = (s ? l(t, a, r) : l(r)) || r);
  return s && r && Me(t, a, r), r;
}, A = (e, t, a) => t.has(e) || V("Cannot " + a), d = (e, t, a) => (A(e, t, "read from private field"), a ? a.call(e) : t.get(e)), P = (e, t, a) => t.has(e) ? V("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), Ue = (e, t, a, s) => (A(e, t, "write to private field"), t.set(e, a), a), n = (e, t, a) => (A(e, t, "access private method"), a), p, _, i, v, D, O, R, F, X, Z, K, L, E, ee, te, j, H, S, b, $, ae, se, ie, ne, re, oe, U, I, N, le;
let h = class extends he {
  constructor() {
    super(), P(this, i), this._loading = !0, this._working = !1, this._stores = [], this._filter = "", this._selected = /* @__PURE__ */ new Set(), this._pages = {}, P(this, p, new fe()), P(this, _), this.consumeContext(de, (e) => {
      Ue(this, _, e);
    });
  }
  connectedCallback() {
    super.connectedCallback(), n(this, i, v).call(this);
  }
  render() {
    return c`
      <umb-body-layout headline="Cache Manager">
        <div slot="header" class="toolbar">
          <uui-input
            class="search"
            type="search"
            label="Filter key"
            placeholder="Filter key…"
            .value=${this._filter}
            @input=${(e) => n(this, i, Z).call(this, e.target.value)}
          ></uui-input>

          <uui-button
            look="secondary"
            label="Refresh"
            .disabled=${this._working}
            @click=${() => n(this, i, v).call(this)}
          >
            <uui-icon name="icon-sync"></uui-icon> Refresh
          </uui-button>

          <uui-button
            look="primary"
            color="danger"
            label="Clear everything"
            .disabled=${this._working}
            @click=${() => n(this, i, re).call(this)}
          >
            Clear everything
          </uui-button>
        </div>

        ${this._loading ? c`<uui-loader></uui-loader>` : G(
      this._stores,
      (e) => e.store,
      (e) => n(this, i, oe).call(this, e)
    )}
      </umb-body-layout>
    `;
  }
};
p = /* @__PURE__ */ new WeakMap();
_ = /* @__PURE__ */ new WeakMap();
i = /* @__PURE__ */ new WeakSet();
v = async function() {
  this._loading = !0;
  try {
    this._stores = await d(this, p).getCaches(), this._selected = we(this._selected, this._stores);
  } catch (e) {
    n(this, i, S).call(this, e);
  } finally {
    this._loading = !1;
  }
};
D = function(e, t) {
  const a = this._filter.trim().toLowerCase();
  return e.entries.filter(
    (s) => s.isSystem === t && (!a || s.key.toLowerCase().includes(a))
  );
};
O = function(e) {
  return n(this, i, D).call(this, e, !1);
};
R = function(e) {
  return n(this, i, D).call(this, e, !0);
};
F = function(e, t) {
  return u(e.store, t ? "system" : "custom");
};
X = function(e, t, a) {
  this._pages = { ...this._pages, [n(this, i, F).call(this, e, t)]: a };
};
Z = function(e) {
  this._filter = e, this._pages = {};
};
K = function(e) {
  return e.entries.filter((t) => !t.isSystem).length;
};
L = function(e) {
  return e.entries.filter((t) => t.isSystem).length;
};
E = function(e, t) {
  return this._selected.has(u(e, t));
};
ee = function(e, t, a) {
  const s = new Set(this._selected);
  a ? s.add(u(e, t)) : s.delete(u(e, t)), this._selected = s;
};
te = function(e, t, a) {
  const s = new Set(this._selected);
  for (const r of t) {
    const o = u(e.store, r.key);
    a ? s.add(o) : s.delete(o);
  }
  this._selected = s;
};
j = function(e, t) {
  return (t ? n(this, i, R).call(this, e) : n(this, i, O).call(this, e)).filter((s) => n(this, i, E).call(this, e.store, s.key)).map((s) => ({ store: e.store, key: s.key }));
};
H = function(e) {
  d(this, _)?.peek("positive", { data: { message: e } });
};
S = function(e) {
  const t = e instanceof Error ? e.message : "Something went wrong.";
  d(this, _)?.peek("danger", { data: { message: t } });
};
b = async function(e, t, a) {
  try {
    return await pe(this, { headline: e, content: t, confirmLabel: a, color: "danger" }), !0;
  } catch {
    return !1;
  }
};
$ = async function(e, t) {
  this._working = !0;
  try {
    const a = await e();
    n(this, i, H).call(this, a.message ?? t), await n(this, i, v).call(this);
  } catch (a) {
    n(this, i, S).call(this, a);
  } finally {
    this._working = !1;
  }
};
ae = async function(e, t) {
  await n(this, i, b).call(this, "Clear cache entry", `Remove '${t.key}' from ${e.displayName}? This cannot be undone.`, "Clear") && await n(this, i, $).call(this, () => d(this, p).clearKey(e.store, t.key), "Entry cleared.");
};
se = async function(e) {
  const t = n(this, i, K).call(this, e);
  await n(this, i, b).call(this, "Clear your cache", `Remove your project's ${t} cached entr${t === 1 ? "y" : "ies"} from ${e.displayName}? Umbraco's own caches are left alone. This cannot be undone.`, "Clear your cache") && await n(this, i, $).call(this, () => d(this, p).clearCustom(e.store), "Your cache was cleared.");
};
ie = async function(e) {
  const t = n(this, i, L).call(this, e);
  await n(this, i, b).call(this, "Clear Umbraco & system cache", `Remove ${t} Umbraco or system cached entr${t === 1 ? "y" : "ies"} from ${e.displayName}? Your project's own keys are left alone. Pages may be slower until these caches rebuild. This cannot be undone.`, "Clear system cache") && await n(this, i, $).call(this, () => d(this, p).clearSystem(e.store), "Umbraco & system cache was cleared.");
};
ne = async function(e, t) {
  const a = n(this, i, j).call(this, e, t);
  if (a.length === 0) return;
  const s = t ? "Umbraco & system cache" : "your cache";
  if (await n(this, i, b).call(this, "Clear selected cache entries", `Remove ${a.length} selected entr${a.length === 1 ? "y" : "ies"} from ${s} in ${e.displayName}?` + (t ? ` ${a.length === 1 ? "It is an" : "These are"} Umbraco or system ${a.length === 1 ? "key" : "keys"}.` : "") + " This cannot be undone.", "Clear selected")) {
    this._working = !0;
    try {
      const o = await d(this, p).clearKeys(a);
      n(this, i, H).call(this, o.message ?? "Selected entries cleared."), await n(this, i, v).call(this), this._selected = ke(this._selected, a, o.failed ?? []);
    } catch (o) {
      n(this, i, S).call(this, o);
    } finally {
      this._working = !1;
    }
  }
};
re = async function() {
  await n(this, i, b).call(this, "Clear entire cache", "Clear EVERY entry in both stores, including Umbraco's own caches? Pages may be slower until caches rebuild. This cannot be undone.", "Clear everything") && await n(this, i, $).call(this, () => d(this, p).clearAll(), "All caches cleared.");
};
oe = function(e) {
  if (!e.keysAvailable)
    return c`
        <uui-box headline=${e.displayName}>
          ${n(this, i, I).call(this, e)}
          <p class="note">${e.note ?? "Keys could not be enumerated on this runtime."}</p>
        </uui-box>
      `;
  const t = n(this, i, O).call(this, e), a = n(this, i, R).call(this, e);
  return c`
      <uui-box headline=${e.displayName}>
        ${n(this, i, I).call(this, e)}

        <div class="section-head">
          <h4>Your cache (${t.length})</h4>
          <div class="section-actions">
            ${n(this, i, U).call(this, e, !1)}
            <uui-button
              look="secondary"
              color="danger"
              label="Clear your cache"
              .disabled=${this._working || n(this, i, K).call(this, e) === 0}
              @click=${() => n(this, i, se).call(this, e)}
            >
              Clear your cache
            </uui-button>
          </div>
        </div>

        ${t.length === 0 ? c`<p class="note">No keys from your project to show.</p>` : n(this, i, N).call(this, e, t, !1)}

        <details class="system">
          <!-- The <summary> IS this section's head — same flex row, same <h4> as "Your cache"
               above, so an open section reads identically. Not "Umbraco cache": this also holds
               OpenIddict, third-party packages, and framework entries — anything that isn't the
               host site's own. -->
          <summary>
            <h4>Umbraco &amp; system cache (${a.length})</h4>
            <!-- stopPropagation is load-bearing: a click anywhere in a <summary> toggles the
                 disclosure, so without it either button would also collapse the section out from
                 under the user. It also catches the click uui-button synthesises from a Space
                 keypress. -->
            <span
              class="section-actions"
              @click=${(s) => s.stopPropagation()}
            >
              ${n(this, i, U).call(this, e, !0)}
              <uui-button
                look="secondary"
                color="danger"
                label="Clear system cache"
                .disabled=${this._working || n(this, i, L).call(this, e) === 0}
                @click=${() => n(this, i, ie).call(this, e)}
              >
                Clear system cache
              </uui-button>
            </span>
          </summary>
          ${a.length === 0 ? c`<p class="note">No Umbraco or system keys to show.</p>` : n(this, i, N).call(this, e, a, !0)}
        </details>
      </uui-box>
    `;
};
U = function(e, t) {
  const a = n(this, i, j).call(this, e, t).length;
  return c`
      <uui-button
        look="secondary"
        color="danger"
        label="Clear selected"
        .disabled=${this._working || a === 0}
        @click=${() => n(this, i, ne).call(this, e, t)}
      >
        Clear selected (${a})
      </uui-button>
    `;
};
I = function(e) {
  return e.description ? c`<span slot="headline" class="store-description">${e.description}</span>` : z;
};
N = function(e, t, a) {
  const s = me(t, this._pages[n(this, i, F).call(this, e, a)] ?? 0), r = s.items.filter((l) => n(this, i, E).call(this, e.store, l.key)).length, o = s.items.length > 0 && r === s.items.length;
  return c`
      <uui-table>
        <uui-table-head>
          <uui-table-head-cell class="pick">
            <uui-checkbox
              aria-label="Select all shown"
              .checked=${o}
              .indeterminate=${r > 0 && !o}
              @change=${(l) => n(this, i, te).call(this, e, s.items, l.target.checked)}
            ></uui-checkbox>
          </uui-table-head-cell>
          <uui-table-head-cell>Key</uui-table-head-cell>
          <uui-table-head-cell>Type</uui-table-head-cell>
          <uui-table-head-cell>Expires</uui-table-head-cell>
          <uui-table-head-cell></uui-table-head-cell>
        </uui-table-head>
        ${G(
    s.items,
    (l) => l.key,
    (l) => c`
            <uui-table-row>
              <uui-table-cell class="pick">
                <uui-checkbox
                  aria-label="Select ${l.key}"
                  .checked=${n(this, i, E).call(this, e.store, l.key)}
                  @change=${(M) => n(this, i, ee).call(this, e.store, l.key, M.target.checked)}
                ></uui-checkbox>
              </uui-table-cell>
              <uui-table-cell><span class="key">${l.key}</span></uui-table-cell>
              <uui-table-cell>${l.valueType ?? "—"}</uui-table-cell>
              <uui-table-cell class="expires">
                <cache-manager-expiry
                  .expiresAt=${l.expiresAt}
                  .kind=${l.expiryKind}
                ></cache-manager-expiry>
              </uui-table-cell>
              <uui-table-cell class="actions">
                <uui-button
                  look="secondary"
                  color="danger"
                  label="Clear ${l.key}"
                  .disabled=${this._working}
                  @click=${() => n(this, i, ae).call(this, e, l)}
                >
                  Clear
                </uui-button>
              </uui-table-cell>
            </uui-table-row>
          `
  )}
      </uui-table>
      ${n(this, i, le).call(this, e, a, s)}
    `;
};
le = function(e, t, a) {
  return a.pageCount <= 1 ? z : c`
      <div class="pager">
        <uui-pagination
          label=${`${e.displayName}, ${t ? "Umbraco & system cache" : "your cache"}`}
          .total=${a.pageCount}
          .current=${a.page + 1}
          @change=${(s) => (
    // uui-pagination counts from 1, _pages from 0. This is the only place the two meet.
    n(this, i, X).call(this, e, t, s.target.current - 1)
  )}
        ></uui-pagination>
      </div>
    `;
};
h.styles = Y`
    :host {
      display: block;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      /* The whole cluster sits right: the filter leads it, and the action buttons still end at
         the bar's right edge rather than being pushed across it. */
      justify-content: flex-end;
      gap: var(--uui-size-space-4);
      width: 100%;
    }
    .toolbar .search {
      /* A narrow refinement, not the page's main control — fixed width instead of flex-grow. */
      flex: 0 0 220px;
      min-width: 0;
    }
    uui-box {
      margin: var(--uui-size-layout-1);
    }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--uui-size-space-3);
      margin-bottom: var(--uui-size-space-3);
    }
    .section-head h4 {
      margin: 0;
    }
    .section-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--uui-size-space-3);
    }
    details.system {
      margin-top: var(--uui-size-space-5);
      border-top: 1px solid var(--uui-color-divider);
      padding-top: var(--uui-size-space-3);
    }
    /* The summary IS the section head — same declarations as .section-head, so an open system
       section matches "Your cache" above it. */
    details.system summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--uui-size-space-3);
      cursor: pointer;
      /* Firefox's marker survives display:flex; the ::-webkit- rule below covers the rest. */
      list-style: none;
    }
    details.system[open] summary {
      /* Matches .section-head's gap above its table. Collapsed, the summary is the whole section
         and needs no trailing space. */
      margin-bottom: var(--uui-size-space-3);
    }
    details.system summary h4 {
      display: flex;
      align-items: center;
      margin: 0;
    }
    /* display:flex on a <summary> drops the native disclosure triangle in Chromium and WebKit, so
       we draw our own. CSS-only on purpose: a <uui-symbol-expand> would need the open state
       mirrored into a Lit @state, making a self-sufficient <details> controlled for decoration. */
    details.system summary::-webkit-details-marker {
      display: none;
    }
    details.system summary h4::before {
      content: "";
      width: 0;
      height: 0;
      border-left: 5px solid currentColor;
      border-top: 4px solid transparent;
      border-bottom: 4px solid transparent;
      margin-right: var(--uui-size-space-2);
      transition: transform 100ms ease;
    }
    details.system[open] summary h4::before {
      transform: rotate(90deg);
    }
    /* Collapsed, the buttons would act on rows the user has not seen — "Clear system cache" would
       wipe every platform entry in the store sight unseen. They appear with the table. */
    details.system:not([open]) summary .section-actions {
      display: none;
    }
    .note {
      color: var(--uui-color-text-alt);
      font-style: italic;
    }
    .store-description {
      /* Rendered inside uui-box's <h5>, so every heading font property has to be undone —
         otherwise the description reads as a second, smaller headline. */
      display: block;
      margin: var(--uui-size-space-1) 0 0;
      color: var(--uui-color-text-alt);
      font-size: var(--uui-type-small-size);
      font-weight: normal;
      line-height: 1.4;
      text-transform: none;
      letter-spacing: normal;
    }
    .key {
      font-family: var(--uui-font-monospace, monospace);
      word-break: break-all;
    }
    .expires {
      /* Countdown and its "(sliding)" note are one reading — keep them on a single line rather
         than letting the note drop under the time and make the row twice as tall. The countdown's
         own text styling lives in cacheExpiry.element.ts: shadow DOM encapsulates it, so this
         stylesheet cannot reach inside <cache-manager-expiry>. */
      white-space: nowrap;
    }
    .pager {
      /* The grey band the backoffice's own pagers sit on. They get it for free by sitting on the
         page background; ours is inside a uui-box, whose surface is white, so the band has to be
         drawn here. Both are TOKENS, not literals: surface-alt is #f3f3f5 in the light theme and
         #373e47 in the dark one, so hardcoding the grey would break dark mode.

         The padding lives on this wrapper rather than on uui-pagination itself: the element sizes
         its visible page buttons from its own offsetWidth, which INCLUDES its padding, so padding
         it directly would have it claim ~24px it cannot draw in and fit one button too many. */
      background-color: var(--uui-color-surface-alt);
      border-top: 1px solid var(--uui-color-divider-standalone);
      padding: var(--uui-size-space-4);
      margin-top: var(--uui-size-layout-1);
    }
    uui-pagination {
      /* Block, matching the backoffice's own umb-collection-pagination. Load-bearing as well as
         conventional: the element declares no :host display of its own, and shrink-wrapped it would
         measure the buttons it already has instead of the space available to it. */
      display: block;
    }
    .pick {
      /* Shrink-to-fit: the column holds a bare checkbox, so it must not claim a share of the
         table's width or add row height. */
      width: 1px;
      white-space: nowrap;
      padding-right: 0;
      vertical-align: middle;
    }
    .pick uui-checkbox {
      display: block;
      line-height: 0;
    }
    .actions {
      text-align: right;
    }
  `;
m([
  y()
], h.prototype, "_loading", 2);
m([
  y()
], h.prototype, "_working", 2);
m([
  y()
], h.prototype, "_stores", 2);
m([
  y()
], h.prototype, "_filter", 2);
m([
  y()
], h.prototype, "_selected", 2);
m([
  y()
], h.prototype, "_pages", 2);
h = m([
  q("cache-manager-dashboard")
], h);
export {
  h as CacheManagerDashboardElement
};
//# sourceMappingURL=cacheManager.element.js.map
