(function() {
    const l = document.createElement("link").relList;
    if (l && l.supports && l.supports("modulepreload"))
        return;
    for (const c of document.querySelectorAll('link[rel="modulepreload"]'))
        u(c);
    new MutationObserver(c => {
        for (const f of c)
            if (f.type === "childList")
                for (const d of f.addedNodes)
                    d.tagName === "LINK" && d.rel === "modulepreload" && u(d)
    }
    ).observe(document, {
        childList: !0,
        subtree: !0
    });
    function s(c) {
        const f = {};
        return c.integrity && (f.integrity = c.integrity),
        c.referrerPolicy && (f.referrerPolicy = c.referrerPolicy),
        c.crossOrigin === "use-credentials" ? f.credentials = "include" : c.crossOrigin === "anonymous" ? f.credentials = "omit" : f.credentials = "same-origin",
        f
    }
    function u(c) {
        if (c.ep)
            return;
        c.ep = !0;
        const f = s(c);
        fetch(c.href, f)
    }
}
)();
const Or = [];
let dg = !0;
const hg = console.error;
function em(i) {
    Or.length > 5 || !dg || Or.push(i)
}
function mg(i) {
    Or.push({
        type: "runtime",
        args: i
    })
}
function gg(i) {
    i.preventDefault()
}
function Uy(i) {
    try {
        const l = i.find(s => s instanceof Error);
        if (l && l.stack)
            em({
                type: "console.error",
                args: l
            });
        else if (i.length > 0) {
            const s = i.map(c => typeof c == "object" ? JSON.stringify(c) : String(c)).join(" ")
              , u = new Error(s);
            em({
                type: "console.error",
                args: u
            })
        }
    } catch (l) {
        console.warn(l)
    }
}
window.addEventListener("error", mg);
window.addEventListener("unhandledrejection", gg);
console.error = function(...l) {
    Uy(l),
    hg.apply(this, l)
}
;
function Hy() {
    return window.removeEventListener("error", mg),
    window.removeEventListener("unhandledrejection", gg),
    console.error = hg,
    dg = !1,
    Or
}
const By = 1e3
  , tm = Symbol("postMessageResponseTimeout");
let br = 0;
const ao = "*";
class Qa {
    client;
    baseTimeout;
    waitRes = new Map;
    removeListeners = new Set;
    clear;
    constructor(l, s) {
        this.client = l,
        this.baseTimeout = s?.timeout || By;
        const u = this.emitResponse.bind(this);
        this.clear = () => {
            window.removeEventListener("message", u)
        }
        ,
        window.addEventListener("message", u)
    }
    destroy() {
        this.clear(),
        this.removeListeners.forEach(l => l())
    }
    isTimeout(l) {
        return l === tm
    }
    post(l, s, u) {
        br++;
        const {timeout: c, origin: f=ao} = u || {};
        return this.client.postMessage({
            data: s,
            id: br,
            type: l
        }, f),
        new Promise(d => {
            this.waitRes.set(br, m => {
                d(m)
            }
            ),
            setTimeout( () => {
                this.waitRes.delete(br),
                d(tm)
            }
            , c || this.baseTimeout)
        }
        )
    }
    on(l, s, u) {
        const {once: c, origin: f=ao} = u || {}
          , d = async g => {
            const {id: p, type: x, data: v} = g.data;
            let E;
            x === l && (E = await s(v),
            console.log(l, c, E, v),
            (p && f === g.origin || f === ao) && g.source?.postMessage({
                fromType: l,
                id: p,
                data: E
            }, g.origin),
            c && m())
        }
        ;
        window.addEventListener("message", d);
        const m = () => {
            window.removeEventListener("message", d),
            this.removeListeners.delete(m)
        }
        ;
        return this.removeListeners.add(m),
        m
    }
    emitResponse(l) {
        const s = l.data
          , {id: u, data: c} = s
          , f = this.waitRes.get(u);
        f && f(c)
    }
}
class qy {
    #e = new WeakMap;
    #n;
    #a;
    #t = !1;
    constructor() {
        this.#n = HTMLElement.prototype.addEventListener,
        this.#a = HTMLElement.prototype.removeEventListener
    }
    patch() {
        if (this.#t)
            return;
        const l = this;
        HTMLElement.prototype.addEventListener = function(s, u, c) {
            return l.#l(this, s, u),
            l.#n.call(this, s, u, c)
        }
        ,
        HTMLElement.prototype.removeEventListener = function(s, u, c) {
            return l.#i(this, s, u),
            l.#a.call(this, s, u, c)
        }
        ,
        this.#t = !0,
        console.log("[EventListenerRegistry] ✅ addEventListener patched")
    }
    unpatch() {
        this.#t && (HTMLElement.prototype.addEventListener = this.#n,
        HTMLElement.prototype.removeEventListener = this.#a,
        this.#t = !1,
        console.log("[EventListenerRegistry] ⚠️ addEventListener unpatched"))
    }
    #l(l, s, u) {
        let c = this.#e.get(l);
        c || (c = new Map,
        this.#e.set(l, c));
        let f = c.get(s);
        f || (f = new Set,
        c.set(s, f)),
        f.add(u)
    }
    #i(l, s, u) {
        const c = this.#e.get(l);
        if (!c)
            return;
        const f = c.get(s);
        f && (f.delete(u),
        f.size === 0 && c.delete(s))
    }
    hasListeners(l, s) {
        const u = this.#e.get(l);
        return !u || u.size === 0 ? !1 : s ? s.some(c => {
            const f = u.get(c);
            return f && f.size > 0
        }
        ) : !0
    }
    getEventTypes(l) {
        const s = this.#e.get(l);
        return s ? Array.from(s.keys()) : []
    }
    getListenerCount(l, s) {
        const u = this.#e.get(l);
        if (!u)
            return 0;
        const c = u.get(s);
        return c ? c.size : 0
    }
    getDebugInfo() {
        return {
            patched: this.#t,
            note: "WeakMap is used for automatic memory cleanup. Cannot enumerate elements."
        }
    }
    getElementDebugInfo(l) {
        const s = this.#e.get(l);
        return s ? {
            element: l,
            tag: l.tagName,
            className: l.className,
            hasListeners: !0,
            eventTypes: Array.from(s.keys()),
            totalListeners: Array.from(s.values()).reduce( (u, c) => u + c.size, 0)
        } : {
            element: l,
            hasListeners: !1,
            eventTypes: [],
            totalListeners: 0
        }
    }
}
const Xa = new qy
  , pg = ["click", "dblclick", "contextmenu", "mousedown", "mouseup", "mousemove", "mouseenter", "mouseleave", "mouseover", "mouseout", "touchstart", "touchmove", "touchend", "touchcancel", "pointerdown", "pointerup", "pointermove", "pointerenter", "pointerleave", "pointerover", "pointerout", "pointercancel"];
function Uo(i) {
    return Xa.hasListeners(i, pg)
}
function yg(i) {
    return Xa.getEventTypes(i).filter(s => pg.includes(s))
}
function vg(i) {
    const l = yg(i)
      , s = {};
    return l.forEach(u => {
        s[u] = Xa.getListenerCount(i, u)
    }
    ),
    {
        hasEvents: l.length > 0,
        eventTypes: l,
        listeners: s
    }
}
function ky(i) {
    return Xa.getElementDebugInfo(i)
}
function xg(i=window) {
    Xa.patch(),
    i.__eventListenerRegistry__ = {
        hasListeners: Uo,
        getEventTypes: yg,
        getDetail: vg,
        getDebugInfo: () => Xa.getDebugInfo(),
        getElementDebugInfo: ky
    },
    console.log("[EnhancedEventDetector] ✅ Initialized and patched addEventListener")
}
typeof window < "u" && xg(window);
const Ho = ["onClick", "onDoubleClick", "onContextMenu", "onMouseDown", "onMouseUp", "onPointerDown", "onPointerUp", "onTouchStart", "onTouchEnd", "onDragStart", "onDrop", "onChange", "onSubmit", "onKeyDown", "onKeyUp"];
function Bo(i) {
    const l = Object.keys(i).find(s => s.startsWith("__reactFiber$") || s.startsWith("__reactInternalInstance$"));
    return l ? i[l] : null
}
function bg(i) {
    return !i || typeof i != "object" ? !1 : Ho.some(l => typeof i[l] == "function")
}
function Gy(i) {
    return !i || typeof i != "object" ? [] : Ho.filter(l => typeof i[l] == "function")
}
function Sg(i) {
    let l = Bo(i);
    for (; l; ) {
        if (l.memoizedProps && bg(l.memoizedProps))
            return !0;
        l = l.return || null
    }
    return !1
}
function Eg(i) {
    const l = {
        hasEvents: !1,
        events: []
    };
    let s = Bo(i);
    for (; s; ) {
        if (s.memoizedProps) {
            const u = Gy(s.memoizedProps);
            if (u.length > 0) {
                l.hasEvents = !0;
                const c = s.type?.displayName || s.type?.name || s.elementType?.name || "Unknown";
                l.events.push({
                    componentName: c,
                    eventNames: u,
                    props: s.memoizedProps
                })
            }
        }
        s = s.return || null
    }
    return l
}
function wg(i) {
    const l = Bo(i);
    return !l || !l.memoizedProps ? !1 : bg(l.memoizedProps)
}
function _g(i=window) {
    i.__reactEventDetector__ = {
        hasReactInteractionEvents: Sg,
        getReactInteractionEventsDetail: Eg,
        hasReactInteractionEventsOnSelf: wg,
        REACT_EVENT_PROPS: Ho
    },
    console.log("[ReactEventDetector] Injected to window.__reactEventDetector__")
}
typeof window < "u" && _g(window);
function Cg(i) {
    return i ? Sg(i) || Uo(i) : !1
}
function Yy(i) {
    return i ? wg(i) || Uo(i) : !1
}
function qo(i) {
    const l = Eg(i)
      , s = vg(i);
    return {
        hasEvents: l.hasEvents || s.hasEvents,
        react: l,
        native: s
    }
}
function ko(i) {
    if (!i)
        return {
            error: "selector is required"
        };
    const l = document.querySelector(i);
    if (!l)
        return {
            error: "Element not found",
            selector: i
        };
    const s = qo(l);
    return {
        selector: i,
        hasEvents: s.hasEvents
    }
}
function Ag(i, l) {
    if (typeof i != "number" || typeof l != "number")
        return {
            error: "x and y must be numbers"
        };
    const s = document.elementFromPoint(i, l);
    if (!s)
        return {
            error: "No element at point",
            x: i,
            y: l
        };
    const u = qo(s);
    return {
        x: i,
        y: l,
        hasEvents: u.hasEvents
    }
}
function Vy(i) {
    return i.map(l => ({
        element: l,
        hasEvents: Cg(l)
    }))
}
function Ng(i) {
    return i.map(l => ({
        selector: l,
        result: ko(l)
    }))
}
const nm = "1.0.0";
function Xy() {
    window.__interactionDetector__ = {
        hasInteractionEvents: Cg,
        hasInteractionEventsOnSelf: Yy,
        getDetail: qo,
        checkBySelector: ko,
        checkByPoint: Ag,
        checkMultiple: Vy,
        checkMultipleSelectors: Ng,
        version: nm
    },
    console.log(`[InteractionDetector] Global API initialized (v${nm})`)
}
function Qy() {
    const i = new Qa(window.parent);
    i.on("checkInteraction", l => {
        const {selector: s, x: u, y: c} = l || {};
        return s ? ko(s) : typeof u == "number" && typeof c == "number" ? Ag(u, c) : {
            error: "Invalid params: need selector or (x, y)"
        }
    }
    ),
    i.on("checkMultipleSelectors", l => {
        const {selectors: s} = l || {};
        return !s || !Array.isArray(s) ? {
            error: "selectors array is required"
        } : Ng(s)
    }
    ),
    console.log("[InteractionDetector] PostMessage listener initialized")
}
function Zy() {
    xg(),
    _g(),
    Xy(),
    Qy(),
    console.log("[Continue] Module fully initialized")
}
function Fy(i) {
    return i && i.__esModule && Object.prototype.hasOwnProperty.call(i, "default") ? i.default : i
}
function Ky(i) {
    if (Object.prototype.hasOwnProperty.call(i, "__esModule"))
        return i;
    var l = i.default;
    if (typeof l == "function") {
        var s = function u() {
            var c = !1;
            try {
                c = this instanceof u
            } catch {}
            return c ? Reflect.construct(l, arguments, this.constructor) : l.apply(this, arguments)
        };
        s.prototype = l.prototype
    } else
        s = {};
    return Object.defineProperty(s, "__esModule", {
        value: !0
    }),
    Object.keys(i).forEach(function(u) {
        var c = Object.getOwnPropertyDescriptor(i, u);
        Object.defineProperty(s, u, c.get ? c : {
            enumerable: !0,
            get: function() {
                return i[u]
            }
        })
    }),
    s
}
var kl = {}, lo = {}, io = {}, ro = {}, am;
function Jy() {
    if (am)
        return ro;
    am = 1;
    const i = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("");
    return ro.encode = function(l) {
        if (0 <= l && l < i.length)
            return i[l];
        throw new TypeError("Must be between 0 and 63: " + l)
    }
    ,
    ro
}
var lm;
function Tg() {
    if (lm)
        return io;
    lm = 1;
    const i = Jy()
      , l = 5
      , s = 1 << l
      , u = s - 1
      , c = s;
    function f(d) {
        return d < 0 ? (-d << 1) + 1 : (d << 1) + 0
    }
    return io.encode = function(m) {
        let g = "", p, x = f(m);
        do
            p = x & u,
            x >>>= l,
            x > 0 && (p |= c),
            g += i.encode(p);
        while (x > 0);
        return g
    }
    ,
    io
}
var Lt = {};
const $y = {}
  , Wy = Object.freeze(Object.defineProperty({
    __proto__: null,
    default: $y
}, Symbol.toStringTag, {
    value: "Module"
}))
  , Iy = Ky(Wy);
var so, im;
function Py() {
    return im || (im = 1,
    so = typeof URL == "function" ? URL : Iy.URL),
    so
}
var rm;
function zr() {
    if (rm)
        return Lt;
    rm = 1;
    const i = Py();
    function l(V, Q, F) {
        if (Q in V)
            return V[Q];
        if (arguments.length === 3)
            return F;
        throw new Error('"' + Q + '" is a required argument.')
    }
    Lt.getArg = l;
    const s = (function() {
        return !("__proto__"in Object.create(null))
    }
    )();
    function u(V) {
        return V
    }
    function c(V) {
        return d(V) ? "$" + V : V
    }
    Lt.toSetString = s ? u : c;
    function f(V) {
        return d(V) ? V.slice(1) : V
    }
    Lt.fromSetString = s ? u : f;
    function d(V) {
        if (!V)
            return !1;
        const Q = V.length;
        if (Q < 9 || V.charCodeAt(Q - 1) !== 95 || V.charCodeAt(Q - 2) !== 95 || V.charCodeAt(Q - 3) !== 111 || V.charCodeAt(Q - 4) !== 116 || V.charCodeAt(Q - 5) !== 111 || V.charCodeAt(Q - 6) !== 114 || V.charCodeAt(Q - 7) !== 112 || V.charCodeAt(Q - 8) !== 95 || V.charCodeAt(Q - 9) !== 95)
            return !1;
        for (let F = Q - 10; F >= 0; F--)
            if (V.charCodeAt(F) !== 36)
                return !1;
        return !0
    }
    function m(V, Q) {
        return V === Q ? 0 : V === null ? 1 : Q === null ? -1 : V > Q ? 1 : -1
    }
    function g(V, Q) {
        let F = V.generatedLine - Q.generatedLine;
        return F !== 0 || (F = V.generatedColumn - Q.generatedColumn,
        F !== 0) || (F = m(V.source, Q.source),
        F !== 0) || (F = V.originalLine - Q.originalLine,
        F !== 0) || (F = V.originalColumn - Q.originalColumn,
        F !== 0) ? F : m(V.name, Q.name)
    }
    Lt.compareByGeneratedPositionsInflated = g;
    function p(V) {
        return JSON.parse(V.replace(/^\)]}'[^\n]*\n/, ""))
    }
    Lt.parseSourceMapInput = p;
    const x = "http:"
      , v = `${x}//host`;
    function E(V) {
        return Q => {
            const F = M(Q)
              , ne = T(Q)
              , oe = new i(Q,ne);
            V(oe);
            const fe = oe.toString();
            return F === "absolute" ? fe : F === "scheme-relative" ? fe.slice(x.length) : F === "path-absolute" ? fe.slice(v.length) : k(ne, fe)
        }
    }
    function S(V, Q) {
        return new i(V,Q).toString()
    }
    function w(V, Q) {
        let F = 0;
        do {
            const ne = V + F++;
            if (Q.indexOf(ne) === -1)
                return ne
        } while (!0)
    }
    function T(V) {
        const Q = V.split("..").length - 1
          , F = w("p", V);
        let ne = `${v}/`;
        for (let oe = 0; oe < Q; oe++)
            ne += `${F}/`;
        return ne
    }
    const _ = /^[A-Za-z0-9\+\-\.]+:/;
    function M(V) {
        return V[0] === "/" ? V[1] === "/" ? "scheme-relative" : "path-absolute" : _.test(V) ? "absolute" : "path-relative"
    }
    function k(V, Q) {
        typeof V == "string" && (V = new i(V)),
        typeof Q == "string" && (Q = new i(Q));
        const F = Q.pathname.split("/")
          , ne = V.pathname.split("/");
        for (ne.length > 0 && !ne[ne.length - 1] && ne.pop(); F.length > 0 && ne.length > 0 && F[0] === ne[0]; )
            F.shift(),
            ne.shift();
        return ne.map( () => "..").concat(F).join("/") + Q.search + Q.hash
    }
    const Y = E(V => {
        V.pathname = V.pathname.replace(/\/?$/, "/")
    }
    )
      , K = E(V => {
        V.href = new i(".",V.toString()).toString()
    }
    )
      , W = E(V => {}
    );
    Lt.normalize = W;
    function ue(V, Q) {
        const F = M(Q)
          , ne = M(V);
        if (V = Y(V),
        F === "absolute")
            return S(Q, void 0);
        if (ne === "absolute")
            return S(Q, V);
        if (F === "scheme-relative")
            return W(Q);
        if (ne === "scheme-relative")
            return S(Q, S(V, v)).slice(x.length);
        if (F === "path-absolute")
            return W(Q);
        if (ne === "path-absolute")
            return S(Q, S(V, v)).slice(v.length);
        const oe = T(Q + V)
          , fe = S(Q, S(V, oe));
        return k(oe, fe)
    }
    Lt.join = ue;
    function I(V, Q) {
        const F = ye(V, Q);
        return typeof F == "string" ? F : W(Q)
    }
    Lt.relative = I;
    function ye(V, Q) {
        if (M(V) !== M(Q))
            return null;
        const ne = T(V + Q)
          , oe = new i(V,ne)
          , fe = new i(Q,ne);
        try {
            new i("",fe.toString())
        } catch {
            return null
        }
        return fe.protocol !== oe.protocol || fe.user !== oe.user || fe.password !== oe.password || fe.hostname !== oe.hostname || fe.port !== oe.port ? null : k(oe, fe)
    }
    function Ce(V, Q, F) {
        V && M(Q) === "path-absolute" && (Q = Q.replace(/^\//, ""));
        let ne = W(Q || "");
        return V && (ne = ue(V, ne)),
        F && (ne = ue(K(F), ne)),
        ne
    }
    return Lt.computeSourceURL = Ce,
    Lt
}
var uo = {}, sm;
function Og() {
    if (sm)
        return uo;
    sm = 1;
    class i {
        constructor() {
            this._array = [],
            this._set = new Map
        }
        static fromArray(s, u) {
            const c = new i;
            for (let f = 0, d = s.length; f < d; f++)
                c.add(s[f], u);
            return c
        }
        size() {
            return this._set.size
        }
        add(s, u) {
            const c = this.has(s)
              , f = this._array.length;
            (!c || u) && this._array.push(s),
            c || this._set.set(s, f)
        }
        has(s) {
            return this._set.has(s)
        }
        indexOf(s) {
            const u = this._set.get(s);
            if (u >= 0)
                return u;
            throw new Error('"' + s + '" is not in the set.')
        }
        at(s) {
            if (s >= 0 && s < this._array.length)
                return this._array[s];
            throw new Error("No element indexed by " + s)
        }
        toArray() {
            return this._array.slice()
        }
    }
    return uo.ArraySet = i,
    uo
}
var oo = {}, um;
function ev() {
    if (um)
        return oo;
    um = 1;
    const i = zr();
    function l(u, c) {
        const f = u.generatedLine
          , d = c.generatedLine
          , m = u.generatedColumn
          , g = c.generatedColumn;
        return d > f || d == f && g >= m || i.compareByGeneratedPositionsInflated(u, c) <= 0
    }
    class s {
        constructor() {
            this._array = [],
            this._sorted = !0,
            this._last = {
                generatedLine: -1,
                generatedColumn: 0
            }
        }
        unsortedForEach(c, f) {
            this._array.forEach(c, f)
        }
        add(c) {
            l(this._last, c) ? (this._last = c,
            this._array.push(c)) : (this._sorted = !1,
            this._array.push(c))
        }
        toArray() {
            return this._sorted || (this._array.sort(i.compareByGeneratedPositionsInflated),
            this._sorted = !0),
            this._array
        }
    }
    return oo.MappingList = s,
    oo
}
var om;
function Rg() {
    if (om)
        return lo;
    om = 1;
    const i = Tg()
      , l = zr()
      , s = Og().ArraySet
      , u = ev().MappingList;
    class c {
        constructor(d) {
            d || (d = {}),
            this._file = l.getArg(d, "file", null),
            this._sourceRoot = l.getArg(d, "sourceRoot", null),
            this._skipValidation = l.getArg(d, "skipValidation", !1),
            this._sources = new s,
            this._names = new s,
            this._mappings = new u,
            this._sourcesContents = null
        }
        static fromSourceMap(d) {
            const m = d.sourceRoot
              , g = new c({
                file: d.file,
                sourceRoot: m
            });
            return d.eachMapping(function(p) {
                const x = {
                    generated: {
                        line: p.generatedLine,
                        column: p.generatedColumn
                    }
                };
                p.source != null && (x.source = p.source,
                m != null && (x.source = l.relative(m, x.source)),
                x.original = {
                    line: p.originalLine,
                    column: p.originalColumn
                },
                p.name != null && (x.name = p.name)),
                g.addMapping(x)
            }),
            d.sources.forEach(function(p) {
                let x = p;
                m != null && (x = l.relative(m, p)),
                g._sources.has(x) || g._sources.add(x);
                const v = d.sourceContentFor(p);
                v != null && g.setSourceContent(p, v)
            }),
            g
        }
        addMapping(d) {
            const m = l.getArg(d, "generated")
              , g = l.getArg(d, "original", null);
            let p = l.getArg(d, "source", null)
              , x = l.getArg(d, "name", null);
            this._skipValidation || this._validateMapping(m, g, p, x),
            p != null && (p = String(p),
            this._sources.has(p) || this._sources.add(p)),
            x != null && (x = String(x),
            this._names.has(x) || this._names.add(x)),
            this._mappings.add({
                generatedLine: m.line,
                generatedColumn: m.column,
                originalLine: g && g.line,
                originalColumn: g && g.column,
                source: p,
                name: x
            })
        }
        setSourceContent(d, m) {
            let g = d;
            this._sourceRoot != null && (g = l.relative(this._sourceRoot, g)),
            m != null ? (this._sourcesContents || (this._sourcesContents = Object.create(null)),
            this._sourcesContents[l.toSetString(g)] = m) : this._sourcesContents && (delete this._sourcesContents[l.toSetString(g)],
            Object.keys(this._sourcesContents).length === 0 && (this._sourcesContents = null))
        }
        applySourceMap(d, m, g) {
            let p = m;
            if (m == null) {
                if (d.file == null)
                    throw new Error(`SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, or the source map's "file" property. Both were omitted.`);
                p = d.file
            }
            const x = this._sourceRoot;
            x != null && (p = l.relative(x, p));
            const v = this._mappings.toArray().length > 0 ? new s : this._sources
              , E = new s;
            this._mappings.unsortedForEach(function(S) {
                if (S.source === p && S.originalLine != null) {
                    const _ = d.originalPositionFor({
                        line: S.originalLine,
                        column: S.originalColumn
                    });
                    _.source != null && (S.source = _.source,
                    g != null && (S.source = l.join(g, S.source)),
                    x != null && (S.source = l.relative(x, S.source)),
                    S.originalLine = _.line,
                    S.originalColumn = _.column,
                    _.name != null && (S.name = _.name))
                }
                const w = S.source;
                w != null && !v.has(w) && v.add(w);
                const T = S.name;
                T != null && !E.has(T) && E.add(T)
            }, this),
            this._sources = v,
            this._names = E,
            d.sources.forEach(function(S) {
                const w = d.sourceContentFor(S);
                w != null && (g != null && (S = l.join(g, S)),
                x != null && (S = l.relative(x, S)),
                this.setSourceContent(S, w))
            }, this)
        }
        _validateMapping(d, m, g, p) {
            if (m && typeof m.line != "number" && typeof m.column != "number")
                throw new Error("original.line and original.column are not numbers -- you probably meant to omit the original mapping entirely and only map the generated position. If so, pass null for the original mapping instead of an object with empty or null values.");
            if (!(d && "line"in d && "column"in d && d.line > 0 && d.column >= 0 && !m && !g && !p)) {
                if (!(d && "line"in d && "column"in d && m && "line"in m && "column"in m && d.line > 0 && d.column >= 0 && m.line > 0 && m.column >= 0 && g))
                    throw new Error("Invalid mapping: " + JSON.stringify({
                        generated: d,
                        source: g,
                        original: m,
                        name: p
                    }))
            }
        }
        _serializeMappings() {
            let d = 0, m = 1, g = 0, p = 0, x = 0, v = 0, E = "", S, w, T, _;
            const M = this._mappings.toArray();
            for (let k = 0, Y = M.length; k < Y; k++) {
                if (w = M[k],
                S = "",
                w.generatedLine !== m)
                    for (d = 0; w.generatedLine !== m; )
                        S += ";",
                        m++;
                else if (k > 0) {
                    if (!l.compareByGeneratedPositionsInflated(w, M[k - 1]))
                        continue;
                    S += ","
                }
                S += i.encode(w.generatedColumn - d),
                d = w.generatedColumn,
                w.source != null && (_ = this._sources.indexOf(w.source),
                S += i.encode(_ - v),
                v = _,
                S += i.encode(w.originalLine - 1 - p),
                p = w.originalLine - 1,
                S += i.encode(w.originalColumn - g),
                g = w.originalColumn,
                w.name != null && (T = this._names.indexOf(w.name),
                S += i.encode(T - x),
                x = T)),
                E += S
            }
            return E
        }
        _generateSourcesContent(d, m) {
            return d.map(function(g) {
                if (!this._sourcesContents)
                    return null;
                m != null && (g = l.relative(m, g));
                const p = l.toSetString(g);
                return Object.prototype.hasOwnProperty.call(this._sourcesContents, p) ? this._sourcesContents[p] : null
            }, this)
        }
        toJSON() {
            const d = {
                version: this._version,
                sources: this._sources.toArray(),
                names: this._names.toArray(),
                mappings: this._serializeMappings()
            };
            return this._file != null && (d.file = this._file),
            this._sourceRoot != null && (d.sourceRoot = this._sourceRoot),
            this._sourcesContents && (d.sourcesContent = this._generateSourcesContent(d.sources, d.sourceRoot)),
            d
        }
        toString() {
            return JSON.stringify(this.toJSON())
        }
    }
    return c.prototype._version = 3,
    lo.SourceMapGenerator = c,
    lo
}
var Gl = {}, co = {}, cm;
function tv() {
    return cm || (cm = 1,
    (function(i) {
        i.GREATEST_LOWER_BOUND = 1,
        i.LEAST_UPPER_BOUND = 2;
        function l(s, u, c, f, d, m) {
            const g = Math.floor((u - s) / 2) + s
              , p = d(c, f[g], !0);
            return p === 0 ? g : p > 0 ? u - g > 1 ? l(g, u, c, f, d, m) : m === i.LEAST_UPPER_BOUND ? u < f.length ? u : -1 : g : g - s > 1 ? l(s, g, c, f, d, m) : m == i.LEAST_UPPER_BOUND ? g : s < 0 ? -1 : s
        }
        i.search = function(u, c, f, d) {
            if (c.length === 0)
                return -1;
            let m = l(-1, c.length, u, c, f, d || i.GREATEST_LOWER_BOUND);
            if (m < 0)
                return -1;
            for (; m - 1 >= 0 && f(c[m], c[m - 1], !0) === 0; )
                --m;
            return m
        }
    }
    )(co)),
    co
}
var Sr = {
    exports: {}
}, fm;
function jg() {
    if (fm)
        return Sr.exports;
    fm = 1;
    let i = null;
    return Sr.exports = function() {
        if (typeof i == "string")
            return fetch(i).then(s => s.arrayBuffer());
        if (i instanceof ArrayBuffer)
            return Promise.resolve(i);
        throw new Error("You must provide the string URL or ArrayBuffer contents of lib/mappings.wasm by calling SourceMapConsumer.initialize({ 'lib/mappings.wasm': ... }) before using SourceMapConsumer")
    }
    ,
    Sr.exports.initialize = l => {
        i = l
    }
    ,
    Sr.exports
}
var fo, dm;
function nv() {
    if (dm)
        return fo;
    dm = 1;
    const i = jg();
    function l() {
        this.generatedLine = 0,
        this.generatedColumn = 0,
        this.lastGeneratedColumn = null,
        this.source = null,
        this.originalLine = null,
        this.originalColumn = null,
        this.name = null
    }
    let s = null;
    return fo = function() {
        if (s)
            return s;
        const c = [];
        return s = i().then(f => WebAssembly.instantiate(f, {
            env: {
                mapping_callback(d, m, g, p, x, v, E, S, w, T) {
                    const _ = new l;
                    _.generatedLine = d + 1,
                    _.generatedColumn = m,
                    g && (_.lastGeneratedColumn = p - 1),
                    x && (_.source = v,
                    _.originalLine = E + 1,
                    _.originalColumn = S,
                    w && (_.name = T)),
                    c[c.length - 1](_)
                },
                start_all_generated_locations_for() {
                    console.time("all_generated_locations_for")
                },
                end_all_generated_locations_for() {
                    console.timeEnd("all_generated_locations_for")
                },
                start_compute_column_spans() {
                    console.time("compute_column_spans")
                },
                end_compute_column_spans() {
                    console.timeEnd("compute_column_spans")
                },
                start_generated_location_for() {
                    console.time("generated_location_for")
                },
                end_generated_location_for() {
                    console.timeEnd("generated_location_for")
                },
                start_original_location_for() {
                    console.time("original_location_for")
                },
                end_original_location_for() {
                    console.timeEnd("original_location_for")
                },
                start_parse_mappings() {
                    console.time("parse_mappings")
                },
                end_parse_mappings() {
                    console.timeEnd("parse_mappings")
                },
                start_sort_by_generated_location() {
                    console.time("sort_by_generated_location")
                },
                end_sort_by_generated_location() {
                    console.timeEnd("sort_by_generated_location")
                },
                start_sort_by_original_location() {
                    console.time("sort_by_original_location")
                },
                end_sort_by_original_location() {
                    console.timeEnd("sort_by_original_location")
                }
            }
        })).then(f => ({
            exports: f.instance.exports,
            withMappingCallback: (d, m) => {
                c.push(d);
                try {
                    m()
                } finally {
                    c.pop()
                }
            }
        })).then(null, f => {
            throw s = null,
            f
        }
        ),
        s
    }
    ,
    fo
}
var hm;
function av() {
    if (hm)
        return Gl;
    hm = 1;
    const i = zr()
      , l = tv()
      , s = Og().ArraySet;
    Tg();
    const u = jg()
      , c = nv()
      , f = Symbol("smcInternal");
    class d {
        constructor(E, S) {
            return E == f ? Promise.resolve(this) : p(E, S)
        }
        static initialize(E) {
            u.initialize(E["lib/mappings.wasm"])
        }
        static fromSourceMap(E, S) {
            return x(E, S)
        }
        static async with(E, S, w) {
            const T = await new d(E,S);
            try {
                return await w(T)
            } finally {
                T.destroy()
            }
        }
        eachMapping(E, S, w) {
            throw new Error("Subclasses must implement eachMapping")
        }
        allGeneratedPositionsFor(E) {
            throw new Error("Subclasses must implement allGeneratedPositionsFor")
        }
        destroy() {
            throw new Error("Subclasses must implement destroy")
        }
    }
    d.prototype._version = 3,
    d.GENERATED_ORDER = 1,
    d.ORIGINAL_ORDER = 2,
    d.GREATEST_LOWER_BOUND = 1,
    d.LEAST_UPPER_BOUND = 2,
    Gl.SourceMapConsumer = d;
    class m extends d {
        constructor(E, S) {
            return super(f).then(w => {
                let T = E;
                typeof E == "string" && (T = i.parseSourceMapInput(E));
                const _ = i.getArg(T, "version")
                  , M = i.getArg(T, "sources").map(String)
                  , k = i.getArg(T, "names", [])
                  , Y = i.getArg(T, "sourceRoot", null)
                  , K = i.getArg(T, "sourcesContent", null)
                  , W = i.getArg(T, "mappings")
                  , ue = i.getArg(T, "file", null)
                  , I = i.getArg(T, "x_google_ignoreList", null);
                if (_ != w._version)
                    throw new Error("Unsupported version: " + _);
                return w._sourceLookupCache = new Map,
                w._names = s.fromArray(k.map(String), !0),
                w._sources = s.fromArray(M, !0),
                w._absoluteSources = s.fromArray(w._sources.toArray().map(function(ye) {
                    return i.computeSourceURL(Y, ye, S)
                }), !0),
                w.sourceRoot = Y,
                w.sourcesContent = K,
                w._mappings = W,
                w._sourceMapURL = S,
                w.file = ue,
                w.x_google_ignoreList = I,
                w._computedColumnSpans = !1,
                w._mappingsPtr = 0,
                w._wasm = null,
                c().then(ye => (w._wasm = ye,
                w))
            }
            )
        }
        _findSourceIndex(E) {
            const S = this._sourceLookupCache.get(E);
            if (typeof S == "number")
                return S;
            const w = i.computeSourceURL(null, E, this._sourceMapURL);
            if (this._absoluteSources.has(w)) {
                const _ = this._absoluteSources.indexOf(w);
                return this._sourceLookupCache.set(E, _),
                _
            }
            const T = i.computeSourceURL(this.sourceRoot, E, this._sourceMapURL);
            if (this._absoluteSources.has(T)) {
                const _ = this._absoluteSources.indexOf(T);
                return this._sourceLookupCache.set(E, _),
                _
            }
            return -1
        }
        static fromSourceMap(E, S) {
            return new m(E.toString())
        }
        get sources() {
            return this._absoluteSources.toArray()
        }
        _getMappingsPtr() {
            return this._mappingsPtr === 0 && this._parseMappings(),
            this._mappingsPtr
        }
        _parseMappings() {
            const E = this._mappings
              , S = E.length
              , w = this._wasm.exports.allocate_mappings(S) >>> 0
              , T = new Uint8Array(this._wasm.exports.memory.buffer,w,S);
            for (let M = 0; M < S; M++)
                T[M] = E.charCodeAt(M);
            const _ = this._wasm.exports.parse_mappings(w);
            if (!_) {
                const M = this._wasm.exports.get_last_error();
                let k = `Error parsing mappings (code ${M}): `;
                switch (M) {
                case 1:
                    k += "the mappings contained a negative line, column, source index, or name index";
                    break;
                case 2:
                    k += "the mappings contained a number larger than 2**32";
                    break;
                case 3:
                    k += "reached EOF while in the middle of parsing a VLQ";
                    break;
                case 4:
                    k += "invalid base 64 character while parsing a VLQ";
                    break;
                default:
                    k += "unknown error code";
                    break
                }
                throw new Error(k)
            }
            this._mappingsPtr = _
        }
        eachMapping(E, S, w) {
            const T = S || null
              , _ = w || d.GENERATED_ORDER;
            this._wasm.withMappingCallback(M => {
                M.source !== null && (M.source = this._absoluteSources.at(M.source),
                M.name !== null && (M.name = this._names.at(M.name))),
                this._computedColumnSpans && M.lastGeneratedColumn === null && (M.lastGeneratedColumn = 1 / 0),
                E.call(T, M)
            }
            , () => {
                switch (_) {
                case d.GENERATED_ORDER:
                    this._wasm.exports.by_generated_location(this._getMappingsPtr());
                    break;
                case d.ORIGINAL_ORDER:
                    this._wasm.exports.by_original_location(this._getMappingsPtr());
                    break;
                default:
                    throw new Error("Unknown order of iteration.")
                }
            }
            )
        }
        allGeneratedPositionsFor(E) {
            let S = i.getArg(E, "source");
            const w = i.getArg(E, "line")
              , T = E.column || 0;
            if (S = this._findSourceIndex(S),
            S < 0)
                return [];
            if (w < 1)
                throw new Error("Line numbers must be >= 1");
            if (T < 0)
                throw new Error("Column numbers must be >= 0");
            const _ = [];
            return this._wasm.withMappingCallback(M => {
                let k = M.lastGeneratedColumn;
                this._computedColumnSpans && k === null && (k = 1 / 0),
                _.push({
                    line: M.generatedLine,
                    column: M.generatedColumn,
                    lastColumn: k
                })
            }
            , () => {
                this._wasm.exports.all_generated_locations_for(this._getMappingsPtr(), S, w - 1, "column"in E, T)
            }
            ),
            _
        }
        destroy() {
            this._mappingsPtr !== 0 && (this._wasm.exports.free_mappings(this._mappingsPtr),
            this._mappingsPtr = 0)
        }
        computeColumnSpans() {
            this._computedColumnSpans || (this._wasm.exports.compute_column_spans(this._getMappingsPtr()),
            this._computedColumnSpans = !0)
        }
        originalPositionFor(E) {
            const S = {
                generatedLine: i.getArg(E, "line"),
                generatedColumn: i.getArg(E, "column")
            };
            if (S.generatedLine < 1)
                throw new Error("Line numbers must be >= 1");
            if (S.generatedColumn < 0)
                throw new Error("Column numbers must be >= 0");
            let w = i.getArg(E, "bias", d.GREATEST_LOWER_BOUND);
            w == null && (w = d.GREATEST_LOWER_BOUND);
            let T;
            if (this._wasm.withMappingCallback(_ => T = _, () => {
                this._wasm.exports.original_location_for(this._getMappingsPtr(), S.generatedLine - 1, S.generatedColumn, w)
            }
            ),
            T && T.generatedLine === S.generatedLine) {
                let _ = i.getArg(T, "source", null);
                _ !== null && (_ = this._absoluteSources.at(_));
                let M = i.getArg(T, "name", null);
                return M !== null && (M = this._names.at(M)),
                {
                    source: _,
                    line: i.getArg(T, "originalLine", null),
                    column: i.getArg(T, "originalColumn", null),
                    name: M
                }
            }
            return {
                source: null,
                line: null,
                column: null,
                name: null
            }
        }
        hasContentsOfAllSources() {
            return this.sourcesContent ? this.sourcesContent.length >= this._sources.size() && !this.sourcesContent.some(function(E) {
                return E == null
            }) : !1
        }
        sourceContentFor(E, S) {
            if (!this.sourcesContent)
                return null;
            const w = this._findSourceIndex(E);
            if (w >= 0)
                return this.sourcesContent[w];
            if (S)
                return null;
            throw new Error('"' + E + '" is not in the SourceMap.')
        }
        generatedPositionFor(E) {
            let S = i.getArg(E, "source");
            if (S = this._findSourceIndex(S),
            S < 0)
                return {
                    line: null,
                    column: null,
                    lastColumn: null
                };
            const w = {
                source: S,
                originalLine: i.getArg(E, "line"),
                originalColumn: i.getArg(E, "column")
            };
            if (w.originalLine < 1)
                throw new Error("Line numbers must be >= 1");
            if (w.originalColumn < 0)
                throw new Error("Column numbers must be >= 0");
            let T = i.getArg(E, "bias", d.GREATEST_LOWER_BOUND);
            T == null && (T = d.GREATEST_LOWER_BOUND);
            let _;
            if (this._wasm.withMappingCallback(M => _ = M, () => {
                this._wasm.exports.generated_location_for(this._getMappingsPtr(), w.source, w.originalLine - 1, w.originalColumn, T)
            }
            ),
            _ && _.source === w.source) {
                let M = _.lastGeneratedColumn;
                return this._computedColumnSpans && M === null && (M = 1 / 0),
                {
                    line: i.getArg(_, "generatedLine", null),
                    column: i.getArg(_, "generatedColumn", null),
                    lastColumn: M
                }
            }
            return {
                line: null,
                column: null,
                lastColumn: null
            }
        }
    }
    m.prototype.consumer = d,
    Gl.BasicSourceMapConsumer = m;
    class g extends d {
        constructor(E, S) {
            return super(f).then(w => {
                let T = E;
                typeof E == "string" && (T = i.parseSourceMapInput(E));
                const _ = i.getArg(T, "version")
                  , M = i.getArg(T, "sections");
                if (_ != w._version)
                    throw new Error("Unsupported version: " + _);
                let k = {
                    line: -1,
                    column: 0
                };
                return Promise.all(M.map(Y => {
                    if (Y.url)
                        throw new Error("Support for url field in sections not implemented.");
                    const K = i.getArg(Y, "offset")
                      , W = i.getArg(K, "line")
                      , ue = i.getArg(K, "column");
                    if (W < k.line || W === k.line && ue < k.column)
                        throw new Error("Section offsets must be ordered and non-overlapping.");
                    return k = K,
                    new d(i.getArg(Y, "map"),S).then(ye => ({
                        generatedOffset: {
                            generatedLine: W + 1,
                            generatedColumn: ue + 1
                        },
                        consumer: ye
                    }))
                }
                )).then(Y => (w._sections = Y,
                w))
            }
            )
        }
        get sources() {
            const E = [];
            for (let S = 0; S < this._sections.length; S++)
                for (let w = 0; w < this._sections[S].consumer.sources.length; w++)
                    E.push(this._sections[S].consumer.sources[w]);
            return E
        }
        originalPositionFor(E) {
            const S = {
                generatedLine: i.getArg(E, "line"),
                generatedColumn: i.getArg(E, "column")
            }
              , w = l.search(S, this._sections, function(_, M) {
                const k = _.generatedLine - M.generatedOffset.generatedLine;
                return k || _.generatedColumn - (M.generatedOffset.generatedColumn - 1)
            })
              , T = this._sections[w];
            return T ? T.consumer.originalPositionFor({
                line: S.generatedLine - (T.generatedOffset.generatedLine - 1),
                column: S.generatedColumn - (T.generatedOffset.generatedLine === S.generatedLine ? T.generatedOffset.generatedColumn - 1 : 0),
                bias: E.bias
            }) : {
                source: null,
                line: null,
                column: null,
                name: null
            }
        }
        hasContentsOfAllSources() {
            return this._sections.every(function(E) {
                return E.consumer.hasContentsOfAllSources()
            })
        }
        sourceContentFor(E, S) {
            for (let w = 0; w < this._sections.length; w++) {
                const _ = this._sections[w].consumer.sourceContentFor(E, !0);
                if (_)
                    return _
            }
            if (S)
                return null;
            throw new Error('"' + E + '" is not in the SourceMap.')
        }
        _findSectionIndex(E) {
            for (let S = 0; S < this._sections.length; S++) {
                const {consumer: w} = this._sections[S];
                if (w._findSourceIndex(E) !== -1)
                    return S
            }
            return -1
        }
        generatedPositionFor(E) {
            const S = this._findSectionIndex(i.getArg(E, "source"))
              , w = S >= 0 ? this._sections[S] : null
              , T = S >= 0 && S + 1 < this._sections.length ? this._sections[S + 1] : null
              , _ = w && w.consumer.generatedPositionFor(E);
            if (_ && _.line !== null) {
                const M = w.generatedOffset.generatedLine - 1
                  , k = w.generatedOffset.generatedColumn - 1;
                return _.line === 1 && (_.column += k,
                typeof _.lastColumn == "number" && (_.lastColumn += k)),
                _.lastColumn === 1 / 0 && T && _.line === T.generatedOffset.generatedLine && (_.lastColumn = T.generatedOffset.generatedColumn - 2),
                _.line += M,
                _
            }
            return {
                line: null,
                column: null,
                lastColumn: null
            }
        }
        allGeneratedPositionsFor(E) {
            const S = this._findSectionIndex(i.getArg(E, "source"))
              , w = S >= 0 ? this._sections[S] : null
              , T = S >= 0 && S + 1 < this._sections.length ? this._sections[S + 1] : null;
            return w ? w.consumer.allGeneratedPositionsFor(E).map(_ => {
                const M = w.generatedOffset.generatedLine - 1
                  , k = w.generatedOffset.generatedColumn - 1;
                return _.line === 1 && (_.column += k,
                typeof _.lastColumn == "number" && (_.lastColumn += k)),
                _.lastColumn === 1 / 0 && T && _.line === T.generatedOffset.generatedLine && (_.lastColumn = T.generatedOffset.generatedColumn - 2),
                _.line += M,
                _
            }
            ) : []
        }
        eachMapping(E, S, w) {
            this._sections.forEach( (T, _) => {
                const M = _ + 1 < this._sections.length ? this._sections[_ + 1] : null
                  , {generatedOffset: k} = T
                  , Y = k.generatedLine - 1
                  , K = k.generatedColumn - 1;
                T.consumer.eachMapping(function(W) {
                    W.generatedLine === 1 && (W.generatedColumn += K,
                    typeof W.lastGeneratedColumn == "number" && (W.lastGeneratedColumn += K)),
                    W.lastGeneratedColumn === 1 / 0 && M && W.generatedLine === M.generatedOffset.generatedLine && (W.lastGeneratedColumn = M.generatedOffset.generatedColumn - 2),
                    W.generatedLine += Y,
                    E.call(this, W)
                }, S, w)
            }
            )
        }
        computeColumnSpans() {
            for (let E = 0; E < this._sections.length; E++)
                this._sections[E].consumer.computeColumnSpans()
        }
        destroy() {
            for (let E = 0; E < this._sections.length; E++)
                this._sections[E].consumer.destroy()
        }
    }
    Gl.IndexedSourceMapConsumer = g;
    function p(v, E) {
        let S = v;
        typeof v == "string" && (S = i.parseSourceMapInput(v));
        const w = S.sections != null ? new g(S,E) : new m(S,E);
        return Promise.resolve(w)
    }
    function x(v, E) {
        return m.fromSourceMap(v, E)
    }
    return Gl
}
var ho = {}, mm;
function lv() {
    if (mm)
        return ho;
    mm = 1;
    const i = Rg().SourceMapGenerator
      , l = zr()
      , s = /(\r?\n)/
      , u = 10
      , c = "$$$isSourceNode$$$";
    class f {
        constructor(m, g, p, x, v) {
            this.children = [],
            this.sourceContents = {},
            this.line = m ?? null,
            this.column = g ?? null,
            this.source = p ?? null,
            this.name = v ?? null,
            this[c] = !0,
            x != null && this.add(x)
        }
        static fromStringWithSourceMap(m, g, p) {
            const x = new f
              , v = m.split(s);
            let E = 0;
            const S = function() {
                const Y = W()
                  , K = W() || "";
                return Y + K;
                function W() {
                    return E < v.length ? v[E++] : void 0
                }
            };
            let w = 1, T = 0, _ = null, M;
            return g.eachMapping(function(Y) {
                if (_ !== null)
                    if (w < Y.generatedLine)
                        k(_, S()),
                        w++,
                        T = 0;
                    else {
                        M = v[E] || "";
                        const K = M.substr(0, Y.generatedColumn - T);
                        v[E] = M.substr(Y.generatedColumn - T),
                        T = Y.generatedColumn,
                        k(_, K),
                        _ = Y;
                        return
                    }
                for (; w < Y.generatedLine; )
                    x.add(S()),
                    w++;
                T < Y.generatedColumn && (M = v[E] || "",
                x.add(M.substr(0, Y.generatedColumn)),
                v[E] = M.substr(Y.generatedColumn),
                T = Y.generatedColumn),
                _ = Y
            }, this),
            E < v.length && (_ && k(_, S()),
            x.add(v.splice(E).join(""))),
            g.sources.forEach(function(Y) {
                const K = g.sourceContentFor(Y);
                K != null && (p != null && (Y = l.join(p, Y)),
                x.setSourceContent(Y, K))
            }),
            x;
            function k(Y, K) {
                if (Y === null || Y.source === void 0)
                    x.add(K);
                else {
                    const W = p ? l.join(p, Y.source) : Y.source;
                    x.add(new f(Y.originalLine,Y.originalColumn,W,K,Y.name))
                }
            }
        }
        add(m) {
            if (Array.isArray(m))
                m.forEach(function(g) {
                    this.add(g)
                }, this);
            else if (m[c] || typeof m == "string")
                m && this.children.push(m);
            else
                throw new TypeError("Expected a SourceNode, string, or an array of SourceNodes and strings. Got " + m);
            return this
        }
        prepend(m) {
            if (Array.isArray(m))
                for (let g = m.length - 1; g >= 0; g--)
                    this.prepend(m[g]);
            else if (m[c] || typeof m == "string")
                this.children.unshift(m);
            else
                throw new TypeError("Expected a SourceNode, string, or an array of SourceNodes and strings. Got " + m);
            return this
        }
        walk(m) {
            let g;
            for (let p = 0, x = this.children.length; p < x; p++)
                g = this.children[p],
                g[c] ? g.walk(m) : g !== "" && m(g, {
                    source: this.source,
                    line: this.line,
                    column: this.column,
                    name: this.name
                })
        }
        join(m) {
            let g, p;
            const x = this.children.length;
            if (x > 0) {
                for (g = [],
                p = 0; p < x - 1; p++)
                    g.push(this.children[p]),
                    g.push(m);
                g.push(this.children[p]),
                this.children = g
            }
            return this
        }
        replaceRight(m, g) {
            const p = this.children[this.children.length - 1];
            return p[c] ? p.replaceRight(m, g) : typeof p == "string" ? this.children[this.children.length - 1] = p.replace(m, g) : this.children.push("".replace(m, g)),
            this
        }
        setSourceContent(m, g) {
            this.sourceContents[l.toSetString(m)] = g
        }
        walkSourceContents(m) {
            for (let p = 0, x = this.children.length; p < x; p++)
                this.children[p][c] && this.children[p].walkSourceContents(m);
            const g = Object.keys(this.sourceContents);
            for (let p = 0, x = g.length; p < x; p++)
                m(l.fromSetString(g[p]), this.sourceContents[g[p]])
        }
        toString() {
            let m = "";
            return this.walk(function(g) {
                m += g
            }),
            m
        }
        toStringWithSourceMap(m) {
            const g = {
                code: "",
                line: 1,
                column: 0
            }
              , p = new i(m);
            let x = !1
              , v = null
              , E = null
              , S = null
              , w = null;
            return this.walk(function(T, _) {
                g.code += T,
                _.source !== null && _.line !== null && _.column !== null ? ((v !== _.source || E !== _.line || S !== _.column || w !== _.name) && p.addMapping({
                    source: _.source,
                    original: {
                        line: _.line,
                        column: _.column
                    },
                    generated: {
                        line: g.line,
                        column: g.column
                    },
                    name: _.name
                }),
                v = _.source,
                E = _.line,
                S = _.column,
                w = _.name,
                x = !0) : x && (p.addMapping({
                    generated: {
                        line: g.line,
                        column: g.column
                    }
                }),
                v = null,
                x = !1);
                for (let M = 0, k = T.length; M < k; M++)
                    T.charCodeAt(M) === u ? (g.line++,
                    g.column = 0,
                    M + 1 === k ? (v = null,
                    x = !1) : x && p.addMapping({
                        source: _.source,
                        original: {
                            line: _.line,
                            column: _.column
                        },
                        generated: {
                            line: g.line,
                            column: g.column
                        },
                        name: _.name
                    })) : g.column++
            }),
            this.walkSourceContents(function(T, _) {
                p.setSourceContent(T, _)
            }),
            {
                code: g.code,
                map: p
            }
        }
    }
    return ho.SourceNode = f,
    ho
}
var gm;
function iv() {
    return gm || (gm = 1,
    kl.SourceMapGenerator = Rg().SourceMapGenerator,
    kl.SourceMapConsumer = av().SourceMapConsumer,
    kl.SourceNode = lv().SourceNode),
    kl
}
var jo = iv();
function rv(i, l, s) {
    const u = i[l];
    if (!u)
        return {
            lineIndex: l,
            column: s
        };
    const c = u.trim()
      , f = /^<\/[A-Za-z][A-Za-z0-9\-_.]*\s*>$/.test(c)
      , d = /<\/[A-Za-z][A-Za-z0-9\-_.]*\s*>$/.test(c);
    let m = !1;
    if (s != null) {
        const g = u.substring(0, s);
        m = /<\/[A-Za-z][A-Za-z0-9\-_.]*\s*>$/.test(g)
    }
    if (f || d || m) {
        if (s != null) {
            const g = u.substring(s)
              , p = g.match(/<([A-Za-z][A-Za-z0-9\-_.]*)/);
            if (p && g[p.index + 1] !== "/")
                return {
                    lineIndex: l,
                    column: s + p.index + 1
                }
        }
        for (let g = l + 1; g < i.length && g < l + 50; g++) {
            const p = i[g]
              , x = p.match(/<([A-Za-z][A-Za-z0-9\-_.]*)/);
            if (x && p[x.index + 1] !== "/")
                return {
                    lineIndex: g,
                    column: x.index + 1
                }
        }
    }
    return {
        lineIndex: l,
        column: s
    }
}
function Go(i, l, s) {
    let u = 0;
    for (let c = l; c < i.length; c++) {
        const f = i[c]
          , d = c === l ? s : 0;
        for (let m = d; m < f.length; m++) {
            const g = f[m];
            if (g === "{")
                u++;
            else if (g === "}")
                u--;
            else if (u === 0) {
                if (g === "/" && f[m + 1] === ">")
                    return {
                        lineIndex: c,
                        columnEnd: m + 2,
                        isSelfClosing: !0
                    };
                if (g === ">")
                    return {
                        lineIndex: c,
                        columnEnd: m + 1,
                        isSelfClosing: !1
                    }
            }
        }
    }
}
function Dg(i, l, s, u) {
    let c = 1;
    const f = new RegExp(`<${l}(?=\\s|>|/>)`,"g")
      , d = new RegExp(`</${l}\\s*>`,"g");
    for (let m = s; m < i.length; m++) {
        const g = m === s ? u : 0
          , p = i[m].substring(g)
          , x = [];
        let v;
        for (f.lastIndex = 0; (v = f.exec(p)) !== null; ) {
            const E = Go([p], 0, v.index + v[0].length);
            E && !E.isSelfClosing && x.push({
                type: "open",
                index: v.index,
                length: v[0].length
            })
        }
        for (d.lastIndex = 0; (v = d.exec(p)) !== null; )
            x.push({
                type: "close",
                index: v.index,
                length: v[0].length
            });
        x.sort( (E, S) => E.index - S.index);
        for (const E of x)
            if (E.type === "open")
                c++;
            else if (E.type === "close" && (c--,
            c === 0))
                return {
                    lineIndex: m,
                    columnEnd: g + E.index + E.length
                }
    }
}
function pm(i, l, s) {
    let u;
    for (let c = l; c >= 0; c--) {
        const f = i[c]
          , d = /<([A-Za-z][A-Za-z0-9\-_.]*)/g;
        let m;
        for (; (m = d.exec(f)) !== null; ) {
            const g = m.index
              , p = m[1];
            if (f[g + 1] === "/" || !(c < l || c === l && g <= (s ?? f.length)))
                continue;
            const v = g + m[0].length
              , E = Go(i, c, v);
            if (!E)
                continue;
            let S = c
              , w = E.columnEnd;
            if (!E.isSelfClosing) {
                const _ = Dg(i, p, c, E.columnEnd);
                if (!_)
                    continue;
                S = _.lineIndex,
                w = _.columnEnd
            }
            (c < l || c === l && g <= (s ?? f.length)) && (S > l || S === l && w >= (s ?? 0)) && (!u || S - c < u.closeLineIndex - u.lineIndex || S - c === u.closeLineIndex - u.lineIndex && w - g < u.closeColumnEnd - u.columnStart) && (u = {
                tagName: p,
                lineIndex: c,
                columnStart: g,
                columnEnd: E.columnEnd,
                isSelfClosing: E.isSelfClosing,
                closeLineIndex: S,
                closeColumnEnd: w
            })
        }
    }
    return u
}
function sv(i, l, s) {
    const u = new RegExp(`<(${s})(?=\\s|>|/>)`,"i");
    for (let c = l + 1; c < i.length && c < l + 50; c++) {
        const f = i[c]
          , d = u.exec(f);
        if (d) {
            const m = d.index
              , g = d[1]
              , p = m + d[0].length
              , x = Go(i, c, p);
            if (!x)
                continue;
            let v = c
              , E = x.columnEnd;
            if (!x.isSelfClosing) {
                const S = Dg(i, g, c, x.columnEnd);
                if (!S)
                    continue;
                v = S.lineIndex,
                E = S.columnEnd
            }
            return {
                tagName: g,
                lineIndex: c,
                columnStart: m,
                columnEnd: x.columnEnd,
                isSelfClosing: x.isSelfClosing,
                closeLineIndex: v,
                closeColumnEnd: E
            }
        }
    }
}
function uv(i, l, s, u, c) {
    if (l === u)
        return i[l].substring(s, c);
    let f = i[l].substring(s);
    for (let d = l + 1; d < u; d++)
        f += `
` + i[d];
    return f += `
` + i[u].substring(0, c),
    f
}
function ov(i, l, s=10) {
    const u = i.split(`
`)
      , c = Math.max(0, l - s - 1)
      , f = Math.min(u.length - 1, l + s - 1)
      , d = [];
    for (let m = c; m <= f; m++) {
        const g = m + 1
          , v = `${g === l ? ">>>" : "   "} ${g.toString().padStart(4, " ")} | ${u[m] || ""}`;
        d.push(v)
    }
    return d.join(`
`)
}
async function cv(i) {
    try {
        const l = await fetch(i);
        if (!l.ok)
            throw new Error(`Failed to load source map: ${l.status}`);
        return await l.json()
    } catch (l) {
        const s = l instanceof Error ? l.message : String(l);
        console.warn("Error loading source map from", i, s)
    }
}
let mo = !1;
const Va = new Map
  , fv = 300 * 1e3
  , dv = 1e3;
setInterval( () => {
    const i = Date.now();
    for (const [l,s] of Va.entries())
        i - s.timestamp > fv && Va.delete(l)
}
, 6e4);
async function hv() {
    if (!mo)
        try {
            await jo.SourceMapConsumer.initialize({
                "lib/mappings.wasm": "https://unpkg.com/source-map@0.7.6/lib/mappings.wasm"
            }),
            mo = !0
        } catch (i) {
            console.warn("Failed to initialize SourceMapConsumer:", i);
            try {
                await jo.SourceMapConsumer.initialize({}),
                mo = !0
            } catch (l) {
                throw console.error("SourceMapConsumer initialization failed completely:", l),
                l
            }
        }
}
function mv(i) {
    if (!i || !i.stack)
        return `no-stack-${i?.message || "unknown"}`;
    const u = i.stack.split(`
`).slice(0, 6).map(c => c.replace(/\?t=\d+/g, "").replace(/\?v=[\w\d]+/g, "").replace(/\d{13,}/g, "TIMESTAMP"));
    return `${i.name || "Error"}-${i.message}-${u.join("|")}`
}
const gv = "preview-inject/";
async function Zl(i, l=10, s) {
    if (!i || !i.stack)
        return {
            errorMessage: i?.message || "",
            mappedStack: i?.stack || "",
            sourceContext: []
        };
    const u = mv(i);
    if (Va.has(u)) {
        const v = Va.get(u);
        return console.log("Using cached error mapping for:", u),
        v
    }
    if (Va.size >= dv)
        return null;
    await hv();
    const c = i.stack.split(`
`)
      , f = []
      , d = []
      , m = new Map
      , g = new Map;
    let p = 0;
    for (const v of c) {
        const E = v.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)|at\s+(.+?):(\d+):(\d+)|([^@]*)@(.+?):(\d+):(\d+)/);
        if (!E) {
            f.push(v);
            continue
        }
        let S, w, T, _;
        E[1] ? (S = E[1],
        w = E[2],
        T = parseInt(E[3]),
        _ = parseInt(E[4])) : E[5] ? (S = "<anonymous>",
        w = E[5],
        T = parseInt(E[6]),
        _ = parseInt(E[7])) : (S = E[8],
        w = E[9],
        T = parseInt(E[10]),
        _ = parseInt(E[11]));
        try {
            const M = `${w}.map`;
            let k = m.get(M);
            if (!k) {
                const K = await cv(M);
                k = await new jo.SourceMapConsumer(K),
                m.set(M, k)
            }
            const Y = k.originalPositionFor({
                line: T,
                column: _
            });
            if (Y.source) {
                if (Y.source.includes(gv))
                    continue;
                const K = Y.source.split("/").filter(I => I !== "..").join("/")
                  , ue = `    at ${Y.name || S} (${K}:${Y.line}:${Y.column})`;
                if (f.push(ue),
                Y.line && Y.column && p < l) {
                    p++;
                    try {
                        const I = await pv(k, Y.source, g);
                        if (I) {
                            const ye = K.includes("node_modules")
                              , Ce = /\.(tsx|jsx)$/.test(K);
                            let V;
                            if (!ye && Ce) {
                                const F = yv(I, Y.line, Y.column, s);
                                F && (V = {
                                    tagName: F.tagName,
                                    code: F.code,
                                    context: F.context,
                                    startLine: F.startLine,
                                    endLine: F.endLine
                                })
                            }
                            const Q = ov(I, Y.line, ye ? 1 : 10);
                            d.push({
                                file: K,
                                line: Y.line,
                                column: Y.column,
                                context: Q,
                                closedBlock: V
                            })
                        }
                    } catch (I) {
                        console.warn("Failed to extract source context:", I)
                    }
                }
            } else
                f.push(v)
        } catch (M) {
            console.warn("Failed to map stack line:", v, M),
            f.push(v)
        }
    }
    for (const v of m.values())
        v.destroy();
    const x = {
        errorMessage: i?.message || "",
        mappedStack: f.join(`
`),
        sourceContext: d
    };
    return x.timestamp = Date.now(),
    Va.set(u, x),
    x
}
async function pv(i, l, s) {
    if (s.has(l))
        return s.get(l) || null;
    const u = i.sourceContentFor(l);
    return u ? (s.set(l, u),
    u) : null
}
function yv(i, l, s, u) {
    const c = i.split(`
`);
    let f = l - 1;
    if (f < 0 || f >= c.length)
        return;
    let d = pm(c, f, s);
    if (u && d) {
        const S = u.toLowerCase()
          , w = d.tagName.toLowerCase();
        if (S !== w) {
            const T = sv(c, f, S);
            T && (d = T)
        }
    } else if (!d) {
        const S = rv(c, f, s);
        d = pm(c, S.lineIndex, S.column)
    }
    if (!d)
        return;
    const {tagName: m, lineIndex: g, columnStart: p, closeLineIndex: x, closeColumnEnd: v, isSelfClosing: E} = d;
    return {
        tagName: m,
        code: uv(c, g, p, x, v),
        context: c.slice(g, x + 1).join(`
`),
        startLine: g + 1,
        endLine: x + 1,
        isSelfClosing: E
    }
}
class vv {
    client;
    originalConsoleError;
    constructor() {
        const l = Hy();
        l.length > 0 && l.forEach(s => {
            s.type === "console.error" ? this.handleConsoleError(s.args) : s.type === "runtime" && this.handleError(s.args)
        }
        ),
        this.client = new Qa(window.parent),
        this.originalConsoleError = console.error,
        this.initErrorHandlers()
    }
    initErrorHandlers() {
        window.addEventListener("error", this.handleError.bind(this)),
        window.addEventListener("unhandledrejection", this.handlePromiseRejection.bind(this)),
        this.interceptConsoleError()
    }
    async handleError(l) {
        const s = l.target;
        if (!(s && s instanceof HTMLElement && s.tagName && ["IMG", "SCRIPT", "LINK", "VIDEO", "AUDIO", "SOURCE", "IFRAME"].includes(s.tagName)) && l.error && l.error.stack)
            try {
                const u = await Zl(l.error);
                this.sendError(u)
            } catch (u) {
                console.warn("Failed to map error stack:", u)
            }
    }
    async handlePromiseRejection(l) {
        const s = l.reason instanceof Error ? l.reason : new Error(String(l.reason));
        if (s.stack)
            try {
                const u = await Zl(s);
                this.sendError(u)
            } catch (u) {
                console.warn("Failed to map promise rejection stack:", u)
            }
    }
    interceptConsoleError() {
        console.error = (...l) => {
            this.originalConsoleError.apply(console, l);
            const s = l.find(u => u instanceof Error);
            if (s && s.stack)
                this.handleConsoleError(s);
            else if (l.length > 0) {
                const u = l.map(f => typeof f == "object" ? JSON.stringify(f) : String(f)).join(" ")
                  , c = new Error(u);
                this.handleConsoleError(c)
            }
        }
    }
    async handleConsoleError(l) {
        try {
            const s = await Zl(l);
            this.sendError(s)
        } catch (s) {
            console.warn("Failed to map console error stack:", s)
        }
    }
    reportError(l) {
        this.handleReactError(l)
    }
    async handleReactError(l) {
        try {
            const s = await Zl(l);
            this.sendError(s)
        } catch (s) {
            console.warn("Failed to map React error stack:", s)
        }
    }
    async sendError(l) {
        if (!l) {
            console.warn("error is too many");
            return
        }
        if (l.sourceContext.length !== 0)
            try {
                await this.client.post("runtime-error", l)
            } catch (s) {
                console.warn("Failed to send error to parent:", s)
            }
    }
    destroy() {
        console.error = this.originalConsoleError,
        this.client.destroy()
    }
}
function xv() {
    const i = new vv;
    return window.runtimeErrorCollector = i,
    i
}
class bv {
    _client;
    constructor() {
        this._client = new Qa(window.parent),
        this._domContentLoadedListener()
    }
    _domContentLoadedListener() {
        const l = () => {
            console.log("DOMContentLoaded"),
            this._client.post("DOMContentLoaded"),
            document.removeEventListener("DOMContentLoaded", l)
        }
        ;
        document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", l) : (console.log("DOMContentLoaded"),
        this._client.post("DOMContentLoaded"))
    }
}
function Sv() {
    return new bv
}
const Yo = i => {
    const l = "/preview/dd94bc43-fa08-4f26-af70-a43d458cfe61/6784216";
    return i.startsWith(l) ? i.replaceAll(l, "") || "/" : i || "/"
}
  , Ev = "modulepreload"
  , wv = function(i) {
    return "/preview/dd94bc43-fa08-4f26-af70-a43d458cfe61/6784216/" + i
}
  , ym = {}
  , Mg = function(l, s, u) {
    let c = Promise.resolve();
    if (s && s.length > 0) {
        let p = function(x) {
            return Promise.all(x.map(v => Promise.resolve(v).then(E => ({
                status: "fulfilled",
                value: E
            }), E => ({
                status: "rejected",
                reason: E
            }))))
        };
        var d = p;
        document.getElementsByTagName("link");
        const m = document.querySelector("meta[property=csp-nonce]")
          , g = m?.nonce || m?.getAttribute("nonce");
        c = p(s.map(x => {
            if (x = wv(x),
            x in ym)
                return;
            ym[x] = !0;
            const v = x.endsWith(".css")
              , E = v ? '[rel="stylesheet"]' : "";
            if (document.querySelector(`link[href="${x}"]${E}`))
                return;
            const S = document.createElement("link");
            if (S.rel = v ? "stylesheet" : Ev,
            v || (S.as = "script"),
            S.crossOrigin = "",
            S.href = x,
            g && S.setAttribute("nonce", g),
            document.head.appendChild(S),
            v)
                return new Promise( (w, T) => {
                    S.addEventListener("load", w),
                    S.addEventListener("error", () => T(new Error(`Unable to preload CSS for ${x}`)))
                }
                )
        }
        ))
    }
    function f(m) {
        const g = new Event("vite:preloadError",{
            cancelable: !0
        });
        if (g.payload = m,
        window.dispatchEvent(g),
        !g.defaultPrevented)
            throw m
    }
    return c.then(m => {
        for (const g of m || [])
            g.status === "rejected" && f(g.reason);
        return l().catch(f)
    }
    )
};
async function _v() {
    await await Mg( () => Promise.resolve().then( () => U1), []).then(l => l.navigatePromise).catch(l => (console.error(l),
    Promise.resolve( () => {}
    ))),
    window.REACT_APP_ROUTER = {
        push: (l, s) => {
            window.REACT_APP_NAVIGATE(l, s)
        }
        ,
        replace: (l, s, u) => {
            window.REACT_APP_NAVIGATE(l, {
                replace: !0,
                ...u
            })
        }
        ,
        forward: () => {
            window.REACT_APP_NAVIGATE(1)
        }
        ,
        back: () => {
            window.REACT_APP_NAVIGATE(-1)
        }
        ,
        refresh: () => {
            window.REACT_APP_NAVIGATE(0)
        }
        ,
        prefetch: (l, s) => {
            window.REACT_APP_NAVIGATE(l, s)
        }
    }
}
const zg = new Promise(i => {
    _v().then( () => {
        i(window.REACT_APP_ROUTER)
    }
    )
}
)
  , Vo = () => window.REACT_APP_ROUTER
  , Xo = new Qa(window.parent)
  , Do = async (i, l) => {
    await Xo.post("routeWillChange", {
        next: Yo(i)
    }, l)
}
;
function Cv(i) {
    const l = document.querySelector(i);
    l && l.scrollIntoView({
        behavior: "smooth"
    })
}
function Av() {
    const i = window.open;
    return window.open = function(l, s, u) {
        return l && typeof l == "string" && l.startsWith("#") ? (Cv(l),
        null) : (i(l, "_blank", u),
        null)
    }
    ,
    () => {
        window.open = i
    }
}
function Nv() {
    const i = async l => {
        const u = l.target.closest("a");
        if (!u || u.tagName !== "A")
            return;
        const c = u.getAttribute("href");
        if (c && !["#", "javascript:void(0)", ""].includes(c) && !c.startsWith("#")) {
            if (l.preventDefault(),
            c.startsWith("/")) {
                const f = Vo();
                await Do(c, {
                    timeout: 500
                });
                const d = Yo(c);
                f.push(d);
                return
            }
            window.open(u.href, "_blank")
        }
    }
    ;
    return window.addEventListener("click", i, !0),
    () => {
        window.removeEventListener("click", i, !0)
    }
}
const vm = i => i.startsWith("http://") || i.startsWith("https://");
function Tv(i) {
    return !i || typeof i != "string" ? !1 : i.indexOf("accounts.google.com") !== -1 || i.indexOf("googleapis.com/oauth") !== -1 || i.indexOf("/auth/") !== -1 && i.indexOf("provider=google") !== -1
}
function Ov() {
    const i = () => {
        const l = Vo()
          , s = l.push;
        l.push = async function(c, f, d) {
            return vm(c) ? (window.open(c, "_blank"),
            Promise.resolve(!1)) : (await Do(c, {
                timeout: 500
            }),
            s.call(this, c, f, d))
        }
        ;
        const u = l.replace;
        l.replace = async function(c, f, d) {
            return vm(c) ? (window.open(c, "_blank"),
            Promise.resolve(!1)) : (await Do(c, {
                timeout: 500
            }),
            u.call(this, c, f, d))
        }
    }
    ;
    return window.addEventListener("load", i),
    () => {
        window.removeEventListener("load", i)
    }
}
function Rv() {
    if (!("navigation"in window))
        return () => {}
        ;
    const i = l => {
        Tv(l.destination.url) && Xo.post("google-auth-blocked", {
            url: l.destination.url || ""
        })
    }
    ;
    return window.navigation.addEventListener("navigate", i),
    () => {
        window.navigation.removeEventListener("navigate", i)
    }
}
async function jv() {
    await zg;
    const i = Av()
      , l = Nv()
      , s = Ov()
      , u = Rv();
    return () => {
        Xo.destroy(),
        i(),
        l(),
        s(),
        u()
    }
}
async function Dv() {
    const i = await Mg( () => Promise.resolve().then( () => z1), void 0).then(f => f.default).catch(f => []);
    let l = []
      , s = 0;
    function u(f, d) {
        const {path: m="", children: g, index: p} = f;
        s++;
        const x = p === !0 || m === ""
          , v = m && m[0] === "/"
          , E = x ? d.path : `${d.path}/${m}`
          , S = v && !x ? m : E
          , w = {
            id: s,
            parentId: d.id,
            path: "/" + S.split("/").filter(Boolean).join("/")
        };
        /\*/.test(w.path) || l.push(w),
        g && g.forEach(T => u(T, w))
    }
    i.forEach(f => u(f, {
        id: 0,
        path: ""
    }));
    const c = new Set;
    return l = l.filter(f => c.has(f.path) ? !1 : (c.add(f.path),
    !0)),
    l
}
async function Mv() {
    const i = new Qa(window.parent)
      , l = await Dv();
    window.REACT_APP_ROUTES = l,
    i.post("routes", {
        routes: l
    }),
    i.on("getRouteInfo", async v => l),
    await zg,
    i.on("routeAction", async v => {
        const E = Vo()
          , {action: S, route: w} = v;
        switch (S) {
        case "goForward":
            E.forward();
            break;
        case "goBack":
            E.back();
            break;
        case "refresh":
            E.refresh();
            break;
        case "goTo":
            w && E.push(w);
            break;
        default:
            console.warn("Unknown action:", S)
        }
    }
    );
    function s() {
        const v = window.history.state?.index ?? 0
          , E = window.history.length > v + 1
          , S = v > 0
          , w = window.location.pathname;
        i.post("updateNavigationState", {
            canGoForward: E,
            canGoBack: S,
            currentRoute: Yo(w)
        })
    }
    function u() {
        const v = new MutationObserver(S => {
            S.forEach(w => {
                (w.type === "childList" || w.type === "characterData") && i.post("titleChanged", {
                    title: document.title
                })
            }
            )
        }
        )
          , E = document.querySelector("title");
        return i.post("titleChanged", {
            title: document.title
        }),
        E && v.observe(E, {
            childList: !0,
            characterData: !0,
            subtree: !0
        }),
        v
    }
    let c = u();
    function f() {
        c.disconnect(),
        setTimeout( () => {
            c = u()
        }
        , 100)
    }
    const d = window.history.pushState
      , m = window.history.replaceState
      , g = window.history.go
      , p = window.history.back
      , x = window.history.forward;
    return window.history.pushState = function(v, E, S) {
        d.apply(this, arguments),
        s(),
        f()
    }
    ,
    window.history.replaceState = function(v, E, S) {
        m.apply(this, arguments),
        s(),
        f()
    }
    ,
    window.history.go = function(v) {
        g.apply(this, arguments),
        setTimeout( () => {
            s(),
            f()
        }
        , 100)
    }
    ,
    window.history.back = function() {
        p.apply(this, arguments),
        setTimeout( () => {
            s(),
            f()
        }
        , 100)
    }
    ,
    window.history.forward = function() {
        x.apply(this, arguments),
        setTimeout( () => {
            s(),
            f()
        }
        , 100)
    }
    ,
    {
        destroy: () => {
            i.destroy(),
            c.disconnect()
        }
    }
}
var go = {
    exports: {}
}
  , ie = {};
var xm;
function zv() {
    if (xm)
        return ie;
    xm = 1;
    var i = Symbol.for("react.transitional.element")
      , l = Symbol.for("react.portal")
      , s = Symbol.for("react.fragment")
      , u = Symbol.for("react.strict_mode")
      , c = Symbol.for("react.profiler")
      , f = Symbol.for("react.consumer")
      , d = Symbol.for("react.context")
      , m = Symbol.for("react.forward_ref")
      , g = Symbol.for("react.suspense")
      , p = Symbol.for("react.memo")
      , x = Symbol.for("react.lazy")
      , v = Symbol.for("react.activity")
      , E = Symbol.iterator;
    function S(A) {
        return A === null || typeof A != "object" ? null : (A = E && A[E] || A["@@iterator"],
        typeof A == "function" ? A : null)
    }
    var w = {
        isMounted: function() {
            return !1
        },
        enqueueForceUpdate: function() {},
        enqueueReplaceState: function() {},
        enqueueSetState: function() {}
    }
      , T = Object.assign
      , _ = {};
    function M(A, B, Z) {
        this.props = A,
        this.context = B,
        this.refs = _,
        this.updater = Z || w
    }
    M.prototype.isReactComponent = {},
    M.prototype.setState = function(A, B) {
        if (typeof A != "object" && typeof A != "function" && A != null)
            throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
        this.updater.enqueueSetState(this, A, B, "setState")
    }
    ,
    M.prototype.forceUpdate = function(A) {
        this.updater.enqueueForceUpdate(this, A, "forceUpdate")
    }
    ;
    function k() {}
    k.prototype = M.prototype;
    function Y(A, B, Z) {
        this.props = A,
        this.context = B,
        this.refs = _,
        this.updater = Z || w
    }
    var K = Y.prototype = new k;
    K.constructor = Y,
    T(K, M.prototype),
    K.isPureReactComponent = !0;
    var W = Array.isArray;
    function ue() {}
    var I = {
        H: null,
        A: null,
        T: null,
        S: null
    }
      , ye = Object.prototype.hasOwnProperty;
    function Ce(A, B, Z) {
        var J = Z.ref;
        return {
            $$typeof: i,
            type: A,
            key: B,
            ref: J !== void 0 ? J : null,
            props: Z
        }
    }
    function V(A, B) {
        return Ce(A.type, B, A.props)
    }
    function Q(A) {
        return typeof A == "object" && A !== null && A.$$typeof === i
    }
    function F(A) {
        var B = {
            "=": "=0",
            ":": "=2"
        };
        return "$" + A.replace(/[=:]/g, function(Z) {
            return B[Z]
        })
    }
    var ne = /\/+/g;
    function oe(A, B) {
        return typeof A == "object" && A !== null && A.key != null ? F("" + A.key) : B.toString(36)
    }
    function fe(A) {
        switch (A.status) {
        case "fulfilled":
            return A.value;
        case "rejected":
            throw A.reason;
        default:
            switch (typeof A.status == "string" ? A.then(ue, ue) : (A.status = "pending",
            A.then(function(B) {
                A.status === "pending" && (A.status = "fulfilled",
                A.value = B)
            }, function(B) {
                A.status === "pending" && (A.status = "rejected",
                A.reason = B)
            })),
            A.status) {
            case "fulfilled":
                return A.value;
            case "rejected":
                throw A.reason
            }
        }
        throw A
    }
    function U(A, B, Z, J, re) {
        var de = typeof A;
        (de === "undefined" || de === "boolean") && (A = null);
        var _e = !1;
        if (A === null)
            _e = !0;
        else
            switch (de) {
            case "bigint":
            case "string":
            case "number":
                _e = !0;
                break;
            case "object":
                switch (A.$$typeof) {
                case i:
                case l:
                    _e = !0;
                    break;
                case x:
                    return _e = A._init,
                    U(_e(A._payload), B, Z, J, re)
                }
            }
        if (_e)
            return re = re(A),
            _e = J === "" ? "." + oe(A, 0) : J,
            W(re) ? (Z = "",
            _e != null && (Z = _e.replace(ne, "$&/") + "/"),
            U(re, B, Z, "", function(Fa) {
                return Fa
            })) : re != null && (Q(re) && (re = V(re, Z + (re.key == null || A && A.key === re.key ? "" : ("" + re.key).replace(ne, "$&/") + "/") + _e)),
            B.push(re)),
            1;
        _e = 0;
        var nt = J === "" ? "." : J + ":";
        if (W(A))
            for (var He = 0; He < A.length; He++)
                J = A[He],
                de = nt + oe(J, He),
                _e += U(J, B, Z, de, re);
        else if (He = S(A),
        typeof He == "function")
            for (A = He.call(A),
            He = 0; !(J = A.next()).done; )
                J = J.value,
                de = nt + oe(J, He++),
                _e += U(J, B, Z, de, re);
        else if (de === "object") {
            if (typeof A.then == "function")
                return U(fe(A), B, Z, J, re);
            throw B = String(A),
            Error("Objects are not valid as a React child (found: " + (B === "[object Object]" ? "object with keys {" + Object.keys(A).join(", ") + "}" : B) + "). If you meant to render a collection of children, use an array instead.")
        }
        return _e
    }
    function X(A, B, Z) {
        if (A == null)
            return A;
        var J = []
          , re = 0;
        return U(A, J, "", "", function(de) {
            return B.call(Z, de, re++)
        }),
        J
    }
    function te(A) {
        if (A._status === -1) {
            var B = A._result;
            B = B(),
            B.then(function(Z) {
                (A._status === 0 || A._status === -1) && (A._status = 1,
                A._result = Z)
            }, function(Z) {
                (A._status === 0 || A._status === -1) && (A._status = 2,
                A._result = Z)
            }),
            A._status === -1 && (A._status = 0,
            A._result = B)
        }
        if (A._status === 1)
            return A._result.default;
        throw A._result
    }
    var xe = typeof reportError == "function" ? reportError : function(A) {
        if (typeof window == "object" && typeof window.ErrorEvent == "function") {
            var B = new window.ErrorEvent("error",{
                bubbles: !0,
                cancelable: !0,
                message: typeof A == "object" && A !== null && typeof A.message == "string" ? String(A.message) : String(A),
                error: A
            });
            if (!window.dispatchEvent(B))
                return
        } else if (typeof process == "object" && typeof process.emit == "function") {
            process.emit("uncaughtException", A);
            return
        }
        console.error(A)
    }
      , we = {
        map: X,
        forEach: function(A, B, Z) {
            X(A, function() {
                B.apply(this, arguments)
            }, Z)
        },
        count: function(A) {
            var B = 0;
            return X(A, function() {
                B++
            }),
            B
        },
        toArray: function(A) {
            return X(A, function(B) {
                return B
            }) || []
        },
        only: function(A) {
            if (!Q(A))
                throw Error("React.Children.only expected to receive a single React element child.");
            return A
        }
    };
    return ie.Activity = v,
    ie.Children = we,
    ie.Component = M,
    ie.Fragment = s,
    ie.Profiler = c,
    ie.PureComponent = Y,
    ie.StrictMode = u,
    ie.Suspense = g,
    ie.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = I,
    ie.__COMPILER_RUNTIME = {
        __proto__: null,
        c: function(A) {
            return I.H.useMemoCache(A)
        }
    },
    ie.cache = function(A) {
        return function() {
            return A.apply(null, arguments)
        }
    }
    ,
    ie.cacheSignal = function() {
        return null
    }
    ,
    ie.cloneElement = function(A, B, Z) {
        if (A == null)
            throw Error("The argument must be a React element, but you passed " + A + ".");
        var J = T({}, A.props)
          , re = A.key;
        if (B != null)
            for (de in B.key !== void 0 && (re = "" + B.key),
            B)
                !ye.call(B, de) || de === "key" || de === "__self" || de === "__source" || de === "ref" && B.ref === void 0 || (J[de] = B[de]);
        var de = arguments.length - 2;
        if (de === 1)
            J.children = Z;
        else if (1 < de) {
            for (var _e = Array(de), nt = 0; nt < de; nt++)
                _e[nt] = arguments[nt + 2];
            J.children = _e
        }
        return Ce(A.type, re, J)
    }
    ,
    ie.createContext = function(A) {
        return A = {
            $$typeof: d,
            _currentValue: A,
            _currentValue2: A,
            _threadCount: 0,
            Provider: null,
            Consumer: null
        },
        A.Provider = A,
        A.Consumer = {
            $$typeof: f,
            _context: A
        },
        A
    }
    ,
    ie.createElement = function(A, B, Z) {
        var J, re = {}, de = null;
        if (B != null)
            for (J in B.key !== void 0 && (de = "" + B.key),
            B)
                ye.call(B, J) && J !== "key" && J !== "__self" && J !== "__source" && (re[J] = B[J]);
        var _e = arguments.length - 2;
        if (_e === 1)
            re.children = Z;
        else if (1 < _e) {
            for (var nt = Array(_e), He = 0; He < _e; He++)
                nt[He] = arguments[He + 2];
            re.children = nt
        }
        if (A && A.defaultProps)
            for (J in _e = A.defaultProps,
            _e)
                re[J] === void 0 && (re[J] = _e[J]);
        return Ce(A, de, re)
    }
    ,
    ie.createRef = function() {
        return {
            current: null
        }
    }
    ,
    ie.forwardRef = function(A) {
        return {
            $$typeof: m,
            render: A
        }
    }
    ,
    ie.isValidElement = Q,
    ie.lazy = function(A) {
        return {
            $$typeof: x,
            _payload: {
                _status: -1,
                _result: A
            },
            _init: te
        }
    }
    ,
    ie.memo = function(A, B) {
        return {
            $$typeof: p,
            type: A,
            compare: B === void 0 ? null : B
        }
    }
    ,
    ie.startTransition = function(A) {
        var B = I.T
          , Z = {};
        I.T = Z;
        try {
            var J = A()
              , re = I.S;
            re !== null && re(Z, J),
            typeof J == "object" && J !== null && typeof J.then == "function" && J.then(ue, xe)
        } catch (de) {
            xe(de)
        } finally {
            B !== null && Z.types !== null && (B.types = Z.types),
            I.T = B
        }
    }
    ,
    ie.unstable_useCacheRefresh = function() {
        return I.H.useCacheRefresh()
    }
    ,
    ie.use = function(A) {
        return I.H.use(A)
    }
    ,
    ie.useActionState = function(A, B, Z) {
        return I.H.useActionState(A, B, Z)
    }
    ,
    ie.useCallback = function(A, B) {
        return I.H.useCallback(A, B)
    }
    ,
    ie.useContext = function(A) {
        return I.H.useContext(A)
    }
    ,
    ie.useDebugValue = function() {}
    ,
    ie.useDeferredValue = function(A, B) {
        return I.H.useDeferredValue(A, B)
    }
    ,
    ie.useEffect = function(A, B) {
        return I.H.useEffect(A, B)
    }
    ,
    ie.useEffectEvent = function(A) {
        return I.H.useEffectEvent(A)
    }
    ,
    ie.useId = function() {
        return I.H.useId()
    }
    ,
    ie.useImperativeHandle = function(A, B, Z) {
        return I.H.useImperativeHandle(A, B, Z)
    }
    ,
    ie.useInsertionEffect = function(A, B) {
        return I.H.useInsertionEffect(A, B)
    }
    ,
    ie.useLayoutEffect = function(A, B) {
        return I.H.useLayoutEffect(A, B)
    }
    ,
    ie.useMemo = function(A, B) {
        return I.H.useMemo(A, B)
    }
    ,
    ie.useOptimistic = function(A, B) {
        return I.H.useOptimistic(A, B)
    }
    ,
    ie.useReducer = function(A, B, Z) {
        return I.H.useReducer(A, B, Z)
    }
    ,
    ie.useRef = function(A) {
        return I.H.useRef(A)
    }
    ,
    ie.useState = function(A) {
        return I.H.useState(A)
    }
    ,
    ie.useSyncExternalStore = function(A, B, Z) {
        return I.H.useSyncExternalStore(A, B, Z)
    }
    ,
    ie.useTransition = function() {
        return I.H.useTransition()
    }
    ,
    ie.version = "19.2.4",
    ie
}
var bm;
function Qo() {
    return bm || (bm = 1,
    go.exports = zv()),
    go.exports
}
var z = Qo();
const Sm = Fy(z);
var po = {
    exports: {}
}
  , Yl = {};
var Em;
function Lv() {
    if (Em)
        return Yl;
    Em = 1;
    var i = Symbol.for("react.transitional.element")
      , l = Symbol.for("react.fragment");
    function s(u, c, f) {
        var d = null;
        if (f !== void 0 && (d = "" + f),
        c.key !== void 0 && (d = "" + c.key),
        "key"in c) {
            f = {};
            for (var m in c)
                m !== "key" && (f[m] = c[m])
        } else
            f = c;
        return c = f.ref,
        {
            $$typeof: i,
            type: u,
            key: d,
            ref: c !== void 0 ? c : null,
            props: f
        }
    }
    return Yl.Fragment = l,
    Yl.jsx = s,
    Yl.jsxs = s,
    Yl
}
var wm;
function Uv() {
    return wm || (wm = 1,
    po.exports = Lv()),
    po.exports
}
var b = Uv()
  , yo = {
    exports: {}
}
  , Er = {};
var _m;
function Hv() {
    if (_m)
        return Er;
    _m = 1;
    var i = Symbol.for("react.fragment");
    return Er.Fragment = i,
    Er.jsxDEV = void 0,
    Er
}
var Cm;
function Bv() {
    return Cm || (Cm = 1,
    yo.exports = Hv()),
    yo.exports
}
var Am = Bv();
class Lg {
    static getFiberFromDOMNode(l) {
        if (!l)
            return null;
        const s = Object.keys(l).find(u => u.startsWith("__reactFiber$") || u.startsWith("__reactInternalInstance$"));
        return s ? l[s] : null
    }
}
const Ug = new WeakMap
  , Hg = new WeakMap
  , Nm = new WeakMap
  , vo = new WeakMap
  , Tm = new WeakMap
  , Om = new WeakMap
  , xo = (i, l) => {
    try {
        Hg.set(i, l);
        const s = Lg.getFiberFromDOMNode(i);
        s && Ug.set(s, l)
    } catch {}
}
  , wr = (i, l) => {
    if (!i)
        return s => {
            s instanceof HTMLElement && xo(s, l)
        }
        ;
    if (typeof i == "function") {
        let s = vo.get(i);
        s || (s = [],
        vo.set(i, s)),
        s.push(l);
        let u = Nm.get(i);
        return u || (u = c => {
            if (c instanceof HTMLElement) {
                const f = vo.get(i);
                if (f && f.length > 0) {
                    const d = f.shift();
                    xo(c, d)
                }
            }
            i(c)
        }
        ,
        Nm.set(i, u)),
        u
    }
    if (i && typeof i == "object" && "current"in i) {
        Om.set(i, l);
        let s = Tm.get(i);
        return s || (s = u => {
            if (u instanceof HTMLElement) {
                const c = Om.get(i);
                c && xo(u, c)
            }
            i.current = u
        }
        ,
        Tm.set(i, s)),
        s
    }
}
;
function qv() {
    const i = Sm.createElement
      , l = b.jsx
      , s = b.jsxs
      , u = Am.jsxDEV
      , c = () => {
        const d = new Error;
        return () => d
    }
      , f = d => typeof d == "string";
    Sm.createElement = function(d, m, ...g) {
        if (!f(d) && typeof d != "function")
            return i(d, m, ...g);
        const p = c()
          , x = m ? {
            ...m
        } : {}
          , v = wr(x.ref, p);
        return v && (x.ref = v),
        i(d, x, ...g)
    }
    ,
    b.jsx = function(d, m, g) {
        if (!f(d) && typeof d != "function")
            return l(d, m, g);
        const p = c()
          , x = m ? {
            ...m
        } : {}
          , v = wr(x.ref, p);
        return v && (x.ref = v),
        l(d, x, g)
    }
    ,
    b.jsxs = function(d, m, g) {
        if (!f(d) && typeof d != "function")
            return s(d, m, g);
        const p = c()
          , x = m ? {
            ...m
        } : {}
          , v = wr(x.ref, p);
        return v && (x.ref = v),
        s(d, x, g)
    }
    ,
    u && (Am.jsxDEV = function(d, m, g, p, x, v) {
        if (!f(d) && typeof d != "function")
            return u(d, m, g, p, x, v);
        const E = c()
          , S = m ? {
            ...m
        } : {}
          , w = wr(S.ref, E);
        return w && (S.ref = w),
        u(d, S, g, p, x, v)
    }
    )
}
function kv(i) {
    const l = document.querySelector(i);
    if (!l)
        return null;
    const s = l.tagName.toLowerCase()
      , u = Hg.get(l);
    if (u)
        return {
            element: l,
            tagName: s,
            debugError: u()
        };
    const c = Lg.getFiberFromDOMNode(l);
    if (c) {
        const f = Ug.get(c);
        if (f)
            return {
                element: l,
                tagName: s,
                debugError: f()
            }
    }
    return null
}
qv();
function Gv() {
    const i = new WeakMap
      , l = new Qa(window.parent);
    return l.on("get-element-source", async ({selector: s}) => {
        const u = kv(s);
        if (!u)
            return null;
        const {element: c, tagName: f, debugError: d} = u;
        if (i.has(c))
            return i.get(c);
        const m = await Zl(d, 10, f);
        if (!m)
            return null;
        const p = {
            ...m.sourceContext.filter(x => !x.file.includes("node_modules"))[0],
            domInfo: {
                tagName: c.tagName,
                textContent: c.textContent.slice(0, 300)
            }
        };
        return i.set(c, p),
        p
    }
    ),
    () => {
        l.destroy()
    }
}
const Yv = !0;
console.log("Is preview build:", Yv);
async function Vv() {
    Zy(),
    xv(),
    jv(),
    Sv(),
    Mv(),
    Gv()
}
Vv();
const Xv = "phc_V7JMHB0fVJGRu8UHyrsj6pSL1BS76P5zD8qCi7lrTTV"
  , Ke = {
    colors: {
        text: "#5D5D5D",
        white: "#FFFFFF",
        border: "rgba(0, 10, 36, 0.08)"
    },
    font: {
        family: '"Geist"',
        weight: "600",
        size: {
            normal: "14px",
            button: "18px"
        },
        lineHeight: "20px"
    },
    button: {
        gradient: "linear-gradient(180deg, #A797FF 0%, #7057FF 100%)"
    },
    shadow: "0px 8px 12px 0px rgba(9, 10, 20, 0.06)",
    zIndex: `${Number.MAX_SAFE_INTEGER}`
}
  , Rm = {
    close: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D303D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>')}`,
    generate: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" fill="none" width="16" height="16" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M4.87 4.94c.227-.71 1.21-.723 1.456-.02l1.177 3.378 3.101 1.013c.708.231.714 1.216.01 1.455l-3.183 1.082-1.105 3.17c-.245.704-1.23.69-1.455-.02l-.989-3.107-3.367-1.203c-.702-.25-.68-1.234.04-1.455l3.282-1.016 1.043-3.277Z" fill="#FFF"/><path fill-rule="evenodd" d="M12.238 1.3c.167-.667 1.1-.667 1.266 0l.388 1.551 1.55.388c.666.166.667 1.1 0 1.266l-1.55.388-.388 1.55c-.167.666-1.1.667-1.266 0l-.388-1.55-1.55-.388c-.667-.166-.667-1.1 0-1.266l1.55-.388.388-1.551Z" fill="#FFF"/></svg>')}`
}
  , Fl = {
    readdyLogo: "https://public.readdy.ai/gen_page/readdy-logo.png",
    watermarkLogo: "https://public.readdy.ai/gen_page/watermark.png",
    readdyLink: "https://readdy.ai?ref=b",
    fontStylesheet: "https://fonts.googleapis.com/css2?family=Geist:wght@600&display=swap",
    posthogCDN: "https://cdn.jsdelivr.net/npm/posthog-js@1.96.1/dist/array.full.min.js"
}
  , jm = {
    en: {
        prefix: "This Website is Made with",
        suffix: ". You can also get one like this in minutes",
        button: "Get one for FREE"
    },
    zh: {
        prefix: "本网站来自",
        suffix: "你也可以在几分钟内拥有同样的页面",
        button: "立即免费拥有"
    }
}
  , Qv = () => navigator.language?.toLowerCase().startsWith("zh") ?? !1
  , bo = () => Qv() ? jm.zh : jm.en
  , Zv = () => window.innerWidth > 768 && !("ontouchstart"in window)
  , Fv = () => {
    const i = window.location.hostname;
    return ["readdy.ai", "dev.readdy.ai", "localhost"].some(s => i === s || i.endsWith(`.${s}`))
}
;
function Kv() {
    if (window.posthog)
        return;
    const i = document.createElement("script");
    i.src = Fl.posthogCDN,
    i.async = !0,
    i.onload = () => {
        window.posthog?.init(Xv, {
            api_host: "https://us.i.posthog.com",
            autocapture: !1,
            capture_pageview: !1,
            capture_pageleave: !1,
            disable_session_recording: !0,
            disable_scroll_properties: !0,
            capture_performance: {
                web_vitals: !1
            },
            rageclick: !1,
            loaded: function(l) {
                l.sessionRecording && l.sessionRecording.stopRecording()
            }
        })
    }
    ,
    document.head.appendChild(i)
}
function Dm(i, l) {
    window.posthog?.capture(i, {
        ...l,
        version: 2
    })
}
function kt(i, l) {
    Object.assign(i.style, l)
}
function So(i, l="0") {
    kt(i, {
        color: Ke.colors.text,
        fontFamily: Ke.font.family,
        fontSize: Ke.font.size.normal,
        lineHeight: Ke.font.lineHeight,
        fontWeight: Ke.font.weight,
        whiteSpace: "nowrap",
        marginRight: l
    })
}
function _r(i, l="row") {
    kt(i, {
        display: "flex",
        flexDirection: l,
        alignItems: "center",
        justifyContent: "center"
    })
}
function Jv() {
    if (Fv())
        return;
    const i = "https://readdy.ai/api/public/user/is_free"
      , l = "dd94bc43-fa08-4f26-af70-a43d458cfe61";
    async function s(S) {
        try {
            return !(await (await fetch(`${i}?projectId=${S}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            })).json()).data.is_free
        } catch {
            return !0
        }
    }
    function u() {
        document.querySelector('link[rel="icon"]')?.remove();
        const S = document.createElement("link");
        S.type = "image/png",
        S.rel = "icon",
        S.href = Fl.readdyLogo,
        document.head.appendChild(S);
        const w = document.createElement("link");
        w.rel = "stylesheet",
        w.href = Fl.fontStylesheet,
        document.head.appendChild(w)
    }
    function c(S) {
        Dm(S),
        window.open(Fl.readdyLink, "_blank")
    }
    function f() {
        const S = document.createElement("div");
        S.id = "close-button",
        kt(S, {
            position: "absolute",
            top: "-12px",
            right: "-12px",
            width: "32px",
            height: "32px",
            backgroundColor: Ke.colors.white,
            borderRadius: "50%",
            borderStyle: "solid",
            borderWidth: "1px",
            borderColor: Ke.colors.border,
            cursor: "pointer",
            boxShadow: Ke.shadow
        }),
        _r(S);
        const w = document.createElement("img");
        return w.src = Rm.close,
        kt(w, {
            width: "24px",
            height: "24px"
        }),
        S.appendChild(w),
        S.addEventListener("click", T => {
            T.stopPropagation(),
            Dm("watermark_close_button_click"),
            document.getElementById("watermark")?.remove()
        }
        ),
        S
    }
    function d(S) {
        const w = document.createElement("div");
        w.id = "generate-button",
        kt(w, {
            padding: S ? "8px 16px" : "10px 20px",
            background: Ke.button.gradient,
            borderRadius: "999px",
            border: "none",
            gap: "6px",
            cursor: "pointer",
            marginLeft: S ? "12px" : "0",
            whiteSpace: "nowrap",
            width: S ? "auto" : "100%"
        }),
        _r(w);
        const T = document.createElement("img");
        T.src = Rm.generate,
        kt(T, {
            width: "16px",
            height: "16px",
            flexShrink: "0"
        });
        const _ = document.createElement("span");
        return _.textContent = bo().button,
        kt(_, {
            color: Ke.colors.white,
            fontFamily: Ke.font.family,
            fontSize: Ke.font.size.button,
            fontWeight: Ke.font.weight,
            lineHeight: Ke.font.lineHeight
        }),
        w.append(T, _),
        w.addEventListener("click", M => {
            M.stopPropagation(),
            c("watermark_create_button_click")
        }
        ),
        w
    }
    function m() {
        const S = document.createElement("img");
        return S.src = Fl.watermarkLogo,
        kt(S, {
            width: "92px",
            height: "auto",
            paddingLeft: "8px",
            flexShrink: "0"
        }),
        S
    }
    function g(S) {
        const w = bo()
          , T = document.createElement("div");
        T.textContent = w.prefix,
        So(T);
        const _ = m()
          , M = document.createElement("div");
        M.textContent = w.suffix,
        So(M, "12px"),
        S.append(T, _, M, d(!0))
    }
    function p(S, w) {
        const T = document.createElement("div");
        return T.textContent = S,
        So(T),
        w && kt(T, w),
        T
    }
    function x(S) {
        const {prefix: w, suffix: T} = bo()
          , [_,M] = T.startsWith(".") ? [".", T.slice(1).trim()] : ["", T]
          , k = document.createElement("div");
        _r(k),
        k.style.marginBottom = "4px",
        k.append(p(w, {
            marginRight: "6px"
        }), m(), ..._ ? [p(_)] : []),
        S.append(k, p(M, {
            textAlign: "center",
            marginBottom: "12px"
        }), d(!1))
    }
    function v() {
        const S = Zv()
          , w = document.createElement("div");
        return w.id = "watermark",
        kt(w, {
            zIndex: Ke.zIndex,
            position: "fixed",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            width: S ? "fit-content" : "calc(100% - 32px)",
            maxWidth: S ? "none" : "100%",
            backgroundColor: Ke.colors.white,
            borderStyle: "solid",
            borderWidth: "1px",
            borderRadius: S ? "999px" : "36px",
            borderColor: Ke.colors.border,
            padding: S ? "12px 20px" : "16px",
            boxShadow: Ke.shadow,
            cursor: "pointer"
        }),
        _r(w, S ? "row" : "column"),
        w.appendChild(f()),
        S ? g(w) : x(w),
        w.addEventListener("click", T => {
            T.target.closest("#generate-button, #close-button") || c("watermark_create_button_click")
        }
        ),
        w
    }
    function E(S) {
        const w = document.getElementById("watermark");
        !w && !S ? (document.body.appendChild(v()),
        u(),
        Kv()) : S && w && w.remove()
    }
    s(l).then(E)
}
Jv();
const le = i => typeof i == "string"
  , Vl = () => {
    let i, l;
    const s = new Promise( (u, c) => {
        i = u,
        l = c
    }
    );
    return s.resolve = i,
    s.reject = l,
    s
}
  , Mm = i => i == null ? "" : "" + i
  , $v = (i, l, s) => {
    i.forEach(u => {
        l[u] && (s[u] = l[u])
    }
    )
}
  , Wv = /###/g
  , zm = i => i && i.indexOf("###") > -1 ? i.replace(Wv, ".") : i
  , Lm = i => !i || le(i)
  , Jl = (i, l, s) => {
    const u = le(l) ? l.split(".") : l;
    let c = 0;
    for (; c < u.length - 1; ) {
        if (Lm(i))
            return {};
        const f = zm(u[c]);
        !i[f] && s && (i[f] = new s),
        Object.prototype.hasOwnProperty.call(i, f) ? i = i[f] : i = {},
        ++c
    }
    return Lm(i) ? {} : {
        obj: i,
        k: zm(u[c])
    }
}
  , Um = (i, l, s) => {
    const {obj: u, k: c} = Jl(i, l, Object);
    if (u !== void 0 || l.length === 1) {
        u[c] = s;
        return
    }
    let f = l[l.length - 1]
      , d = l.slice(0, l.length - 1)
      , m = Jl(i, d, Object);
    for (; m.obj === void 0 && d.length; )
        f = `${d[d.length - 1]}.${f}`,
        d = d.slice(0, d.length - 1),
        m = Jl(i, d, Object),
        m?.obj && typeof m.obj[`${m.k}.${f}`] < "u" && (m.obj = void 0);
    m.obj[`${m.k}.${f}`] = s
}
  , Iv = (i, l, s, u) => {
    const {obj: c, k: f} = Jl(i, l, Object);
    c[f] = c[f] || [],
    c[f].push(s)
}
  , Rr = (i, l) => {
    const {obj: s, k: u} = Jl(i, l);
    if (s && Object.prototype.hasOwnProperty.call(s, u))
        return s[u]
}
  , Pv = (i, l, s) => {
    const u = Rr(i, s);
    return u !== void 0 ? u : Rr(l, s)
}
  , Bg = (i, l, s) => {
    for (const u in l)
        u !== "__proto__" && u !== "constructor" && (u in i ? le(i[u]) || i[u]instanceof String || le(l[u]) || l[u]instanceof String ? s && (i[u] = l[u]) : Bg(i[u], l[u], s) : i[u] = l[u]);
    return i
}
  , ka = i => i.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
var ex = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "/": "&#x2F;"
};
const tx = i => le(i) ? i.replace(/[&<>"'\/]/g, l => ex[l]) : i;
class nx {
    constructor(l) {
        this.capacity = l,
        this.regExpMap = new Map,
        this.regExpQueue = []
    }
    getRegExp(l) {
        const s = this.regExpMap.get(l);
        if (s !== void 0)
            return s;
        const u = new RegExp(l);
        return this.regExpQueue.length === this.capacity && this.regExpMap.delete(this.regExpQueue.shift()),
        this.regExpMap.set(l, u),
        this.regExpQueue.push(l),
        u
    }
}
const ax = [" ", ",", "?", "!", ";"]
  , lx = new nx(20)
  , ix = (i, l, s) => {
    l = l || "",
    s = s || "";
    const u = ax.filter(d => l.indexOf(d) < 0 && s.indexOf(d) < 0);
    if (u.length === 0)
        return !0;
    const c = lx.getRegExp(`(${u.map(d => d === "?" ? "\\?" : d).join("|")})`);
    let f = !c.test(i);
    if (!f) {
        const d = i.indexOf(s);
        d > 0 && !c.test(i.substring(0, d)) && (f = !0)
    }
    return f
}
  , Mo = (i, l, s=".") => {
    if (!i)
        return;
    if (i[l])
        return Object.prototype.hasOwnProperty.call(i, l) ? i[l] : void 0;
    const u = l.split(s);
    let c = i;
    for (let f = 0; f < u.length; ) {
        if (!c || typeof c != "object")
            return;
        let d, m = "";
        for (let g = f; g < u.length; ++g)
            if (g !== f && (m += s),
            m += u[g],
            d = c[m],
            d !== void 0) {
                if (["string", "number", "boolean"].indexOf(typeof d) > -1 && g < u.length - 1)
                    continue;
                f += g - f + 1;
                break
            }
        c = d
    }
    return c
}
  , $l = i => i?.replace("_", "-")
  , rx = {
    type: "logger",
    log(i) {
        this.output("log", i)
    },
    warn(i) {
        this.output("warn", i)
    },
    error(i) {
        this.output("error", i)
    },
    output(i, l) {
        console?.[i]?.apply?.(console, l)
    }
};
class jr {
    constructor(l, s={}) {
        this.init(l, s)
    }
    init(l, s={}) {
        this.prefix = s.prefix || "i18next:",
        this.logger = l || rx,
        this.options = s,
        this.debug = s.debug
    }
    log(...l) {
        return this.forward(l, "log", "", !0)
    }
    warn(...l) {
        return this.forward(l, "warn", "", !0)
    }
    error(...l) {
        return this.forward(l, "error", "")
    }
    deprecate(...l) {
        return this.forward(l, "warn", "WARNING DEPRECATED: ", !0)
    }
    forward(l, s, u, c) {
        return c && !this.debug ? null : (le(l[0]) && (l[0] = `${u}${this.prefix} ${l[0]}`),
        this.logger[s](l))
    }
    create(l) {
        return new jr(this.logger,{
            prefix: `${this.prefix}:${l}:`,
            ...this.options
        })
    }
    clone(l) {
        return l = l || this.options,
        l.prefix = l.prefix || this.prefix,
        new jr(this.logger,l)
    }
}
var Gt = new jr;
class Lr {
    constructor() {
        this.observers = {}
    }
    on(l, s) {
        return l.split(" ").forEach(u => {
            this.observers[u] || (this.observers[u] = new Map);
            const c = this.observers[u].get(s) || 0;
            this.observers[u].set(s, c + 1)
        }
        ),
        this
    }
    off(l, s) {
        if (this.observers[l]) {
            if (!s) {
                delete this.observers[l];
                return
            }
            this.observers[l].delete(s)
        }
    }
    emit(l, ...s) {
        this.observers[l] && Array.from(this.observers[l].entries()).forEach( ([c,f]) => {
            for (let d = 0; d < f; d++)
                c(...s)
        }
        ),
        this.observers["*"] && Array.from(this.observers["*"].entries()).forEach( ([c,f]) => {
            for (let d = 0; d < f; d++)
                c.apply(c, [l, ...s])
        }
        )
    }
}
class Hm extends Lr {
    constructor(l, s={
        ns: ["translation"],
        defaultNS: "translation"
    }) {
        super(),
        this.data = l || {},
        this.options = s,
        this.options.keySeparator === void 0 && (this.options.keySeparator = "."),
        this.options.ignoreJSONStructure === void 0 && (this.options.ignoreJSONStructure = !0)
    }
    addNamespaces(l) {
        this.options.ns.indexOf(l) < 0 && this.options.ns.push(l)
    }
    removeNamespaces(l) {
        const s = this.options.ns.indexOf(l);
        s > -1 && this.options.ns.splice(s, 1)
    }
    getResource(l, s, u, c={}) {
        const f = c.keySeparator !== void 0 ? c.keySeparator : this.options.keySeparator
          , d = c.ignoreJSONStructure !== void 0 ? c.ignoreJSONStructure : this.options.ignoreJSONStructure;
        let m;
        l.indexOf(".") > -1 ? m = l.split(".") : (m = [l, s],
        u && (Array.isArray(u) ? m.push(...u) : le(u) && f ? m.push(...u.split(f)) : m.push(u)));
        const g = Rr(this.data, m);
        return !g && !s && !u && l.indexOf(".") > -1 && (l = m[0],
        s = m[1],
        u = m.slice(2).join(".")),
        g || !d || !le(u) ? g : Mo(this.data?.[l]?.[s], u, f)
    }
    addResource(l, s, u, c, f={
        silent: !1
    }) {
        const d = f.keySeparator !== void 0 ? f.keySeparator : this.options.keySeparator;
        let m = [l, s];
        u && (m = m.concat(d ? u.split(d) : u)),
        l.indexOf(".") > -1 && (m = l.split("."),
        c = s,
        s = m[1]),
        this.addNamespaces(s),
        Um(this.data, m, c),
        f.silent || this.emit("added", l, s, u, c)
    }
    addResources(l, s, u, c={
        silent: !1
    }) {
        for (const f in u)
            (le(u[f]) || Array.isArray(u[f])) && this.addResource(l, s, f, u[f], {
                silent: !0
            });
        c.silent || this.emit("added", l, s, u)
    }
    addResourceBundle(l, s, u, c, f, d={
        silent: !1,
        skipCopy: !1
    }) {
        let m = [l, s];
        l.indexOf(".") > -1 && (m = l.split("."),
        c = u,
        u = s,
        s = m[1]),
        this.addNamespaces(s);
        let g = Rr(this.data, m) || {};
        d.skipCopy || (u = JSON.parse(JSON.stringify(u))),
        c ? Bg(g, u, f) : g = {
            ...g,
            ...u
        },
        Um(this.data, m, g),
        d.silent || this.emit("added", l, s, u)
    }
    removeResourceBundle(l, s) {
        this.hasResourceBundle(l, s) && delete this.data[l][s],
        this.removeNamespaces(s),
        this.emit("removed", l, s)
    }
    hasResourceBundle(l, s) {
        return this.getResource(l, s) !== void 0
    }
    getResourceBundle(l, s) {
        return s || (s = this.options.defaultNS),
        this.getResource(l, s)
    }
    getDataByLanguage(l) {
        return this.data[l]
    }
    hasLanguageSomeTranslations(l) {
        const s = this.getDataByLanguage(l);
        return !!(s && Object.keys(s) || []).find(c => s[c] && Object.keys(s[c]).length > 0)
    }
    toJSON() {
        return this.data
    }
}
var qg = {
    processors: {},
    addPostProcessor(i) {
        this.processors[i.name] = i
    },
    handle(i, l, s, u, c) {
        return i.forEach(f => {
            l = this.processors[f]?.process(l, s, u, c) ?? l
        }
        ),
        l
    }
};
const kg = Symbol("i18next/PATH_KEY");
function sx() {
    const i = []
      , l = Object.create(null);
    let s;
    return l.get = (u, c) => (s?.revoke?.(),
    c === kg ? i : (i.push(c),
    s = Proxy.revocable(u, l),
    s.proxy)),
    Proxy.revocable(Object.create(null), l).proxy
}
function zo(i, l) {
    const {[kg]: s} = i(sx());
    return s.join(l?.keySeparator ?? ".")
}
const Bm = {}
  , qm = i => !le(i) && typeof i != "boolean" && typeof i != "number";
class Dr extends Lr {
    constructor(l, s={}) {
        super(),
        $v(["resourceStore", "languageUtils", "pluralResolver", "interpolator", "backendConnector", "i18nFormat", "utils"], l, this),
        this.options = s,
        this.options.keySeparator === void 0 && (this.options.keySeparator = "."),
        this.logger = Gt.create("translator")
    }
    changeLanguage(l) {
        l && (this.language = l)
    }
    exists(l, s={
        interpolation: {}
    }) {
        const u = {
            ...s
        };
        return l == null ? !1 : this.resolve(l, u)?.res !== void 0
    }
    extractFromKey(l, s) {
        let u = s.nsSeparator !== void 0 ? s.nsSeparator : this.options.nsSeparator;
        u === void 0 && (u = ":");
        const c = s.keySeparator !== void 0 ? s.keySeparator : this.options.keySeparator;
        let f = s.ns || this.options.defaultNS || [];
        const d = u && l.indexOf(u) > -1
          , m = !this.options.userDefinedKeySeparator && !s.keySeparator && !this.options.userDefinedNsSeparator && !s.nsSeparator && !ix(l, u, c);
        if (d && !m) {
            const g = l.match(this.interpolator.nestingRegexp);
            if (g && g.length > 0)
                return {
                    key: l,
                    namespaces: le(f) ? [f] : f
                };
            const p = l.split(u);
            (u !== c || u === c && this.options.ns.indexOf(p[0]) > -1) && (f = p.shift()),
            l = p.join(c)
        }
        return {
            key: l,
            namespaces: le(f) ? [f] : f
        }
    }
    translate(l, s, u) {
        let c = typeof s == "object" ? {
            ...s
        } : s;
        if (typeof c != "object" && this.options.overloadTranslationOptionHandler && (c = this.options.overloadTranslationOptionHandler(arguments)),
        typeof options == "object" && (c = {
            ...c
        }),
        c || (c = {}),
        l == null)
            return "";
        typeof l == "function" && (l = zo(l, c)),
        Array.isArray(l) || (l = [String(l)]);
        const f = c.returnDetails !== void 0 ? c.returnDetails : this.options.returnDetails
          , d = c.keySeparator !== void 0 ? c.keySeparator : this.options.keySeparator
          , {key: m, namespaces: g} = this.extractFromKey(l[l.length - 1], c)
          , p = g[g.length - 1];
        let x = c.nsSeparator !== void 0 ? c.nsSeparator : this.options.nsSeparator;
        x === void 0 && (x = ":");
        const v = c.lng || this.language
          , E = c.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
        if (v?.toLowerCase() === "cimode")
            return E ? f ? {
                res: `${p}${x}${m}`,
                usedKey: m,
                exactUsedKey: m,
                usedLng: v,
                usedNS: p,
                usedParams: this.getUsedParamsDetails(c)
            } : `${p}${x}${m}` : f ? {
                res: m,
                usedKey: m,
                exactUsedKey: m,
                usedLng: v,
                usedNS: p,
                usedParams: this.getUsedParamsDetails(c)
            } : m;
        const S = this.resolve(l, c);
        let w = S?.res;
        const T = S?.usedKey || m
          , _ = S?.exactUsedKey || m
          , M = ["[object Number]", "[object Function]", "[object RegExp]"]
          , k = c.joinArrays !== void 0 ? c.joinArrays : this.options.joinArrays
          , Y = !this.i18nFormat || this.i18nFormat.handleAsObject
          , K = c.count !== void 0 && !le(c.count)
          , W = Dr.hasDefaultValue(c)
          , ue = K ? this.pluralResolver.getSuffix(v, c.count, c) : ""
          , I = c.ordinal && K ? this.pluralResolver.getSuffix(v, c.count, {
            ordinal: !1
        }) : ""
          , ye = K && !c.ordinal && c.count === 0
          , Ce = ye && c[`defaultValue${this.options.pluralSeparator}zero`] || c[`defaultValue${ue}`] || c[`defaultValue${I}`] || c.defaultValue;
        let V = w;
        Y && !w && W && (V = Ce);
        const Q = qm(V)
          , F = Object.prototype.toString.apply(V);
        if (Y && V && Q && M.indexOf(F) < 0 && !(le(k) && Array.isArray(V))) {
            if (!c.returnObjects && !this.options.returnObjects) {
                this.options.returnedObjectHandler || this.logger.warn("accessing an object - but returnObjects options is not enabled!");
                const ne = this.options.returnedObjectHandler ? this.options.returnedObjectHandler(T, V, {
                    ...c,
                    ns: g
                }) : `key '${m} (${this.language})' returned an object instead of string.`;
                return f ? (S.res = ne,
                S.usedParams = this.getUsedParamsDetails(c),
                S) : ne
            }
            if (d) {
                const ne = Array.isArray(V)
                  , oe = ne ? [] : {}
                  , fe = ne ? _ : T;
                for (const U in V)
                    if (Object.prototype.hasOwnProperty.call(V, U)) {
                        const X = `${fe}${d}${U}`;
                        W && !w ? oe[U] = this.translate(X, {
                            ...c,
                            defaultValue: qm(Ce) ? Ce[U] : void 0,
                            joinArrays: !1,
                            ns: g
                        }) : oe[U] = this.translate(X, {
                            ...c,
                            joinArrays: !1,
                            ns: g
                        }),
                        oe[U] === X && (oe[U] = V[U])
                    }
                w = oe
            }
        } else if (Y && le(k) && Array.isArray(w))
            w = w.join(k),
            w && (w = this.extendTranslation(w, l, c, u));
        else {
            let ne = !1
              , oe = !1;
            !this.isValidLookup(w) && W && (ne = !0,
            w = Ce),
            this.isValidLookup(w) || (oe = !0,
            w = m);
            const U = (c.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey) && oe ? void 0 : w
              , X = W && Ce !== w && this.options.updateMissing;
            if (oe || ne || X) {
                if (this.logger.log(X ? "updateKey" : "missingKey", v, p, m, X ? Ce : w),
                d) {
                    const A = this.resolve(m, {
                        ...c,
                        keySeparator: !1
                    });
                    A && A.res && this.logger.warn("Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.")
                }
                let te = [];
                const xe = this.languageUtils.getFallbackCodes(this.options.fallbackLng, c.lng || this.language);
                if (this.options.saveMissingTo === "fallback" && xe && xe[0])
                    for (let A = 0; A < xe.length; A++)
                        te.push(xe[A]);
                else
                    this.options.saveMissingTo === "all" ? te = this.languageUtils.toResolveHierarchy(c.lng || this.language) : te.push(c.lng || this.language);
                const we = (A, B, Z) => {
                    const J = W && Z !== w ? Z : U;
                    this.options.missingKeyHandler ? this.options.missingKeyHandler(A, p, B, J, X, c) : this.backendConnector?.saveMissing && this.backendConnector.saveMissing(A, p, B, J, X, c),
                    this.emit("missingKey", A, p, B, w)
                }
                ;
                this.options.saveMissing && (this.options.saveMissingPlurals && K ? te.forEach(A => {
                    const B = this.pluralResolver.getSuffixes(A, c);
                    ye && c[`defaultValue${this.options.pluralSeparator}zero`] && B.indexOf(`${this.options.pluralSeparator}zero`) < 0 && B.push(`${this.options.pluralSeparator}zero`),
                    B.forEach(Z => {
                        we([A], m + Z, c[`defaultValue${Z}`] || Ce)
                    }
                    )
                }
                ) : we(te, m, Ce))
            }
            w = this.extendTranslation(w, l, c, S, u),
            oe && w === m && this.options.appendNamespaceToMissingKey && (w = `${p}${x}${m}`),
            (oe || ne) && this.options.parseMissingKeyHandler && (w = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${p}${x}${m}` : m, ne ? w : void 0, c))
        }
        return f ? (S.res = w,
        S.usedParams = this.getUsedParamsDetails(c),
        S) : w
    }
    extendTranslation(l, s, u, c, f) {
        if (this.i18nFormat?.parse)
            l = this.i18nFormat.parse(l, {
                ...this.options.interpolation.defaultVariables,
                ...u
            }, u.lng || this.language || c.usedLng, c.usedNS, c.usedKey, {
                resolved: c
            });
        else if (!u.skipInterpolation) {
            u.interpolation && this.interpolator.init({
                ...u,
                interpolation: {
                    ...this.options.interpolation,
                    ...u.interpolation
                }
            });
            const g = le(l) && (u?.interpolation?.skipOnVariables !== void 0 ? u.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
            let p;
            if (g) {
                const v = l.match(this.interpolator.nestingRegexp);
                p = v && v.length
            }
            let x = u.replace && !le(u.replace) ? u.replace : u;
            if (this.options.interpolation.defaultVariables && (x = {
                ...this.options.interpolation.defaultVariables,
                ...x
            }),
            l = this.interpolator.interpolate(l, x, u.lng || this.language || c.usedLng, u),
            g) {
                const v = l.match(this.interpolator.nestingRegexp)
                  , E = v && v.length;
                p < E && (u.nest = !1)
            }
            !u.lng && c && c.res && (u.lng = this.language || c.usedLng),
            u.nest !== !1 && (l = this.interpolator.nest(l, (...v) => f?.[0] === v[0] && !u.context ? (this.logger.warn(`It seems you are nesting recursively key: ${v[0]} in key: ${s[0]}`),
            null) : this.translate(...v, s), u)),
            u.interpolation && this.interpolator.reset()
        }
        const d = u.postProcess || this.options.postProcess
          , m = le(d) ? [d] : d;
        return l != null && m?.length && u.applyPostProcessor !== !1 && (l = qg.handle(m, l, s, this.options && this.options.postProcessPassResolved ? {
            i18nResolved: {
                ...c,
                usedParams: this.getUsedParamsDetails(u)
            },
            ...u
        } : u, this)),
        l
    }
    resolve(l, s={}) {
        let u, c, f, d, m;
        return le(l) && (l = [l]),
        l.forEach(g => {
            if (this.isValidLookup(u))
                return;
            const p = this.extractFromKey(g, s)
              , x = p.key;
            c = x;
            let v = p.namespaces;
            this.options.fallbackNS && (v = v.concat(this.options.fallbackNS));
            const E = s.count !== void 0 && !le(s.count)
              , S = E && !s.ordinal && s.count === 0
              , w = s.context !== void 0 && (le(s.context) || typeof s.context == "number") && s.context !== ""
              , T = s.lngs ? s.lngs : this.languageUtils.toResolveHierarchy(s.lng || this.language, s.fallbackLng);
            v.forEach(_ => {
                this.isValidLookup(u) || (m = _,
                !Bm[`${T[0]}-${_}`] && this.utils?.hasLoadedNamespace && !this.utils?.hasLoadedNamespace(m) && (Bm[`${T[0]}-${_}`] = !0,
                this.logger.warn(`key "${c}" for languages "${T.join(", ")}" won't get resolved as namespace "${m}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!")),
                T.forEach(M => {
                    if (this.isValidLookup(u))
                        return;
                    d = M;
                    const k = [x];
                    if (this.i18nFormat?.addLookupKeys)
                        this.i18nFormat.addLookupKeys(k, x, M, _, s);
                    else {
                        let K;
                        E && (K = this.pluralResolver.getSuffix(M, s.count, s));
                        const W = `${this.options.pluralSeparator}zero`
                          , ue = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
                        if (E && (s.ordinal && K.indexOf(ue) === 0 && k.push(x + K.replace(ue, this.options.pluralSeparator)),
                        k.push(x + K),
                        S && k.push(x + W)),
                        w) {
                            const I = `${x}${this.options.contextSeparator || "_"}${s.context}`;
                            k.push(I),
                            E && (s.ordinal && K.indexOf(ue) === 0 && k.push(I + K.replace(ue, this.options.pluralSeparator)),
                            k.push(I + K),
                            S && k.push(I + W))
                        }
                    }
                    let Y;
                    for (; Y = k.pop(); )
                        this.isValidLookup(u) || (f = Y,
                        u = this.getResource(M, _, Y, s))
                }
                ))
            }
            )
        }
        ),
        {
            res: u,
            usedKey: c,
            exactUsedKey: f,
            usedLng: d,
            usedNS: m
        }
    }
    isValidLookup(l) {
        return l !== void 0 && !(!this.options.returnNull && l === null) && !(!this.options.returnEmptyString && l === "")
    }
    getResource(l, s, u, c={}) {
        return this.i18nFormat?.getResource ? this.i18nFormat.getResource(l, s, u, c) : this.resourceStore.getResource(l, s, u, c)
    }
    getUsedParamsDetails(l={}) {
        const s = ["defaultValue", "ordinal", "context", "replace", "lng", "lngs", "fallbackLng", "ns", "keySeparator", "nsSeparator", "returnObjects", "returnDetails", "joinArrays", "postProcess", "interpolation"]
          , u = l.replace && !le(l.replace);
        let c = u ? l.replace : l;
        if (u && typeof l.count < "u" && (c.count = l.count),
        this.options.interpolation.defaultVariables && (c = {
            ...this.options.interpolation.defaultVariables,
            ...c
        }),
        !u) {
            c = {
                ...c
            };
            for (const f of s)
                delete c[f]
        }
        return c
    }
    static hasDefaultValue(l) {
        const s = "defaultValue";
        for (const u in l)
            if (Object.prototype.hasOwnProperty.call(l, u) && s === u.substring(0, s.length) && l[u] !== void 0)
                return !0;
        return !1
    }
}
class km {
    constructor(l) {
        this.options = l,
        this.supportedLngs = this.options.supportedLngs || !1,
        this.logger = Gt.create("languageUtils")
    }
    getScriptPartFromCode(l) {
        if (l = $l(l),
        !l || l.indexOf("-") < 0)
            return null;
        const s = l.split("-");
        return s.length === 2 || (s.pop(),
        s[s.length - 1].toLowerCase() === "x") ? null : this.formatLanguageCode(s.join("-"))
    }
    getLanguagePartFromCode(l) {
        if (l = $l(l),
        !l || l.indexOf("-") < 0)
            return l;
        const s = l.split("-");
        return this.formatLanguageCode(s[0])
    }
    formatLanguageCode(l) {
        if (le(l) && l.indexOf("-") > -1) {
            let s;
            try {
                s = Intl.getCanonicalLocales(l)[0]
            } catch {}
            return s && this.options.lowerCaseLng && (s = s.toLowerCase()),
            s || (this.options.lowerCaseLng ? l.toLowerCase() : l)
        }
        return this.options.cleanCode || this.options.lowerCaseLng ? l.toLowerCase() : l
    }
    isSupportedCode(l) {
        return (this.options.load === "languageOnly" || this.options.nonExplicitSupportedLngs) && (l = this.getLanguagePartFromCode(l)),
        !this.supportedLngs || !this.supportedLngs.length || this.supportedLngs.indexOf(l) > -1
    }
    getBestMatchFromCodes(l) {
        if (!l)
            return null;
        let s;
        return l.forEach(u => {
            if (s)
                return;
            const c = this.formatLanguageCode(u);
            (!this.options.supportedLngs || this.isSupportedCode(c)) && (s = c)
        }
        ),
        !s && this.options.supportedLngs && l.forEach(u => {
            if (s)
                return;
            const c = this.getScriptPartFromCode(u);
            if (this.isSupportedCode(c))
                return s = c;
            const f = this.getLanguagePartFromCode(u);
            if (this.isSupportedCode(f))
                return s = f;
            s = this.options.supportedLngs.find(d => {
                if (d === f)
                    return d;
                if (!(d.indexOf("-") < 0 && f.indexOf("-") < 0) && (d.indexOf("-") > 0 && f.indexOf("-") < 0 && d.substring(0, d.indexOf("-")) === f || d.indexOf(f) === 0 && f.length > 1))
                    return d
            }
            )
        }
        ),
        s || (s = this.getFallbackCodes(this.options.fallbackLng)[0]),
        s
    }
    getFallbackCodes(l, s) {
        if (!l)
            return [];
        if (typeof l == "function" && (l = l(s)),
        le(l) && (l = [l]),
        Array.isArray(l))
            return l;
        if (!s)
            return l.default || [];
        let u = l[s];
        return u || (u = l[this.getScriptPartFromCode(s)]),
        u || (u = l[this.formatLanguageCode(s)]),
        u || (u = l[this.getLanguagePartFromCode(s)]),
        u || (u = l.default),
        u || []
    }
    toResolveHierarchy(l, s) {
        const u = this.getFallbackCodes((s === !1 ? [] : s) || this.options.fallbackLng || [], l)
          , c = []
          , f = d => {
            d && (this.isSupportedCode(d) ? c.push(d) : this.logger.warn(`rejecting language code not found in supportedLngs: ${d}`))
        }
        ;
        return le(l) && (l.indexOf("-") > -1 || l.indexOf("_") > -1) ? (this.options.load !== "languageOnly" && f(this.formatLanguageCode(l)),
        this.options.load !== "languageOnly" && this.options.load !== "currentOnly" && f(this.getScriptPartFromCode(l)),
        this.options.load !== "currentOnly" && f(this.getLanguagePartFromCode(l))) : le(l) && f(this.formatLanguageCode(l)),
        u.forEach(d => {
            c.indexOf(d) < 0 && f(this.formatLanguageCode(d))
        }
        ),
        c
    }
}
const Gm = {
    zero: 0,
    one: 1,
    two: 2,
    few: 3,
    many: 4,
    other: 5
}
  , Ym = {
    select: i => i === 1 ? "one" : "other",
    resolvedOptions: () => ({
        pluralCategories: ["one", "other"]
    })
};
class ux {
    constructor(l, s={}) {
        this.languageUtils = l,
        this.options = s,
        this.logger = Gt.create("pluralResolver"),
        this.pluralRulesCache = {}
    }
    addRule(l, s) {
        this.rules[l] = s
    }
    clearCache() {
        this.pluralRulesCache = {}
    }
    getRule(l, s={}) {
        const u = $l(l === "dev" ? "en" : l)
          , c = s.ordinal ? "ordinal" : "cardinal"
          , f = JSON.stringify({
            cleanedCode: u,
            type: c
        });
        if (f in this.pluralRulesCache)
            return this.pluralRulesCache[f];
        let d;
        try {
            d = new Intl.PluralRules(u,{
                type: c
            })
        } catch {
            if (!Intl)
                return this.logger.error("No Intl support, please use an Intl polyfill!"),
                Ym;
            if (!l.match(/-|_/))
                return Ym;
            const g = this.languageUtils.getLanguagePartFromCode(l);
            d = this.getRule(g, s)
        }
        return this.pluralRulesCache[f] = d,
        d
    }
    needsPlural(l, s={}) {
        let u = this.getRule(l, s);
        return u || (u = this.getRule("dev", s)),
        u?.resolvedOptions().pluralCategories.length > 1
    }
    getPluralFormsOfKey(l, s, u={}) {
        return this.getSuffixes(l, u).map(c => `${s}${c}`)
    }
    getSuffixes(l, s={}) {
        let u = this.getRule(l, s);
        return u || (u = this.getRule("dev", s)),
        u ? u.resolvedOptions().pluralCategories.sort( (c, f) => Gm[c] - Gm[f]).map(c => `${this.options.prepend}${s.ordinal ? `ordinal${this.options.prepend}` : ""}${c}`) : []
    }
    getSuffix(l, s, u={}) {
        const c = this.getRule(l, u);
        return c ? `${this.options.prepend}${u.ordinal ? `ordinal${this.options.prepend}` : ""}${c.select(s)}` : (this.logger.warn(`no plural rule found for: ${l}`),
        this.getSuffix("dev", s, u))
    }
}
const Vm = (i, l, s, u=".", c=!0) => {
    let f = Pv(i, l, s);
    return !f && c && le(s) && (f = Mo(i, s, u),
    f === void 0 && (f = Mo(l, s, u))),
    f
}
  , Eo = i => i.replace(/\$/g, "$$$$");
class ox {
    constructor(l={}) {
        this.logger = Gt.create("interpolator"),
        this.options = l,
        this.format = l?.interpolation?.format || (s => s),
        this.init(l)
    }
    init(l={}) {
        l.interpolation || (l.interpolation = {
            escapeValue: !0
        });
        const {escape: s, escapeValue: u, useRawValueToEscape: c, prefix: f, prefixEscaped: d, suffix: m, suffixEscaped: g, formatSeparator: p, unescapeSuffix: x, unescapePrefix: v, nestingPrefix: E, nestingPrefixEscaped: S, nestingSuffix: w, nestingSuffixEscaped: T, nestingOptionsSeparator: _, maxReplaces: M, alwaysFormat: k} = l.interpolation;
        this.escape = s !== void 0 ? s : tx,
        this.escapeValue = u !== void 0 ? u : !0,
        this.useRawValueToEscape = c !== void 0 ? c : !1,
        this.prefix = f ? ka(f) : d || "{{",
        this.suffix = m ? ka(m) : g || "}}",
        this.formatSeparator = p || ",",
        this.unescapePrefix = x ? "" : v || "-",
        this.unescapeSuffix = this.unescapePrefix ? "" : x || "",
        this.nestingPrefix = E ? ka(E) : S || ka("$t("),
        this.nestingSuffix = w ? ka(w) : T || ka(")"),
        this.nestingOptionsSeparator = _ || ",",
        this.maxReplaces = M || 1e3,
        this.alwaysFormat = k !== void 0 ? k : !1,
        this.resetRegExp()
    }
    reset() {
        this.options && this.init(this.options)
    }
    resetRegExp() {
        const l = (s, u) => s?.source === u ? (s.lastIndex = 0,
        s) : new RegExp(u,"g");
        this.regexp = l(this.regexp, `${this.prefix}(.+?)${this.suffix}`),
        this.regexpUnescape = l(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`),
        this.nestingRegexp = l(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']+|"[^"]*"|'[^']*'|\\((?:[^()]|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`)
    }
    interpolate(l, s, u, c) {
        let f, d, m;
        const g = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {}
          , p = S => {
            if (S.indexOf(this.formatSeparator) < 0) {
                const M = Vm(s, g, S, this.options.keySeparator, this.options.ignoreJSONStructure);
                return this.alwaysFormat ? this.format(M, void 0, u, {
                    ...c,
                    ...s,
                    interpolationkey: S
                }) : M
            }
            const w = S.split(this.formatSeparator)
              , T = w.shift().trim()
              , _ = w.join(this.formatSeparator).trim();
            return this.format(Vm(s, g, T, this.options.keySeparator, this.options.ignoreJSONStructure), _, u, {
                ...c,
                ...s,
                interpolationkey: T
            })
        }
        ;
        this.resetRegExp();
        const x = c?.missingInterpolationHandler || this.options.missingInterpolationHandler
          , v = c?.interpolation?.skipOnVariables !== void 0 ? c.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
        return [{
            regex: this.regexpUnescape,
            safeValue: S => Eo(S)
        }, {
            regex: this.regexp,
            safeValue: S => this.escapeValue ? Eo(this.escape(S)) : Eo(S)
        }].forEach(S => {
            for (m = 0; f = S.regex.exec(l); ) {
                const w = f[1].trim();
                if (d = p(w),
                d === void 0)
                    if (typeof x == "function") {
                        const _ = x(l, f, c);
                        d = le(_) ? _ : ""
                    } else if (c && Object.prototype.hasOwnProperty.call(c, w))
                        d = "";
                    else if (v) {
                        d = f[0];
                        continue
                    } else
                        this.logger.warn(`missed to pass in variable ${w} for interpolating ${l}`),
                        d = "";
                else
                    !le(d) && !this.useRawValueToEscape && (d = Mm(d));
                const T = S.safeValue(d);
                if (l = l.replace(f[0], T),
                v ? (S.regex.lastIndex += d.length,
                S.regex.lastIndex -= f[0].length) : S.regex.lastIndex = 0,
                m++,
                m >= this.maxReplaces)
                    break
            }
        }
        ),
        l
    }
    nest(l, s, u={}) {
        let c, f, d;
        const m = (g, p) => {
            const x = this.nestingOptionsSeparator;
            if (g.indexOf(x) < 0)
                return g;
            const v = g.split(new RegExp(`${x}[ ]*{`));
            let E = `{${v[1]}`;
            g = v[0],
            E = this.interpolate(E, d);
            const S = E.match(/'/g)
              , w = E.match(/"/g);
            ((S?.length ?? 0) % 2 === 0 && !w || w.length % 2 !== 0) && (E = E.replace(/'/g, '"'));
            try {
                d = JSON.parse(E),
                p && (d = {
                    ...p,
                    ...d
                })
            } catch (T) {
                return this.logger.warn(`failed parsing options string in nesting for key ${g}`, T),
                `${g}${x}${E}`
            }
            return d.defaultValue && d.defaultValue.indexOf(this.prefix) > -1 && delete d.defaultValue,
            g
        }
        ;
        for (; c = this.nestingRegexp.exec(l); ) {
            let g = [];
            d = {
                ...u
            },
            d = d.replace && !le(d.replace) ? d.replace : d,
            d.applyPostProcessor = !1,
            delete d.defaultValue;
            const p = /{.*}/.test(c[1]) ? c[1].lastIndexOf("}") + 1 : c[1].indexOf(this.formatSeparator);
            if (p !== -1 && (g = c[1].slice(p).split(this.formatSeparator).map(x => x.trim()).filter(Boolean),
            c[1] = c[1].slice(0, p)),
            f = s(m.call(this, c[1].trim(), d), d),
            f && c[0] === l && !le(f))
                return f;
            le(f) || (f = Mm(f)),
            f || (this.logger.warn(`missed to resolve ${c[1]} for nesting ${l}`),
            f = ""),
            g.length && (f = g.reduce( (x, v) => this.format(x, v, u.lng, {
                ...u,
                interpolationkey: c[1].trim()
            }), f.trim())),
            l = l.replace(c[0], f),
            this.regexp.lastIndex = 0
        }
        return l
    }
}
const cx = i => {
    let l = i.toLowerCase().trim();
    const s = {};
    if (i.indexOf("(") > -1) {
        const u = i.split("(");
        l = u[0].toLowerCase().trim();
        const c = u[1].substring(0, u[1].length - 1);
        l === "currency" && c.indexOf(":") < 0 ? s.currency || (s.currency = c.trim()) : l === "relativetime" && c.indexOf(":") < 0 ? s.range || (s.range = c.trim()) : c.split(";").forEach(d => {
            if (d) {
                const [m,...g] = d.split(":")
                  , p = g.join(":").trim().replace(/^'+|'+$/g, "")
                  , x = m.trim();
                s[x] || (s[x] = p),
                p === "false" && (s[x] = !1),
                p === "true" && (s[x] = !0),
                isNaN(p) || (s[x] = parseInt(p, 10))
            }
        }
        )
    }
    return {
        formatName: l,
        formatOptions: s
    }
}
  , Xm = i => {
    const l = {};
    return (s, u, c) => {
        let f = c;
        c && c.interpolationkey && c.formatParams && c.formatParams[c.interpolationkey] && c[c.interpolationkey] && (f = {
            ...f,
            [c.interpolationkey]: void 0
        });
        const d = u + JSON.stringify(f);
        let m = l[d];
        return m || (m = i($l(u), c),
        l[d] = m),
        m(s)
    }
}
  , fx = i => (l, s, u) => i($l(s), u)(l);
class dx {
    constructor(l={}) {
        this.logger = Gt.create("formatter"),
        this.options = l,
        this.init(l)
    }
    init(l, s={
        interpolation: {}
    }) {
        this.formatSeparator = s.interpolation.formatSeparator || ",";
        const u = s.cacheInBuiltFormats ? Xm : fx;
        this.formats = {
            number: u( (c, f) => {
                const d = new Intl.NumberFormat(c,{
                    ...f
                });
                return m => d.format(m)
            }
            ),
            currency: u( (c, f) => {
                const d = new Intl.NumberFormat(c,{
                    ...f,
                    style: "currency"
                });
                return m => d.format(m)
            }
            ),
            datetime: u( (c, f) => {
                const d = new Intl.DateTimeFormat(c,{
                    ...f
                });
                return m => d.format(m)
            }
            ),
            relativetime: u( (c, f) => {
                const d = new Intl.RelativeTimeFormat(c,{
                    ...f
                });
                return m => d.format(m, f.range || "day")
            }
            ),
            list: u( (c, f) => {
                const d = new Intl.ListFormat(c,{
                    ...f
                });
                return m => d.format(m)
            }
            )
        }
    }
    add(l, s) {
        this.formats[l.toLowerCase().trim()] = s
    }
    addCached(l, s) {
        this.formats[l.toLowerCase().trim()] = Xm(s)
    }
    format(l, s, u, c={}) {
        const f = s.split(this.formatSeparator);
        if (f.length > 1 && f[0].indexOf("(") > 1 && f[0].indexOf(")") < 0 && f.find(m => m.indexOf(")") > -1)) {
            const m = f.findIndex(g => g.indexOf(")") > -1);
            f[0] = [f[0], ...f.splice(1, m)].join(this.formatSeparator)
        }
        return f.reduce( (m, g) => {
            const {formatName: p, formatOptions: x} = cx(g);
            if (this.formats[p]) {
                let v = m;
                try {
                    const E = c?.formatParams?.[c.interpolationkey] || {}
                      , S = E.locale || E.lng || c.locale || c.lng || u;
                    v = this.formats[p](m, S, {
                        ...x,
                        ...c,
                        ...E
                    })
                } catch (E) {
                    this.logger.warn(E)
                }
                return v
            } else
                this.logger.warn(`there was no format function for ${p}`);
            return m
        }
        , l)
    }
}
const hx = (i, l) => {
    i.pending[l] !== void 0 && (delete i.pending[l],
    i.pendingCount--)
}
;
class mx extends Lr {
    constructor(l, s, u, c={}) {
        super(),
        this.backend = l,
        this.store = s,
        this.services = u,
        this.languageUtils = u.languageUtils,
        this.options = c,
        this.logger = Gt.create("backendConnector"),
        this.waitingReads = [],
        this.maxParallelReads = c.maxParallelReads || 10,
        this.readingCalls = 0,
        this.maxRetries = c.maxRetries >= 0 ? c.maxRetries : 5,
        this.retryTimeout = c.retryTimeout >= 1 ? c.retryTimeout : 350,
        this.state = {},
        this.queue = [],
        this.backend?.init?.(u, c.backend, c)
    }
    queueLoad(l, s, u, c) {
        const f = {}
          , d = {}
          , m = {}
          , g = {};
        return l.forEach(p => {
            let x = !0;
            s.forEach(v => {
                const E = `${p}|${v}`;
                !u.reload && this.store.hasResourceBundle(p, v) ? this.state[E] = 2 : this.state[E] < 0 || (this.state[E] === 1 ? d[E] === void 0 && (d[E] = !0) : (this.state[E] = 1,
                x = !1,
                d[E] === void 0 && (d[E] = !0),
                f[E] === void 0 && (f[E] = !0),
                g[v] === void 0 && (g[v] = !0)))
            }
            ),
            x || (m[p] = !0)
        }
        ),
        (Object.keys(f).length || Object.keys(d).length) && this.queue.push({
            pending: d,
            pendingCount: Object.keys(d).length,
            loaded: {},
            errors: [],
            callback: c
        }),
        {
            toLoad: Object.keys(f),
            pending: Object.keys(d),
            toLoadLanguages: Object.keys(m),
            toLoadNamespaces: Object.keys(g)
        }
    }
    loaded(l, s, u) {
        const c = l.split("|")
          , f = c[0]
          , d = c[1];
        s && this.emit("failedLoading", f, d, s),
        !s && u && this.store.addResourceBundle(f, d, u, void 0, void 0, {
            skipCopy: !0
        }),
        this.state[l] = s ? -1 : 2,
        s && u && (this.state[l] = 0);
        const m = {};
        this.queue.forEach(g => {
            Iv(g.loaded, [f], d),
            hx(g, l),
            s && g.errors.push(s),
            g.pendingCount === 0 && !g.done && (Object.keys(g.loaded).forEach(p => {
                m[p] || (m[p] = {});
                const x = g.loaded[p];
                x.length && x.forEach(v => {
                    m[p][v] === void 0 && (m[p][v] = !0)
                }
                )
            }
            ),
            g.done = !0,
            g.errors.length ? g.callback(g.errors) : g.callback())
        }
        ),
        this.emit("loaded", m),
        this.queue = this.queue.filter(g => !g.done)
    }
    read(l, s, u, c=0, f=this.retryTimeout, d) {
        if (!l.length)
            return d(null, {});
        if (this.readingCalls >= this.maxParallelReads) {
            this.waitingReads.push({
                lng: l,
                ns: s,
                fcName: u,
                tried: c,
                wait: f,
                callback: d
            });
            return
        }
        this.readingCalls++;
        const m = (p, x) => {
            if (this.readingCalls--,
            this.waitingReads.length > 0) {
                const v = this.waitingReads.shift();
                this.read(v.lng, v.ns, v.fcName, v.tried, v.wait, v.callback)
            }
            if (p && x && c < this.maxRetries) {
                setTimeout( () => {
                    this.read.call(this, l, s, u, c + 1, f * 2, d)
                }
                , f);
                return
            }
            d(p, x)
        }
          , g = this.backend[u].bind(this.backend);
        if (g.length === 2) {
            try {
                const p = g(l, s);
                p && typeof p.then == "function" ? p.then(x => m(null, x)).catch(m) : m(null, p)
            } catch (p) {
                m(p)
            }
            return
        }
        return g(l, s, m)
    }
    prepareLoading(l, s, u={}, c) {
        if (!this.backend)
            return this.logger.warn("No backend was added via i18next.use. Will not load resources."),
            c && c();
        le(l) && (l = this.languageUtils.toResolveHierarchy(l)),
        le(s) && (s = [s]);
        const f = this.queueLoad(l, s, u, c);
        if (!f.toLoad.length)
            return f.pending.length || c(),
            null;
        f.toLoad.forEach(d => {
            this.loadOne(d)
        }
        )
    }
    load(l, s, u) {
        this.prepareLoading(l, s, {}, u)
    }
    reload(l, s, u) {
        this.prepareLoading(l, s, {
            reload: !0
        }, u)
    }
    loadOne(l, s="") {
        const u = l.split("|")
          , c = u[0]
          , f = u[1];
        this.read(c, f, "read", void 0, void 0, (d, m) => {
            d && this.logger.warn(`${s}loading namespace ${f} for language ${c} failed`, d),
            !d && m && this.logger.log(`${s}loaded namespace ${f} for language ${c}`, m),
            this.loaded(l, d, m)
        }
        )
    }
    saveMissing(l, s, u, c, f, d={}, m= () => {}
    ) {
        if (this.services?.utils?.hasLoadedNamespace && !this.services?.utils?.hasLoadedNamespace(s)) {
            this.logger.warn(`did not save key "${u}" as the namespace "${s}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");
            return
        }
        if (!(u == null || u === "")) {
            if (this.backend?.create) {
                const g = {
                    ...d,
                    isUpdate: f
                }
                  , p = this.backend.create.bind(this.backend);
                if (p.length < 6)
                    try {
                        let x;
                        p.length === 5 ? x = p(l, s, u, c, g) : x = p(l, s, u, c),
                        x && typeof x.then == "function" ? x.then(v => m(null, v)).catch(m) : m(null, x)
                    } catch (x) {
                        m(x)
                    }
                else
                    p(l, s, u, c, m, g)
            }
            !l || !l[0] || this.store.addResource(l[0], s, u, c)
        }
    }
}
const Qm = () => ({
    debug: !1,
    initAsync: !0,
    ns: ["translation"],
    defaultNS: ["translation"],
    fallbackLng: ["dev"],
    fallbackNS: !1,
    supportedLngs: !1,
    nonExplicitSupportedLngs: !1,
    load: "all",
    preload: !1,
    simplifyPluralSuffix: !0,
    keySeparator: ".",
    nsSeparator: ":",
    pluralSeparator: "_",
    contextSeparator: "_",
    partialBundledLanguages: !1,
    saveMissing: !1,
    updateMissing: !1,
    saveMissingTo: "fallback",
    saveMissingPlurals: !0,
    missingKeyHandler: !1,
    missingInterpolationHandler: !1,
    postProcess: !1,
    postProcessPassResolved: !1,
    returnNull: !1,
    returnEmptyString: !0,
    returnObjects: !1,
    joinArrays: !1,
    returnedObjectHandler: !1,
    parseMissingKeyHandler: !1,
    appendNamespaceToMissingKey: !1,
    appendNamespaceToCIMode: !1,
    overloadTranslationOptionHandler: i => {
        let l = {};
        if (typeof i[1] == "object" && (l = i[1]),
        le(i[1]) && (l.defaultValue = i[1]),
        le(i[2]) && (l.tDescription = i[2]),
        typeof i[2] == "object" || typeof i[3] == "object") {
            const s = i[3] || i[2];
            Object.keys(s).forEach(u => {
                l[u] = s[u]
            }
            )
        }
        return l
    }
    ,
    interpolation: {
        escapeValue: !0,
        format: i => i,
        prefix: "{{",
        suffix: "}}",
        formatSeparator: ",",
        unescapePrefix: "-",
        nestingPrefix: "$t(",
        nestingSuffix: ")",
        nestingOptionsSeparator: ",",
        maxReplaces: 1e3,
        skipOnVariables: !0
    },
    cacheInBuiltFormats: !0
})
  , Zm = i => (le(i.ns) && (i.ns = [i.ns]),
le(i.fallbackLng) && (i.fallbackLng = [i.fallbackLng]),
le(i.fallbackNS) && (i.fallbackNS = [i.fallbackNS]),
i.supportedLngs?.indexOf?.("cimode") < 0 && (i.supportedLngs = i.supportedLngs.concat(["cimode"])),
typeof i.initImmediate == "boolean" && (i.initAsync = i.initImmediate),
i)
  , Cr = () => {}
  , gx = i => {
    Object.getOwnPropertyNames(Object.getPrototypeOf(i)).forEach(s => {
        typeof i[s] == "function" && (i[s] = i[s].bind(i))
    }
    )
}
;
class Wl extends Lr {
    constructor(l={}, s) {
        if (super(),
        this.options = Zm(l),
        this.services = {},
        this.logger = Gt,
        this.modules = {
            external: []
        },
        gx(this),
        s && !this.isInitialized && !l.isClone) {
            if (!this.options.initAsync)
                return this.init(l, s),
                this;
            setTimeout( () => {
                this.init(l, s)
            }
            , 0)
        }
    }
    init(l={}, s) {
        this.isInitializing = !0,
        typeof l == "function" && (s = l,
        l = {}),
        l.defaultNS == null && l.ns && (le(l.ns) ? l.defaultNS = l.ns : l.ns.indexOf("translation") < 0 && (l.defaultNS = l.ns[0]));
        const u = Qm();
        this.options = {
            ...u,
            ...this.options,
            ...Zm(l)
        },
        this.options.interpolation = {
            ...u.interpolation,
            ...this.options.interpolation
        },
        l.keySeparator !== void 0 && (this.options.userDefinedKeySeparator = l.keySeparator),
        l.nsSeparator !== void 0 && (this.options.userDefinedNsSeparator = l.nsSeparator);
        const c = p => p ? typeof p == "function" ? new p : p : null;
        if (!this.options.isClone) {
            this.modules.logger ? Gt.init(c(this.modules.logger), this.options) : Gt.init(null, this.options);
            let p;
            this.modules.formatter ? p = this.modules.formatter : p = dx;
            const x = new km(this.options);
            this.store = new Hm(this.options.resources,this.options);
            const v = this.services;
            v.logger = Gt,
            v.resourceStore = this.store,
            v.languageUtils = x,
            v.pluralResolver = new ux(x,{
                prepend: this.options.pluralSeparator,
                simplifyPluralSuffix: this.options.simplifyPluralSuffix
            }),
            this.options.interpolation.format && this.options.interpolation.format !== u.interpolation.format && this.logger.deprecate("init: you are still using the legacy format function, please use the new approach: https://www.i18next.com/translation-function/formatting"),
            p && (!this.options.interpolation.format || this.options.interpolation.format === u.interpolation.format) && (v.formatter = c(p),
            v.formatter.init && v.formatter.init(v, this.options),
            this.options.interpolation.format = v.formatter.format.bind(v.formatter)),
            v.interpolator = new ox(this.options),
            v.utils = {
                hasLoadedNamespace: this.hasLoadedNamespace.bind(this)
            },
            v.backendConnector = new mx(c(this.modules.backend),v.resourceStore,v,this.options),
            v.backendConnector.on("*", (S, ...w) => {
                this.emit(S, ...w)
            }
            ),
            this.modules.languageDetector && (v.languageDetector = c(this.modules.languageDetector),
            v.languageDetector.init && v.languageDetector.init(v, this.options.detection, this.options)),
            this.modules.i18nFormat && (v.i18nFormat = c(this.modules.i18nFormat),
            v.i18nFormat.init && v.i18nFormat.init(this)),
            this.translator = new Dr(this.services,this.options),
            this.translator.on("*", (S, ...w) => {
                this.emit(S, ...w)
            }
            ),
            this.modules.external.forEach(S => {
                S.init && S.init(this)
            }
            )
        }
        if (this.format = this.options.interpolation.format,
        s || (s = Cr),
        this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
            const p = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
            p.length > 0 && p[0] !== "dev" && (this.options.lng = p[0])
        }
        !this.services.languageDetector && !this.options.lng && this.logger.warn("init: no languageDetector is used and no lng is defined"),
        ["getResource", "hasResourceBundle", "getResourceBundle", "getDataByLanguage"].forEach(p => {
            this[p] = (...x) => this.store[p](...x)
        }
        ),
        ["addResource", "addResources", "addResourceBundle", "removeResourceBundle"].forEach(p => {
            this[p] = (...x) => (this.store[p](...x),
            this)
        }
        );
        const m = Vl()
          , g = () => {
            const p = (x, v) => {
                this.isInitializing = !1,
                this.isInitialized && !this.initializedStoreOnce && this.logger.warn("init: i18next is already initialized. You should call init just once!"),
                this.isInitialized = !0,
                this.options.isClone || this.logger.log("initialized", this.options),
                this.emit("initialized", this.options),
                m.resolve(v),
                s(x, v)
            }
            ;
            if (this.languages && !this.isInitialized)
                return p(null, this.t.bind(this));
            this.changeLanguage(this.options.lng, p)
        }
        ;
        return this.options.resources || !this.options.initAsync ? g() : setTimeout(g, 0),
        m
    }
    loadResources(l, s=Cr) {
        let u = s;
        const c = le(l) ? l : this.language;
        if (typeof l == "function" && (u = l),
        !this.options.resources || this.options.partialBundledLanguages) {
            if (c?.toLowerCase() === "cimode" && (!this.options.preload || this.options.preload.length === 0))
                return u();
            const f = []
              , d = m => {
                if (!m || m === "cimode")
                    return;
                this.services.languageUtils.toResolveHierarchy(m).forEach(p => {
                    p !== "cimode" && f.indexOf(p) < 0 && f.push(p)
                }
                )
            }
            ;
            c ? d(c) : this.services.languageUtils.getFallbackCodes(this.options.fallbackLng).forEach(g => d(g)),
            this.options.preload?.forEach?.(m => d(m)),
            this.services.backendConnector.load(f, this.options.ns, m => {
                !m && !this.resolvedLanguage && this.language && this.setResolvedLanguage(this.language),
                u(m)
            }
            )
        } else
            u(null)
    }
    reloadResources(l, s, u) {
        const c = Vl();
        return typeof l == "function" && (u = l,
        l = void 0),
        typeof s == "function" && (u = s,
        s = void 0),
        l || (l = this.languages),
        s || (s = this.options.ns),
        u || (u = Cr),
        this.services.backendConnector.reload(l, s, f => {
            c.resolve(),
            u(f)
        }
        ),
        c
    }
    use(l) {
        if (!l)
            throw new Error("You are passing an undefined module! Please check the object you are passing to i18next.use()");
        if (!l.type)
            throw new Error("You are passing a wrong module! Please check the object you are passing to i18next.use()");
        return l.type === "backend" && (this.modules.backend = l),
        (l.type === "logger" || l.log && l.warn && l.error) && (this.modules.logger = l),
        l.type === "languageDetector" && (this.modules.languageDetector = l),
        l.type === "i18nFormat" && (this.modules.i18nFormat = l),
        l.type === "postProcessor" && qg.addPostProcessor(l),
        l.type === "formatter" && (this.modules.formatter = l),
        l.type === "3rdParty" && this.modules.external.push(l),
        this
    }
    setResolvedLanguage(l) {
        if (!(!l || !this.languages) && !(["cimode", "dev"].indexOf(l) > -1)) {
            for (let s = 0; s < this.languages.length; s++) {
                const u = this.languages[s];
                if (!(["cimode", "dev"].indexOf(u) > -1) && this.store.hasLanguageSomeTranslations(u)) {
                    this.resolvedLanguage = u;
                    break
                }
            }
            !this.resolvedLanguage && this.languages.indexOf(l) < 0 && this.store.hasLanguageSomeTranslations(l) && (this.resolvedLanguage = l,
            this.languages.unshift(l))
        }
    }
    changeLanguage(l, s) {
        this.isLanguageChangingTo = l;
        const u = Vl();
        this.emit("languageChanging", l);
        const c = m => {
            this.language = m,
            this.languages = this.services.languageUtils.toResolveHierarchy(m),
            this.resolvedLanguage = void 0,
            this.setResolvedLanguage(m)
        }
          , f = (m, g) => {
            g ? this.isLanguageChangingTo === l && (c(g),
            this.translator.changeLanguage(g),
            this.isLanguageChangingTo = void 0,
            this.emit("languageChanged", g),
            this.logger.log("languageChanged", g)) : this.isLanguageChangingTo = void 0,
            u.resolve( (...p) => this.t(...p)),
            s && s(m, (...p) => this.t(...p))
        }
          , d = m => {
            !l && !m && this.services.languageDetector && (m = []);
            const g = le(m) ? m : m && m[0]
              , p = this.store.hasLanguageSomeTranslations(g) ? g : this.services.languageUtils.getBestMatchFromCodes(le(m) ? [m] : m);
            p && (this.language || c(p),
            this.translator.language || this.translator.changeLanguage(p),
            this.services.languageDetector?.cacheUserLanguage?.(p)),
            this.loadResources(p, x => {
                f(x, p)
            }
            )
        }
        ;
        return !l && this.services.languageDetector && !this.services.languageDetector.async ? d(this.services.languageDetector.detect()) : !l && this.services.languageDetector && this.services.languageDetector.async ? this.services.languageDetector.detect.length === 0 ? this.services.languageDetector.detect().then(d) : this.services.languageDetector.detect(d) : d(l),
        u
    }
    getFixedT(l, s, u) {
        const c = (f, d, ...m) => {
            let g;
            typeof d != "object" ? g = this.options.overloadTranslationOptionHandler([f, d].concat(m)) : g = {
                ...d
            },
            g.lng = g.lng || c.lng,
            g.lngs = g.lngs || c.lngs,
            g.ns = g.ns || c.ns,
            g.keyPrefix !== "" && (g.keyPrefix = g.keyPrefix || u || c.keyPrefix);
            const p = this.options.keySeparator || ".";
            let x;
            return g.keyPrefix && Array.isArray(f) ? x = f.map(v => (typeof v == "function" && (v = zo(v, d)),
            `${g.keyPrefix}${p}${v}`)) : (typeof f == "function" && (f = zo(f, d)),
            x = g.keyPrefix ? `${g.keyPrefix}${p}${f}` : f),
            this.t(x, g)
        }
        ;
        return le(l) ? c.lng = l : c.lngs = l,
        c.ns = s,
        c.keyPrefix = u,
        c
    }
    t(...l) {
        return this.translator?.translate(...l)
    }
    exists(...l) {
        return this.translator?.exists(...l)
    }
    setDefaultNamespace(l) {
        this.options.defaultNS = l
    }
    hasLoadedNamespace(l, s={}) {
        if (!this.isInitialized)
            return this.logger.warn("hasLoadedNamespace: i18next was not initialized", this.languages),
            !1;
        if (!this.languages || !this.languages.length)
            return this.logger.warn("hasLoadedNamespace: i18n.languages were undefined or empty", this.languages),
            !1;
        const u = s.lng || this.resolvedLanguage || this.languages[0]
          , c = this.options ? this.options.fallbackLng : !1
          , f = this.languages[this.languages.length - 1];
        if (u.toLowerCase() === "cimode")
            return !0;
        const d = (m, g) => {
            const p = this.services.backendConnector.state[`${m}|${g}`];
            return p === -1 || p === 0 || p === 2
        }
        ;
        if (s.precheck) {
            const m = s.precheck(this, d);
            if (m !== void 0)
                return m
        }
        return !!(this.hasResourceBundle(u, l) || !this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages || d(u, l) && (!c || d(f, l)))
    }
    loadNamespaces(l, s) {
        const u = Vl();
        return this.options.ns ? (le(l) && (l = [l]),
        l.forEach(c => {
            this.options.ns.indexOf(c) < 0 && this.options.ns.push(c)
        }
        ),
        this.loadResources(c => {
            u.resolve(),
            s && s(c)
        }
        ),
        u) : (s && s(),
        Promise.resolve())
    }
    loadLanguages(l, s) {
        const u = Vl();
        le(l) && (l = [l]);
        const c = this.options.preload || []
          , f = l.filter(d => c.indexOf(d) < 0 && this.services.languageUtils.isSupportedCode(d));
        return f.length ? (this.options.preload = c.concat(f),
        this.loadResources(d => {
            u.resolve(),
            s && s(d)
        }
        ),
        u) : (s && s(),
        Promise.resolve())
    }
    dir(l) {
        if (l || (l = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language)),
        !l)
            return "rtl";
        try {
            const c = new Intl.Locale(l);
            if (c && c.getTextInfo) {
                const f = c.getTextInfo();
                if (f && f.direction)
                    return f.direction
            }
        } catch {}
        const s = ["ar", "shu", "sqr", "ssh", "xaa", "yhd", "yud", "aao", "abh", "abv", "acm", "acq", "acw", "acx", "acy", "adf", "ads", "aeb", "aec", "afb", "ajp", "apc", "apd", "arb", "arq", "ars", "ary", "arz", "auz", "avl", "ayh", "ayl", "ayn", "ayp", "bbz", "pga", "he", "iw", "ps", "pbt", "pbu", "pst", "prp", "prd", "ug", "ur", "ydd", "yds", "yih", "ji", "yi", "hbo", "men", "xmn", "fa", "jpr", "peo", "pes", "prs", "dv", "sam", "ckb"]
          , u = this.services?.languageUtils || new km(Qm());
        return l.toLowerCase().indexOf("-latn") > 1 ? "ltr" : s.indexOf(u.getLanguagePartFromCode(l)) > -1 || l.toLowerCase().indexOf("-arab") > 1 ? "rtl" : "ltr"
    }
    static createInstance(l={}, s) {
        return new Wl(l,s)
    }
    cloneInstance(l={}, s=Cr) {
        const u = l.forkResourceStore;
        u && delete l.forkResourceStore;
        const c = {
            ...this.options,
            ...l,
            isClone: !0
        }
          , f = new Wl(c);
        if ((l.debug !== void 0 || l.prefix !== void 0) && (f.logger = f.logger.clone(l)),
        ["store", "services", "language"].forEach(m => {
            f[m] = this[m]
        }
        ),
        f.services = {
            ...this.services
        },
        f.services.utils = {
            hasLoadedNamespace: f.hasLoadedNamespace.bind(f)
        },
        u) {
            const m = Object.keys(this.store.data).reduce( (g, p) => (g[p] = {
                ...this.store.data[p]
            },
            g[p] = Object.keys(g[p]).reduce( (x, v) => (x[v] = {
                ...g[p][v]
            },
            x), g[p]),
            g), {});
            f.store = new Hm(m,c),
            f.services.resourceStore = f.store
        }
        return f.translator = new Dr(f.services,c),
        f.translator.on("*", (m, ...g) => {
            f.emit(m, ...g)
        }
        ),
        f.init(c, s),
        f.translator.options = c,
        f.translator.backendConnector.services.utils = {
            hasLoadedNamespace: f.hasLoadedNamespace.bind(f)
        },
        f
    }
    toJSON() {
        return {
            options: this.options,
            store: this.store,
            language: this.language,
            languages: this.languages,
            resolvedLanguage: this.resolvedLanguage
        }
    }
}
const et = Wl.createInstance();
et.createInstance = Wl.createInstance;
et.createInstance;
et.dir;
et.init;
et.loadResources;
et.reloadResources;
et.use;
et.changeLanguage;
et.getFixedT;
et.t;
et.exists;
et.setDefaultNamespace;
et.hasLoadedNamespace;
et.loadNamespaces;
et.loadLanguages;
const px = /&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g
  , yx = {
    "&amp;": "&",
    "&#38;": "&",
    "&lt;": "<",
    "&#60;": "<",
    "&gt;": ">",
    "&#62;": ">",
    "&apos;": "'",
    "&#39;": "'",
    "&quot;": '"',
    "&#34;": '"',
    "&nbsp;": " ",
    "&#160;": " ",
    "&copy;": "©",
    "&#169;": "©",
    "&reg;": "®",
    "&#174;": "®",
    "&hellip;": "…",
    "&#8230;": "…",
    "&#x2F;": "/",
    "&#47;": "/"
}
  , vx = i => yx[i]
  , xx = i => i.replace(px, vx);
let Fm = {
    bindI18n: "languageChanged",
    bindI18nStore: "",
    transEmptyNodeValue: "",
    transSupportBasicHtmlNodes: !0,
    transWrapTextNodes: "",
    transKeepBasicHtmlNodesFor: ["br", "strong", "i", "p"],
    useSuspense: !0,
    unescape: xx
};
const bx = (i={}) => {
    Fm = {
        ...Fm,
        ...i
    }
}
  , Sx = {
    type: "3rdParty",
    init(i) {
        bx(i.options.react)
    }
}
  , Ex = z.createContext();
function wx({i18n: i, defaultNS: l, children: s}) {
    const u = z.useMemo( () => ({
        i18n: i,
        defaultNS: l
    }), [i, l]);
    return z.createElement(Ex.Provider, {
        value: u
    }, s)
}
const {slice: _x, forEach: Cx} = [];
function Ax(i) {
    return Cx.call(_x.call(arguments, 1), l => {
        if (l)
            for (const s in l)
                i[s] === void 0 && (i[s] = l[s])
    }
    ),
    i
}
function Nx(i) {
    return typeof i != "string" ? !1 : [/<\s*script.*?>/i, /<\s*\/\s*script\s*>/i, /<\s*img.*?on\w+\s*=/i, /<\s*\w+\s*on\w+\s*=.*?>/i, /javascript\s*:/i, /vbscript\s*:/i, /expression\s*\(/i, /eval\s*\(/i, /alert\s*\(/i, /document\.cookie/i, /document\.write\s*\(/i, /window\.location/i, /innerHTML/i].some(s => s.test(i))
}
const Km = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/
  , Tx = function(i, l) {
    const u = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {
        path: "/"
    }
      , c = encodeURIComponent(l);
    let f = `${i}=${c}`;
    if (u.maxAge > 0) {
        const d = u.maxAge - 0;
        if (Number.isNaN(d))
            throw new Error("maxAge should be a Number");
        f += `; Max-Age=${Math.floor(d)}`
    }
    if (u.domain) {
        if (!Km.test(u.domain))
            throw new TypeError("option domain is invalid");
        f += `; Domain=${u.domain}`
    }
    if (u.path) {
        if (!Km.test(u.path))
            throw new TypeError("option path is invalid");
        f += `; Path=${u.path}`
    }
    if (u.expires) {
        if (typeof u.expires.toUTCString != "function")
            throw new TypeError("option expires is invalid");
        f += `; Expires=${u.expires.toUTCString()}`
    }
    if (u.httpOnly && (f += "; HttpOnly"),
    u.secure && (f += "; Secure"),
    u.sameSite)
        switch (typeof u.sameSite == "string" ? u.sameSite.toLowerCase() : u.sameSite) {
        case !0:
            f += "; SameSite=Strict";
            break;
        case "lax":
            f += "; SameSite=Lax";
            break;
        case "strict":
            f += "; SameSite=Strict";
            break;
        case "none":
            f += "; SameSite=None";
            break;
        default:
            throw new TypeError("option sameSite is invalid")
        }
    return u.partitioned && (f += "; Partitioned"),
    f
}
  , Jm = {
    create(i, l, s, u) {
        let c = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : {
            path: "/",
            sameSite: "strict"
        };
        s && (c.expires = new Date,
        c.expires.setTime(c.expires.getTime() + s * 60 * 1e3)),
        u && (c.domain = u),
        document.cookie = Tx(i, l, c)
    },
    read(i) {
        const l = `${i}=`
          , s = document.cookie.split(";");
        for (let u = 0; u < s.length; u++) {
            let c = s[u];
            for (; c.charAt(0) === " "; )
                c = c.substring(1, c.length);
            if (c.indexOf(l) === 0)
                return c.substring(l.length, c.length)
        }
        return null
    },
    remove(i, l) {
        this.create(i, "", -1, l)
    }
};
var Ox = {
    name: "cookie",
    lookup(i) {
        let {lookupCookie: l} = i;
        if (l && typeof document < "u")
            return Jm.read(l) || void 0
    },
    cacheUserLanguage(i, l) {
        let {lookupCookie: s, cookieMinutes: u, cookieDomain: c, cookieOptions: f} = l;
        s && typeof document < "u" && Jm.create(s, i, u, c, f)
    }
}
  , Rx = {
    name: "querystring",
    lookup(i) {
        let {lookupQuerystring: l} = i, s;
        if (typeof window < "u") {
            let {search: u} = window.location;
            !window.location.search && window.location.hash?.indexOf("?") > -1 && (u = window.location.hash.substring(window.location.hash.indexOf("?")));
            const f = u.substring(1).split("&");
            for (let d = 0; d < f.length; d++) {
                const m = f[d].indexOf("=");
                m > 0 && f[d].substring(0, m) === l && (s = f[d].substring(m + 1))
            }
        }
        return s
    }
}
  , jx = {
    name: "hash",
    lookup(i) {
        let {lookupHash: l, lookupFromHashIndex: s} = i, u;
        if (typeof window < "u") {
            const {hash: c} = window.location;
            if (c && c.length > 2) {
                const f = c.substring(1);
                if (l) {
                    const d = f.split("&");
                    for (let m = 0; m < d.length; m++) {
                        const g = d[m].indexOf("=");
                        g > 0 && d[m].substring(0, g) === l && (u = d[m].substring(g + 1))
                    }
                }
                if (u)
                    return u;
                if (!u && s > -1) {
                    const d = c.match(/\/([a-zA-Z-]*)/g);
                    return Array.isArray(d) ? d[typeof s == "number" ? s : 0]?.replace("/", "") : void 0
                }
            }
        }
        return u
    }
};
let Ga = null;
const $m = () => {
    if (Ga !== null)
        return Ga;
    try {
        if (Ga = typeof window < "u" && window.localStorage !== null,
        !Ga)
            return !1;
        const i = "i18next.translate.boo";
        window.localStorage.setItem(i, "foo"),
        window.localStorage.removeItem(i)
    } catch {
        Ga = !1
    }
    return Ga
}
;
var Dx = {
    name: "localStorage",
    lookup(i) {
        let {lookupLocalStorage: l} = i;
        if (l && $m())
            return window.localStorage.getItem(l) || void 0
    },
    cacheUserLanguage(i, l) {
        let {lookupLocalStorage: s} = l;
        s && $m() && window.localStorage.setItem(s, i)
    }
};
let Ya = null;
const Wm = () => {
    if (Ya !== null)
        return Ya;
    try {
        if (Ya = typeof window < "u" && window.sessionStorage !== null,
        !Ya)
            return !1;
        const i = "i18next.translate.boo";
        window.sessionStorage.setItem(i, "foo"),
        window.sessionStorage.removeItem(i)
    } catch {
        Ya = !1
    }
    return Ya
}
;
var Mx = {
    name: "sessionStorage",
    lookup(i) {
        let {lookupSessionStorage: l} = i;
        if (l && Wm())
            return window.sessionStorage.getItem(l) || void 0
    },
    cacheUserLanguage(i, l) {
        let {lookupSessionStorage: s} = l;
        s && Wm() && window.sessionStorage.setItem(s, i)
    }
}
  , zx = {
    name: "navigator",
    lookup(i) {
        const l = [];
        if (typeof navigator < "u") {
            const {languages: s, userLanguage: u, language: c} = navigator;
            if (s)
                for (let f = 0; f < s.length; f++)
                    l.push(s[f]);
            u && l.push(u),
            c && l.push(c)
        }
        return l.length > 0 ? l : void 0
    }
}
  , Lx = {
    name: "htmlTag",
    lookup(i) {
        let {htmlTag: l} = i, s;
        const u = l || (typeof document < "u" ? document.documentElement : null);
        return u && typeof u.getAttribute == "function" && (s = u.getAttribute("lang")),
        s
    }
}
  , Ux = {
    name: "path",
    lookup(i) {
        let {lookupFromPathIndex: l} = i;
        if (typeof window > "u")
            return;
        const s = window.location.pathname.match(/\/([a-zA-Z-]*)/g);
        return Array.isArray(s) ? s[typeof l == "number" ? l : 0]?.replace("/", "") : void 0
    }
}
  , Hx = {
    name: "subdomain",
    lookup(i) {
        let {lookupFromSubdomainIndex: l} = i;
        const s = typeof l == "number" ? l + 1 : 1
          , u = typeof window < "u" && window.location?.hostname?.match(/^(\w{2,5})\.(([a-z0-9-]{1,63}\.[a-z]{2,6})|localhost)/i);
        if (u)
            return u[s]
    }
};
let Gg = !1;
try {
    document.cookie,
    Gg = !0
} catch {}
const Yg = ["querystring", "cookie", "localStorage", "sessionStorage", "navigator", "htmlTag"];
Gg || Yg.splice(1, 1);
const Bx = () => ({
    order: Yg,
    lookupQuerystring: "lng",
    lookupCookie: "i18next",
    lookupLocalStorage: "i18nextLng",
    lookupSessionStorage: "i18nextLng",
    caches: ["localStorage"],
    excludeCacheFor: ["cimode"],
    convertDetectedLanguage: i => i
});
class Vg {
    constructor(l) {
        let s = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
        this.type = "languageDetector",
        this.detectors = {},
        this.init(l, s)
    }
    init() {
        let l = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {
            languageUtils: {}
        }
          , s = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}
          , u = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
        this.services = l,
        this.options = Ax(s, this.options || {}, Bx()),
        typeof this.options.convertDetectedLanguage == "string" && this.options.convertDetectedLanguage.indexOf("15897") > -1 && (this.options.convertDetectedLanguage = c => c.replace("-", "_")),
        this.options.lookupFromUrlIndex && (this.options.lookupFromPathIndex = this.options.lookupFromUrlIndex),
        this.i18nOptions = u,
        this.addDetector(Ox),
        this.addDetector(Rx),
        this.addDetector(Dx),
        this.addDetector(Mx),
        this.addDetector(zx),
        this.addDetector(Lx),
        this.addDetector(Ux),
        this.addDetector(Hx),
        this.addDetector(jx)
    }
    addDetector(l) {
        return this.detectors[l.name] = l,
        this
    }
    detect() {
        let l = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : this.options.order
          , s = [];
        return l.forEach(u => {
            if (this.detectors[u]) {
                let c = this.detectors[u].lookup(this.options);
                c && typeof c == "string" && (c = [c]),
                c && (s = s.concat(c))
            }
        }
        ),
        s = s.filter(u => u != null && !Nx(u)).map(u => this.options.convertDetectedLanguage(u)),
        this.services && this.services.languageUtils && this.services.languageUtils.getBestMatchFromCodes ? s : s.length > 0 ? s[0] : null
    }
    cacheUserLanguage(l) {
        let s = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : this.options.caches;
        s && (this.options.excludeCacheFor && this.options.excludeCacheFor.indexOf(l) > -1 || s.forEach(u => {
            this.detectors[u] && this.detectors[u].cacheUserLanguage(l, this.options)
        }
        ))
    }
}
Vg.type = "languageDetector";
const Im = Object.assign({})
  , Kl = {};
Object.keys(Im).forEach(i => {
    const l = i.match(/\.\/([^/]+)\/([^/]+)\.ts$/);
    if (l) {
        const [,s] = l
          , u = Im[i];
        Kl[s] || (Kl[s] = {
            translation: {}
        }),
        u.default && (Kl[s].translation = {
            ...Kl[s].translation,
            ...u.default
        })
    }
}
);
et.use(Vg).use(Sx).init({
    lng: "en",
    fallbackLng: "en",
    debug: !1,
    resources: Kl,
    interpolation: {
        escapeValue: !1
    }
});
var wo = {
    exports: {}
}
  , Xl = {}
  , _o = {
    exports: {}
}
  , Co = {};
var Pm;
function qx() {
    return Pm || (Pm = 1,
    (function(i) {
        function l(U, X) {
            var te = U.length;
            U.push(X);
            e: for (; 0 < te; ) {
                var xe = te - 1 >>> 1
                  , we = U[xe];
                if (0 < c(we, X))
                    U[xe] = X,
                    U[te] = we,
                    te = xe;
                else
                    break e
            }
        }
        function s(U) {
            return U.length === 0 ? null : U[0]
        }
        function u(U) {
            if (U.length === 0)
                return null;
            var X = U[0]
              , te = U.pop();
            if (te !== X) {
                U[0] = te;
                e: for (var xe = 0, we = U.length, A = we >>> 1; xe < A; ) {
                    var B = 2 * (xe + 1) - 1
                      , Z = U[B]
                      , J = B + 1
                      , re = U[J];
                    if (0 > c(Z, te))
                        J < we && 0 > c(re, Z) ? (U[xe] = re,
                        U[J] = te,
                        xe = J) : (U[xe] = Z,
                        U[B] = te,
                        xe = B);
                    else if (J < we && 0 > c(re, te))
                        U[xe] = re,
                        U[J] = te,
                        xe = J;
                    else
                        break e
                }
            }
            return X
        }
        function c(U, X) {
            var te = U.sortIndex - X.sortIndex;
            return te !== 0 ? te : U.id - X.id
        }
        if (i.unstable_now = void 0,
        typeof performance == "object" && typeof performance.now == "function") {
            var f = performance;
            i.unstable_now = function() {
                return f.now()
            }
        } else {
            var d = Date
              , m = d.now();
            i.unstable_now = function() {
                return d.now() - m
            }
        }
        var g = []
          , p = []
          , x = 1
          , v = null
          , E = 3
          , S = !1
          , w = !1
          , T = !1
          , _ = !1
          , M = typeof setTimeout == "function" ? setTimeout : null
          , k = typeof clearTimeout == "function" ? clearTimeout : null
          , Y = typeof setImmediate < "u" ? setImmediate : null;
        function K(U) {
            for (var X = s(p); X !== null; ) {
                if (X.callback === null)
                    u(p);
                else if (X.startTime <= U)
                    u(p),
                    X.sortIndex = X.expirationTime,
                    l(g, X);
                else
                    break;
                X = s(p)
            }
        }
        function W(U) {
            if (T = !1,
            K(U),
            !w)
                if (s(g) !== null)
                    w = !0,
                    ue || (ue = !0,
                    F());
                else {
                    var X = s(p);
                    X !== null && fe(W, X.startTime - U)
                }
        }
        var ue = !1
          , I = -1
          , ye = 5
          , Ce = -1;
        function V() {
            return _ ? !0 : !(i.unstable_now() - Ce < ye)
        }
        function Q() {
            if (_ = !1,
            ue) {
                var U = i.unstable_now();
                Ce = U;
                var X = !0;
                try {
                    e: {
                        w = !1,
                        T && (T = !1,
                        k(I),
                        I = -1),
                        S = !0;
                        var te = E;
                        try {
                            t: {
                                for (K(U),
                                v = s(g); v !== null && !(v.expirationTime > U && V()); ) {
                                    var xe = v.callback;
                                    if (typeof xe == "function") {
                                        v.callback = null,
                                        E = v.priorityLevel;
                                        var we = xe(v.expirationTime <= U);
                                        if (U = i.unstable_now(),
                                        typeof we == "function") {
                                            v.callback = we,
                                            K(U),
                                            X = !0;
                                            break t
                                        }
                                        v === s(g) && u(g),
                                        K(U)
                                    } else
                                        u(g);
                                    v = s(g)
                                }
                                if (v !== null)
                                    X = !0;
                                else {
                                    var A = s(p);
                                    A !== null && fe(W, A.startTime - U),
                                    X = !1
                                }
                            }
                            break e
                        } finally {
                            v = null,
                            E = te,
                            S = !1
                        }
                        X = void 0
                    }
                } finally {
                    X ? F() : ue = !1
                }
            }
        }
        var F;
        if (typeof Y == "function")
            F = function() {
                Y(Q)
            }
            ;
        else if (typeof MessageChannel < "u") {
            var ne = new MessageChannel
              , oe = ne.port2;
            ne.port1.onmessage = Q,
            F = function() {
                oe.postMessage(null)
            }
        } else
            F = function() {
                M(Q, 0)
            }
            ;
        function fe(U, X) {
            I = M(function() {
                U(i.unstable_now())
            }, X)
        }
        i.unstable_IdlePriority = 5,
        i.unstable_ImmediatePriority = 1,
        i.unstable_LowPriority = 4,
        i.unstable_NormalPriority = 3,
        i.unstable_Profiling = null,
        i.unstable_UserBlockingPriority = 2,
        i.unstable_cancelCallback = function(U) {
            U.callback = null
        }
        ,
        i.unstable_forceFrameRate = function(U) {
            0 > U || 125 < U ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : ye = 0 < U ? Math.floor(1e3 / U) : 5
        }
        ,
        i.unstable_getCurrentPriorityLevel = function() {
            return E
        }
        ,
        i.unstable_next = function(U) {
            switch (E) {
            case 1:
            case 2:
            case 3:
                var X = 3;
                break;
            default:
                X = E
            }
            var te = E;
            E = X;
            try {
                return U()
            } finally {
                E = te
            }
        }
        ,
        i.unstable_requestPaint = function() {
            _ = !0
        }
        ,
        i.unstable_runWithPriority = function(U, X) {
            switch (U) {
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
                break;
            default:
                U = 3
            }
            var te = E;
            E = U;
            try {
                return X()
            } finally {
                E = te
            }
        }
        ,
        i.unstable_scheduleCallback = function(U, X, te) {
            var xe = i.unstable_now();
            switch (typeof te == "object" && te !== null ? (te = te.delay,
            te = typeof te == "number" && 0 < te ? xe + te : xe) : te = xe,
            U) {
            case 1:
                var we = -1;
                break;
            case 2:
                we = 250;
                break;
            case 5:
                we = 1073741823;
                break;
            case 4:
                we = 1e4;
                break;
            default:
                we = 5e3
            }
            return we = te + we,
            U = {
                id: x++,
                callback: X,
                priorityLevel: U,
                startTime: te,
                expirationTime: we,
                sortIndex: -1
            },
            te > xe ? (U.sortIndex = te,
            l(p, U),
            s(g) === null && U === s(p) && (T ? (k(I),
            I = -1) : T = !0,
            fe(W, te - xe))) : (U.sortIndex = we,
            l(g, U),
            w || S || (w = !0,
            ue || (ue = !0,
            F()))),
            U
        }
        ,
        i.unstable_shouldYield = V,
        i.unstable_wrapCallback = function(U) {
            var X = E;
            return function() {
                var te = E;
                E = X;
                try {
                    return U.apply(this, arguments)
                } finally {
                    E = te
                }
            }
        }
    }
    )(Co)),
    Co
}
var eg;
function kx() {
    return eg || (eg = 1,
    _o.exports = qx()),
    _o.exports
}
var Ao = {
    exports: {}
}
  , tt = {};
var tg;
function Gx() {
    if (tg)
        return tt;
    tg = 1;
    var i = Qo();
    function l(g) {
        var p = "https://react.dev/errors/" + g;
        if (1 < arguments.length) {
            p += "?args[]=" + encodeURIComponent(arguments[1]);
            for (var x = 2; x < arguments.length; x++)
                p += "&args[]=" + encodeURIComponent(arguments[x])
        }
        return "Minified React error #" + g + "; visit " + p + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    }
    function s() {}
    var u = {
        d: {
            f: s,
            r: function() {
                throw Error(l(522))
            },
            D: s,
            C: s,
            L: s,
            m: s,
            X: s,
            S: s,
            M: s
        },
        p: 0,
        findDOMNode: null
    }
      , c = Symbol.for("react.portal");
    function f(g, p, x) {
        var v = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
        return {
            $$typeof: c,
            key: v == null ? null : "" + v,
            children: g,
            containerInfo: p,
            implementation: x
        }
    }
    var d = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function m(g, p) {
        if (g === "font")
            return "";
        if (typeof p == "string")
            return p === "use-credentials" ? p : ""
    }
    return tt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = u,
    tt.createPortal = function(g, p) {
        var x = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
        if (!p || p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)
            throw Error(l(299));
        return f(g, p, null, x)
    }
    ,
    tt.flushSync = function(g) {
        var p = d.T
          , x = u.p;
        try {
            if (d.T = null,
            u.p = 2,
            g)
                return g()
        } finally {
            d.T = p,
            u.p = x,
            u.d.f()
        }
    }
    ,
    tt.preconnect = function(g, p) {
        typeof g == "string" && (p ? (p = p.crossOrigin,
        p = typeof p == "string" ? p === "use-credentials" ? p : "" : void 0) : p = null,
        u.d.C(g, p))
    }
    ,
    tt.prefetchDNS = function(g) {
        typeof g == "string" && u.d.D(g)
    }
    ,
    tt.preinit = function(g, p) {
        if (typeof g == "string" && p && typeof p.as == "string") {
            var x = p.as
              , v = m(x, p.crossOrigin)
              , E = typeof p.integrity == "string" ? p.integrity : void 0
              , S = typeof p.fetchPriority == "string" ? p.fetchPriority : void 0;
            x === "style" ? u.d.S(g, typeof p.precedence == "string" ? p.precedence : void 0, {
                crossOrigin: v,
                integrity: E,
                fetchPriority: S
            }) : x === "script" && u.d.X(g, {
                crossOrigin: v,
                integrity: E,
                fetchPriority: S,
                nonce: typeof p.nonce == "string" ? p.nonce : void 0
            })
        }
    }
    ,
    tt.preinitModule = function(g, p) {
        if (typeof g == "string")
            if (typeof p == "object" && p !== null) {
                if (p.as == null || p.as === "script") {
                    var x = m(p.as, p.crossOrigin);
                    u.d.M(g, {
                        crossOrigin: x,
                        integrity: typeof p.integrity == "string" ? p.integrity : void 0,
                        nonce: typeof p.nonce == "string" ? p.nonce : void 0
                    })
                }
            } else
                p == null && u.d.M(g)
    }
    ,
    tt.preload = function(g, p) {
        if (typeof g == "string" && typeof p == "object" && p !== null && typeof p.as == "string") {
            var x = p.as
              , v = m(x, p.crossOrigin);
            u.d.L(g, x, {
                crossOrigin: v,
                integrity: typeof p.integrity == "string" ? p.integrity : void 0,
                nonce: typeof p.nonce == "string" ? p.nonce : void 0,
                type: typeof p.type == "string" ? p.type : void 0,
                fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0,
                referrerPolicy: typeof p.referrerPolicy == "string" ? p.referrerPolicy : void 0,
                imageSrcSet: typeof p.imageSrcSet == "string" ? p.imageSrcSet : void 0,
                imageSizes: typeof p.imageSizes == "string" ? p.imageSizes : void 0,
                media: typeof p.media == "string" ? p.media : void 0
            })
        }
    }
    ,
    tt.preloadModule = function(g, p) {
        if (typeof g == "string")
            if (p) {
                var x = m(p.as, p.crossOrigin);
                u.d.m(g, {
                    as: typeof p.as == "string" && p.as !== "script" ? p.as : void 0,
                    crossOrigin: x,
                    integrity: typeof p.integrity == "string" ? p.integrity : void 0
                })
            } else
                u.d.m(g)
    }
    ,
    tt.requestFormReset = function(g) {
        u.d.r(g)
    }
    ,
    tt.unstable_batchedUpdates = function(g, p) {
        return g(p)
    }
    ,
    tt.useFormState = function(g, p, x) {
        return d.H.useFormState(g, p, x)
    }
    ,
    tt.useFormStatus = function() {
        return d.H.useHostTransitionStatus()
    }
    ,
    tt.version = "19.2.4",
    tt
}
var ng;
function Yx() {
    if (ng)
        return Ao.exports;
    ng = 1;
    function i() {
        if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
            try {
                __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i)
            } catch (l) {
                console.error(l)
            }
    }
    return i(),
    Ao.exports = Gx(),
    Ao.exports
}
var ag;
function Vx() {
    if (ag)
        return Xl;
    ag = 1;
    var i = kx()
      , l = Qo()
      , s = Yx();
    function u(e) {
        var t = "https://react.dev/errors/" + e;
        if (1 < arguments.length) {
            t += "?args[]=" + encodeURIComponent(arguments[1]);
            for (var n = 2; n < arguments.length; n++)
                t += "&args[]=" + encodeURIComponent(arguments[n])
        }
        return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    }
    function c(e) {
        return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11)
    }
    function f(e) {
        var t = e
          , n = e;
        if (e.alternate)
            for (; t.return; )
                t = t.return;
        else {
            e = t;
            do
                t = e,
                (t.flags & 4098) !== 0 && (n = t.return),
                e = t.return;
            while (e)
        }
        return t.tag === 3 ? n : null
    }
    function d(e) {
        if (e.tag === 13) {
            var t = e.memoizedState;
            if (t === null && (e = e.alternate,
            e !== null && (t = e.memoizedState)),
            t !== null)
                return t.dehydrated
        }
        return null
    }
    function m(e) {
        if (e.tag === 31) {
            var t = e.memoizedState;
            if (t === null && (e = e.alternate,
            e !== null && (t = e.memoizedState)),
            t !== null)
                return t.dehydrated
        }
        return null
    }
    function g(e) {
        if (f(e) !== e)
            throw Error(u(188))
    }
    function p(e) {
        var t = e.alternate;
        if (!t) {
            if (t = f(e),
            t === null)
                throw Error(u(188));
            return t !== e ? null : e
        }
        for (var n = e, a = t; ; ) {
            var r = n.return;
            if (r === null)
                break;
            var o = r.alternate;
            if (o === null) {
                if (a = r.return,
                a !== null) {
                    n = a;
                    continue
                }
                break
            }
            if (r.child === o.child) {
                for (o = r.child; o; ) {
                    if (o === n)
                        return g(r),
                        e;
                    if (o === a)
                        return g(r),
                        t;
                    o = o.sibling
                }
                throw Error(u(188))
            }
            if (n.return !== a.return)
                n = r,
                a = o;
            else {
                for (var h = !1, y = r.child; y; ) {
                    if (y === n) {
                        h = !0,
                        n = r,
                        a = o;
                        break
                    }
                    if (y === a) {
                        h = !0,
                        a = r,
                        n = o;
                        break
                    }
                    y = y.sibling
                }
                if (!h) {
                    for (y = o.child; y; ) {
                        if (y === n) {
                            h = !0,
                            n = o,
                            a = r;
                            break
                        }
                        if (y === a) {
                            h = !0,
                            a = o,
                            n = r;
                            break
                        }
                        y = y.sibling
                    }
                    if (!h)
                        throw Error(u(189))
                }
            }
            if (n.alternate !== a)
                throw Error(u(190))
        }
        if (n.tag !== 3)
            throw Error(u(188));
        return n.stateNode.current === n ? e : t
    }
    function x(e) {
        var t = e.tag;
        if (t === 5 || t === 26 || t === 27 || t === 6)
            return e;
        for (e = e.child; e !== null; ) {
            if (t = x(e),
            t !== null)
                return t;
            e = e.sibling
        }
        return null
    }
    var v = Object.assign
      , E = Symbol.for("react.element")
      , S = Symbol.for("react.transitional.element")
      , w = Symbol.for("react.portal")
      , T = Symbol.for("react.fragment")
      , _ = Symbol.for("react.strict_mode")
      , M = Symbol.for("react.profiler")
      , k = Symbol.for("react.consumer")
      , Y = Symbol.for("react.context")
      , K = Symbol.for("react.forward_ref")
      , W = Symbol.for("react.suspense")
      , ue = Symbol.for("react.suspense_list")
      , I = Symbol.for("react.memo")
      , ye = Symbol.for("react.lazy")
      , Ce = Symbol.for("react.activity")
      , V = Symbol.for("react.memo_cache_sentinel")
      , Q = Symbol.iterator;
    function F(e) {
        return e === null || typeof e != "object" ? null : (e = Q && e[Q] || e["@@iterator"],
        typeof e == "function" ? e : null)
    }
    var ne = Symbol.for("react.client.reference");
    function oe(e) {
        if (e == null)
            return null;
        if (typeof e == "function")
            return e.$$typeof === ne ? null : e.displayName || e.name || null;
        if (typeof e == "string")
            return e;
        switch (e) {
        case T:
            return "Fragment";
        case M:
            return "Profiler";
        case _:
            return "StrictMode";
        case W:
            return "Suspense";
        case ue:
            return "SuspenseList";
        case Ce:
            return "Activity"
        }
        if (typeof e == "object")
            switch (e.$$typeof) {
            case w:
                return "Portal";
            case Y:
                return e.displayName || "Context";
            case k:
                return (e._context.displayName || "Context") + ".Consumer";
            case K:
                var t = e.render;
                return e = e.displayName,
                e || (e = t.displayName || t.name || "",
                e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"),
                e;
            case I:
                return t = e.displayName || null,
                t !== null ? t : oe(e.type) || "Memo";
            case ye:
                t = e._payload,
                e = e._init;
                try {
                    return oe(e(t))
                } catch {}
            }
        return null
    }
    var fe = Array.isArray
      , U = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
      , X = s.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
      , te = {
        pending: !1,
        data: null,
        method: null,
        action: null
    }
      , xe = []
      , we = -1;
    function A(e) {
        return {
            current: e
        }
    }
    function B(e) {
        0 > we || (e.current = xe[we],
        xe[we] = null,
        we--)
    }
    function Z(e, t) {
        we++,
        xe[we] = e.current,
        e.current = t
    }
    var J = A(null)
      , re = A(null)
      , de = A(null)
      , _e = A(null);
    function nt(e, t) {
        switch (Z(de, t),
        Z(re, e),
        Z(J, null),
        t.nodeType) {
        case 9:
        case 11:
            e = (e = t.documentElement) && (e = e.namespaceURI) ? wh(e) : 0;
            break;
        default:
            if (e = t.tagName,
            t = t.namespaceURI)
                t = wh(t),
                e = _h(t, e);
            else
                switch (e) {
                case "svg":
                    e = 1;
                    break;
                case "math":
                    e = 2;
                    break;
                default:
                    e = 0
                }
        }
        B(J),
        Z(J, e)
    }
    function He() {
        B(J),
        B(re),
        B(de)
    }
    function Fa(e) {
        e.memoizedState !== null && Z(_e, e);
        var t = J.current
          , n = _h(t, e.type);
        t !== n && (Z(re, e),
        Z(J, n))
    }
    function ni(e) {
        re.current === e && (B(J),
        B(re)),
        _e.current === e && (B(_e),
        Ul._currentValue = te)
    }
    var qr, Io;
    function Hn(e) {
        if (qr === void 0)
            try {
                throw Error()
            } catch (n) {
                var t = n.stack.trim().match(/\n( *(at )?)/);
                qr = t && t[1] || "",
                Io = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : ""
            }
        return `
` + qr + e + Io
    }
    var kr = !1;
    function Gr(e, t) {
        if (!e || kr)
            return "";
        kr = !0;
        var n = Error.prepareStackTrace;
        Error.prepareStackTrace = void 0;
        try {
            var a = {
                DetermineComponentFrameRoot: function() {
                    try {
                        if (t) {
                            var G = function() {
                                throw Error()
                            };
                            if (Object.defineProperty(G.prototype, "props", {
                                set: function() {
                                    throw Error()
                                }
                            }),
                            typeof Reflect == "object" && Reflect.construct) {
                                try {
                                    Reflect.construct(G, [])
                                } catch (L) {
                                    var D = L
                                }
                                Reflect.construct(e, [], G)
                            } else {
                                try {
                                    G.call()
                                } catch (L) {
                                    D = L
                                }
                                e.call(G.prototype)
                            }
                        } else {
                            try {
                                throw Error()
                            } catch (L) {
                                D = L
                            }
                            (G = e()) && typeof G.catch == "function" && G.catch(function() {})
                        }
                    } catch (L) {
                        if (L && D && typeof L.stack == "string")
                            return [L.stack, D.stack]
                    }
                    return [null, null]
                }
            };
            a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
            var r = Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot, "name");
            r && r.configurable && Object.defineProperty(a.DetermineComponentFrameRoot, "name", {
                value: "DetermineComponentFrameRoot"
            });
            var o = a.DetermineComponentFrameRoot()
              , h = o[0]
              , y = o[1];
            if (h && y) {
                var C = h.split(`
`)
                  , j = y.split(`
`);
                for (r = a = 0; a < C.length && !C[a].includes("DetermineComponentFrameRoot"); )
                    a++;
                for (; r < j.length && !j[r].includes("DetermineComponentFrameRoot"); )
                    r++;
                if (a === C.length || r === j.length)
                    for (a = C.length - 1,
                    r = j.length - 1; 1 <= a && 0 <= r && C[a] !== j[r]; )
                        r--;
                for (; 1 <= a && 0 <= r; a--,
                r--)
                    if (C[a] !== j[r]) {
                        if (a !== 1 || r !== 1)
                            do
                                if (a--,
                                r--,
                                0 > r || C[a] !== j[r]) {
                                    var H = `
` + C[a].replace(" at new ", " at ");
                                    return e.displayName && H.includes("<anonymous>") && (H = H.replace("<anonymous>", e.displayName)),
                                    H
                                }
                            while (1 <= a && 0 <= r);
                        break
                    }
            }
        } finally {
            kr = !1,
            Error.prepareStackTrace = n
        }
        return (n = e ? e.displayName || e.name : "") ? Hn(n) : ""
    }
    function hp(e, t) {
        switch (e.tag) {
        case 26:
        case 27:
        case 5:
            return Hn(e.type);
        case 16:
            return Hn("Lazy");
        case 13:
            return e.child !== t && t !== null ? Hn("Suspense Fallback") : Hn("Suspense");
        case 19:
            return Hn("SuspenseList");
        case 0:
        case 15:
            return Gr(e.type, !1);
        case 11:
            return Gr(e.type.render, !1);
        case 1:
            return Gr(e.type, !0);
        case 31:
            return Hn("Activity");
        default:
            return ""
        }
    }
    function Po(e) {
        try {
            var t = ""
              , n = null;
            do
                t += hp(e, n),
                n = e,
                e = e.return;
            while (e);
            return t
        } catch (a) {
            return `
Error generating stack: ` + a.message + `
` + a.stack
        }
    }
    var Yr = Object.prototype.hasOwnProperty
      , Vr = i.unstable_scheduleCallback
      , Xr = i.unstable_cancelCallback
      , mp = i.unstable_shouldYield
      , gp = i.unstable_requestPaint
      , ft = i.unstable_now
      , pp = i.unstable_getCurrentPriorityLevel
      , ec = i.unstable_ImmediatePriority
      , tc = i.unstable_UserBlockingPriority
      , ai = i.unstable_NormalPriority
      , yp = i.unstable_LowPriority
      , nc = i.unstable_IdlePriority
      , vp = i.log
      , xp = i.unstable_setDisableYieldValue
      , Ka = null
      , dt = null;
    function dn(e) {
        if (typeof vp == "function" && xp(e),
        dt && typeof dt.setStrictMode == "function")
            try {
                dt.setStrictMode(Ka, e)
            } catch {}
    }
    var ht = Math.clz32 ? Math.clz32 : Ep
      , bp = Math.log
      , Sp = Math.LN2;
    function Ep(e) {
        return e >>>= 0,
        e === 0 ? 32 : 31 - (bp(e) / Sp | 0) | 0
    }
    var li = 256
      , ii = 262144
      , ri = 4194304;
    function Bn(e) {
        var t = e & 42;
        if (t !== 0)
            return t;
        switch (e & -e) {
        case 1:
            return 1;
        case 2:
            return 2;
        case 4:
            return 4;
        case 8:
            return 8;
        case 16:
            return 16;
        case 32:
            return 32;
        case 64:
            return 64;
        case 128:
            return 128;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
            return e & 261888;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
            return e & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
            return e & 62914560;
        case 67108864:
            return 67108864;
        case 134217728:
            return 134217728;
        case 268435456:
            return 268435456;
        case 536870912:
            return 536870912;
        case 1073741824:
            return 0;
        default:
            return e
        }
    }
    function si(e, t, n) {
        var a = e.pendingLanes;
        if (a === 0)
            return 0;
        var r = 0
          , o = e.suspendedLanes
          , h = e.pingedLanes;
        e = e.warmLanes;
        var y = a & 134217727;
        return y !== 0 ? (a = y & ~o,
        a !== 0 ? r = Bn(a) : (h &= y,
        h !== 0 ? r = Bn(h) : n || (n = y & ~e,
        n !== 0 && (r = Bn(n))))) : (y = a & ~o,
        y !== 0 ? r = Bn(y) : h !== 0 ? r = Bn(h) : n || (n = a & ~e,
        n !== 0 && (r = Bn(n)))),
        r === 0 ? 0 : t !== 0 && t !== r && (t & o) === 0 && (o = r & -r,
        n = t & -t,
        o >= n || o === 32 && (n & 4194048) !== 0) ? t : r
    }
    function Ja(e, t) {
        return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0
    }
    function wp(e, t) {
        switch (e) {
        case 1:
        case 2:
        case 4:
        case 8:
        case 64:
            return t + 250;
        case 16:
        case 32:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
            return t + 5e3;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
            return -1;
        case 67108864:
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
            return -1;
        default:
            return -1
        }
    }
    function ac() {
        var e = ri;
        return ri <<= 1,
        (ri & 62914560) === 0 && (ri = 4194304),
        e
    }
    function Qr(e) {
        for (var t = [], n = 0; 31 > n; n++)
            t.push(e);
        return t
    }
    function $a(e, t) {
        e.pendingLanes |= t,
        t !== 268435456 && (e.suspendedLanes = 0,
        e.pingedLanes = 0,
        e.warmLanes = 0)
    }
    function _p(e, t, n, a, r, o) {
        var h = e.pendingLanes;
        e.pendingLanes = n,
        e.suspendedLanes = 0,
        e.pingedLanes = 0,
        e.warmLanes = 0,
        e.expiredLanes &= n,
        e.entangledLanes &= n,
        e.errorRecoveryDisabledLanes &= n,
        e.shellSuspendCounter = 0;
        var y = e.entanglements
          , C = e.expirationTimes
          , j = e.hiddenUpdates;
        for (n = h & ~n; 0 < n; ) {
            var H = 31 - ht(n)
              , G = 1 << H;
            y[H] = 0,
            C[H] = -1;
            var D = j[H];
            if (D !== null)
                for (j[H] = null,
                H = 0; H < D.length; H++) {
                    var L = D[H];
                    L !== null && (L.lane &= -536870913)
                }
            n &= ~G
        }
        a !== 0 && lc(e, a, 0),
        o !== 0 && r === 0 && e.tag !== 0 && (e.suspendedLanes |= o & ~(h & ~t))
    }
    function lc(e, t, n) {
        e.pendingLanes |= t,
        e.suspendedLanes &= ~t;
        var a = 31 - ht(t);
        e.entangledLanes |= t,
        e.entanglements[a] = e.entanglements[a] | 1073741824 | n & 261930
    }
    function ic(e, t) {
        var n = e.entangledLanes |= t;
        for (e = e.entanglements; n; ) {
            var a = 31 - ht(n)
              , r = 1 << a;
            r & t | e[a] & t && (e[a] |= t),
            n &= ~r
        }
    }
    function rc(e, t) {
        var n = t & -t;
        return n = (n & 42) !== 0 ? 1 : Zr(n),
        (n & (e.suspendedLanes | t)) !== 0 ? 0 : n
    }
    function Zr(e) {
        switch (e) {
        case 2:
            e = 1;
            break;
        case 8:
            e = 4;
            break;
        case 32:
            e = 16;
            break;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
            e = 128;
            break;
        case 268435456:
            e = 134217728;
            break;
        default:
            e = 0
        }
        return e
    }
    function Fr(e) {
        return e &= -e,
        2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2
    }
    function sc() {
        var e = X.p;
        return e !== 0 ? e : (e = window.event,
        e === void 0 ? 32 : Fh(e.type))
    }
    function uc(e, t) {
        var n = X.p;
        try {
            return X.p = e,
            t()
        } finally {
            X.p = n
        }
    }
    var hn = Math.random().toString(36).slice(2)
      , Je = "__reactFiber$" + hn
      , lt = "__reactProps$" + hn
      , na = "__reactContainer$" + hn
      , Kr = "__reactEvents$" + hn
      , Cp = "__reactListeners$" + hn
      , Ap = "__reactHandles$" + hn
      , oc = "__reactResources$" + hn
      , Wa = "__reactMarker$" + hn;
    function Jr(e) {
        delete e[Je],
        delete e[lt],
        delete e[Kr],
        delete e[Cp],
        delete e[Ap]
    }
    function aa(e) {
        var t = e[Je];
        if (t)
            return t;
        for (var n = e.parentNode; n; ) {
            if (t = n[na] || n[Je]) {
                if (n = t.alternate,
                t.child !== null || n !== null && n.child !== null)
                    for (e = jh(e); e !== null; ) {
                        if (n = e[Je])
                            return n;
                        e = jh(e)
                    }
                return t
            }
            e = n,
            n = e.parentNode
        }
        return null
    }
    function la(e) {
        if (e = e[Je] || e[na]) {
            var t = e.tag;
            if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
                return e
        }
        return null
    }
    function Ia(e) {
        var t = e.tag;
        if (t === 5 || t === 26 || t === 27 || t === 6)
            return e.stateNode;
        throw Error(u(33))
    }
    function ia(e) {
        var t = e[oc];
        return t || (t = e[oc] = {
            hoistableStyles: new Map,
            hoistableScripts: new Map
        }),
        t
    }
    function Ze(e) {
        e[Wa] = !0
    }
    var cc = new Set
      , fc = {};
    function qn(e, t) {
        ra(e, t),
        ra(e + "Capture", t)
    }
    function ra(e, t) {
        for (fc[e] = t,
        e = 0; e < t.length; e++)
            cc.add(t[e])
    }
    var Np = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$")
      , dc = {}
      , hc = {};
    function Tp(e) {
        return Yr.call(hc, e) ? !0 : Yr.call(dc, e) ? !1 : Np.test(e) ? hc[e] = !0 : (dc[e] = !0,
        !1)
    }
    function ui(e, t, n) {
        if (Tp(t))
            if (n === null)
                e.removeAttribute(t);
            else {
                switch (typeof n) {
                case "undefined":
                case "function":
                case "symbol":
                    e.removeAttribute(t);
                    return;
                case "boolean":
                    var a = t.toLowerCase().slice(0, 5);
                    if (a !== "data-" && a !== "aria-") {
                        e.removeAttribute(t);
                        return
                    }
                }
                e.setAttribute(t, "" + n)
            }
    }
    function oi(e, t, n) {
        if (n === null)
            e.removeAttribute(t);
        else {
            switch (typeof n) {
            case "undefined":
            case "function":
            case "symbol":
            case "boolean":
                e.removeAttribute(t);
                return
            }
            e.setAttribute(t, "" + n)
        }
    }
    function Xt(e, t, n, a) {
        if (a === null)
            e.removeAttribute(n);
        else {
            switch (typeof a) {
            case "undefined":
            case "function":
            case "symbol":
            case "boolean":
                e.removeAttribute(n);
                return
            }
            e.setAttributeNS(t, n, "" + a)
        }
    }
    function St(e) {
        switch (typeof e) {
        case "bigint":
        case "boolean":
        case "number":
        case "string":
        case "undefined":
            return e;
        case "object":
            return e;
        default:
            return ""
        }
    }
    function mc(e) {
        var t = e.type;
        return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio")
    }
    function Op(e, t, n) {
        var a = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
        if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
            var r = a.get
              , o = a.set;
            return Object.defineProperty(e, t, {
                configurable: !0,
                get: function() {
                    return r.call(this)
                },
                set: function(h) {
                    n = "" + h,
                    o.call(this, h)
                }
            }),
            Object.defineProperty(e, t, {
                enumerable: a.enumerable
            }),
            {
                getValue: function() {
                    return n
                },
                setValue: function(h) {
                    n = "" + h
                },
                stopTracking: function() {
                    e._valueTracker = null,
                    delete e[t]
                }
            }
        }
    }
    function $r(e) {
        if (!e._valueTracker) {
            var t = mc(e) ? "checked" : "value";
            e._valueTracker = Op(e, t, "" + e[t])
        }
    }
    function gc(e) {
        if (!e)
            return !1;
        var t = e._valueTracker;
        if (!t)
            return !0;
        var n = t.getValue()
          , a = "";
        return e && (a = mc(e) ? e.checked ? "true" : "false" : e.value),
        e = a,
        e !== n ? (t.setValue(e),
        !0) : !1
    }
    function ci(e) {
        if (e = e || (typeof document < "u" ? document : void 0),
        typeof e > "u")
            return null;
        try {
            return e.activeElement || e.body
        } catch {
            return e.body
        }
    }
    var Rp = /[\n"\\]/g;
    function Et(e) {
        return e.replace(Rp, function(t) {
            return "\\" + t.charCodeAt(0).toString(16) + " "
        })
    }
    function Wr(e, t, n, a, r, o, h, y) {
        e.name = "",
        h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" ? e.type = h : e.removeAttribute("type"),
        t != null ? h === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + St(t)) : e.value !== "" + St(t) && (e.value = "" + St(t)) : h !== "submit" && h !== "reset" || e.removeAttribute("value"),
        t != null ? Ir(e, h, St(t)) : n != null ? Ir(e, h, St(n)) : a != null && e.removeAttribute("value"),
        r == null && o != null && (e.defaultChecked = !!o),
        r != null && (e.checked = r && typeof r != "function" && typeof r != "symbol"),
        y != null && typeof y != "function" && typeof y != "symbol" && typeof y != "boolean" ? e.name = "" + St(y) : e.removeAttribute("name")
    }
    function pc(e, t, n, a, r, o, h, y) {
        if (o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.type = o),
        t != null || n != null) {
            if (!(o !== "submit" && o !== "reset" || t != null)) {
                $r(e);
                return
            }
            n = n != null ? "" + St(n) : "",
            t = t != null ? "" + St(t) : n,
            y || t === e.value || (e.value = t),
            e.defaultValue = t
        }
        a = a ?? r,
        a = typeof a != "function" && typeof a != "symbol" && !!a,
        e.checked = y ? e.checked : !!a,
        e.defaultChecked = !!a,
        h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" && (e.name = h),
        $r(e)
    }
    function Ir(e, t, n) {
        t === "number" && ci(e.ownerDocument) === e || e.defaultValue === "" + n || (e.defaultValue = "" + n)
    }
    function sa(e, t, n, a) {
        if (e = e.options,
        t) {
            t = {};
            for (var r = 0; r < n.length; r++)
                t["$" + n[r]] = !0;
            for (n = 0; n < e.length; n++)
                r = t.hasOwnProperty("$" + e[n].value),
                e[n].selected !== r && (e[n].selected = r),
                r && a && (e[n].defaultSelected = !0)
        } else {
            for (n = "" + St(n),
            t = null,
            r = 0; r < e.length; r++) {
                if (e[r].value === n) {
                    e[r].selected = !0,
                    a && (e[r].defaultSelected = !0);
                    return
                }
                t !== null || e[r].disabled || (t = e[r])
            }
            t !== null && (t.selected = !0)
        }
    }
    function yc(e, t, n) {
        if (t != null && (t = "" + St(t),
        t !== e.value && (e.value = t),
        n == null)) {
            e.defaultValue !== t && (e.defaultValue = t);
            return
        }
        e.defaultValue = n != null ? "" + St(n) : ""
    }
    function vc(e, t, n, a) {
        if (t == null) {
            if (a != null) {
                if (n != null)
                    throw Error(u(92));
                if (fe(a)) {
                    if (1 < a.length)
                        throw Error(u(93));
                    a = a[0]
                }
                n = a
            }
            n == null && (n = ""),
            t = n
        }
        n = St(t),
        e.defaultValue = n,
        a = e.textContent,
        a === n && a !== "" && a !== null && (e.value = a),
        $r(e)
    }
    function ua(e, t) {
        if (t) {
            var n = e.firstChild;
            if (n && n === e.lastChild && n.nodeType === 3) {
                n.nodeValue = t;
                return
            }
        }
        e.textContent = t
    }
    var jp = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
    function xc(e, t, n) {
        var a = t.indexOf("--") === 0;
        n == null || typeof n == "boolean" || n === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, n) : typeof n != "number" || n === 0 || jp.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px"
    }
    function bc(e, t, n) {
        if (t != null && typeof t != "object")
            throw Error(u(62));
        if (e = e.style,
        n != null) {
            for (var a in n)
                !n.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "");
            for (var r in t)
                a = t[r],
                t.hasOwnProperty(r) && n[r] !== a && xc(e, r, a)
        } else
            for (var o in t)
                t.hasOwnProperty(o) && xc(e, o, t[o])
    }
    function Pr(e) {
        if (e.indexOf("-") === -1)
            return !1;
        switch (e) {
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
            return !1;
        default:
            return !0
        }
    }
    var Dp = new Map([["acceptCharset", "accept-charset"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"], ["crossOrigin", "crossorigin"], ["accentHeight", "accent-height"], ["alignmentBaseline", "alignment-baseline"], ["arabicForm", "arabic-form"], ["baselineShift", "baseline-shift"], ["capHeight", "cap-height"], ["clipPath", "clip-path"], ["clipRule", "clip-rule"], ["colorInterpolation", "color-interpolation"], ["colorInterpolationFilters", "color-interpolation-filters"], ["colorProfile", "color-profile"], ["colorRendering", "color-rendering"], ["dominantBaseline", "dominant-baseline"], ["enableBackground", "enable-background"], ["fillOpacity", "fill-opacity"], ["fillRule", "fill-rule"], ["floodColor", "flood-color"], ["floodOpacity", "flood-opacity"], ["fontFamily", "font-family"], ["fontSize", "font-size"], ["fontSizeAdjust", "font-size-adjust"], ["fontStretch", "font-stretch"], ["fontStyle", "font-style"], ["fontVariant", "font-variant"], ["fontWeight", "font-weight"], ["glyphName", "glyph-name"], ["glyphOrientationHorizontal", "glyph-orientation-horizontal"], ["glyphOrientationVertical", "glyph-orientation-vertical"], ["horizAdvX", "horiz-adv-x"], ["horizOriginX", "horiz-origin-x"], ["imageRendering", "image-rendering"], ["letterSpacing", "letter-spacing"], ["lightingColor", "lighting-color"], ["markerEnd", "marker-end"], ["markerMid", "marker-mid"], ["markerStart", "marker-start"], ["overlinePosition", "overline-position"], ["overlineThickness", "overline-thickness"], ["paintOrder", "paint-order"], ["panose-1", "panose-1"], ["pointerEvents", "pointer-events"], ["renderingIntent", "rendering-intent"], ["shapeRendering", "shape-rendering"], ["stopColor", "stop-color"], ["stopOpacity", "stop-opacity"], ["strikethroughPosition", "strikethrough-position"], ["strikethroughThickness", "strikethrough-thickness"], ["strokeDasharray", "stroke-dasharray"], ["strokeDashoffset", "stroke-dashoffset"], ["strokeLinecap", "stroke-linecap"], ["strokeLinejoin", "stroke-linejoin"], ["strokeMiterlimit", "stroke-miterlimit"], ["strokeOpacity", "stroke-opacity"], ["strokeWidth", "stroke-width"], ["textAnchor", "text-anchor"], ["textDecoration", "text-decoration"], ["textRendering", "text-rendering"], ["transformOrigin", "transform-origin"], ["underlinePosition", "underline-position"], ["underlineThickness", "underline-thickness"], ["unicodeBidi", "unicode-bidi"], ["unicodeRange", "unicode-range"], ["unitsPerEm", "units-per-em"], ["vAlphabetic", "v-alphabetic"], ["vHanging", "v-hanging"], ["vIdeographic", "v-ideographic"], ["vMathematical", "v-mathematical"], ["vectorEffect", "vector-effect"], ["vertAdvY", "vert-adv-y"], ["vertOriginX", "vert-origin-x"], ["vertOriginY", "vert-origin-y"], ["wordSpacing", "word-spacing"], ["writingMode", "writing-mode"], ["xmlnsXlink", "xmlns:xlink"], ["xHeight", "x-height"]])
      , Mp = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function fi(e) {
        return Mp.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e
    }
    function Qt() {}
    var es = null;
    function ts(e) {
        return e = e.target || e.srcElement || window,
        e.correspondingUseElement && (e = e.correspondingUseElement),
        e.nodeType === 3 ? e.parentNode : e
    }
    var oa = null
      , ca = null;
    function Sc(e) {
        var t = la(e);
        if (t && (e = t.stateNode)) {
            var n = e[lt] || null;
            e: switch (e = t.stateNode,
            t.type) {
            case "input":
                if (Wr(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name),
                t = n.name,
                n.type === "radio" && t != null) {
                    for (n = e; n.parentNode; )
                        n = n.parentNode;
                    for (n = n.querySelectorAll('input[name="' + Et("" + t) + '"][type="radio"]'),
                    t = 0; t < n.length; t++) {
                        var a = n[t];
                        if (a !== e && a.form === e.form) {
                            var r = a[lt] || null;
                            if (!r)
                                throw Error(u(90));
                            Wr(a, r.value, r.defaultValue, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name)
                        }
                    }
                    for (t = 0; t < n.length; t++)
                        a = n[t],
                        a.form === e.form && gc(a)
                }
                break e;
            case "textarea":
                yc(e, n.value, n.defaultValue);
                break e;
            case "select":
                t = n.value,
                t != null && sa(e, !!n.multiple, t, !1)
            }
        }
    }
    var ns = !1;
    function Ec(e, t, n) {
        if (ns)
            return e(t, n);
        ns = !0;
        try {
            var a = e(t);
            return a
        } finally {
            if (ns = !1,
            (oa !== null || ca !== null) && (Ii(),
            oa && (t = oa,
            e = ca,
            ca = oa = null,
            Sc(t),
            e)))
                for (t = 0; t < e.length; t++)
                    Sc(e[t])
        }
    }
    function Pa(e, t) {
        var n = e.stateNode;
        if (n === null)
            return null;
        var a = n[lt] || null;
        if (a === null)
            return null;
        n = a[t];
        e: switch (t) {
        case "onClick":
        case "onClickCapture":
        case "onDoubleClick":
        case "onDoubleClickCapture":
        case "onMouseDown":
        case "onMouseDownCapture":
        case "onMouseMove":
        case "onMouseMoveCapture":
        case "onMouseUp":
        case "onMouseUpCapture":
        case "onMouseEnter":
            (a = !a.disabled) || (e = e.type,
            a = !(e === "button" || e === "input" || e === "select" || e === "textarea")),
            e = !a;
            break e;
        default:
            e = !1
        }
        if (e)
            return null;
        if (n && typeof n != "function")
            throw Error(u(231, t, typeof n));
        return n
    }
    var Zt = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u")
      , as = !1;
    if (Zt)
        try {
            var el = {};
            Object.defineProperty(el, "passive", {
                get: function() {
                    as = !0
                }
            }),
            window.addEventListener("test", el, el),
            window.removeEventListener("test", el, el)
        } catch {
            as = !1
        }
    var mn = null
      , ls = null
      , di = null;
    function wc() {
        if (di)
            return di;
        var e, t = ls, n = t.length, a, r = "value"in mn ? mn.value : mn.textContent, o = r.length;
        for (e = 0; e < n && t[e] === r[e]; e++)
            ;
        var h = n - e;
        for (a = 1; a <= h && t[n - a] === r[o - a]; a++)
            ;
        return di = r.slice(e, 1 < a ? 1 - a : void 0)
    }
    function hi(e) {
        var t = e.keyCode;
        return "charCode"in e ? (e = e.charCode,
        e === 0 && t === 13 && (e = 13)) : e = t,
        e === 10 && (e = 13),
        32 <= e || e === 13 ? e : 0
    }
    function mi() {
        return !0
    }
    function _c() {
        return !1
    }
    function it(e) {
        function t(n, a, r, o, h) {
            this._reactName = n,
            this._targetInst = r,
            this.type = a,
            this.nativeEvent = o,
            this.target = h,
            this.currentTarget = null;
            for (var y in e)
                e.hasOwnProperty(y) && (n = e[y],
                this[y] = n ? n(o) : o[y]);
            return this.isDefaultPrevented = (o.defaultPrevented != null ? o.defaultPrevented : o.returnValue === !1) ? mi : _c,
            this.isPropagationStopped = _c,
            this
        }
        return v(t.prototype, {
            preventDefault: function() {
                this.defaultPrevented = !0;
                var n = this.nativeEvent;
                n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1),
                this.isDefaultPrevented = mi)
            },
            stopPropagation: function() {
                var n = this.nativeEvent;
                n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0),
                this.isPropagationStopped = mi)
            },
            persist: function() {},
            isPersistent: mi
        }),
        t
    }
    var kn = {
        eventPhase: 0,
        bubbles: 0,
        cancelable: 0,
        timeStamp: function(e) {
            return e.timeStamp || Date.now()
        },
        defaultPrevented: 0,
        isTrusted: 0
    }, gi = it(kn), tl = v({}, kn, {
        view: 0,
        detail: 0
    }), zp = it(tl), is, rs, nl, pi = v({}, tl, {
        screenX: 0,
        screenY: 0,
        clientX: 0,
        clientY: 0,
        pageX: 0,
        pageY: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        getModifierState: us,
        button: 0,
        buttons: 0,
        relatedTarget: function(e) {
            return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget
        },
        movementX: function(e) {
            return "movementX"in e ? e.movementX : (e !== nl && (nl && e.type === "mousemove" ? (is = e.screenX - nl.screenX,
            rs = e.screenY - nl.screenY) : rs = is = 0,
            nl = e),
            is)
        },
        movementY: function(e) {
            return "movementY"in e ? e.movementY : rs
        }
    }), Cc = it(pi), Lp = v({}, pi, {
        dataTransfer: 0
    }), Up = it(Lp), Hp = v({}, tl, {
        relatedTarget: 0
    }), ss = it(Hp), Bp = v({}, kn, {
        animationName: 0,
        elapsedTime: 0,
        pseudoElement: 0
    }), qp = it(Bp), kp = v({}, kn, {
        clipboardData: function(e) {
            return "clipboardData"in e ? e.clipboardData : window.clipboardData
        }
    }), Gp = it(kp), Yp = v({}, kn, {
        data: 0
    }), Ac = it(Yp), Vp = {
        Esc: "Escape",
        Spacebar: " ",
        Left: "ArrowLeft",
        Up: "ArrowUp",
        Right: "ArrowRight",
        Down: "ArrowDown",
        Del: "Delete",
        Win: "OS",
        Menu: "ContextMenu",
        Apps: "ContextMenu",
        Scroll: "ScrollLock",
        MozPrintableKey: "Unidentified"
    }, Xp = {
        8: "Backspace",
        9: "Tab",
        12: "Clear",
        13: "Enter",
        16: "Shift",
        17: "Control",
        18: "Alt",
        19: "Pause",
        20: "CapsLock",
        27: "Escape",
        32: " ",
        33: "PageUp",
        34: "PageDown",
        35: "End",
        36: "Home",
        37: "ArrowLeft",
        38: "ArrowUp",
        39: "ArrowRight",
        40: "ArrowDown",
        45: "Insert",
        46: "Delete",
        112: "F1",
        113: "F2",
        114: "F3",
        115: "F4",
        116: "F5",
        117: "F6",
        118: "F7",
        119: "F8",
        120: "F9",
        121: "F10",
        122: "F11",
        123: "F12",
        144: "NumLock",
        145: "ScrollLock",
        224: "Meta"
    }, Qp = {
        Alt: "altKey",
        Control: "ctrlKey",
        Meta: "metaKey",
        Shift: "shiftKey"
    };
    function Zp(e) {
        var t = this.nativeEvent;
        return t.getModifierState ? t.getModifierState(e) : (e = Qp[e]) ? !!t[e] : !1
    }
    function us() {
        return Zp
    }
    var Fp = v({}, tl, {
        key: function(e) {
            if (e.key) {
                var t = Vp[e.key] || e.key;
                if (t !== "Unidentified")
                    return t
            }
            return e.type === "keypress" ? (e = hi(e),
            e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Xp[e.keyCode] || "Unidentified" : ""
        },
        code: 0,
        location: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        repeat: 0,
        locale: 0,
        getModifierState: us,
        charCode: function(e) {
            return e.type === "keypress" ? hi(e) : 0
        },
        keyCode: function(e) {
            return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0
        },
        which: function(e) {
            return e.type === "keypress" ? hi(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0
        }
    })
      , Kp = it(Fp)
      , Jp = v({}, pi, {
        pointerId: 0,
        width: 0,
        height: 0,
        pressure: 0,
        tangentialPressure: 0,
        tiltX: 0,
        tiltY: 0,
        twist: 0,
        pointerType: 0,
        isPrimary: 0
    })
      , Nc = it(Jp)
      , $p = v({}, tl, {
        touches: 0,
        targetTouches: 0,
        changedTouches: 0,
        altKey: 0,
        metaKey: 0,
        ctrlKey: 0,
        shiftKey: 0,
        getModifierState: us
    })
      , Wp = it($p)
      , Ip = v({}, kn, {
        propertyName: 0,
        elapsedTime: 0,
        pseudoElement: 0
    })
      , Pp = it(Ip)
      , e0 = v({}, pi, {
        deltaX: function(e) {
            return "deltaX"in e ? e.deltaX : "wheelDeltaX"in e ? -e.wheelDeltaX : 0
        },
        deltaY: function(e) {
            return "deltaY"in e ? e.deltaY : "wheelDeltaY"in e ? -e.wheelDeltaY : "wheelDelta"in e ? -e.wheelDelta : 0
        },
        deltaZ: 0,
        deltaMode: 0
    })
      , t0 = it(e0)
      , n0 = v({}, kn, {
        newState: 0,
        oldState: 0
    })
      , a0 = it(n0)
      , l0 = [9, 13, 27, 32]
      , os = Zt && "CompositionEvent"in window
      , al = null;
    Zt && "documentMode"in document && (al = document.documentMode);
    var i0 = Zt && "TextEvent"in window && !al
      , Tc = Zt && (!os || al && 8 < al && 11 >= al)
      , Oc = " "
      , Rc = !1;
    function jc(e, t) {
        switch (e) {
        case "keyup":
            return l0.indexOf(t.keyCode) !== -1;
        case "keydown":
            return t.keyCode !== 229;
        case "keypress":
        case "mousedown":
        case "focusout":
            return !0;
        default:
            return !1
        }
    }
    function Dc(e) {
        return e = e.detail,
        typeof e == "object" && "data"in e ? e.data : null
    }
    var fa = !1;
    function r0(e, t) {
        switch (e) {
        case "compositionend":
            return Dc(t);
        case "keypress":
            return t.which !== 32 ? null : (Rc = !0,
            Oc);
        case "textInput":
            return e = t.data,
            e === Oc && Rc ? null : e;
        default:
            return null
        }
    }
    function s0(e, t) {
        if (fa)
            return e === "compositionend" || !os && jc(e, t) ? (e = wc(),
            di = ls = mn = null,
            fa = !1,
            e) : null;
        switch (e) {
        case "paste":
            return null;
        case "keypress":
            if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
                if (t.char && 1 < t.char.length)
                    return t.char;
                if (t.which)
                    return String.fromCharCode(t.which)
            }
            return null;
        case "compositionend":
            return Tc && t.locale !== "ko" ? null : t.data;
        default:
            return null
        }
    }
    var u0 = {
        color: !0,
        date: !0,
        datetime: !0,
        "datetime-local": !0,
        email: !0,
        month: !0,
        number: !0,
        password: !0,
        range: !0,
        search: !0,
        tel: !0,
        text: !0,
        time: !0,
        url: !0,
        week: !0
    };
    function Mc(e) {
        var t = e && e.nodeName && e.nodeName.toLowerCase();
        return t === "input" ? !!u0[e.type] : t === "textarea"
    }
    function zc(e, t, n, a) {
        oa ? ca ? ca.push(a) : ca = [a] : oa = a,
        t = ir(t, "onChange"),
        0 < t.length && (n = new gi("onChange","change",null,n,a),
        e.push({
            event: n,
            listeners: t
        }))
    }
    var ll = null
      , il = null;
    function o0(e) {
        yh(e, 0)
    }
    function yi(e) {
        var t = Ia(e);
        if (gc(t))
            return e
    }
    function Lc(e, t) {
        if (e === "change")
            return t
    }
    var Uc = !1;
    if (Zt) {
        var cs;
        if (Zt) {
            var fs = "oninput"in document;
            if (!fs) {
                var Hc = document.createElement("div");
                Hc.setAttribute("oninput", "return;"),
                fs = typeof Hc.oninput == "function"
            }
            cs = fs
        } else
            cs = !1;
        Uc = cs && (!document.documentMode || 9 < document.documentMode)
    }
    function Bc() {
        ll && (ll.detachEvent("onpropertychange", qc),
        il = ll = null)
    }
    function qc(e) {
        if (e.propertyName === "value" && yi(il)) {
            var t = [];
            zc(t, il, e, ts(e)),
            Ec(o0, t)
        }
    }
    function c0(e, t, n) {
        e === "focusin" ? (Bc(),
        ll = t,
        il = n,
        ll.attachEvent("onpropertychange", qc)) : e === "focusout" && Bc()
    }
    function f0(e) {
        if (e === "selectionchange" || e === "keyup" || e === "keydown")
            return yi(il)
    }
    function d0(e, t) {
        if (e === "click")
            return yi(t)
    }
    function h0(e, t) {
        if (e === "input" || e === "change")
            return yi(t)
    }
    function m0(e, t) {
        return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t
    }
    var mt = typeof Object.is == "function" ? Object.is : m0;
    function rl(e, t) {
        if (mt(e, t))
            return !0;
        if (typeof e != "object" || e === null || typeof t != "object" || t === null)
            return !1;
        var n = Object.keys(e)
          , a = Object.keys(t);
        if (n.length !== a.length)
            return !1;
        for (a = 0; a < n.length; a++) {
            var r = n[a];
            if (!Yr.call(t, r) || !mt(e[r], t[r]))
                return !1
        }
        return !0
    }
    function kc(e) {
        for (; e && e.firstChild; )
            e = e.firstChild;
        return e
    }
    function Gc(e, t) {
        var n = kc(e);
        e = 0;
        for (var a; n; ) {
            if (n.nodeType === 3) {
                if (a = e + n.textContent.length,
                e <= t && a >= t)
                    return {
                        node: n,
                        offset: t - e
                    };
                e = a
            }
            e: {
                for (; n; ) {
                    if (n.nextSibling) {
                        n = n.nextSibling;
                        break e
                    }
                    n = n.parentNode
                }
                n = void 0
            }
            n = kc(n)
        }
    }
    function Yc(e, t) {
        return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Yc(e, t.parentNode) : "contains"in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1
    }
    function Vc(e) {
        e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
        for (var t = ci(e.document); t instanceof e.HTMLIFrameElement; ) {
            try {
                var n = typeof t.contentWindow.location.href == "string"
            } catch {
                n = !1
            }
            if (n)
                e = t.contentWindow;
            else
                break;
            t = ci(e.document)
        }
        return t
    }
    function ds(e) {
        var t = e && e.nodeName && e.nodeName.toLowerCase();
        return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true")
    }
    var g0 = Zt && "documentMode"in document && 11 >= document.documentMode
      , da = null
      , hs = null
      , sl = null
      , ms = !1;
    function Xc(e, t, n) {
        var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
        ms || da == null || da !== ci(a) || (a = da,
        "selectionStart"in a && ds(a) ? a = {
            start: a.selectionStart,
            end: a.selectionEnd
        } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(),
        a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset
        }),
        sl && rl(sl, a) || (sl = a,
        a = ir(hs, "onSelect"),
        0 < a.length && (t = new gi("onSelect","select",null,t,n),
        e.push({
            event: t,
            listeners: a
        }),
        t.target = da)))
    }
    function Gn(e, t) {
        var n = {};
        return n[e.toLowerCase()] = t.toLowerCase(),
        n["Webkit" + e] = "webkit" + t,
        n["Moz" + e] = "moz" + t,
        n
    }
    var ha = {
        animationend: Gn("Animation", "AnimationEnd"),
        animationiteration: Gn("Animation", "AnimationIteration"),
        animationstart: Gn("Animation", "AnimationStart"),
        transitionrun: Gn("Transition", "TransitionRun"),
        transitionstart: Gn("Transition", "TransitionStart"),
        transitioncancel: Gn("Transition", "TransitionCancel"),
        transitionend: Gn("Transition", "TransitionEnd")
    }
      , gs = {}
      , Qc = {};
    Zt && (Qc = document.createElement("div").style,
    "AnimationEvent"in window || (delete ha.animationend.animation,
    delete ha.animationiteration.animation,
    delete ha.animationstart.animation),
    "TransitionEvent"in window || delete ha.transitionend.transition);
    function Yn(e) {
        if (gs[e])
            return gs[e];
        if (!ha[e])
            return e;
        var t = ha[e], n;
        for (n in t)
            if (t.hasOwnProperty(n) && n in Qc)
                return gs[e] = t[n];
        return e
    }
    var Zc = Yn("animationend")
      , Fc = Yn("animationiteration")
      , Kc = Yn("animationstart")
      , p0 = Yn("transitionrun")
      , y0 = Yn("transitionstart")
      , v0 = Yn("transitioncancel")
      , Jc = Yn("transitionend")
      , $c = new Map
      , ps = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
    ps.push("scrollEnd");
    function Dt(e, t) {
        $c.set(e, t),
        qn(t, [e])
    }
    var vi = typeof reportError == "function" ? reportError : function(e) {
        if (typeof window == "object" && typeof window.ErrorEvent == "function") {
            var t = new window.ErrorEvent("error",{
                bubbles: !0,
                cancelable: !0,
                message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
                error: e
            });
            if (!window.dispatchEvent(t))
                return
        } else if (typeof process == "object" && typeof process.emit == "function") {
            process.emit("uncaughtException", e);
            return
        }
        console.error(e)
    }
      , wt = []
      , ma = 0
      , ys = 0;
    function xi() {
        for (var e = ma, t = ys = ma = 0; t < e; ) {
            var n = wt[t];
            wt[t++] = null;
            var a = wt[t];
            wt[t++] = null;
            var r = wt[t];
            wt[t++] = null;
            var o = wt[t];
            if (wt[t++] = null,
            a !== null && r !== null) {
                var h = a.pending;
                h === null ? r.next = r : (r.next = h.next,
                h.next = r),
                a.pending = r
            }
            o !== 0 && Wc(n, r, o)
        }
    }
    function bi(e, t, n, a) {
        wt[ma++] = e,
        wt[ma++] = t,
        wt[ma++] = n,
        wt[ma++] = a,
        ys |= a,
        e.lanes |= a,
        e = e.alternate,
        e !== null && (e.lanes |= a)
    }
    function vs(e, t, n, a) {
        return bi(e, t, n, a),
        Si(e)
    }
    function Vn(e, t) {
        return bi(e, null, null, t),
        Si(e)
    }
    function Wc(e, t, n) {
        e.lanes |= n;
        var a = e.alternate;
        a !== null && (a.lanes |= n);
        for (var r = !1, o = e.return; o !== null; )
            o.childLanes |= n,
            a = o.alternate,
            a !== null && (a.childLanes |= n),
            o.tag === 22 && (e = o.stateNode,
            e === null || e._visibility & 1 || (r = !0)),
            e = o,
            o = o.return;
        return e.tag === 3 ? (o = e.stateNode,
        r && t !== null && (r = 31 - ht(n),
        e = o.hiddenUpdates,
        a = e[r],
        a === null ? e[r] = [t] : a.push(t),
        t.lane = n | 536870912),
        o) : null
    }
    function Si(e) {
        if (50 < Ol)
            throw Ol = 0,
            Nu = null,
            Error(u(185));
        for (var t = e.return; t !== null; )
            e = t,
            t = e.return;
        return e.tag === 3 ? e.stateNode : null
    }
    var ga = {};
    function x0(e, t, n, a) {
        this.tag = e,
        this.key = n,
        this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null,
        this.index = 0,
        this.refCleanup = this.ref = null,
        this.pendingProps = t,
        this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null,
        this.mode = a,
        this.subtreeFlags = this.flags = 0,
        this.deletions = null,
        this.childLanes = this.lanes = 0,
        this.alternate = null
    }
    function gt(e, t, n, a) {
        return new x0(e,t,n,a)
    }
    function xs(e) {
        return e = e.prototype,
        !(!e || !e.isReactComponent)
    }
    function Ft(e, t) {
        var n = e.alternate;
        return n === null ? (n = gt(e.tag, t, e.key, e.mode),
        n.elementType = e.elementType,
        n.type = e.type,
        n.stateNode = e.stateNode,
        n.alternate = e,
        e.alternate = n) : (n.pendingProps = t,
        n.type = e.type,
        n.flags = 0,
        n.subtreeFlags = 0,
        n.deletions = null),
        n.flags = e.flags & 65011712,
        n.childLanes = e.childLanes,
        n.lanes = e.lanes,
        n.child = e.child,
        n.memoizedProps = e.memoizedProps,
        n.memoizedState = e.memoizedState,
        n.updateQueue = e.updateQueue,
        t = e.dependencies,
        n.dependencies = t === null ? null : {
            lanes: t.lanes,
            firstContext: t.firstContext
        },
        n.sibling = e.sibling,
        n.index = e.index,
        n.ref = e.ref,
        n.refCleanup = e.refCleanup,
        n
    }
    function Ic(e, t) {
        e.flags &= 65011714;
        var n = e.alternate;
        return n === null ? (e.childLanes = 0,
        e.lanes = t,
        e.child = null,
        e.subtreeFlags = 0,
        e.memoizedProps = null,
        e.memoizedState = null,
        e.updateQueue = null,
        e.dependencies = null,
        e.stateNode = null) : (e.childLanes = n.childLanes,
        e.lanes = n.lanes,
        e.child = n.child,
        e.subtreeFlags = 0,
        e.deletions = null,
        e.memoizedProps = n.memoizedProps,
        e.memoizedState = n.memoizedState,
        e.updateQueue = n.updateQueue,
        e.type = n.type,
        t = n.dependencies,
        e.dependencies = t === null ? null : {
            lanes: t.lanes,
            firstContext: t.firstContext
        }),
        e
    }
    function Ei(e, t, n, a, r, o) {
        var h = 0;
        if (a = e,
        typeof e == "function")
            xs(e) && (h = 1);
        else if (typeof e == "string")
            h = _y(e, n, J.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
        else
            e: switch (e) {
            case Ce:
                return e = gt(31, n, t, r),
                e.elementType = Ce,
                e.lanes = o,
                e;
            case T:
                return Xn(n.children, r, o, t);
            case _:
                h = 8,
                r |= 24;
                break;
            case M:
                return e = gt(12, n, t, r | 2),
                e.elementType = M,
                e.lanes = o,
                e;
            case W:
                return e = gt(13, n, t, r),
                e.elementType = W,
                e.lanes = o,
                e;
            case ue:
                return e = gt(19, n, t, r),
                e.elementType = ue,
                e.lanes = o,
                e;
            default:
                if (typeof e == "object" && e !== null)
                    switch (e.$$typeof) {
                    case Y:
                        h = 10;
                        break e;
                    case k:
                        h = 9;
                        break e;
                    case K:
                        h = 11;
                        break e;
                    case I:
                        h = 14;
                        break e;
                    case ye:
                        h = 16,
                        a = null;
                        break e
                    }
                h = 29,
                n = Error(u(130, e === null ? "null" : typeof e, "")),
                a = null
            }
        return t = gt(h, n, t, r),
        t.elementType = e,
        t.type = a,
        t.lanes = o,
        t
    }
    function Xn(e, t, n, a) {
        return e = gt(7, e, a, t),
        e.lanes = n,
        e
    }
    function bs(e, t, n) {
        return e = gt(6, e, null, t),
        e.lanes = n,
        e
    }
    function Pc(e) {
        var t = gt(18, null, null, 0);
        return t.stateNode = e,
        t
    }
    function Ss(e, t, n) {
        return t = gt(4, e.children !== null ? e.children : [], e.key, t),
        t.lanes = n,
        t.stateNode = {
            containerInfo: e.containerInfo,
            pendingChildren: null,
            implementation: e.implementation
        },
        t
    }
    var ef = new WeakMap;
    function _t(e, t) {
        if (typeof e == "object" && e !== null) {
            var n = ef.get(e);
            return n !== void 0 ? n : (t = {
                value: e,
                source: t,
                stack: Po(t)
            },
            ef.set(e, t),
            t)
        }
        return {
            value: e,
            source: t,
            stack: Po(t)
        }
    }
    var pa = []
      , ya = 0
      , wi = null
      , ul = 0
      , Ct = []
      , At = 0
      , gn = null
      , Ut = 1
      , Ht = "";
    function Kt(e, t) {
        pa[ya++] = ul,
        pa[ya++] = wi,
        wi = e,
        ul = t
    }
    function tf(e, t, n) {
        Ct[At++] = Ut,
        Ct[At++] = Ht,
        Ct[At++] = gn,
        gn = e;
        var a = Ut;
        e = Ht;
        var r = 32 - ht(a) - 1;
        a &= ~(1 << r),
        n += 1;
        var o = 32 - ht(t) + r;
        if (30 < o) {
            var h = r - r % 5;
            o = (a & (1 << h) - 1).toString(32),
            a >>= h,
            r -= h,
            Ut = 1 << 32 - ht(t) + r | n << r | a,
            Ht = o + e
        } else
            Ut = 1 << o | n << r | a,
            Ht = e
    }
    function Es(e) {
        e.return !== null && (Kt(e, 1),
        tf(e, 1, 0))
    }
    function ws(e) {
        for (; e === wi; )
            wi = pa[--ya],
            pa[ya] = null,
            ul = pa[--ya],
            pa[ya] = null;
        for (; e === gn; )
            gn = Ct[--At],
            Ct[At] = null,
            Ht = Ct[--At],
            Ct[At] = null,
            Ut = Ct[--At],
            Ct[At] = null
    }
    function nf(e, t) {
        Ct[At++] = Ut,
        Ct[At++] = Ht,
        Ct[At++] = gn,
        Ut = t.id,
        Ht = t.overflow,
        gn = e
    }
    var $e = null
      , De = null
      , ve = !1
      , pn = null
      , Nt = !1
      , _s = Error(u(519));
    function yn(e) {
        var t = Error(u(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""));
        throw ol(_t(t, e)),
        _s
    }
    function af(e) {
        var t = e.stateNode
          , n = e.type
          , a = e.memoizedProps;
        switch (t[Je] = e,
        t[lt] = a,
        n) {
        case "dialog":
            me("cancel", t),
            me("close", t);
            break;
        case "iframe":
        case "object":
        case "embed":
            me("load", t);
            break;
        case "video":
        case "audio":
            for (n = 0; n < jl.length; n++)
                me(jl[n], t);
            break;
        case "source":
            me("error", t);
            break;
        case "img":
        case "image":
        case "link":
            me("error", t),
            me("load", t);
            break;
        case "details":
            me("toggle", t);
            break;
        case "input":
            me("invalid", t),
            pc(t, a.value, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name, !0);
            break;
        case "select":
            me("invalid", t);
            break;
        case "textarea":
            me("invalid", t),
            vc(t, a.value, a.defaultValue, a.children)
        }
        n = a.children,
        typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || a.suppressHydrationWarning === !0 || Sh(t.textContent, n) ? (a.popover != null && (me("beforetoggle", t),
        me("toggle", t)),
        a.onScroll != null && me("scroll", t),
        a.onScrollEnd != null && me("scrollend", t),
        a.onClick != null && (t.onclick = Qt),
        t = !0) : t = !1,
        t || yn(e, !0)
    }
    function lf(e) {
        for ($e = e.return; $e; )
            switch ($e.tag) {
            case 5:
            case 31:
            case 13:
                Nt = !1;
                return;
            case 27:
            case 3:
                Nt = !0;
                return;
            default:
                $e = $e.return
            }
    }
    function va(e) {
        if (e !== $e)
            return !1;
        if (!ve)
            return lf(e),
            ve = !0,
            !1;
        var t = e.tag, n;
        if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type,
        n = !(n !== "form" && n !== "button") || Yu(e.type, e.memoizedProps)),
        n = !n),
        n && De && yn(e),
        lf(e),
        t === 13) {
            if (e = e.memoizedState,
            e = e !== null ? e.dehydrated : null,
            !e)
                throw Error(u(317));
            De = Rh(e)
        } else if (t === 31) {
            if (e = e.memoizedState,
            e = e !== null ? e.dehydrated : null,
            !e)
                throw Error(u(317));
            De = Rh(e)
        } else
            t === 27 ? (t = De,
            jn(e.type) ? (e = Fu,
            Fu = null,
            De = e) : De = t) : De = $e ? Ot(e.stateNode.nextSibling) : null;
        return !0
    }
    function Qn() {
        De = $e = null,
        ve = !1
    }
    function Cs() {
        var e = pn;
        return e !== null && (ot === null ? ot = e : ot.push.apply(ot, e),
        pn = null),
        e
    }
    function ol(e) {
        pn === null ? pn = [e] : pn.push(e)
    }
    var As = A(null)
      , Zn = null
      , Jt = null;
    function vn(e, t, n) {
        Z(As, t._currentValue),
        t._currentValue = n
    }
    function $t(e) {
        e._currentValue = As.current,
        B(As)
    }
    function Ns(e, t, n) {
        for (; e !== null; ) {
            var a = e.alternate;
            if ((e.childLanes & t) !== t ? (e.childLanes |= t,
            a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t),
            e === n)
                break;
            e = e.return
        }
    }
    function Ts(e, t, n, a) {
        var r = e.child;
        for (r !== null && (r.return = e); r !== null; ) {
            var o = r.dependencies;
            if (o !== null) {
                var h = r.child;
                o = o.firstContext;
                e: for (; o !== null; ) {
                    var y = o;
                    o = r;
                    for (var C = 0; C < t.length; C++)
                        if (y.context === t[C]) {
                            o.lanes |= n,
                            y = o.alternate,
                            y !== null && (y.lanes |= n),
                            Ns(o.return, n, e),
                            a || (h = null);
                            break e
                        }
                    o = y.next
                }
            } else if (r.tag === 18) {
                if (h = r.return,
                h === null)
                    throw Error(u(341));
                h.lanes |= n,
                o = h.alternate,
                o !== null && (o.lanes |= n),
                Ns(h, n, e),
                h = null
            } else
                h = r.child;
            if (h !== null)
                h.return = r;
            else
                for (h = r; h !== null; ) {
                    if (h === e) {
                        h = null;
                        break
                    }
                    if (r = h.sibling,
                    r !== null) {
                        r.return = h.return,
                        h = r;
                        break
                    }
                    h = h.return
                }
            r = h
        }
    }
    function xa(e, t, n, a) {
        e = null;
        for (var r = t, o = !1; r !== null; ) {
            if (!o) {
                if ((r.flags & 524288) !== 0)
                    o = !0;
                else if ((r.flags & 262144) !== 0)
                    break
            }
            if (r.tag === 10) {
                var h = r.alternate;
                if (h === null)
                    throw Error(u(387));
                if (h = h.memoizedProps,
                h !== null) {
                    var y = r.type;
                    mt(r.pendingProps.value, h.value) || (e !== null ? e.push(y) : e = [y])
                }
            } else if (r === _e.current) {
                if (h = r.alternate,
                h === null)
                    throw Error(u(387));
                h.memoizedState.memoizedState !== r.memoizedState.memoizedState && (e !== null ? e.push(Ul) : e = [Ul])
            }
            r = r.return
        }
        e !== null && Ts(t, e, n, a),
        t.flags |= 262144
    }
    function _i(e) {
        for (e = e.firstContext; e !== null; ) {
            if (!mt(e.context._currentValue, e.memoizedValue))
                return !0;
            e = e.next
        }
        return !1
    }
    function Fn(e) {
        Zn = e,
        Jt = null,
        e = e.dependencies,
        e !== null && (e.firstContext = null)
    }
    function We(e) {
        return rf(Zn, e)
    }
    function Ci(e, t) {
        return Zn === null && Fn(e),
        rf(e, t)
    }
    function rf(e, t) {
        var n = t._currentValue;
        if (t = {
            context: t,
            memoizedValue: n,
            next: null
        },
        Jt === null) {
            if (e === null)
                throw Error(u(308));
            Jt = t,
            e.dependencies = {
                lanes: 0,
                firstContext: t
            },
            e.flags |= 524288
        } else
            Jt = Jt.next = t;
        return n
    }
    var b0 = typeof AbortController < "u" ? AbortController : function() {
        var e = []
          , t = this.signal = {
            aborted: !1,
            addEventListener: function(n, a) {
                e.push(a)
            }
        };
        this.abort = function() {
            t.aborted = !0,
            e.forEach(function(n) {
                return n()
            })
        }
    }
      , S0 = i.unstable_scheduleCallback
      , E0 = i.unstable_NormalPriority
      , ke = {
        $$typeof: Y,
        Consumer: null,
        Provider: null,
        _currentValue: null,
        _currentValue2: null,
        _threadCount: 0
    };
    function Os() {
        return {
            controller: new b0,
            data: new Map,
            refCount: 0
        }
    }
    function cl(e) {
        e.refCount--,
        e.refCount === 0 && S0(E0, function() {
            e.controller.abort()
        })
    }
    var fl = null
      , Rs = 0
      , ba = 0
      , Sa = null;
    function w0(e, t) {
        if (fl === null) {
            var n = fl = [];
            Rs = 0,
            ba = Mu(),
            Sa = {
                status: "pending",
                value: void 0,
                then: function(a) {
                    n.push(a)
                }
            }
        }
        return Rs++,
        t.then(sf, sf),
        t
    }
    function sf() {
        if (--Rs === 0 && fl !== null) {
            Sa !== null && (Sa.status = "fulfilled");
            var e = fl;
            fl = null,
            ba = 0,
            Sa = null;
            for (var t = 0; t < e.length; t++)
                (0,
                e[t])()
        }
    }
    function _0(e, t) {
        var n = []
          , a = {
            status: "pending",
            value: null,
            reason: null,
            then: function(r) {
                n.push(r)
            }
        };
        return e.then(function() {
            a.status = "fulfilled",
            a.value = t;
            for (var r = 0; r < n.length; r++)
                (0,
                n[r])(t)
        }, function(r) {
            for (a.status = "rejected",
            a.reason = r,
            r = 0; r < n.length; r++)
                (0,
                n[r])(void 0)
        }),
        a
    }
    var uf = U.S;
    U.S = function(e, t) {
        Qd = ft(),
        typeof t == "object" && t !== null && typeof t.then == "function" && w0(e, t),
        uf !== null && uf(e, t)
    }
    ;
    var Kn = A(null);
    function js() {
        var e = Kn.current;
        return e !== null ? e : je.pooledCache
    }
    function Ai(e, t) {
        t === null ? Z(Kn, Kn.current) : Z(Kn, t.pool)
    }
    function of() {
        var e = js();
        return e === null ? null : {
            parent: ke._currentValue,
            pool: e
        }
    }
    var Ea = Error(u(460))
      , Ds = Error(u(474))
      , Ni = Error(u(542))
      , Ti = {
        then: function() {}
    };
    function cf(e) {
        return e = e.status,
        e === "fulfilled" || e === "rejected"
    }
    function ff(e, t, n) {
        switch (n = e[n],
        n === void 0 ? e.push(t) : n !== t && (t.then(Qt, Qt),
        t = n),
        t.status) {
        case "fulfilled":
            return t.value;
        case "rejected":
            throw e = t.reason,
            hf(e),
            e;
        default:
            if (typeof t.status == "string")
                t.then(Qt, Qt);
            else {
                if (e = je,
                e !== null && 100 < e.shellSuspendCounter)
                    throw Error(u(482));
                e = t,
                e.status = "pending",
                e.then(function(a) {
                    if (t.status === "pending") {
                        var r = t;
                        r.status = "fulfilled",
                        r.value = a
                    }
                }, function(a) {
                    if (t.status === "pending") {
                        var r = t;
                        r.status = "rejected",
                        r.reason = a
                    }
                })
            }
            switch (t.status) {
            case "fulfilled":
                return t.value;
            case "rejected":
                throw e = t.reason,
                hf(e),
                e
            }
            throw $n = t,
            Ea
        }
    }
    function Jn(e) {
        try {
            var t = e._init;
            return t(e._payload)
        } catch (n) {
            throw n !== null && typeof n == "object" && typeof n.then == "function" ? ($n = n,
            Ea) : n
        }
    }
    var $n = null;
    function df() {
        if ($n === null)
            throw Error(u(459));
        var e = $n;
        return $n = null,
        e
    }
    function hf(e) {
        if (e === Ea || e === Ni)
            throw Error(u(483))
    }
    var wa = null
      , dl = 0;
    function Oi(e) {
        var t = dl;
        return dl += 1,
        wa === null && (wa = []),
        ff(wa, e, t)
    }
    function hl(e, t) {
        t = t.props.ref,
        e.ref = t !== void 0 ? t : null
    }
    function Ri(e, t) {
        throw t.$$typeof === E ? Error(u(525)) : (e = Object.prototype.toString.call(t),
        Error(u(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)))
    }
    function mf(e) {
        function t(O, N) {
            if (e) {
                var R = O.deletions;
                R === null ? (O.deletions = [N],
                O.flags |= 16) : R.push(N)
            }
        }
        function n(O, N) {
            if (!e)
                return null;
            for (; N !== null; )
                t(O, N),
                N = N.sibling;
            return null
        }
        function a(O) {
            for (var N = new Map; O !== null; )
                O.key !== null ? N.set(O.key, O) : N.set(O.index, O),
                O = O.sibling;
            return N
        }
        function r(O, N) {
            return O = Ft(O, N),
            O.index = 0,
            O.sibling = null,
            O
        }
        function o(O, N, R) {
            return O.index = R,
            e ? (R = O.alternate,
            R !== null ? (R = R.index,
            R < N ? (O.flags |= 67108866,
            N) : R) : (O.flags |= 67108866,
            N)) : (O.flags |= 1048576,
            N)
        }
        function h(O) {
            return e && O.alternate === null && (O.flags |= 67108866),
            O
        }
        function y(O, N, R, q) {
            return N === null || N.tag !== 6 ? (N = bs(R, O.mode, q),
            N.return = O,
            N) : (N = r(N, R),
            N.return = O,
            N)
        }
        function C(O, N, R, q) {
            var ee = R.type;
            return ee === T ? H(O, N, R.props.children, q, R.key) : N !== null && (N.elementType === ee || typeof ee == "object" && ee !== null && ee.$$typeof === ye && Jn(ee) === N.type) ? (N = r(N, R.props),
            hl(N, R),
            N.return = O,
            N) : (N = Ei(R.type, R.key, R.props, null, O.mode, q),
            hl(N, R),
            N.return = O,
            N)
        }
        function j(O, N, R, q) {
            return N === null || N.tag !== 4 || N.stateNode.containerInfo !== R.containerInfo || N.stateNode.implementation !== R.implementation ? (N = Ss(R, O.mode, q),
            N.return = O,
            N) : (N = r(N, R.children || []),
            N.return = O,
            N)
        }
        function H(O, N, R, q, ee) {
            return N === null || N.tag !== 7 ? (N = Xn(R, O.mode, q, ee),
            N.return = O,
            N) : (N = r(N, R),
            N.return = O,
            N)
        }
        function G(O, N, R) {
            if (typeof N == "string" && N !== "" || typeof N == "number" || typeof N == "bigint")
                return N = bs("" + N, O.mode, R),
                N.return = O,
                N;
            if (typeof N == "object" && N !== null) {
                switch (N.$$typeof) {
                case S:
                    return R = Ei(N.type, N.key, N.props, null, O.mode, R),
                    hl(R, N),
                    R.return = O,
                    R;
                case w:
                    return N = Ss(N, O.mode, R),
                    N.return = O,
                    N;
                case ye:
                    return N = Jn(N),
                    G(O, N, R)
                }
                if (fe(N) || F(N))
                    return N = Xn(N, O.mode, R, null),
                    N.return = O,
                    N;
                if (typeof N.then == "function")
                    return G(O, Oi(N), R);
                if (N.$$typeof === Y)
                    return G(O, Ci(O, N), R);
                Ri(O, N)
            }
            return null
        }
        function D(O, N, R, q) {
            var ee = N !== null ? N.key : null;
            if (typeof R == "string" && R !== "" || typeof R == "number" || typeof R == "bigint")
                return ee !== null ? null : y(O, N, "" + R, q);
            if (typeof R == "object" && R !== null) {
                switch (R.$$typeof) {
                case S:
                    return R.key === ee ? C(O, N, R, q) : null;
                case w:
                    return R.key === ee ? j(O, N, R, q) : null;
                case ye:
                    return R = Jn(R),
                    D(O, N, R, q)
                }
                if (fe(R) || F(R))
                    return ee !== null ? null : H(O, N, R, q, null);
                if (typeof R.then == "function")
                    return D(O, N, Oi(R), q);
                if (R.$$typeof === Y)
                    return D(O, N, Ci(O, R), q);
                Ri(O, R)
            }
            return null
        }
        function L(O, N, R, q, ee) {
            if (typeof q == "string" && q !== "" || typeof q == "number" || typeof q == "bigint")
                return O = O.get(R) || null,
                y(N, O, "" + q, ee);
            if (typeof q == "object" && q !== null) {
                switch (q.$$typeof) {
                case S:
                    return O = O.get(q.key === null ? R : q.key) || null,
                    C(N, O, q, ee);
                case w:
                    return O = O.get(q.key === null ? R : q.key) || null,
                    j(N, O, q, ee);
                case ye:
                    return q = Jn(q),
                    L(O, N, R, q, ee)
                }
                if (fe(q) || F(q))
                    return O = O.get(R) || null,
                    H(N, O, q, ee, null);
                if (typeof q.then == "function")
                    return L(O, N, R, Oi(q), ee);
                if (q.$$typeof === Y)
                    return L(O, N, R, Ci(N, q), ee);
                Ri(N, q)
            }
            return null
        }
        function $(O, N, R, q) {
            for (var ee = null, be = null, P = N, ce = N = 0, pe = null; P !== null && ce < R.length; ce++) {
                P.index > ce ? (pe = P,
                P = null) : pe = P.sibling;
                var Se = D(O, P, R[ce], q);
                if (Se === null) {
                    P === null && (P = pe);
                    break
                }
                e && P && Se.alternate === null && t(O, P),
                N = o(Se, N, ce),
                be === null ? ee = Se : be.sibling = Se,
                be = Se,
                P = pe
            }
            if (ce === R.length)
                return n(O, P),
                ve && Kt(O, ce),
                ee;
            if (P === null) {
                for (; ce < R.length; ce++)
                    P = G(O, R[ce], q),
                    P !== null && (N = o(P, N, ce),
                    be === null ? ee = P : be.sibling = P,
                    be = P);
                return ve && Kt(O, ce),
                ee
            }
            for (P = a(P); ce < R.length; ce++)
                pe = L(P, O, ce, R[ce], q),
                pe !== null && (e && pe.alternate !== null && P.delete(pe.key === null ? ce : pe.key),
                N = o(pe, N, ce),
                be === null ? ee = pe : be.sibling = pe,
                be = pe);
            return e && P.forEach(function(Un) {
                return t(O, Un)
            }),
            ve && Kt(O, ce),
            ee
        }
        function ae(O, N, R, q) {
            if (R == null)
                throw Error(u(151));
            for (var ee = null, be = null, P = N, ce = N = 0, pe = null, Se = R.next(); P !== null && !Se.done; ce++,
            Se = R.next()) {
                P.index > ce ? (pe = P,
                P = null) : pe = P.sibling;
                var Un = D(O, P, Se.value, q);
                if (Un === null) {
                    P === null && (P = pe);
                    break
                }
                e && P && Un.alternate === null && t(O, P),
                N = o(Un, N, ce),
                be === null ? ee = Un : be.sibling = Un,
                be = Un,
                P = pe
            }
            if (Se.done)
                return n(O, P),
                ve && Kt(O, ce),
                ee;
            if (P === null) {
                for (; !Se.done; ce++,
                Se = R.next())
                    Se = G(O, Se.value, q),
                    Se !== null && (N = o(Se, N, ce),
                    be === null ? ee = Se : be.sibling = Se,
                    be = Se);
                return ve && Kt(O, ce),
                ee
            }
            for (P = a(P); !Se.done; ce++,
            Se = R.next())
                Se = L(P, O, ce, Se.value, q),
                Se !== null && (e && Se.alternate !== null && P.delete(Se.key === null ? ce : Se.key),
                N = o(Se, N, ce),
                be === null ? ee = Se : be.sibling = Se,
                be = Se);
            return e && P.forEach(function(Ly) {
                return t(O, Ly)
            }),
            ve && Kt(O, ce),
            ee
        }
        function Re(O, N, R, q) {
            if (typeof R == "object" && R !== null && R.type === T && R.key === null && (R = R.props.children),
            typeof R == "object" && R !== null) {
                switch (R.$$typeof) {
                case S:
                    e: {
                        for (var ee = R.key; N !== null; ) {
                            if (N.key === ee) {
                                if (ee = R.type,
                                ee === T) {
                                    if (N.tag === 7) {
                                        n(O, N.sibling),
                                        q = r(N, R.props.children),
                                        q.return = O,
                                        O = q;
                                        break e
                                    }
                                } else if (N.elementType === ee || typeof ee == "object" && ee !== null && ee.$$typeof === ye && Jn(ee) === N.type) {
                                    n(O, N.sibling),
                                    q = r(N, R.props),
                                    hl(q, R),
                                    q.return = O,
                                    O = q;
                                    break e
                                }
                                n(O, N);
                                break
                            } else
                                t(O, N);
                            N = N.sibling
                        }
                        R.type === T ? (q = Xn(R.props.children, O.mode, q, R.key),
                        q.return = O,
                        O = q) : (q = Ei(R.type, R.key, R.props, null, O.mode, q),
                        hl(q, R),
                        q.return = O,
                        O = q)
                    }
                    return h(O);
                case w:
                    e: {
                        for (ee = R.key; N !== null; ) {
                            if (N.key === ee)
                                if (N.tag === 4 && N.stateNode.containerInfo === R.containerInfo && N.stateNode.implementation === R.implementation) {
                                    n(O, N.sibling),
                                    q = r(N, R.children || []),
                                    q.return = O,
                                    O = q;
                                    break e
                                } else {
                                    n(O, N);
                                    break
                                }
                            else
                                t(O, N);
                            N = N.sibling
                        }
                        q = Ss(R, O.mode, q),
                        q.return = O,
                        O = q
                    }
                    return h(O);
                case ye:
                    return R = Jn(R),
                    Re(O, N, R, q)
                }
                if (fe(R))
                    return $(O, N, R, q);
                if (F(R)) {
                    if (ee = F(R),
                    typeof ee != "function")
                        throw Error(u(150));
                    return R = ee.call(R),
                    ae(O, N, R, q)
                }
                if (typeof R.then == "function")
                    return Re(O, N, Oi(R), q);
                if (R.$$typeof === Y)
                    return Re(O, N, Ci(O, R), q);
                Ri(O, R)
            }
            return typeof R == "string" && R !== "" || typeof R == "number" || typeof R == "bigint" ? (R = "" + R,
            N !== null && N.tag === 6 ? (n(O, N.sibling),
            q = r(N, R),
            q.return = O,
            O = q) : (n(O, N),
            q = bs(R, O.mode, q),
            q.return = O,
            O = q),
            h(O)) : n(O, N)
        }
        return function(O, N, R, q) {
            try {
                dl = 0;
                var ee = Re(O, N, R, q);
                return wa = null,
                ee
            } catch (P) {
                if (P === Ea || P === Ni)
                    throw P;
                var be = gt(29, P, null, O.mode);
                return be.lanes = q,
                be.return = O,
                be
            }
        }
    }
    var Wn = mf(!0)
      , gf = mf(!1)
      , xn = !1;
    function Ms(e) {
        e.updateQueue = {
            baseState: e.memoizedState,
            firstBaseUpdate: null,
            lastBaseUpdate: null,
            shared: {
                pending: null,
                lanes: 0,
                hiddenCallbacks: null
            },
            callbacks: null
        }
    }
    function zs(e, t) {
        e = e.updateQueue,
        t.updateQueue === e && (t.updateQueue = {
            baseState: e.baseState,
            firstBaseUpdate: e.firstBaseUpdate,
            lastBaseUpdate: e.lastBaseUpdate,
            shared: e.shared,
            callbacks: null
        })
    }
    function bn(e) {
        return {
            lane: e,
            tag: 0,
            payload: null,
            callback: null,
            next: null
        }
    }
    function Sn(e, t, n) {
        var a = e.updateQueue;
        if (a === null)
            return null;
        if (a = a.shared,
        (Ee & 2) !== 0) {
            var r = a.pending;
            return r === null ? t.next = t : (t.next = r.next,
            r.next = t),
            a.pending = t,
            t = Si(e),
            Wc(e, null, n),
            t
        }
        return bi(e, a, t, n),
        Si(e)
    }
    function ml(e, t, n) {
        if (t = t.updateQueue,
        t !== null && (t = t.shared,
        (n & 4194048) !== 0)) {
            var a = t.lanes;
            a &= e.pendingLanes,
            n |= a,
            t.lanes = n,
            ic(e, n)
        }
    }
    function Ls(e, t) {
        var n = e.updateQueue
          , a = e.alternate;
        if (a !== null && (a = a.updateQueue,
        n === a)) {
            var r = null
              , o = null;
            if (n = n.firstBaseUpdate,
            n !== null) {
                do {
                    var h = {
                        lane: n.lane,
                        tag: n.tag,
                        payload: n.payload,
                        callback: null,
                        next: null
                    };
                    o === null ? r = o = h : o = o.next = h,
                    n = n.next
                } while (n !== null);
                o === null ? r = o = t : o = o.next = t
            } else
                r = o = t;
            n = {
                baseState: a.baseState,
                firstBaseUpdate: r,
                lastBaseUpdate: o,
                shared: a.shared,
                callbacks: a.callbacks
            },
            e.updateQueue = n;
            return
        }
        e = n.lastBaseUpdate,
        e === null ? n.firstBaseUpdate = t : e.next = t,
        n.lastBaseUpdate = t
    }
    var Us = !1;
    function gl() {
        if (Us) {
            var e = Sa;
            if (e !== null)
                throw e
        }
    }
    function pl(e, t, n, a) {
        Us = !1;
        var r = e.updateQueue;
        xn = !1;
        var o = r.firstBaseUpdate
          , h = r.lastBaseUpdate
          , y = r.shared.pending;
        if (y !== null) {
            r.shared.pending = null;
            var C = y
              , j = C.next;
            C.next = null,
            h === null ? o = j : h.next = j,
            h = C;
            var H = e.alternate;
            H !== null && (H = H.updateQueue,
            y = H.lastBaseUpdate,
            y !== h && (y === null ? H.firstBaseUpdate = j : y.next = j,
            H.lastBaseUpdate = C))
        }
        if (o !== null) {
            var G = r.baseState;
            h = 0,
            H = j = C = null,
            y = o;
            do {
                var D = y.lane & -536870913
                  , L = D !== y.lane;
                if (L ? (ge & D) === D : (a & D) === D) {
                    D !== 0 && D === ba && (Us = !0),
                    H !== null && (H = H.next = {
                        lane: 0,
                        tag: y.tag,
                        payload: y.payload,
                        callback: null,
                        next: null
                    });
                    e: {
                        var $ = e
                          , ae = y;
                        D = t;
                        var Re = n;
                        switch (ae.tag) {
                        case 1:
                            if ($ = ae.payload,
                            typeof $ == "function") {
                                G = $.call(Re, G, D);
                                break e
                            }
                            G = $;
                            break e;
                        case 3:
                            $.flags = $.flags & -65537 | 128;
                        case 0:
                            if ($ = ae.payload,
                            D = typeof $ == "function" ? $.call(Re, G, D) : $,
                            D == null)
                                break e;
                            G = v({}, G, D);
                            break e;
                        case 2:
                            xn = !0
                        }
                    }
                    D = y.callback,
                    D !== null && (e.flags |= 64,
                    L && (e.flags |= 8192),
                    L = r.callbacks,
                    L === null ? r.callbacks = [D] : L.push(D))
                } else
                    L = {
                        lane: D,
                        tag: y.tag,
                        payload: y.payload,
                        callback: y.callback,
                        next: null
                    },
                    H === null ? (j = H = L,
                    C = G) : H = H.next = L,
                    h |= D;
                if (y = y.next,
                y === null) {
                    if (y = r.shared.pending,
                    y === null)
                        break;
                    L = y,
                    y = L.next,
                    L.next = null,
                    r.lastBaseUpdate = L,
                    r.shared.pending = null
                }
            } while (!0);
            H === null && (C = G),
            r.baseState = C,
            r.firstBaseUpdate = j,
            r.lastBaseUpdate = H,
            o === null && (r.shared.lanes = 0),
            An |= h,
            e.lanes = h,
            e.memoizedState = G
        }
    }
    function pf(e, t) {
        if (typeof e != "function")
            throw Error(u(191, e));
        e.call(t)
    }
    function yf(e, t) {
        var n = e.callbacks;
        if (n !== null)
            for (e.callbacks = null,
            e = 0; e < n.length; e++)
                pf(n[e], t)
    }
    var _a = A(null)
      , ji = A(0);
    function vf(e, t) {
        e = rn,
        Z(ji, e),
        Z(_a, t),
        rn = e | t.baseLanes
    }
    function Hs() {
        Z(ji, rn),
        Z(_a, _a.current)
    }
    function Bs() {
        rn = ji.current,
        B(_a),
        B(ji)
    }
    var pt = A(null)
      , Tt = null;
    function En(e) {
        var t = e.alternate;
        Z(Be, Be.current & 1),
        Z(pt, e),
        Tt === null && (t === null || _a.current !== null || t.memoizedState !== null) && (Tt = e)
    }
    function qs(e) {
        Z(Be, Be.current),
        Z(pt, e),
        Tt === null && (Tt = e)
    }
    function xf(e) {
        e.tag === 22 ? (Z(Be, Be.current),
        Z(pt, e),
        Tt === null && (Tt = e)) : wn()
    }
    function wn() {
        Z(Be, Be.current),
        Z(pt, pt.current)
    }
    function yt(e) {
        B(pt),
        Tt === e && (Tt = null),
        B(Be)
    }
    var Be = A(0);
    function Di(e) {
        for (var t = e; t !== null; ) {
            if (t.tag === 13) {
                var n = t.memoizedState;
                if (n !== null && (n = n.dehydrated,
                n === null || Qu(n) || Zu(n)))
                    return t
            } else if (t.tag === 19 && (t.memoizedProps.revealOrder === "forwards" || t.memoizedProps.revealOrder === "backwards" || t.memoizedProps.revealOrder === "unstable_legacy-backwards" || t.memoizedProps.revealOrder === "together")) {
                if ((t.flags & 128) !== 0)
                    return t
            } else if (t.child !== null) {
                t.child.return = t,
                t = t.child;
                continue
            }
            if (t === e)
                break;
            for (; t.sibling === null; ) {
                if (t.return === null || t.return === e)
                    return null;
                t = t.return
            }
            t.sibling.return = t.return,
            t = t.sibling
        }
        return null
    }
    var Wt = 0
      , se = null
      , Te = null
      , Ge = null
      , Mi = !1
      , Ca = !1
      , In = !1
      , zi = 0
      , yl = 0
      , Aa = null
      , C0 = 0;
    function Le() {
        throw Error(u(321))
    }
    function ks(e, t) {
        if (t === null)
            return !1;
        for (var n = 0; n < t.length && n < e.length; n++)
            if (!mt(e[n], t[n]))
                return !1;
        return !0
    }
    function Gs(e, t, n, a, r, o) {
        return Wt = o,
        se = t,
        t.memoizedState = null,
        t.updateQueue = null,
        t.lanes = 0,
        U.H = e === null || e.memoizedState === null ? nd : nu,
        In = !1,
        o = n(a, r),
        In = !1,
        Ca && (o = Sf(t, n, a, r)),
        bf(e),
        o
    }
    function bf(e) {
        U.H = bl;
        var t = Te !== null && Te.next !== null;
        if (Wt = 0,
        Ge = Te = se = null,
        Mi = !1,
        yl = 0,
        Aa = null,
        t)
            throw Error(u(300));
        e === null || Ye || (e = e.dependencies,
        e !== null && _i(e) && (Ye = !0))
    }
    function Sf(e, t, n, a) {
        se = e;
        var r = 0;
        do {
            if (Ca && (Aa = null),
            yl = 0,
            Ca = !1,
            25 <= r)
                throw Error(u(301));
            if (r += 1,
            Ge = Te = null,
            e.updateQueue != null) {
                var o = e.updateQueue;
                o.lastEffect = null,
                o.events = null,
                o.stores = null,
                o.memoCache != null && (o.memoCache.index = 0)
            }
            U.H = ad,
            o = t(n, a)
        } while (Ca);
        return o
    }
    function A0() {
        var e = U.H
          , t = e.useState()[0];
        return t = typeof t.then == "function" ? vl(t) : t,
        e = e.useState()[0],
        (Te !== null ? Te.memoizedState : null) !== e && (se.flags |= 1024),
        t
    }
    function Ys() {
        var e = zi !== 0;
        return zi = 0,
        e
    }
    function Vs(e, t, n) {
        t.updateQueue = e.updateQueue,
        t.flags &= -2053,
        e.lanes &= ~n
    }
    function Xs(e) {
        if (Mi) {
            for (e = e.memoizedState; e !== null; ) {
                var t = e.queue;
                t !== null && (t.pending = null),
                e = e.next
            }
            Mi = !1
        }
        Wt = 0,
        Ge = Te = se = null,
        Ca = !1,
        yl = zi = 0,
        Aa = null
    }
    function at() {
        var e = {
            memoizedState: null,
            baseState: null,
            baseQueue: null,
            queue: null,
            next: null
        };
        return Ge === null ? se.memoizedState = Ge = e : Ge = Ge.next = e,
        Ge
    }
    function qe() {
        if (Te === null) {
            var e = se.alternate;
            e = e !== null ? e.memoizedState : null
        } else
            e = Te.next;
        var t = Ge === null ? se.memoizedState : Ge.next;
        if (t !== null)
            Ge = t,
            Te = e;
        else {
            if (e === null)
                throw se.alternate === null ? Error(u(467)) : Error(u(310));
            Te = e,
            e = {
                memoizedState: Te.memoizedState,
                baseState: Te.baseState,
                baseQueue: Te.baseQueue,
                queue: Te.queue,
                next: null
            },
            Ge === null ? se.memoizedState = Ge = e : Ge = Ge.next = e
        }
        return Ge
    }
    function Li() {
        return {
            lastEffect: null,
            events: null,
            stores: null,
            memoCache: null
        }
    }
    function vl(e) {
        var t = yl;
        return yl += 1,
        Aa === null && (Aa = []),
        e = ff(Aa, e, t),
        t = se,
        (Ge === null ? t.memoizedState : Ge.next) === null && (t = t.alternate,
        U.H = t === null || t.memoizedState === null ? nd : nu),
        e
    }
    function Ui(e) {
        if (e !== null && typeof e == "object") {
            if (typeof e.then == "function")
                return vl(e);
            if (e.$$typeof === Y)
                return We(e)
        }
        throw Error(u(438, String(e)))
    }
    function Qs(e) {
        var t = null
          , n = se.updateQueue;
        if (n !== null && (t = n.memoCache),
        t == null) {
            var a = se.alternate;
            a !== null && (a = a.updateQueue,
            a !== null && (a = a.memoCache,
            a != null && (t = {
                data: a.data.map(function(r) {
                    return r.slice()
                }),
                index: 0
            })))
        }
        if (t == null && (t = {
            data: [],
            index: 0
        }),
        n === null && (n = Li(),
        se.updateQueue = n),
        n.memoCache = t,
        n = t.data[t.index],
        n === void 0)
            for (n = t.data[t.index] = Array(e),
            a = 0; a < e; a++)
                n[a] = V;
        return t.index++,
        n
    }
    function It(e, t) {
        return typeof t == "function" ? t(e) : t
    }
    function Hi(e) {
        var t = qe();
        return Zs(t, Te, e)
    }
    function Zs(e, t, n) {
        var a = e.queue;
        if (a === null)
            throw Error(u(311));
        a.lastRenderedReducer = n;
        var r = e.baseQueue
          , o = a.pending;
        if (o !== null) {
            if (r !== null) {
                var h = r.next;
                r.next = o.next,
                o.next = h
            }
            t.baseQueue = r = o,
            a.pending = null
        }
        if (o = e.baseState,
        r === null)
            e.memoizedState = o;
        else {
            t = r.next;
            var y = h = null
              , C = null
              , j = t
              , H = !1;
            do {
                var G = j.lane & -536870913;
                if (G !== j.lane ? (ge & G) === G : (Wt & G) === G) {
                    var D = j.revertLane;
                    if (D === 0)
                        C !== null && (C = C.next = {
                            lane: 0,
                            revertLane: 0,
                            gesture: null,
                            action: j.action,
                            hasEagerState: j.hasEagerState,
                            eagerState: j.eagerState,
                            next: null
                        }),
                        G === ba && (H = !0);
                    else if ((Wt & D) === D) {
                        j = j.next,
                        D === ba && (H = !0);
                        continue
                    } else
                        G = {
                            lane: 0,
                            revertLane: j.revertLane,
                            gesture: null,
                            action: j.action,
                            hasEagerState: j.hasEagerState,
                            eagerState: j.eagerState,
                            next: null
                        },
                        C === null ? (y = C = G,
                        h = o) : C = C.next = G,
                        se.lanes |= D,
                        An |= D;
                    G = j.action,
                    In && n(o, G),
                    o = j.hasEagerState ? j.eagerState : n(o, G)
                } else
                    D = {
                        lane: G,
                        revertLane: j.revertLane,
                        gesture: j.gesture,
                        action: j.action,
                        hasEagerState: j.hasEagerState,
                        eagerState: j.eagerState,
                        next: null
                    },
                    C === null ? (y = C = D,
                    h = o) : C = C.next = D,
                    se.lanes |= G,
                    An |= G;
                j = j.next
            } while (j !== null && j !== t);
            if (C === null ? h = o : C.next = y,
            !mt(o, e.memoizedState) && (Ye = !0,
            H && (n = Sa,
            n !== null)))
                throw n;
            e.memoizedState = o,
            e.baseState = h,
            e.baseQueue = C,
            a.lastRenderedState = o
        }
        return r === null && (a.lanes = 0),
        [e.memoizedState, a.dispatch]
    }
    function Fs(e) {
        var t = qe()
          , n = t.queue;
        if (n === null)
            throw Error(u(311));
        n.lastRenderedReducer = e;
        var a = n.dispatch
          , r = n.pending
          , o = t.memoizedState;
        if (r !== null) {
            n.pending = null;
            var h = r = r.next;
            do
                o = e(o, h.action),
                h = h.next;
            while (h !== r);
            mt(o, t.memoizedState) || (Ye = !0),
            t.memoizedState = o,
            t.baseQueue === null && (t.baseState = o),
            n.lastRenderedState = o
        }
        return [o, a]
    }
    function Ef(e, t, n) {
        var a = se
          , r = qe()
          , o = ve;
        if (o) {
            if (n === void 0)
                throw Error(u(407));
            n = n()
        } else
            n = t();
        var h = !mt((Te || r).memoizedState, n);
        if (h && (r.memoizedState = n,
        Ye = !0),
        r = r.queue,
        $s(Cf.bind(null, a, r, e), [e]),
        r.getSnapshot !== t || h || Ge !== null && Ge.memoizedState.tag & 1) {
            if (a.flags |= 2048,
            Na(9, {
                destroy: void 0
            }, _f.bind(null, a, r, n, t), null),
            je === null)
                throw Error(u(349));
            o || (Wt & 127) !== 0 || wf(a, t, n)
        }
        return n
    }
    function wf(e, t, n) {
        e.flags |= 16384,
        e = {
            getSnapshot: t,
            value: n
        },
        t = se.updateQueue,
        t === null ? (t = Li(),
        se.updateQueue = t,
        t.stores = [e]) : (n = t.stores,
        n === null ? t.stores = [e] : n.push(e))
    }
    function _f(e, t, n, a) {
        t.value = n,
        t.getSnapshot = a,
        Af(t) && Nf(e)
    }
    function Cf(e, t, n) {
        return n(function() {
            Af(t) && Nf(e)
        })
    }
    function Af(e) {
        var t = e.getSnapshot;
        e = e.value;
        try {
            var n = t();
            return !mt(e, n)
        } catch {
            return !0
        }
    }
    function Nf(e) {
        var t = Vn(e, 2);
        t !== null && ct(t, e, 2)
    }
    function Ks(e) {
        var t = at();
        if (typeof e == "function") {
            var n = e;
            if (e = n(),
            In) {
                dn(!0);
                try {
                    n()
                } finally {
                    dn(!1)
                }
            }
        }
        return t.memoizedState = t.baseState = e,
        t.queue = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: It,
            lastRenderedState: e
        },
        t
    }
    function Tf(e, t, n, a) {
        return e.baseState = n,
        Zs(e, Te, typeof a == "function" ? a : It)
    }
    function N0(e, t, n, a, r) {
        if (ki(e))
            throw Error(u(485));
        if (e = t.action,
        e !== null) {
            var o = {
                payload: r,
                action: e,
                next: null,
                isTransition: !0,
                status: "pending",
                value: null,
                reason: null,
                listeners: [],
                then: function(h) {
                    o.listeners.push(h)
                }
            };
            U.T !== null ? n(!0) : o.isTransition = !1,
            a(o),
            n = t.pending,
            n === null ? (o.next = t.pending = o,
            Of(t, o)) : (o.next = n.next,
            t.pending = n.next = o)
        }
    }
    function Of(e, t) {
        var n = t.action
          , a = t.payload
          , r = e.state;
        if (t.isTransition) {
            var o = U.T
              , h = {};
            U.T = h;
            try {
                var y = n(r, a)
                  , C = U.S;
                C !== null && C(h, y),
                Rf(e, t, y)
            } catch (j) {
                Js(e, t, j)
            } finally {
                o !== null && h.types !== null && (o.types = h.types),
                U.T = o
            }
        } else
            try {
                o = n(r, a),
                Rf(e, t, o)
            } catch (j) {
                Js(e, t, j)
            }
    }
    function Rf(e, t, n) {
        n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(function(a) {
            jf(e, t, a)
        }, function(a) {
            return Js(e, t, a)
        }) : jf(e, t, n)
    }
    function jf(e, t, n) {
        t.status = "fulfilled",
        t.value = n,
        Df(t),
        e.state = n,
        t = e.pending,
        t !== null && (n = t.next,
        n === t ? e.pending = null : (n = n.next,
        t.next = n,
        Of(e, n)))
    }
    function Js(e, t, n) {
        var a = e.pending;
        if (e.pending = null,
        a !== null) {
            a = a.next;
            do
                t.status = "rejected",
                t.reason = n,
                Df(t),
                t = t.next;
            while (t !== a)
        }
        e.action = null
    }
    function Df(e) {
        e = e.listeners;
        for (var t = 0; t < e.length; t++)
            (0,
            e[t])()
    }
    function Mf(e, t) {
        return t
    }
    function zf(e, t) {
        if (ve) {
            var n = je.formState;
            if (n !== null) {
                e: {
                    var a = se;
                    if (ve) {
                        if (De) {
                            t: {
                                for (var r = De, o = Nt; r.nodeType !== 8; ) {
                                    if (!o) {
                                        r = null;
                                        break t
                                    }
                                    if (r = Ot(r.nextSibling),
                                    r === null) {
                                        r = null;
                                        break t
                                    }
                                }
                                o = r.data,
                                r = o === "F!" || o === "F" ? r : null
                            }
                            if (r) {
                                De = Ot(r.nextSibling),
                                a = r.data === "F!";
                                break e
                            }
                        }
                        yn(a)
                    }
                    a = !1
                }
                a && (t = n[0])
            }
        }
        return n = at(),
        n.memoizedState = n.baseState = t,
        a = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: Mf,
            lastRenderedState: t
        },
        n.queue = a,
        n = Pf.bind(null, se, a),
        a.dispatch = n,
        a = Ks(!1),
        o = tu.bind(null, se, !1, a.queue),
        a = at(),
        r = {
            state: t,
            dispatch: null,
            action: e,
            pending: null
        },
        a.queue = r,
        n = N0.bind(null, se, r, o, n),
        r.dispatch = n,
        a.memoizedState = e,
        [t, n, !1]
    }
    function Lf(e) {
        var t = qe();
        return Uf(t, Te, e)
    }
    function Uf(e, t, n) {
        if (t = Zs(e, t, Mf)[0],
        e = Hi(It)[0],
        typeof t == "object" && t !== null && typeof t.then == "function")
            try {
                var a = vl(t)
            } catch (h) {
                throw h === Ea ? Ni : h
            }
        else
            a = t;
        t = qe();
        var r = t.queue
          , o = r.dispatch;
        return n !== t.memoizedState && (se.flags |= 2048,
        Na(9, {
            destroy: void 0
        }, T0.bind(null, r, n), null)),
        [a, o, e]
    }
    function T0(e, t) {
        e.action = t
    }
    function Hf(e) {
        var t = qe()
          , n = Te;
        if (n !== null)
            return Uf(t, n, e);
        qe(),
        t = t.memoizedState,
        n = qe();
        var a = n.queue.dispatch;
        return n.memoizedState = e,
        [t, a, !1]
    }
    function Na(e, t, n, a) {
        return e = {
            tag: e,
            create: n,
            deps: a,
            inst: t,
            next: null
        },
        t = se.updateQueue,
        t === null && (t = Li(),
        se.updateQueue = t),
        n = t.lastEffect,
        n === null ? t.lastEffect = e.next = e : (a = n.next,
        n.next = e,
        e.next = a,
        t.lastEffect = e),
        e
    }
    function Bf() {
        return qe().memoizedState
    }
    function Bi(e, t, n, a) {
        var r = at();
        se.flags |= e,
        r.memoizedState = Na(1 | t, {
            destroy: void 0
        }, n, a === void 0 ? null : a)
    }
    function qi(e, t, n, a) {
        var r = qe();
        a = a === void 0 ? null : a;
        var o = r.memoizedState.inst;
        Te !== null && a !== null && ks(a, Te.memoizedState.deps) ? r.memoizedState = Na(t, o, n, a) : (se.flags |= e,
        r.memoizedState = Na(1 | t, o, n, a))
    }
    function qf(e, t) {
        Bi(8390656, 8, e, t)
    }
    function $s(e, t) {
        qi(2048, 8, e, t)
    }
    function O0(e) {
        se.flags |= 4;
        var t = se.updateQueue;
        if (t === null)
            t = Li(),
            se.updateQueue = t,
            t.events = [e];
        else {
            var n = t.events;
            n === null ? t.events = [e] : n.push(e)
        }
    }
    function kf(e) {
        var t = qe().memoizedState;
        return O0({
            ref: t,
            nextImpl: e
        }),
        function() {
            if ((Ee & 2) !== 0)
                throw Error(u(440));
            return t.impl.apply(void 0, arguments)
        }
    }
    function Gf(e, t) {
        return qi(4, 2, e, t)
    }
    function Yf(e, t) {
        return qi(4, 4, e, t)
    }
    function Vf(e, t) {
        if (typeof t == "function") {
            e = e();
            var n = t(e);
            return function() {
                typeof n == "function" ? n() : t(null)
            }
        }
        if (t != null)
            return e = e(),
            t.current = e,
            function() {
                t.current = null
            }
    }
    function Xf(e, t, n) {
        n = n != null ? n.concat([e]) : null,
        qi(4, 4, Vf.bind(null, t, e), n)
    }
    function Ws() {}
    function Qf(e, t) {
        var n = qe();
        t = t === void 0 ? null : t;
        var a = n.memoizedState;
        return t !== null && ks(t, a[1]) ? a[0] : (n.memoizedState = [e, t],
        e)
    }
    function Zf(e, t) {
        var n = qe();
        t = t === void 0 ? null : t;
        var a = n.memoizedState;
        if (t !== null && ks(t, a[1]))
            return a[0];
        if (a = e(),
        In) {
            dn(!0);
            try {
                e()
            } finally {
                dn(!1)
            }
        }
        return n.memoizedState = [a, t],
        a
    }
    function Is(e, t, n) {
        return n === void 0 || (Wt & 1073741824) !== 0 && (ge & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n,
        e = Fd(),
        se.lanes |= e,
        An |= e,
        n)
    }
    function Ff(e, t, n, a) {
        return mt(n, t) ? n : _a.current !== null ? (e = Is(e, n, a),
        mt(e, t) || (Ye = !0),
        e) : (Wt & 42) === 0 || (Wt & 1073741824) !== 0 && (ge & 261930) === 0 ? (Ye = !0,
        e.memoizedState = n) : (e = Fd(),
        se.lanes |= e,
        An |= e,
        t)
    }
    function Kf(e, t, n, a, r) {
        var o = X.p;
        X.p = o !== 0 && 8 > o ? o : 8;
        var h = U.T
          , y = {};
        U.T = y,
        tu(e, !1, t, n);
        try {
            var C = r()
              , j = U.S;
            if (j !== null && j(y, C),
            C !== null && typeof C == "object" && typeof C.then == "function") {
                var H = _0(C, a);
                xl(e, t, H, bt(e))
            } else
                xl(e, t, a, bt(e))
        } catch (G) {
            xl(e, t, {
                then: function() {},
                status: "rejected",
                reason: G
            }, bt())
        } finally {
            X.p = o,
            h !== null && y.types !== null && (h.types = y.types),
            U.T = h
        }
    }
    function R0() {}
    function Ps(e, t, n, a) {
        if (e.tag !== 5)
            throw Error(u(476));
        var r = Jf(e).queue;
        Kf(e, r, t, te, n === null ? R0 : function() {
            return $f(e),
            n(a)
        }
        )
    }
    function Jf(e) {
        var t = e.memoizedState;
        if (t !== null)
            return t;
        t = {
            memoizedState: te,
            baseState: te,
            baseQueue: null,
            queue: {
                pending: null,
                lanes: 0,
                dispatch: null,
                lastRenderedReducer: It,
                lastRenderedState: te
            },
            next: null
        };
        var n = {};
        return t.next = {
            memoizedState: n,
            baseState: n,
            baseQueue: null,
            queue: {
                pending: null,
                lanes: 0,
                dispatch: null,
                lastRenderedReducer: It,
                lastRenderedState: n
            },
            next: null
        },
        e.memoizedState = t,
        e = e.alternate,
        e !== null && (e.memoizedState = t),
        t
    }
    function $f(e) {
        var t = Jf(e);
        t.next === null && (t = e.alternate.memoizedState),
        xl(e, t.next.queue, {}, bt())
    }
    function eu() {
        return We(Ul)
    }
    function Wf() {
        return qe().memoizedState
    }
    function If() {
        return qe().memoizedState
    }
    function j0(e) {
        for (var t = e.return; t !== null; ) {
            switch (t.tag) {
            case 24:
            case 3:
                var n = bt();
                e = bn(n);
                var a = Sn(t, e, n);
                a !== null && (ct(a, t, n),
                ml(a, t, n)),
                t = {
                    cache: Os()
                },
                e.payload = t;
                return
            }
            t = t.return
        }
    }
    function D0(e, t, n) {
        var a = bt();
        n = {
            lane: a,
            revertLane: 0,
            gesture: null,
            action: n,
            hasEagerState: !1,
            eagerState: null,
            next: null
        },
        ki(e) ? ed(t, n) : (n = vs(e, t, n, a),
        n !== null && (ct(n, e, a),
        td(n, t, a)))
    }
    function Pf(e, t, n) {
        var a = bt();
        xl(e, t, n, a)
    }
    function xl(e, t, n, a) {
        var r = {
            lane: a,
            revertLane: 0,
            gesture: null,
            action: n,
            hasEagerState: !1,
            eagerState: null,
            next: null
        };
        if (ki(e))
            ed(t, r);
        else {
            var o = e.alternate;
            if (e.lanes === 0 && (o === null || o.lanes === 0) && (o = t.lastRenderedReducer,
            o !== null))
                try {
                    var h = t.lastRenderedState
                      , y = o(h, n);
                    if (r.hasEagerState = !0,
                    r.eagerState = y,
                    mt(y, h))
                        return bi(e, t, r, 0),
                        je === null && xi(),
                        !1
                } catch {}
            if (n = vs(e, t, r, a),
            n !== null)
                return ct(n, e, a),
                td(n, t, a),
                !0
        }
        return !1
    }
    function tu(e, t, n, a) {
        if (a = {
            lane: 2,
            revertLane: Mu(),
            gesture: null,
            action: a,
            hasEagerState: !1,
            eagerState: null,
            next: null
        },
        ki(e)) {
            if (t)
                throw Error(u(479))
        } else
            t = vs(e, n, a, 2),
            t !== null && ct(t, e, 2)
    }
    function ki(e) {
        var t = e.alternate;
        return e === se || t !== null && t === se
    }
    function ed(e, t) {
        Ca = Mi = !0;
        var n = e.pending;
        n === null ? t.next = t : (t.next = n.next,
        n.next = t),
        e.pending = t
    }
    function td(e, t, n) {
        if ((n & 4194048) !== 0) {
            var a = t.lanes;
            a &= e.pendingLanes,
            n |= a,
            t.lanes = n,
            ic(e, n)
        }
    }
    var bl = {
        readContext: We,
        use: Ui,
        useCallback: Le,
        useContext: Le,
        useEffect: Le,
        useImperativeHandle: Le,
        useLayoutEffect: Le,
        useInsertionEffect: Le,
        useMemo: Le,
        useReducer: Le,
        useRef: Le,
        useState: Le,
        useDebugValue: Le,
        useDeferredValue: Le,
        useTransition: Le,
        useSyncExternalStore: Le,
        useId: Le,
        useHostTransitionStatus: Le,
        useFormState: Le,
        useActionState: Le,
        useOptimistic: Le,
        useMemoCache: Le,
        useCacheRefresh: Le
    };
    bl.useEffectEvent = Le;
    var nd = {
        readContext: We,
        use: Ui,
        useCallback: function(e, t) {
            return at().memoizedState = [e, t === void 0 ? null : t],
            e
        },
        useContext: We,
        useEffect: qf,
        useImperativeHandle: function(e, t, n) {
            n = n != null ? n.concat([e]) : null,
            Bi(4194308, 4, Vf.bind(null, t, e), n)
        },
        useLayoutEffect: function(e, t) {
            return Bi(4194308, 4, e, t)
        },
        useInsertionEffect: function(e, t) {
            Bi(4, 2, e, t)
        },
        useMemo: function(e, t) {
            var n = at();
            t = t === void 0 ? null : t;
            var a = e();
            if (In) {
                dn(!0);
                try {
                    e()
                } finally {
                    dn(!1)
                }
            }
            return n.memoizedState = [a, t],
            a
        },
        useReducer: function(e, t, n) {
            var a = at();
            if (n !== void 0) {
                var r = n(t);
                if (In) {
                    dn(!0);
                    try {
                        n(t)
                    } finally {
                        dn(!1)
                    }
                }
            } else
                r = t;
            return a.memoizedState = a.baseState = r,
            e = {
                pending: null,
                lanes: 0,
                dispatch: null,
                lastRenderedReducer: e,
                lastRenderedState: r
            },
            a.queue = e,
            e = e.dispatch = D0.bind(null, se, e),
            [a.memoizedState, e]
        },
        useRef: function(e) {
            var t = at();
            return e = {
                current: e
            },
            t.memoizedState = e
        },
        useState: function(e) {
            e = Ks(e);
            var t = e.queue
              , n = Pf.bind(null, se, t);
            return t.dispatch = n,
            [e.memoizedState, n]
        },
        useDebugValue: Ws,
        useDeferredValue: function(e, t) {
            var n = at();
            return Is(n, e, t)
        },
        useTransition: function() {
            var e = Ks(!1);
            return e = Kf.bind(null, se, e.queue, !0, !1),
            at().memoizedState = e,
            [!1, e]
        },
        useSyncExternalStore: function(e, t, n) {
            var a = se
              , r = at();
            if (ve) {
                if (n === void 0)
                    throw Error(u(407));
                n = n()
            } else {
                if (n = t(),
                je === null)
                    throw Error(u(349));
                (ge & 127) !== 0 || wf(a, t, n)
            }
            r.memoizedState = n;
            var o = {
                value: n,
                getSnapshot: t
            };
            return r.queue = o,
            qf(Cf.bind(null, a, o, e), [e]),
            a.flags |= 2048,
            Na(9, {
                destroy: void 0
            }, _f.bind(null, a, o, n, t), null),
            n
        },
        useId: function() {
            var e = at()
              , t = je.identifierPrefix;
            if (ve) {
                var n = Ht
                  , a = Ut;
                n = (a & ~(1 << 32 - ht(a) - 1)).toString(32) + n,
                t = "_" + t + "R_" + n,
                n = zi++,
                0 < n && (t += "H" + n.toString(32)),
                t += "_"
            } else
                n = C0++,
                t = "_" + t + "r_" + n.toString(32) + "_";
            return e.memoizedState = t
        },
        useHostTransitionStatus: eu,
        useFormState: zf,
        useActionState: zf,
        useOptimistic: function(e) {
            var t = at();
            t.memoizedState = t.baseState = e;
            var n = {
                pending: null,
                lanes: 0,
                dispatch: null,
                lastRenderedReducer: null,
                lastRenderedState: null
            };
            return t.queue = n,
            t = tu.bind(null, se, !0, n),
            n.dispatch = t,
            [e, t]
        },
        useMemoCache: Qs,
        useCacheRefresh: function() {
            return at().memoizedState = j0.bind(null, se)
        },
        useEffectEvent: function(e) {
            var t = at()
              , n = {
                impl: e
            };
            return t.memoizedState = n,
            function() {
                if ((Ee & 2) !== 0)
                    throw Error(u(440));
                return n.impl.apply(void 0, arguments)
            }
        }
    }
      , nu = {
        readContext: We,
        use: Ui,
        useCallback: Qf,
        useContext: We,
        useEffect: $s,
        useImperativeHandle: Xf,
        useInsertionEffect: Gf,
        useLayoutEffect: Yf,
        useMemo: Zf,
        useReducer: Hi,
        useRef: Bf,
        useState: function() {
            return Hi(It)
        },
        useDebugValue: Ws,
        useDeferredValue: function(e, t) {
            var n = qe();
            return Ff(n, Te.memoizedState, e, t)
        },
        useTransition: function() {
            var e = Hi(It)[0]
              , t = qe().memoizedState;
            return [typeof e == "boolean" ? e : vl(e), t]
        },
        useSyncExternalStore: Ef,
        useId: Wf,
        useHostTransitionStatus: eu,
        useFormState: Lf,
        useActionState: Lf,
        useOptimistic: function(e, t) {
            var n = qe();
            return Tf(n, Te, e, t)
        },
        useMemoCache: Qs,
        useCacheRefresh: If
    };
    nu.useEffectEvent = kf;
    var ad = {
        readContext: We,
        use: Ui,
        useCallback: Qf,
        useContext: We,
        useEffect: $s,
        useImperativeHandle: Xf,
        useInsertionEffect: Gf,
        useLayoutEffect: Yf,
        useMemo: Zf,
        useReducer: Fs,
        useRef: Bf,
        useState: function() {
            return Fs(It)
        },
        useDebugValue: Ws,
        useDeferredValue: function(e, t) {
            var n = qe();
            return Te === null ? Is(n, e, t) : Ff(n, Te.memoizedState, e, t)
        },
        useTransition: function() {
            var e = Fs(It)[0]
              , t = qe().memoizedState;
            return [typeof e == "boolean" ? e : vl(e), t]
        },
        useSyncExternalStore: Ef,
        useId: Wf,
        useHostTransitionStatus: eu,
        useFormState: Hf,
        useActionState: Hf,
        useOptimistic: function(e, t) {
            var n = qe();
            return Te !== null ? Tf(n, Te, e, t) : (n.baseState = e,
            [e, n.queue.dispatch])
        },
        useMemoCache: Qs,
        useCacheRefresh: If
    };
    ad.useEffectEvent = kf;
    function au(e, t, n, a) {
        t = e.memoizedState,
        n = n(a, t),
        n = n == null ? t : v({}, t, n),
        e.memoizedState = n,
        e.lanes === 0 && (e.updateQueue.baseState = n)
    }
    var lu = {
        enqueueSetState: function(e, t, n) {
            e = e._reactInternals;
            var a = bt()
              , r = bn(a);
            r.payload = t,
            n != null && (r.callback = n),
            t = Sn(e, r, a),
            t !== null && (ct(t, e, a),
            ml(t, e, a))
        },
        enqueueReplaceState: function(e, t, n) {
            e = e._reactInternals;
            var a = bt()
              , r = bn(a);
            r.tag = 1,
            r.payload = t,
            n != null && (r.callback = n),
            t = Sn(e, r, a),
            t !== null && (ct(t, e, a),
            ml(t, e, a))
        },
        enqueueForceUpdate: function(e, t) {
            e = e._reactInternals;
            var n = bt()
              , a = bn(n);
            a.tag = 2,
            t != null && (a.callback = t),
            t = Sn(e, a, n),
            t !== null && (ct(t, e, n),
            ml(t, e, n))
        }
    };
    function ld(e, t, n, a, r, o, h) {
        return e = e.stateNode,
        typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, o, h) : t.prototype && t.prototype.isPureReactComponent ? !rl(n, a) || !rl(r, o) : !0
    }
    function id(e, t, n, a) {
        e = t.state,
        typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, a),
        typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, a),
        t.state !== e && lu.enqueueReplaceState(t, t.state, null)
    }
    function Pn(e, t) {
        var n = t;
        if ("ref"in t) {
            n = {};
            for (var a in t)
                a !== "ref" && (n[a] = t[a])
        }
        if (e = e.defaultProps) {
            n === t && (n = v({}, n));
            for (var r in e)
                n[r] === void 0 && (n[r] = e[r])
        }
        return n
    }
    function rd(e) {
        vi(e)
    }
    function sd(e) {
        console.error(e)
    }
    function ud(e) {
        vi(e)
    }
    function Gi(e, t) {
        try {
            var n = e.onUncaughtError;
            n(t.value, {
                componentStack: t.stack
            })
        } catch (a) {
            setTimeout(function() {
                throw a
            })
        }
    }
    function od(e, t, n) {
        try {
            var a = e.onCaughtError;
            a(n.value, {
                componentStack: n.stack,
                errorBoundary: t.tag === 1 ? t.stateNode : null
            })
        } catch (r) {
            setTimeout(function() {
                throw r
            })
        }
    }
    function iu(e, t, n) {
        return n = bn(n),
        n.tag = 3,
        n.payload = {
            element: null
        },
        n.callback = function() {
            Gi(e, t)
        }
        ,
        n
    }
    function cd(e) {
        return e = bn(e),
        e.tag = 3,
        e
    }
    function fd(e, t, n, a) {
        var r = n.type.getDerivedStateFromError;
        if (typeof r == "function") {
            var o = a.value;
            e.payload = function() {
                return r(o)
            }
            ,
            e.callback = function() {
                od(t, n, a)
            }
        }
        var h = n.stateNode;
        h !== null && typeof h.componentDidCatch == "function" && (e.callback = function() {
            od(t, n, a),
            typeof r != "function" && (Nn === null ? Nn = new Set([this]) : Nn.add(this));
            var y = a.stack;
            this.componentDidCatch(a.value, {
                componentStack: y !== null ? y : ""
            })
        }
        )
    }
    function M0(e, t, n, a, r) {
        if (n.flags |= 32768,
        a !== null && typeof a == "object" && typeof a.then == "function") {
            if (t = n.alternate,
            t !== null && xa(t, n, r, !0),
            n = pt.current,
            n !== null) {
                switch (n.tag) {
                case 31:
                case 13:
                    return Tt === null ? Pi() : n.alternate === null && Ue === 0 && (Ue = 3),
                    n.flags &= -257,
                    n.flags |= 65536,
                    n.lanes = r,
                    a === Ti ? n.flags |= 16384 : (t = n.updateQueue,
                    t === null ? n.updateQueue = new Set([a]) : t.add(a),
                    Ru(e, a, r)),
                    !1;
                case 22:
                    return n.flags |= 65536,
                    a === Ti ? n.flags |= 16384 : (t = n.updateQueue,
                    t === null ? (t = {
                        transitions: null,
                        markerInstances: null,
                        retryQueue: new Set([a])
                    },
                    n.updateQueue = t) : (n = t.retryQueue,
                    n === null ? t.retryQueue = new Set([a]) : n.add(a)),
                    Ru(e, a, r)),
                    !1
                }
                throw Error(u(435, n.tag))
            }
            return Ru(e, a, r),
            Pi(),
            !1
        }
        if (ve)
            return t = pt.current,
            t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256),
            t.flags |= 65536,
            t.lanes = r,
            a !== _s && (e = Error(u(422), {
                cause: a
            }),
            ol(_t(e, n)))) : (a !== _s && (t = Error(u(423), {
                cause: a
            }),
            ol(_t(t, n))),
            e = e.current.alternate,
            e.flags |= 65536,
            r &= -r,
            e.lanes |= r,
            a = _t(a, n),
            r = iu(e.stateNode, a, r),
            Ls(e, r),
            Ue !== 4 && (Ue = 2)),
            !1;
        var o = Error(u(520), {
            cause: a
        });
        if (o = _t(o, n),
        Tl === null ? Tl = [o] : Tl.push(o),
        Ue !== 4 && (Ue = 2),
        t === null)
            return !0;
        a = _t(a, n),
        n = t;
        do {
            switch (n.tag) {
            case 3:
                return n.flags |= 65536,
                e = r & -r,
                n.lanes |= e,
                e = iu(n.stateNode, a, e),
                Ls(n, e),
                !1;
            case 1:
                if (t = n.type,
                o = n.stateNode,
                (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (Nn === null || !Nn.has(o))))
                    return n.flags |= 65536,
                    r &= -r,
                    n.lanes |= r,
                    r = cd(r),
                    fd(r, e, n, a),
                    Ls(n, r),
                    !1
            }
            n = n.return
        } while (n !== null);
        return !1
    }
    var ru = Error(u(461))
      , Ye = !1;
    function Ie(e, t, n, a) {
        t.child = e === null ? gf(t, null, n, a) : Wn(t, e.child, n, a)
    }
    function dd(e, t, n, a, r) {
        n = n.render;
        var o = t.ref;
        if ("ref"in a) {
            var h = {};
            for (var y in a)
                y !== "ref" && (h[y] = a[y])
        } else
            h = a;
        return Fn(t),
        a = Gs(e, t, n, h, o, r),
        y = Ys(),
        e !== null && !Ye ? (Vs(e, t, r),
        Pt(e, t, r)) : (ve && y && Es(t),
        t.flags |= 1,
        Ie(e, t, a, r),
        t.child)
    }
    function hd(e, t, n, a, r) {
        if (e === null) {
            var o = n.type;
            return typeof o == "function" && !xs(o) && o.defaultProps === void 0 && n.compare === null ? (t.tag = 15,
            t.type = o,
            md(e, t, o, a, r)) : (e = Ei(n.type, null, a, t, t.mode, r),
            e.ref = t.ref,
            e.return = t,
            t.child = e)
        }
        if (o = e.child,
        !mu(e, r)) {
            var h = o.memoizedProps;
            if (n = n.compare,
            n = n !== null ? n : rl,
            n(h, a) && e.ref === t.ref)
                return Pt(e, t, r)
        }
        return t.flags |= 1,
        e = Ft(o, a),
        e.ref = t.ref,
        e.return = t,
        t.child = e
    }
    function md(e, t, n, a, r) {
        if (e !== null) {
            var o = e.memoizedProps;
            if (rl(o, a) && e.ref === t.ref)
                if (Ye = !1,
                t.pendingProps = a = o,
                mu(e, r))
                    (e.flags & 131072) !== 0 && (Ye = !0);
                else
                    return t.lanes = e.lanes,
                    Pt(e, t, r)
        }
        return su(e, t, n, a, r)
    }
    function gd(e, t, n, a) {
        var r = a.children
          , o = e !== null ? e.memoizedState : null;
        if (e === null && t.stateNode === null && (t.stateNode = {
            _visibility: 1,
            _pendingMarkers: null,
            _retryCache: null,
            _transitions: null
        }),
        a.mode === "hidden") {
            if ((t.flags & 128) !== 0) {
                if (o = o !== null ? o.baseLanes | n : n,
                e !== null) {
                    for (a = t.child = e.child,
                    r = 0; a !== null; )
                        r = r | a.lanes | a.childLanes,
                        a = a.sibling;
                    a = r & ~o
                } else
                    a = 0,
                    t.child = null;
                return pd(e, t, o, n, a)
            }
            if ((n & 536870912) !== 0)
                t.memoizedState = {
                    baseLanes: 0,
                    cachePool: null
                },
                e !== null && Ai(t, o !== null ? o.cachePool : null),
                o !== null ? vf(t, o) : Hs(),
                xf(t);
            else
                return a = t.lanes = 536870912,
                pd(e, t, o !== null ? o.baseLanes | n : n, n, a)
        } else
            o !== null ? (Ai(t, o.cachePool),
            vf(t, o),
            wn(),
            t.memoizedState = null) : (e !== null && Ai(t, null),
            Hs(),
            wn());
        return Ie(e, t, r, n),
        t.child
    }
    function Sl(e, t) {
        return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
            _visibility: 1,
            _pendingMarkers: null,
            _retryCache: null,
            _transitions: null
        }),
        t.sibling
    }
    function pd(e, t, n, a, r) {
        var o = js();
        return o = o === null ? null : {
            parent: ke._currentValue,
            pool: o
        },
        t.memoizedState = {
            baseLanes: n,
            cachePool: o
        },
        e !== null && Ai(t, null),
        Hs(),
        xf(t),
        e !== null && xa(e, t, a, !0),
        t.childLanes = r,
        null
    }
    function Yi(e, t) {
        return t = Xi({
            mode: t.mode,
            children: t.children
        }, e.mode),
        t.ref = e.ref,
        e.child = t,
        t.return = e,
        t
    }
    function yd(e, t, n) {
        return Wn(t, e.child, null, n),
        e = Yi(t, t.pendingProps),
        e.flags |= 2,
        yt(t),
        t.memoizedState = null,
        e
    }
    function z0(e, t, n) {
        var a = t.pendingProps
          , r = (t.flags & 128) !== 0;
        if (t.flags &= -129,
        e === null) {
            if (ve) {
                if (a.mode === "hidden")
                    return e = Yi(t, a),
                    t.lanes = 536870912,
                    Sl(null, e);
                if (qs(t),
                (e = De) ? (e = Oh(e, Nt),
                e = e !== null && e.data === "&" ? e : null,
                e !== null && (t.memoizedState = {
                    dehydrated: e,
                    treeContext: gn !== null ? {
                        id: Ut,
                        overflow: Ht
                    } : null,
                    retryLane: 536870912,
                    hydrationErrors: null
                },
                n = Pc(e),
                n.return = t,
                t.child = n,
                $e = t,
                De = null)) : e = null,
                e === null)
                    throw yn(t);
                return t.lanes = 536870912,
                null
            }
            return Yi(t, a)
        }
        var o = e.memoizedState;
        if (o !== null) {
            var h = o.dehydrated;
            if (qs(t),
            r)
                if (t.flags & 256)
                    t.flags &= -257,
                    t = yd(e, t, n);
                else if (t.memoizedState !== null)
                    t.child = e.child,
                    t.flags |= 128,
                    t = null;
                else
                    throw Error(u(558));
            else if (Ye || xa(e, t, n, !1),
            r = (n & e.childLanes) !== 0,
            Ye || r) {
                if (a = je,
                a !== null && (h = rc(a, n),
                h !== 0 && h !== o.retryLane))
                    throw o.retryLane = h,
                    Vn(e, h),
                    ct(a, e, h),
                    ru;
                Pi(),
                t = yd(e, t, n)
            } else
                e = o.treeContext,
                De = Ot(h.nextSibling),
                $e = t,
                ve = !0,
                pn = null,
                Nt = !1,
                e !== null && nf(t, e),
                t = Yi(t, a),
                t.flags |= 4096;
            return t
        }
        return e = Ft(e.child, {
            mode: a.mode,
            children: a.children
        }),
        e.ref = t.ref,
        t.child = e,
        e.return = t,
        e
    }
    function Vi(e, t) {
        var n = t.ref;
        if (n === null)
            e !== null && e.ref !== null && (t.flags |= 4194816);
        else {
            if (typeof n != "function" && typeof n != "object")
                throw Error(u(284));
            (e === null || e.ref !== n) && (t.flags |= 4194816)
        }
    }
    function su(e, t, n, a, r) {
        return Fn(t),
        n = Gs(e, t, n, a, void 0, r),
        a = Ys(),
        e !== null && !Ye ? (Vs(e, t, r),
        Pt(e, t, r)) : (ve && a && Es(t),
        t.flags |= 1,
        Ie(e, t, n, r),
        t.child)
    }
    function vd(e, t, n, a, r, o) {
        return Fn(t),
        t.updateQueue = null,
        n = Sf(t, a, n, r),
        bf(e),
        a = Ys(),
        e !== null && !Ye ? (Vs(e, t, o),
        Pt(e, t, o)) : (ve && a && Es(t),
        t.flags |= 1,
        Ie(e, t, n, o),
        t.child)
    }
    function xd(e, t, n, a, r) {
        if (Fn(t),
        t.stateNode === null) {
            var o = ga
              , h = n.contextType;
            typeof h == "object" && h !== null && (o = We(h)),
            o = new n(a,o),
            t.memoizedState = o.state !== null && o.state !== void 0 ? o.state : null,
            o.updater = lu,
            t.stateNode = o,
            o._reactInternals = t,
            o = t.stateNode,
            o.props = a,
            o.state = t.memoizedState,
            o.refs = {},
            Ms(t),
            h = n.contextType,
            o.context = typeof h == "object" && h !== null ? We(h) : ga,
            o.state = t.memoizedState,
            h = n.getDerivedStateFromProps,
            typeof h == "function" && (au(t, n, h, a),
            o.state = t.memoizedState),
            typeof n.getDerivedStateFromProps == "function" || typeof o.getSnapshotBeforeUpdate == "function" || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (h = o.state,
            typeof o.componentWillMount == "function" && o.componentWillMount(),
            typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount(),
            h !== o.state && lu.enqueueReplaceState(o, o.state, null),
            pl(t, a, o, r),
            gl(),
            o.state = t.memoizedState),
            typeof o.componentDidMount == "function" && (t.flags |= 4194308),
            a = !0
        } else if (e === null) {
            o = t.stateNode;
            var y = t.memoizedProps
              , C = Pn(n, y);
            o.props = C;
            var j = o.context
              , H = n.contextType;
            h = ga,
            typeof H == "object" && H !== null && (h = We(H));
            var G = n.getDerivedStateFromProps;
            H = typeof G == "function" || typeof o.getSnapshotBeforeUpdate == "function",
            y = t.pendingProps !== y,
            H || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (y || j !== h) && id(t, o, a, h),
            xn = !1;
            var D = t.memoizedState;
            o.state = D,
            pl(t, a, o, r),
            gl(),
            j = t.memoizedState,
            y || D !== j || xn ? (typeof G == "function" && (au(t, n, G, a),
            j = t.memoizedState),
            (C = xn || ld(t, n, C, a, D, j, h)) ? (H || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(),
            typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()),
            typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308),
            t.memoizedProps = a,
            t.memoizedState = j),
            o.props = a,
            o.state = j,
            o.context = h,
            a = C) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308),
            a = !1)
        } else {
            o = t.stateNode,
            zs(e, t),
            h = t.memoizedProps,
            H = Pn(n, h),
            o.props = H,
            G = t.pendingProps,
            D = o.context,
            j = n.contextType,
            C = ga,
            typeof j == "object" && j !== null && (C = We(j)),
            y = n.getDerivedStateFromProps,
            (j = typeof y == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (h !== G || D !== C) && id(t, o, a, C),
            xn = !1,
            D = t.memoizedState,
            o.state = D,
            pl(t, a, o, r),
            gl();
            var L = t.memoizedState;
            h !== G || D !== L || xn || e !== null && e.dependencies !== null && _i(e.dependencies) ? (typeof y == "function" && (au(t, n, y, a),
            L = t.memoizedState),
            (H = xn || ld(t, n, H, a, D, L, C) || e !== null && e.dependencies !== null && _i(e.dependencies)) ? (j || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(a, L, C),
            typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(a, L, C)),
            typeof o.componentDidUpdate == "function" && (t.flags |= 4),
            typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || h === e.memoizedProps && D === e.memoizedState || (t.flags |= 4),
            typeof o.getSnapshotBeforeUpdate != "function" || h === e.memoizedProps && D === e.memoizedState || (t.flags |= 1024),
            t.memoizedProps = a,
            t.memoizedState = L),
            o.props = a,
            o.state = L,
            o.context = C,
            a = H) : (typeof o.componentDidUpdate != "function" || h === e.memoizedProps && D === e.memoizedState || (t.flags |= 4),
            typeof o.getSnapshotBeforeUpdate != "function" || h === e.memoizedProps && D === e.memoizedState || (t.flags |= 1024),
            a = !1)
        }
        return o = a,
        Vi(e, t),
        a = (t.flags & 128) !== 0,
        o || a ? (o = t.stateNode,
        n = a && typeof n.getDerivedStateFromError != "function" ? null : o.render(),
        t.flags |= 1,
        e !== null && a ? (t.child = Wn(t, e.child, null, r),
        t.child = Wn(t, null, n, r)) : Ie(e, t, n, r),
        t.memoizedState = o.state,
        e = t.child) : e = Pt(e, t, r),
        e
    }
    function bd(e, t, n, a) {
        return Qn(),
        t.flags |= 256,
        Ie(e, t, n, a),
        t.child
    }
    var uu = {
        dehydrated: null,
        treeContext: null,
        retryLane: 0,
        hydrationErrors: null
    };
    function ou(e) {
        return {
            baseLanes: e,
            cachePool: of()
        }
    }
    function cu(e, t, n) {
        return e = e !== null ? e.childLanes & ~n : 0,
        t && (e |= xt),
        e
    }
    function Sd(e, t, n) {
        var a = t.pendingProps, r = !1, o = (t.flags & 128) !== 0, h;
        if ((h = o) || (h = e !== null && e.memoizedState === null ? !1 : (Be.current & 2) !== 0),
        h && (r = !0,
        t.flags &= -129),
        h = (t.flags & 32) !== 0,
        t.flags &= -33,
        e === null) {
            if (ve) {
                if (r ? En(t) : wn(),
                (e = De) ? (e = Oh(e, Nt),
                e = e !== null && e.data !== "&" ? e : null,
                e !== null && (t.memoizedState = {
                    dehydrated: e,
                    treeContext: gn !== null ? {
                        id: Ut,
                        overflow: Ht
                    } : null,
                    retryLane: 536870912,
                    hydrationErrors: null
                },
                n = Pc(e),
                n.return = t,
                t.child = n,
                $e = t,
                De = null)) : e = null,
                e === null)
                    throw yn(t);
                return Zu(e) ? t.lanes = 32 : t.lanes = 536870912,
                null
            }
            var y = a.children;
            return a = a.fallback,
            r ? (wn(),
            r = t.mode,
            y = Xi({
                mode: "hidden",
                children: y
            }, r),
            a = Xn(a, r, n, null),
            y.return = t,
            a.return = t,
            y.sibling = a,
            t.child = y,
            a = t.child,
            a.memoizedState = ou(n),
            a.childLanes = cu(e, h, n),
            t.memoizedState = uu,
            Sl(null, a)) : (En(t),
            fu(t, y))
        }
        var C = e.memoizedState;
        if (C !== null && (y = C.dehydrated,
        y !== null)) {
            if (o)
                t.flags & 256 ? (En(t),
                t.flags &= -257,
                t = du(e, t, n)) : t.memoizedState !== null ? (wn(),
                t.child = e.child,
                t.flags |= 128,
                t = null) : (wn(),
                y = a.fallback,
                r = t.mode,
                a = Xi({
                    mode: "visible",
                    children: a.children
                }, r),
                y = Xn(y, r, n, null),
                y.flags |= 2,
                a.return = t,
                y.return = t,
                a.sibling = y,
                t.child = a,
                Wn(t, e.child, null, n),
                a = t.child,
                a.memoizedState = ou(n),
                a.childLanes = cu(e, h, n),
                t.memoizedState = uu,
                t = Sl(null, a));
            else if (En(t),
            Zu(y)) {
                if (h = y.nextSibling && y.nextSibling.dataset,
                h)
                    var j = h.dgst;
                h = j,
                a = Error(u(419)),
                a.stack = "",
                a.digest = h,
                ol({
                    value: a,
                    source: null,
                    stack: null
                }),
                t = du(e, t, n)
            } else if (Ye || xa(e, t, n, !1),
            h = (n & e.childLanes) !== 0,
            Ye || h) {
                if (h = je,
                h !== null && (a = rc(h, n),
                a !== 0 && a !== C.retryLane))
                    throw C.retryLane = a,
                    Vn(e, a),
                    ct(h, e, a),
                    ru;
                Qu(y) || Pi(),
                t = du(e, t, n)
            } else
                Qu(y) ? (t.flags |= 192,
                t.child = e.child,
                t = null) : (e = C.treeContext,
                De = Ot(y.nextSibling),
                $e = t,
                ve = !0,
                pn = null,
                Nt = !1,
                e !== null && nf(t, e),
                t = fu(t, a.children),
                t.flags |= 4096);
            return t
        }
        return r ? (wn(),
        y = a.fallback,
        r = t.mode,
        C = e.child,
        j = C.sibling,
        a = Ft(C, {
            mode: "hidden",
            children: a.children
        }),
        a.subtreeFlags = C.subtreeFlags & 65011712,
        j !== null ? y = Ft(j, y) : (y = Xn(y, r, n, null),
        y.flags |= 2),
        y.return = t,
        a.return = t,
        a.sibling = y,
        t.child = a,
        Sl(null, a),
        a = t.child,
        y = e.child.memoizedState,
        y === null ? y = ou(n) : (r = y.cachePool,
        r !== null ? (C = ke._currentValue,
        r = r.parent !== C ? {
            parent: C,
            pool: C
        } : r) : r = of(),
        y = {
            baseLanes: y.baseLanes | n,
            cachePool: r
        }),
        a.memoizedState = y,
        a.childLanes = cu(e, h, n),
        t.memoizedState = uu,
        Sl(e.child, a)) : (En(t),
        n = e.child,
        e = n.sibling,
        n = Ft(n, {
            mode: "visible",
            children: a.children
        }),
        n.return = t,
        n.sibling = null,
        e !== null && (h = t.deletions,
        h === null ? (t.deletions = [e],
        t.flags |= 16) : h.push(e)),
        t.child = n,
        t.memoizedState = null,
        n)
    }
    function fu(e, t) {
        return t = Xi({
            mode: "visible",
            children: t
        }, e.mode),
        t.return = e,
        e.child = t
    }
    function Xi(e, t) {
        return e = gt(22, e, null, t),
        e.lanes = 0,
        e
    }
    function du(e, t, n) {
        return Wn(t, e.child, null, n),
        e = fu(t, t.pendingProps.children),
        e.flags |= 2,
        t.memoizedState = null,
        e
    }
    function Ed(e, t, n) {
        e.lanes |= t;
        var a = e.alternate;
        a !== null && (a.lanes |= t),
        Ns(e.return, t, n)
    }
    function hu(e, t, n, a, r, o) {
        var h = e.memoizedState;
        h === null ? e.memoizedState = {
            isBackwards: t,
            rendering: null,
            renderingStartTime: 0,
            last: a,
            tail: n,
            tailMode: r,
            treeForkCount: o
        } : (h.isBackwards = t,
        h.rendering = null,
        h.renderingStartTime = 0,
        h.last = a,
        h.tail = n,
        h.tailMode = r,
        h.treeForkCount = o)
    }
    function wd(e, t, n) {
        var a = t.pendingProps
          , r = a.revealOrder
          , o = a.tail;
        a = a.children;
        var h = Be.current
          , y = (h & 2) !== 0;
        if (y ? (h = h & 1 | 2,
        t.flags |= 128) : h &= 1,
        Z(Be, h),
        Ie(e, t, a, n),
        a = ve ? ul : 0,
        !y && e !== null && (e.flags & 128) !== 0)
            e: for (e = t.child; e !== null; ) {
                if (e.tag === 13)
                    e.memoizedState !== null && Ed(e, n, t);
                else if (e.tag === 19)
                    Ed(e, n, t);
                else if (e.child !== null) {
                    e.child.return = e,
                    e = e.child;
                    continue
                }
                if (e === t)
                    break e;
                for (; e.sibling === null; ) {
                    if (e.return === null || e.return === t)
                        break e;
                    e = e.return
                }
                e.sibling.return = e.return,
                e = e.sibling
            }
        switch (r) {
        case "forwards":
            for (n = t.child,
            r = null; n !== null; )
                e = n.alternate,
                e !== null && Di(e) === null && (r = n),
                n = n.sibling;
            n = r,
            n === null ? (r = t.child,
            t.child = null) : (r = n.sibling,
            n.sibling = null),
            hu(t, !1, r, n, o, a);
            break;
        case "backwards":
        case "unstable_legacy-backwards":
            for (n = null,
            r = t.child,
            t.child = null; r !== null; ) {
                if (e = r.alternate,
                e !== null && Di(e) === null) {
                    t.child = r;
                    break
                }
                e = r.sibling,
                r.sibling = n,
                n = r,
                r = e
            }
            hu(t, !0, n, null, o, a);
            break;
        case "together":
            hu(t, !1, null, null, void 0, a);
            break;
        default:
            t.memoizedState = null
        }
        return t.child
    }
    function Pt(e, t, n) {
        if (e !== null && (t.dependencies = e.dependencies),
        An |= t.lanes,
        (n & t.childLanes) === 0)
            if (e !== null) {
                if (xa(e, t, n, !1),
                (n & t.childLanes) === 0)
                    return null
            } else
                return null;
        if (e !== null && t.child !== e.child)
            throw Error(u(153));
        if (t.child !== null) {
            for (e = t.child,
            n = Ft(e, e.pendingProps),
            t.child = n,
            n.return = t; e.sibling !== null; )
                e = e.sibling,
                n = n.sibling = Ft(e, e.pendingProps),
                n.return = t;
            n.sibling = null
        }
        return t.child
    }
    function mu(e, t) {
        return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies,
        !!(e !== null && _i(e)))
    }
    function L0(e, t, n) {
        switch (t.tag) {
        case 3:
            nt(t, t.stateNode.containerInfo),
            vn(t, ke, e.memoizedState.cache),
            Qn();
            break;
        case 27:
        case 5:
            Fa(t);
            break;
        case 4:
            nt(t, t.stateNode.containerInfo);
            break;
        case 10:
            vn(t, t.type, t.memoizedProps.value);
            break;
        case 31:
            if (t.memoizedState !== null)
                return t.flags |= 128,
                qs(t),
                null;
            break;
        case 13:
            var a = t.memoizedState;
            if (a !== null)
                return a.dehydrated !== null ? (En(t),
                t.flags |= 128,
                null) : (n & t.child.childLanes) !== 0 ? Sd(e, t, n) : (En(t),
                e = Pt(e, t, n),
                e !== null ? e.sibling : null);
            En(t);
            break;
        case 19:
            var r = (e.flags & 128) !== 0;
            if (a = (n & t.childLanes) !== 0,
            a || (xa(e, t, n, !1),
            a = (n & t.childLanes) !== 0),
            r) {
                if (a)
                    return wd(e, t, n);
                t.flags |= 128
            }
            if (r = t.memoizedState,
            r !== null && (r.rendering = null,
            r.tail = null,
            r.lastEffect = null),
            Z(Be, Be.current),
            a)
                break;
            return null;
        case 22:
            return t.lanes = 0,
            gd(e, t, n, t.pendingProps);
        case 24:
            vn(t, ke, e.memoizedState.cache)
        }
        return Pt(e, t, n)
    }
    function _d(e, t, n) {
        if (e !== null)
            if (e.memoizedProps !== t.pendingProps)
                Ye = !0;
            else {
                if (!mu(e, n) && (t.flags & 128) === 0)
                    return Ye = !1,
                    L0(e, t, n);
                Ye = (e.flags & 131072) !== 0
            }
        else
            Ye = !1,
            ve && (t.flags & 1048576) !== 0 && tf(t, ul, t.index);
        switch (t.lanes = 0,
        t.tag) {
        case 16:
            e: {
                var a = t.pendingProps;
                if (e = Jn(t.elementType),
                t.type = e,
                typeof e == "function")
                    xs(e) ? (a = Pn(e, a),
                    t.tag = 1,
                    t = xd(null, t, e, a, n)) : (t.tag = 0,
                    t = su(null, t, e, a, n));
                else {
                    if (e != null) {
                        var r = e.$$typeof;
                        if (r === K) {
                            t.tag = 11,
                            t = dd(null, t, e, a, n);
                            break e
                        } else if (r === I) {
                            t.tag = 14,
                            t = hd(null, t, e, a, n);
                            break e
                        }
                    }
                    throw t = oe(e) || e,
                    Error(u(306, t, ""))
                }
            }
            return t;
        case 0:
            return su(e, t, t.type, t.pendingProps, n);
        case 1:
            return a = t.type,
            r = Pn(a, t.pendingProps),
            xd(e, t, a, r, n);
        case 3:
            e: {
                if (nt(t, t.stateNode.containerInfo),
                e === null)
                    throw Error(u(387));
                a = t.pendingProps;
                var o = t.memoizedState;
                r = o.element,
                zs(e, t),
                pl(t, a, null, n);
                var h = t.memoizedState;
                if (a = h.cache,
                vn(t, ke, a),
                a !== o.cache && Ts(t, [ke], n, !0),
                gl(),
                a = h.element,
                o.isDehydrated)
                    if (o = {
                        element: a,
                        isDehydrated: !1,
                        cache: h.cache
                    },
                    t.updateQueue.baseState = o,
                    t.memoizedState = o,
                    t.flags & 256) {
                        t = bd(e, t, a, n);
                        break e
                    } else if (a !== r) {
                        r = _t(Error(u(424)), t),
                        ol(r),
                        t = bd(e, t, a, n);
                        break e
                    } else
                        for (e = t.stateNode.containerInfo,
                        e.nodeType === 9 ? e = e.body : e = e.nodeName === "HTML" ? e.ownerDocument.body : e,
                        De = Ot(e.firstChild),
                        $e = t,
                        ve = !0,
                        pn = null,
                        Nt = !0,
                        n = gf(t, null, a, n),
                        t.child = n; n; )
                            n.flags = n.flags & -3 | 4096,
                            n = n.sibling;
                else {
                    if (Qn(),
                    a === r) {
                        t = Pt(e, t, n);
                        break e
                    }
                    Ie(e, t, a, n)
                }
                t = t.child
            }
            return t;
        case 26:
            return Vi(e, t),
            e === null ? (n = Lh(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : ve || (n = t.type,
            e = t.pendingProps,
            a = rr(de.current).createElement(n),
            a[Je] = t,
            a[lt] = e,
            Pe(a, n, e),
            Ze(a),
            t.stateNode = a) : t.memoizedState = Lh(t.type, e.memoizedProps, t.pendingProps, e.memoizedState),
            null;
        case 27:
            return Fa(t),
            e === null && ve && (a = t.stateNode = Dh(t.type, t.pendingProps, de.current),
            $e = t,
            Nt = !0,
            r = De,
            jn(t.type) ? (Fu = r,
            De = Ot(a.firstChild)) : De = r),
            Ie(e, t, t.pendingProps.children, n),
            Vi(e, t),
            e === null && (t.flags |= 4194304),
            t.child;
        case 5:
            return e === null && ve && ((r = a = De) && (a = fy(a, t.type, t.pendingProps, Nt),
            a !== null ? (t.stateNode = a,
            $e = t,
            De = Ot(a.firstChild),
            Nt = !1,
            r = !0) : r = !1),
            r || yn(t)),
            Fa(t),
            r = t.type,
            o = t.pendingProps,
            h = e !== null ? e.memoizedProps : null,
            a = o.children,
            Yu(r, o) ? a = null : h !== null && Yu(r, h) && (t.flags |= 32),
            t.memoizedState !== null && (r = Gs(e, t, A0, null, null, n),
            Ul._currentValue = r),
            Vi(e, t),
            Ie(e, t, a, n),
            t.child;
        case 6:
            return e === null && ve && ((e = n = De) && (n = dy(n, t.pendingProps, Nt),
            n !== null ? (t.stateNode = n,
            $e = t,
            De = null,
            e = !0) : e = !1),
            e || yn(t)),
            null;
        case 13:
            return Sd(e, t, n);
        case 4:
            return nt(t, t.stateNode.containerInfo),
            a = t.pendingProps,
            e === null ? t.child = Wn(t, null, a, n) : Ie(e, t, a, n),
            t.child;
        case 11:
            return dd(e, t, t.type, t.pendingProps, n);
        case 7:
            return Ie(e, t, t.pendingProps, n),
            t.child;
        case 8:
            return Ie(e, t, t.pendingProps.children, n),
            t.child;
        case 12:
            return Ie(e, t, t.pendingProps.children, n),
            t.child;
        case 10:
            return a = t.pendingProps,
            vn(t, t.type, a.value),
            Ie(e, t, a.children, n),
            t.child;
        case 9:
            return r = t.type._context,
            a = t.pendingProps.children,
            Fn(t),
            r = We(r),
            a = a(r),
            t.flags |= 1,
            Ie(e, t, a, n),
            t.child;
        case 14:
            return hd(e, t, t.type, t.pendingProps, n);
        case 15:
            return md(e, t, t.type, t.pendingProps, n);
        case 19:
            return wd(e, t, n);
        case 31:
            return z0(e, t, n);
        case 22:
            return gd(e, t, n, t.pendingProps);
        case 24:
            return Fn(t),
            a = We(ke),
            e === null ? (r = js(),
            r === null && (r = je,
            o = Os(),
            r.pooledCache = o,
            o.refCount++,
            o !== null && (r.pooledCacheLanes |= n),
            r = o),
            t.memoizedState = {
                parent: a,
                cache: r
            },
            Ms(t),
            vn(t, ke, r)) : ((e.lanes & n) !== 0 && (zs(e, t),
            pl(t, null, null, n),
            gl()),
            r = e.memoizedState,
            o = t.memoizedState,
            r.parent !== a ? (r = {
                parent: a,
                cache: a
            },
            t.memoizedState = r,
            t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = r),
            vn(t, ke, a)) : (a = o.cache,
            vn(t, ke, a),
            a !== r.cache && Ts(t, [ke], n, !0))),
            Ie(e, t, t.pendingProps.children, n),
            t.child;
        case 29:
            throw t.pendingProps
        }
        throw Error(u(156, t.tag))
    }
    function en(e) {
        e.flags |= 4
    }
    function gu(e, t, n, a, r) {
        if ((t = (e.mode & 32) !== 0) && (t = !1),
        t) {
            if (e.flags |= 16777216,
            (r & 335544128) === r)
                if (e.stateNode.complete)
                    e.flags |= 8192;
                else if (Wd())
                    e.flags |= 8192;
                else
                    throw $n = Ti,
                    Ds
        } else
            e.flags &= -16777217
    }
    function Cd(e, t) {
        if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
            e.flags &= -16777217;
        else if (e.flags |= 16777216,
        !kh(t))
            if (Wd())
                e.flags |= 8192;
            else
                throw $n = Ti,
                Ds
    }
    function Qi(e, t) {
        t !== null && (e.flags |= 4),
        e.flags & 16384 && (t = e.tag !== 22 ? ac() : 536870912,
        e.lanes |= t,
        ja |= t)
    }
    function El(e, t) {
        if (!ve)
            switch (e.tailMode) {
            case "hidden":
                t = e.tail;
                for (var n = null; t !== null; )
                    t.alternate !== null && (n = t),
                    t = t.sibling;
                n === null ? e.tail = null : n.sibling = null;
                break;
            case "collapsed":
                n = e.tail;
                for (var a = null; n !== null; )
                    n.alternate !== null && (a = n),
                    n = n.sibling;
                a === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : a.sibling = null
            }
    }
    function Me(e) {
        var t = e.alternate !== null && e.alternate.child === e.child
          , n = 0
          , a = 0;
        if (t)
            for (var r = e.child; r !== null; )
                n |= r.lanes | r.childLanes,
                a |= r.subtreeFlags & 65011712,
                a |= r.flags & 65011712,
                r.return = e,
                r = r.sibling;
        else
            for (r = e.child; r !== null; )
                n |= r.lanes | r.childLanes,
                a |= r.subtreeFlags,
                a |= r.flags,
                r.return = e,
                r = r.sibling;
        return e.subtreeFlags |= a,
        e.childLanes = n,
        t
    }
    function U0(e, t, n) {
        var a = t.pendingProps;
        switch (ws(t),
        t.tag) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
            return Me(t),
            null;
        case 1:
            return Me(t),
            null;
        case 3:
            return n = t.stateNode,
            a = null,
            e !== null && (a = e.memoizedState.cache),
            t.memoizedState.cache !== a && (t.flags |= 2048),
            $t(ke),
            He(),
            n.pendingContext && (n.context = n.pendingContext,
            n.pendingContext = null),
            (e === null || e.child === null) && (va(t) ? en(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024,
            Cs())),
            Me(t),
            null;
        case 26:
            var r = t.type
              , o = t.memoizedState;
            return e === null ? (en(t),
            o !== null ? (Me(t),
            Cd(t, o)) : (Me(t),
            gu(t, r, null, a, n))) : o ? o !== e.memoizedState ? (en(t),
            Me(t),
            Cd(t, o)) : (Me(t),
            t.flags &= -16777217) : (e = e.memoizedProps,
            e !== a && en(t),
            Me(t),
            gu(t, r, e, a, n)),
            null;
        case 27:
            if (ni(t),
            n = de.current,
            r = t.type,
            e !== null && t.stateNode != null)
                e.memoizedProps !== a && en(t);
            else {
                if (!a) {
                    if (t.stateNode === null)
                        throw Error(u(166));
                    return Me(t),
                    null
                }
                e = J.current,
                va(t) ? af(t) : (e = Dh(r, a, n),
                t.stateNode = e,
                en(t))
            }
            return Me(t),
            null;
        case 5:
            if (ni(t),
            r = t.type,
            e !== null && t.stateNode != null)
                e.memoizedProps !== a && en(t);
            else {
                if (!a) {
                    if (t.stateNode === null)
                        throw Error(u(166));
                    return Me(t),
                    null
                }
                if (o = J.current,
                va(t))
                    af(t);
                else {
                    var h = rr(de.current);
                    switch (o) {
                    case 1:
                        o = h.createElementNS("http://www.w3.org/2000/svg", r);
                        break;
                    case 2:
                        o = h.createElementNS("http://www.w3.org/1998/Math/MathML", r);
                        break;
                    default:
                        switch (r) {
                        case "svg":
                            o = h.createElementNS("http://www.w3.org/2000/svg", r);
                            break;
                        case "math":
                            o = h.createElementNS("http://www.w3.org/1998/Math/MathML", r);
                            break;
                        case "script":
                            o = h.createElement("div"),
                            o.innerHTML = "<script><\/script>",
                            o = o.removeChild(o.firstChild);
                            break;
                        case "select":
                            o = typeof a.is == "string" ? h.createElement("select", {
                                is: a.is
                            }) : h.createElement("select"),
                            a.multiple ? o.multiple = !0 : a.size && (o.size = a.size);
                            break;
                        default:
                            o = typeof a.is == "string" ? h.createElement(r, {
                                is: a.is
                            }) : h.createElement(r)
                        }
                    }
                    o[Je] = t,
                    o[lt] = a;
                    e: for (h = t.child; h !== null; ) {
                        if (h.tag === 5 || h.tag === 6)
                            o.appendChild(h.stateNode);
                        else if (h.tag !== 4 && h.tag !== 27 && h.child !== null) {
                            h.child.return = h,
                            h = h.child;
                            continue
                        }
                        if (h === t)
                            break e;
                        for (; h.sibling === null; ) {
                            if (h.return === null || h.return === t)
                                break e;
                            h = h.return
                        }
                        h.sibling.return = h.return,
                        h = h.sibling
                    }
                    t.stateNode = o;
                    e: switch (Pe(o, r, a),
                    r) {
                    case "button":
                    case "input":
                    case "select":
                    case "textarea":
                        a = !!a.autoFocus;
                        break e;
                    case "img":
                        a = !0;
                        break e;
                    default:
                        a = !1
                    }
                    a && en(t)
                }
            }
            return Me(t),
            gu(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n),
            null;
        case 6:
            if (e && t.stateNode != null)
                e.memoizedProps !== a && en(t);
            else {
                if (typeof a != "string" && t.stateNode === null)
                    throw Error(u(166));
                if (e = de.current,
                va(t)) {
                    if (e = t.stateNode,
                    n = t.memoizedProps,
                    a = null,
                    r = $e,
                    r !== null)
                        switch (r.tag) {
                        case 27:
                        case 5:
                            a = r.memoizedProps
                        }
                    e[Je] = t,
                    e = !!(e.nodeValue === n || a !== null && a.suppressHydrationWarning === !0 || Sh(e.nodeValue, n)),
                    e || yn(t, !0)
                } else
                    e = rr(e).createTextNode(a),
                    e[Je] = t,
                    t.stateNode = e
            }
            return Me(t),
            null;
        case 31:
            if (n = t.memoizedState,
            e === null || e.memoizedState !== null) {
                if (a = va(t),
                n !== null) {
                    if (e === null) {
                        if (!a)
                            throw Error(u(318));
                        if (e = t.memoizedState,
                        e = e !== null ? e.dehydrated : null,
                        !e)
                            throw Error(u(557));
                        e[Je] = t
                    } else
                        Qn(),
                        (t.flags & 128) === 0 && (t.memoizedState = null),
                        t.flags |= 4;
                    Me(t),
                    e = !1
                } else
                    n = Cs(),
                    e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n),
                    e = !0;
                if (!e)
                    return t.flags & 256 ? (yt(t),
                    t) : (yt(t),
                    null);
                if ((t.flags & 128) !== 0)
                    throw Error(u(558))
            }
            return Me(t),
            null;
        case 13:
            if (a = t.memoizedState,
            e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
                if (r = va(t),
                a !== null && a.dehydrated !== null) {
                    if (e === null) {
                        if (!r)
                            throw Error(u(318));
                        if (r = t.memoizedState,
                        r = r !== null ? r.dehydrated : null,
                        !r)
                            throw Error(u(317));
                        r[Je] = t
                    } else
                        Qn(),
                        (t.flags & 128) === 0 && (t.memoizedState = null),
                        t.flags |= 4;
                    Me(t),
                    r = !1
                } else
                    r = Cs(),
                    e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = r),
                    r = !0;
                if (!r)
                    return t.flags & 256 ? (yt(t),
                    t) : (yt(t),
                    null)
            }
            return yt(t),
            (t.flags & 128) !== 0 ? (t.lanes = n,
            t) : (n = a !== null,
            e = e !== null && e.memoizedState !== null,
            n && (a = t.child,
            r = null,
            a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (r = a.alternate.memoizedState.cachePool.pool),
            o = null,
            a.memoizedState !== null && a.memoizedState.cachePool !== null && (o = a.memoizedState.cachePool.pool),
            o !== r && (a.flags |= 2048)),
            n !== e && n && (t.child.flags |= 8192),
            Qi(t, t.updateQueue),
            Me(t),
            null);
        case 4:
            return He(),
            e === null && Hu(t.stateNode.containerInfo),
            Me(t),
            null;
        case 10:
            return $t(t.type),
            Me(t),
            null;
        case 19:
            if (B(Be),
            a = t.memoizedState,
            a === null)
                return Me(t),
                null;
            if (r = (t.flags & 128) !== 0,
            o = a.rendering,
            o === null)
                if (r)
                    El(a, !1);
                else {
                    if (Ue !== 0 || e !== null && (e.flags & 128) !== 0)
                        for (e = t.child; e !== null; ) {
                            if (o = Di(e),
                            o !== null) {
                                for (t.flags |= 128,
                                El(a, !1),
                                e = o.updateQueue,
                                t.updateQueue = e,
                                Qi(t, e),
                                t.subtreeFlags = 0,
                                e = n,
                                n = t.child; n !== null; )
                                    Ic(n, e),
                                    n = n.sibling;
                                return Z(Be, Be.current & 1 | 2),
                                ve && Kt(t, a.treeForkCount),
                                t.child
                            }
                            e = e.sibling
                        }
                    a.tail !== null && ft() > $i && (t.flags |= 128,
                    r = !0,
                    El(a, !1),
                    t.lanes = 4194304)
                }
            else {
                if (!r)
                    if (e = Di(o),
                    e !== null) {
                        if (t.flags |= 128,
                        r = !0,
                        e = e.updateQueue,
                        t.updateQueue = e,
                        Qi(t, e),
                        El(a, !0),
                        a.tail === null && a.tailMode === "hidden" && !o.alternate && !ve)
                            return Me(t),
                            null
                    } else
                        2 * ft() - a.renderingStartTime > $i && n !== 536870912 && (t.flags |= 128,
                        r = !0,
                        El(a, !1),
                        t.lanes = 4194304);
                a.isBackwards ? (o.sibling = t.child,
                t.child = o) : (e = a.last,
                e !== null ? e.sibling = o : t.child = o,
                a.last = o)
            }
            return a.tail !== null ? (e = a.tail,
            a.rendering = e,
            a.tail = e.sibling,
            a.renderingStartTime = ft(),
            e.sibling = null,
            n = Be.current,
            Z(Be, r ? n & 1 | 2 : n & 1),
            ve && Kt(t, a.treeForkCount),
            e) : (Me(t),
            null);
        case 22:
        case 23:
            return yt(t),
            Bs(),
            a = t.memoizedState !== null,
            e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192),
            a ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (Me(t),
            t.subtreeFlags & 6 && (t.flags |= 8192)) : Me(t),
            n = t.updateQueue,
            n !== null && Qi(t, n.retryQueue),
            n = null,
            e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool),
            a = null,
            t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool),
            a !== n && (t.flags |= 2048),
            e !== null && B(Kn),
            null;
        case 24:
            return n = null,
            e !== null && (n = e.memoizedState.cache),
            t.memoizedState.cache !== n && (t.flags |= 2048),
            $t(ke),
            Me(t),
            null;
        case 25:
            return null;
        case 30:
            return null
        }
        throw Error(u(156, t.tag))
    }
    function H0(e, t) {
        switch (ws(t),
        t.tag) {
        case 1:
            return e = t.flags,
            e & 65536 ? (t.flags = e & -65537 | 128,
            t) : null;
        case 3:
            return $t(ke),
            He(),
            e = t.flags,
            (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128,
            t) : null;
        case 26:
        case 27:
        case 5:
            return ni(t),
            null;
        case 31:
            if (t.memoizedState !== null) {
                if (yt(t),
                t.alternate === null)
                    throw Error(u(340));
                Qn()
            }
            return e = t.flags,
            e & 65536 ? (t.flags = e & -65537 | 128,
            t) : null;
        case 13:
            if (yt(t),
            e = t.memoizedState,
            e !== null && e.dehydrated !== null) {
                if (t.alternate === null)
                    throw Error(u(340));
                Qn()
            }
            return e = t.flags,
            e & 65536 ? (t.flags = e & -65537 | 128,
            t) : null;
        case 19:
            return B(Be),
            null;
        case 4:
            return He(),
            null;
        case 10:
            return $t(t.type),
            null;
        case 22:
        case 23:
            return yt(t),
            Bs(),
            e !== null && B(Kn),
            e = t.flags,
            e & 65536 ? (t.flags = e & -65537 | 128,
            t) : null;
        case 24:
            return $t(ke),
            null;
        case 25:
            return null;
        default:
            return null
        }
    }
    function Ad(e, t) {
        switch (ws(t),
        t.tag) {
        case 3:
            $t(ke),
            He();
            break;
        case 26:
        case 27:
        case 5:
            ni(t);
            break;
        case 4:
            He();
            break;
        case 31:
            t.memoizedState !== null && yt(t);
            break;
        case 13:
            yt(t);
            break;
        case 19:
            B(Be);
            break;
        case 10:
            $t(t.type);
            break;
        case 22:
        case 23:
            yt(t),
            Bs(),
            e !== null && B(Kn);
            break;
        case 24:
            $t(ke)
        }
    }
    function wl(e, t) {
        try {
            var n = t.updateQueue
              , a = n !== null ? n.lastEffect : null;
            if (a !== null) {
                var r = a.next;
                n = r;
                do {
                    if ((n.tag & e) === e) {
                        a = void 0;
                        var o = n.create
                          , h = n.inst;
                        a = o(),
                        h.destroy = a
                    }
                    n = n.next
                } while (n !== r)
            }
        } catch (y) {
            Ne(t, t.return, y)
        }
    }
    function _n(e, t, n) {
        try {
            var a = t.updateQueue
              , r = a !== null ? a.lastEffect : null;
            if (r !== null) {
                var o = r.next;
                a = o;
                do {
                    if ((a.tag & e) === e) {
                        var h = a.inst
                          , y = h.destroy;
                        if (y !== void 0) {
                            h.destroy = void 0,
                            r = t;
                            var C = n
                              , j = y;
                            try {
                                j()
                            } catch (H) {
                                Ne(r, C, H)
                            }
                        }
                    }
                    a = a.next
                } while (a !== o)
            }
        } catch (H) {
            Ne(t, t.return, H)
        }
    }
    function Nd(e) {
        var t = e.updateQueue;
        if (t !== null) {
            var n = e.stateNode;
            try {
                yf(t, n)
            } catch (a) {
                Ne(e, e.return, a)
            }
        }
    }
    function Td(e, t, n) {
        n.props = Pn(e.type, e.memoizedProps),
        n.state = e.memoizedState;
        try {
            n.componentWillUnmount()
        } catch (a) {
            Ne(e, t, a)
        }
    }
    function _l(e, t) {
        try {
            var n = e.ref;
            if (n !== null) {
                switch (e.tag) {
                case 26:
                case 27:
                case 5:
                    var a = e.stateNode;
                    break;
                case 30:
                    a = e.stateNode;
                    break;
                default:
                    a = e.stateNode
                }
                typeof n == "function" ? e.refCleanup = n(a) : n.current = a
            }
        } catch (r) {
            Ne(e, t, r)
        }
    }
    function Bt(e, t) {
        var n = e.ref
          , a = e.refCleanup;
        if (n !== null)
            if (typeof a == "function")
                try {
                    a()
                } catch (r) {
                    Ne(e, t, r)
                } finally {
                    e.refCleanup = null,
                    e = e.alternate,
                    e != null && (e.refCleanup = null)
                }
            else if (typeof n == "function")
                try {
                    n(null)
                } catch (r) {
                    Ne(e, t, r)
                }
            else
                n.current = null
    }
    function Od(e) {
        var t = e.type
          , n = e.memoizedProps
          , a = e.stateNode;
        try {
            e: switch (t) {
            case "button":
            case "input":
            case "select":
            case "textarea":
                n.autoFocus && a.focus();
                break e;
            case "img":
                n.src ? a.src = n.src : n.srcSet && (a.srcset = n.srcSet)
            }
        } catch (r) {
            Ne(e, e.return, r)
        }
    }
    function pu(e, t, n) {
        try {
            var a = e.stateNode;
            iy(a, e.type, n, t),
            a[lt] = t
        } catch (r) {
            Ne(e, e.return, r)
        }
    }
    function Rd(e) {
        return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && jn(e.type) || e.tag === 4
    }
    function yu(e) {
        e: for (; ; ) {
            for (; e.sibling === null; ) {
                if (e.return === null || Rd(e.return))
                    return null;
                e = e.return
            }
            for (e.sibling.return = e.return,
            e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
                if (e.tag === 27 && jn(e.type) || e.flags & 2 || e.child === null || e.tag === 4)
                    continue e;
                e.child.return = e,
                e = e.child
            }
            if (!(e.flags & 2))
                return e.stateNode
        }
    }
    function vu(e, t, n) {
        var a = e.tag;
        if (a === 5 || a === 6)
            e = e.stateNode,
            t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(e, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n,
            t.appendChild(e),
            n = n._reactRootContainer,
            n != null || t.onclick !== null || (t.onclick = Qt));
        else if (a !== 4 && (a === 27 && jn(e.type) && (n = e.stateNode,
        t = null),
        e = e.child,
        e !== null))
            for (vu(e, t, n),
            e = e.sibling; e !== null; )
                vu(e, t, n),
                e = e.sibling
    }
    function Zi(e, t, n) {
        var a = e.tag;
        if (a === 5 || a === 6)
            e = e.stateNode,
            t ? n.insertBefore(e, t) : n.appendChild(e);
        else if (a !== 4 && (a === 27 && jn(e.type) && (n = e.stateNode),
        e = e.child,
        e !== null))
            for (Zi(e, t, n),
            e = e.sibling; e !== null; )
                Zi(e, t, n),
                e = e.sibling
    }
    function jd(e) {
        var t = e.stateNode
          , n = e.memoizedProps;
        try {
            for (var a = e.type, r = t.attributes; r.length; )
                t.removeAttributeNode(r[0]);
            Pe(t, a, n),
            t[Je] = e,
            t[lt] = n
        } catch (o) {
            Ne(e, e.return, o)
        }
    }
    var tn = !1
      , Ve = !1
      , xu = !1
      , Dd = typeof WeakSet == "function" ? WeakSet : Set
      , Fe = null;
    function B0(e, t) {
        if (e = e.containerInfo,
        ku = hr,
        e = Vc(e),
        ds(e)) {
            if ("selectionStart"in e)
                var n = {
                    start: e.selectionStart,
                    end: e.selectionEnd
                };
            else
                e: {
                    n = (n = e.ownerDocument) && n.defaultView || window;
                    var a = n.getSelection && n.getSelection();
                    if (a && a.rangeCount !== 0) {
                        n = a.anchorNode;
                        var r = a.anchorOffset
                          , o = a.focusNode;
                        a = a.focusOffset;
                        try {
                            n.nodeType,
                            o.nodeType
                        } catch {
                            n = null;
                            break e
                        }
                        var h = 0
                          , y = -1
                          , C = -1
                          , j = 0
                          , H = 0
                          , G = e
                          , D = null;
                        t: for (; ; ) {
                            for (var L; G !== n || r !== 0 && G.nodeType !== 3 || (y = h + r),
                            G !== o || a !== 0 && G.nodeType !== 3 || (C = h + a),
                            G.nodeType === 3 && (h += G.nodeValue.length),
                            (L = G.firstChild) !== null; )
                                D = G,
                                G = L;
                            for (; ; ) {
                                if (G === e)
                                    break t;
                                if (D === n && ++j === r && (y = h),
                                D === o && ++H === a && (C = h),
                                (L = G.nextSibling) !== null)
                                    break;
                                G = D,
                                D = G.parentNode
                            }
                            G = L
                        }
                        n = y === -1 || C === -1 ? null : {
                            start: y,
                            end: C
                        }
                    } else
                        n = null
                }
            n = n || {
                start: 0,
                end: 0
            }
        } else
            n = null;
        for (Gu = {
            focusedElem: e,
            selectionRange: n
        },
        hr = !1,
        Fe = t; Fe !== null; )
            if (t = Fe,
            e = t.child,
            (t.subtreeFlags & 1028) !== 0 && e !== null)
                e.return = t,
                Fe = e;
            else
                for (; Fe !== null; ) {
                    switch (t = Fe,
                    o = t.alternate,
                    e = t.flags,
                    t.tag) {
                    case 0:
                        if ((e & 4) !== 0 && (e = t.updateQueue,
                        e = e !== null ? e.events : null,
                        e !== null))
                            for (n = 0; n < e.length; n++)
                                r = e[n],
                                r.ref.impl = r.nextImpl;
                        break;
                    case 11:
                    case 15:
                        break;
                    case 1:
                        if ((e & 1024) !== 0 && o !== null) {
                            e = void 0,
                            n = t,
                            r = o.memoizedProps,
                            o = o.memoizedState,
                            a = n.stateNode;
                            try {
                                var $ = Pn(n.type, r);
                                e = a.getSnapshotBeforeUpdate($, o),
                                a.__reactInternalSnapshotBeforeUpdate = e
                            } catch (ae) {
                                Ne(n, n.return, ae)
                            }
                        }
                        break;
                    case 3:
                        if ((e & 1024) !== 0) {
                            if (e = t.stateNode.containerInfo,
                            n = e.nodeType,
                            n === 9)
                                Xu(e);
                            else if (n === 1)
                                switch (e.nodeName) {
                                case "HEAD":
                                case "HTML":
                                case "BODY":
                                    Xu(e);
                                    break;
                                default:
                                    e.textContent = ""
                                }
                        }
                        break;
                    case 5:
                    case 26:
                    case 27:
                    case 6:
                    case 4:
                    case 17:
                        break;
                    default:
                        if ((e & 1024) !== 0)
                            throw Error(u(163))
                    }
                    if (e = t.sibling,
                    e !== null) {
                        e.return = t.return,
                        Fe = e;
                        break
                    }
                    Fe = t.return
                }
    }
    function Md(e, t, n) {
        var a = n.flags;
        switch (n.tag) {
        case 0:
        case 11:
        case 15:
            an(e, n),
            a & 4 && wl(5, n);
            break;
        case 1:
            if (an(e, n),
            a & 4)
                if (e = n.stateNode,
                t === null)
                    try {
                        e.componentDidMount()
                    } catch (h) {
                        Ne(n, n.return, h)
                    }
                else {
                    var r = Pn(n.type, t.memoizedProps);
                    t = t.memoizedState;
                    try {
                        e.componentDidUpdate(r, t, e.__reactInternalSnapshotBeforeUpdate)
                    } catch (h) {
                        Ne(n, n.return, h)
                    }
                }
            a & 64 && Nd(n),
            a & 512 && _l(n, n.return);
            break;
        case 3:
            if (an(e, n),
            a & 64 && (e = n.updateQueue,
            e !== null)) {
                if (t = null,
                n.child !== null)
                    switch (n.child.tag) {
                    case 27:
                    case 5:
                        t = n.child.stateNode;
                        break;
                    case 1:
                        t = n.child.stateNode
                    }
                try {
                    yf(e, t)
                } catch (h) {
                    Ne(n, n.return, h)
                }
            }
            break;
        case 27:
            t === null && a & 4 && jd(n);
        case 26:
        case 5:
            an(e, n),
            t === null && a & 4 && Od(n),
            a & 512 && _l(n, n.return);
            break;
        case 12:
            an(e, n);
            break;
        case 31:
            an(e, n),
            a & 4 && Ud(e, n);
            break;
        case 13:
            an(e, n),
            a & 4 && Hd(e, n),
            a & 64 && (e = n.memoizedState,
            e !== null && (e = e.dehydrated,
            e !== null && (n = F0.bind(null, n),
            hy(e, n))));
            break;
        case 22:
            if (a = n.memoizedState !== null || tn,
            !a) {
                t = t !== null && t.memoizedState !== null || Ve,
                r = tn;
                var o = Ve;
                tn = a,
                (Ve = t) && !o ? ln(e, n, (n.subtreeFlags & 8772) !== 0) : an(e, n),
                tn = r,
                Ve = o
            }
            break;
        case 30:
            break;
        default:
            an(e, n)
        }
    }
    function zd(e) {
        var t = e.alternate;
        t !== null && (e.alternate = null,
        zd(t)),
        e.child = null,
        e.deletions = null,
        e.sibling = null,
        e.tag === 5 && (t = e.stateNode,
        t !== null && Jr(t)),
        e.stateNode = null,
        e.return = null,
        e.dependencies = null,
        e.memoizedProps = null,
        e.memoizedState = null,
        e.pendingProps = null,
        e.stateNode = null,
        e.updateQueue = null
    }
    var ze = null
      , rt = !1;
    function nn(e, t, n) {
        for (n = n.child; n !== null; )
            Ld(e, t, n),
            n = n.sibling
    }
    function Ld(e, t, n) {
        if (dt && typeof dt.onCommitFiberUnmount == "function")
            try {
                dt.onCommitFiberUnmount(Ka, n)
            } catch {}
        switch (n.tag) {
        case 26:
            Ve || Bt(n, t),
            nn(e, t, n),
            n.memoizedState ? n.memoizedState.count-- : n.stateNode && (n = n.stateNode,
            n.parentNode.removeChild(n));
            break;
        case 27:
            Ve || Bt(n, t);
            var a = ze
              , r = rt;
            jn(n.type) && (ze = n.stateNode,
            rt = !1),
            nn(e, t, n),
            Ml(n.stateNode),
            ze = a,
            rt = r;
            break;
        case 5:
            Ve || Bt(n, t);
        case 6:
            if (a = ze,
            r = rt,
            ze = null,
            nn(e, t, n),
            ze = a,
            rt = r,
            ze !== null)
                if (rt)
                    try {
                        (ze.nodeType === 9 ? ze.body : ze.nodeName === "HTML" ? ze.ownerDocument.body : ze).removeChild(n.stateNode)
                    } catch (o) {
                        Ne(n, t, o)
                    }
                else
                    try {
                        ze.removeChild(n.stateNode)
                    } catch (o) {
                        Ne(n, t, o)
                    }
            break;
        case 18:
            ze !== null && (rt ? (e = ze,
            Nh(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode),
            qa(e)) : Nh(ze, n.stateNode));
            break;
        case 4:
            a = ze,
            r = rt,
            ze = n.stateNode.containerInfo,
            rt = !0,
            nn(e, t, n),
            ze = a,
            rt = r;
            break;
        case 0:
        case 11:
        case 14:
        case 15:
            _n(2, n, t),
            Ve || _n(4, n, t),
            nn(e, t, n);
            break;
        case 1:
            Ve || (Bt(n, t),
            a = n.stateNode,
            typeof a.componentWillUnmount == "function" && Td(n, t, a)),
            nn(e, t, n);
            break;
        case 21:
            nn(e, t, n);
            break;
        case 22:
            Ve = (a = Ve) || n.memoizedState !== null,
            nn(e, t, n),
            Ve = a;
            break;
        default:
            nn(e, t, n)
        }
    }
    function Ud(e, t) {
        if (t.memoizedState === null && (e = t.alternate,
        e !== null && (e = e.memoizedState,
        e !== null))) {
            e = e.dehydrated;
            try {
                qa(e)
            } catch (n) {
                Ne(t, t.return, n)
            }
        }
    }
    function Hd(e, t) {
        if (t.memoizedState === null && (e = t.alternate,
        e !== null && (e = e.memoizedState,
        e !== null && (e = e.dehydrated,
        e !== null))))
            try {
                qa(e)
            } catch (n) {
                Ne(t, t.return, n)
            }
    }
    function q0(e) {
        switch (e.tag) {
        case 31:
        case 13:
        case 19:
            var t = e.stateNode;
            return t === null && (t = e.stateNode = new Dd),
            t;
        case 22:
            return e = e.stateNode,
            t = e._retryCache,
            t === null && (t = e._retryCache = new Dd),
            t;
        default:
            throw Error(u(435, e.tag))
        }
    }
    function Fi(e, t) {
        var n = q0(e);
        t.forEach(function(a) {
            if (!n.has(a)) {
                n.add(a);
                var r = K0.bind(null, e, a);
                a.then(r, r)
            }
        })
    }
    function st(e, t) {
        var n = t.deletions;
        if (n !== null)
            for (var a = 0; a < n.length; a++) {
                var r = n[a]
                  , o = e
                  , h = t
                  , y = h;
                e: for (; y !== null; ) {
                    switch (y.tag) {
                    case 27:
                        if (jn(y.type)) {
                            ze = y.stateNode,
                            rt = !1;
                            break e
                        }
                        break;
                    case 5:
                        ze = y.stateNode,
                        rt = !1;
                        break e;
                    case 3:
                    case 4:
                        ze = y.stateNode.containerInfo,
                        rt = !0;
                        break e
                    }
                    y = y.return
                }
                if (ze === null)
                    throw Error(u(160));
                Ld(o, h, r),
                ze = null,
                rt = !1,
                o = r.alternate,
                o !== null && (o.return = null),
                r.return = null
            }
        if (t.subtreeFlags & 13886)
            for (t = t.child; t !== null; )
                Bd(t, e),
                t = t.sibling
    }
    var Mt = null;
    function Bd(e, t) {
        var n = e.alternate
          , a = e.flags;
        switch (e.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
            st(t, e),
            ut(e),
            a & 4 && (_n(3, e, e.return),
            wl(3, e),
            _n(5, e, e.return));
            break;
        case 1:
            st(t, e),
            ut(e),
            a & 512 && (Ve || n === null || Bt(n, n.return)),
            a & 64 && tn && (e = e.updateQueue,
            e !== null && (a = e.callbacks,
            a !== null && (n = e.shared.hiddenCallbacks,
            e.shared.hiddenCallbacks = n === null ? a : n.concat(a))));
            break;
        case 26:
            var r = Mt;
            if (st(t, e),
            ut(e),
            a & 512 && (Ve || n === null || Bt(n, n.return)),
            a & 4) {
                var o = n !== null ? n.memoizedState : null;
                if (a = e.memoizedState,
                n === null)
                    if (a === null)
                        if (e.stateNode === null) {
                            e: {
                                a = e.type,
                                n = e.memoizedProps,
                                r = r.ownerDocument || r;
                                t: switch (a) {
                                case "title":
                                    o = r.getElementsByTagName("title")[0],
                                    (!o || o[Wa] || o[Je] || o.namespaceURI === "http://www.w3.org/2000/svg" || o.hasAttribute("itemprop")) && (o = r.createElement(a),
                                    r.head.insertBefore(o, r.querySelector("head > title"))),
                                    Pe(o, a, n),
                                    o[Je] = e,
                                    Ze(o),
                                    a = o;
                                    break e;
                                case "link":
                                    var h = Bh("link", "href", r).get(a + (n.href || ""));
                                    if (h) {
                                        for (var y = 0; y < h.length; y++)
                                            if (o = h[y],
                                            o.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && o.getAttribute("rel") === (n.rel == null ? null : n.rel) && o.getAttribute("title") === (n.title == null ? null : n.title) && o.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                                                h.splice(y, 1);
                                                break t
                                            }
                                    }
                                    o = r.createElement(a),
                                    Pe(o, a, n),
                                    r.head.appendChild(o);
                                    break;
                                case "meta":
                                    if (h = Bh("meta", "content", r).get(a + (n.content || ""))) {
                                        for (y = 0; y < h.length; y++)
                                            if (o = h[y],
                                            o.getAttribute("content") === (n.content == null ? null : "" + n.content) && o.getAttribute("name") === (n.name == null ? null : n.name) && o.getAttribute("property") === (n.property == null ? null : n.property) && o.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && o.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                                                h.splice(y, 1);
                                                break t
                                            }
                                    }
                                    o = r.createElement(a),
                                    Pe(o, a, n),
                                    r.head.appendChild(o);
                                    break;
                                default:
                                    throw Error(u(468, a))
                                }
                                o[Je] = e,
                                Ze(o),
                                a = o
                            }
                            e.stateNode = a
                        } else
                            qh(r, e.type, e.stateNode);
                    else
                        e.stateNode = Hh(r, a, e.memoizedProps);
                else
                    o !== a ? (o === null ? n.stateNode !== null && (n = n.stateNode,
                    n.parentNode.removeChild(n)) : o.count--,
                    a === null ? qh(r, e.type, e.stateNode) : Hh(r, a, e.memoizedProps)) : a === null && e.stateNode !== null && pu(e, e.memoizedProps, n.memoizedProps)
            }
            break;
        case 27:
            st(t, e),
            ut(e),
            a & 512 && (Ve || n === null || Bt(n, n.return)),
            n !== null && a & 4 && pu(e, e.memoizedProps, n.memoizedProps);
            break;
        case 5:
            if (st(t, e),
            ut(e),
            a & 512 && (Ve || n === null || Bt(n, n.return)),
            e.flags & 32) {
                r = e.stateNode;
                try {
                    ua(r, "")
                } catch ($) {
                    Ne(e, e.return, $)
                }
            }
            a & 4 && e.stateNode != null && (r = e.memoizedProps,
            pu(e, r, n !== null ? n.memoizedProps : r)),
            a & 1024 && (xu = !0);
            break;
        case 6:
            if (st(t, e),
            ut(e),
            a & 4) {
                if (e.stateNode === null)
                    throw Error(u(162));
                a = e.memoizedProps,
                n = e.stateNode;
                try {
                    n.nodeValue = a
                } catch ($) {
                    Ne(e, e.return, $)
                }
            }
            break;
        case 3:
            if (or = null,
            r = Mt,
            Mt = sr(t.containerInfo),
            st(t, e),
            Mt = r,
            ut(e),
            a & 4 && n !== null && n.memoizedState.isDehydrated)
                try {
                    qa(t.containerInfo)
                } catch ($) {
                    Ne(e, e.return, $)
                }
            xu && (xu = !1,
            qd(e));
            break;
        case 4:
            a = Mt,
            Mt = sr(e.stateNode.containerInfo),
            st(t, e),
            ut(e),
            Mt = a;
            break;
        case 12:
            st(t, e),
            ut(e);
            break;
        case 31:
            st(t, e),
            ut(e),
            a & 4 && (a = e.updateQueue,
            a !== null && (e.updateQueue = null,
            Fi(e, a)));
            break;
        case 13:
            st(t, e),
            ut(e),
            e.child.flags & 8192 && e.memoizedState !== null != (n !== null && n.memoizedState !== null) && (Ji = ft()),
            a & 4 && (a = e.updateQueue,
            a !== null && (e.updateQueue = null,
            Fi(e, a)));
            break;
        case 22:
            r = e.memoizedState !== null;
            var C = n !== null && n.memoizedState !== null
              , j = tn
              , H = Ve;
            if (tn = j || r,
            Ve = H || C,
            st(t, e),
            Ve = H,
            tn = j,
            ut(e),
            a & 8192)
                e: for (t = e.stateNode,
                t._visibility = r ? t._visibility & -2 : t._visibility | 1,
                r && (n === null || C || tn || Ve || ea(e)),
                n = null,
                t = e; ; ) {
                    if (t.tag === 5 || t.tag === 26) {
                        if (n === null) {
                            C = n = t;
                            try {
                                if (o = C.stateNode,
                                r)
                                    h = o.style,
                                    typeof h.setProperty == "function" ? h.setProperty("display", "none", "important") : h.display = "none";
                                else {
                                    y = C.stateNode;
                                    var G = C.memoizedProps.style
                                      , D = G != null && G.hasOwnProperty("display") ? G.display : null;
                                    y.style.display = D == null || typeof D == "boolean" ? "" : ("" + D).trim()
                                }
                            } catch ($) {
                                Ne(C, C.return, $)
                            }
                        }
                    } else if (t.tag === 6) {
                        if (n === null) {
                            C = t;
                            try {
                                C.stateNode.nodeValue = r ? "" : C.memoizedProps
                            } catch ($) {
                                Ne(C, C.return, $)
                            }
                        }
                    } else if (t.tag === 18) {
                        if (n === null) {
                            C = t;
                            try {
                                var L = C.stateNode;
                                r ? Th(L, !0) : Th(C.stateNode, !1)
                            } catch ($) {
                                Ne(C, C.return, $)
                            }
                        }
                    } else if ((t.tag !== 22 && t.tag !== 23 || t.memoizedState === null || t === e) && t.child !== null) {
                        t.child.return = t,
                        t = t.child;
                        continue
                    }
                    if (t === e)
                        break e;
                    for (; t.sibling === null; ) {
                        if (t.return === null || t.return === e)
                            break e;
                        n === t && (n = null),
                        t = t.return
                    }
                    n === t && (n = null),
                    t.sibling.return = t.return,
                    t = t.sibling
                }
            a & 4 && (a = e.updateQueue,
            a !== null && (n = a.retryQueue,
            n !== null && (a.retryQueue = null,
            Fi(e, n))));
            break;
        case 19:
            st(t, e),
            ut(e),
            a & 4 && (a = e.updateQueue,
            a !== null && (e.updateQueue = null,
            Fi(e, a)));
            break;
        case 30:
            break;
        case 21:
            break;
        default:
            st(t, e),
            ut(e)
        }
    }
    function ut(e) {
        var t = e.flags;
        if (t & 2) {
            try {
                for (var n, a = e.return; a !== null; ) {
                    if (Rd(a)) {
                        n = a;
                        break
                    }
                    a = a.return
                }
                if (n == null)
                    throw Error(u(160));
                switch (n.tag) {
                case 27:
                    var r = n.stateNode
                      , o = yu(e);
                    Zi(e, o, r);
                    break;
                case 5:
                    var h = n.stateNode;
                    n.flags & 32 && (ua(h, ""),
                    n.flags &= -33);
                    var y = yu(e);
                    Zi(e, y, h);
                    break;
                case 3:
                case 4:
                    var C = n.stateNode.containerInfo
                      , j = yu(e);
                    vu(e, j, C);
                    break;
                default:
                    throw Error(u(161))
                }
            } catch (H) {
                Ne(e, e.return, H)
            }
            e.flags &= -3
        }
        t & 4096 && (e.flags &= -4097)
    }
    function qd(e) {
        if (e.subtreeFlags & 1024)
            for (e = e.child; e !== null; ) {
                var t = e;
                qd(t),
                t.tag === 5 && t.flags & 1024 && t.stateNode.reset(),
                e = e.sibling
            }
    }
    function an(e, t) {
        if (t.subtreeFlags & 8772)
            for (t = t.child; t !== null; )
                Md(e, t.alternate, t),
                t = t.sibling
    }
    function ea(e) {
        for (e = e.child; e !== null; ) {
            var t = e;
            switch (t.tag) {
            case 0:
            case 11:
            case 14:
            case 15:
                _n(4, t, t.return),
                ea(t);
                break;
            case 1:
                Bt(t, t.return);
                var n = t.stateNode;
                typeof n.componentWillUnmount == "function" && Td(t, t.return, n),
                ea(t);
                break;
            case 27:
                Ml(t.stateNode);
            case 26:
            case 5:
                Bt(t, t.return),
                ea(t);
                break;
            case 22:
                t.memoizedState === null && ea(t);
                break;
            case 30:
                ea(t);
                break;
            default:
                ea(t)
            }
            e = e.sibling
        }
    }
    function ln(e, t, n) {
        for (n = n && (t.subtreeFlags & 8772) !== 0,
        t = t.child; t !== null; ) {
            var a = t.alternate
              , r = e
              , o = t
              , h = o.flags;
            switch (o.tag) {
            case 0:
            case 11:
            case 15:
                ln(r, o, n),
                wl(4, o);
                break;
            case 1:
                if (ln(r, o, n),
                a = o,
                r = a.stateNode,
                typeof r.componentDidMount == "function")
                    try {
                        r.componentDidMount()
                    } catch (j) {
                        Ne(a, a.return, j)
                    }
                if (a = o,
                r = a.updateQueue,
                r !== null) {
                    var y = a.stateNode;
                    try {
                        var C = r.shared.hiddenCallbacks;
                        if (C !== null)
                            for (r.shared.hiddenCallbacks = null,
                            r = 0; r < C.length; r++)
                                pf(C[r], y)
                    } catch (j) {
                        Ne(a, a.return, j)
                    }
                }
                n && h & 64 && Nd(o),
                _l(o, o.return);
                break;
            case 27:
                jd(o);
            case 26:
            case 5:
                ln(r, o, n),
                n && a === null && h & 4 && Od(o),
                _l(o, o.return);
                break;
            case 12:
                ln(r, o, n);
                break;
            case 31:
                ln(r, o, n),
                n && h & 4 && Ud(r, o);
                break;
            case 13:
                ln(r, o, n),
                n && h & 4 && Hd(r, o);
                break;
            case 22:
                o.memoizedState === null && ln(r, o, n),
                _l(o, o.return);
                break;
            case 30:
                break;
            default:
                ln(r, o, n)
            }
            t = t.sibling
        }
    }
    function bu(e, t) {
        var n = null;
        e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool),
        e = null,
        t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool),
        e !== n && (e != null && e.refCount++,
        n != null && cl(n))
    }
    function Su(e, t) {
        e = null,
        t.alternate !== null && (e = t.alternate.memoizedState.cache),
        t = t.memoizedState.cache,
        t !== e && (t.refCount++,
        e != null && cl(e))
    }
    function zt(e, t, n, a) {
        if (t.subtreeFlags & 10256)
            for (t = t.child; t !== null; )
                kd(e, t, n, a),
                t = t.sibling
    }
    function kd(e, t, n, a) {
        var r = t.flags;
        switch (t.tag) {
        case 0:
        case 11:
        case 15:
            zt(e, t, n, a),
            r & 2048 && wl(9, t);
            break;
        case 1:
            zt(e, t, n, a);
            break;
        case 3:
            zt(e, t, n, a),
            r & 2048 && (e = null,
            t.alternate !== null && (e = t.alternate.memoizedState.cache),
            t = t.memoizedState.cache,
            t !== e && (t.refCount++,
            e != null && cl(e)));
            break;
        case 12:
            if (r & 2048) {
                zt(e, t, n, a),
                e = t.stateNode;
                try {
                    var o = t.memoizedProps
                      , h = o.id
                      , y = o.onPostCommit;
                    typeof y == "function" && y(h, t.alternate === null ? "mount" : "update", e.passiveEffectDuration, -0)
                } catch (C) {
                    Ne(t, t.return, C)
                }
            } else
                zt(e, t, n, a);
            break;
        case 31:
            zt(e, t, n, a);
            break;
        case 13:
            zt(e, t, n, a);
            break;
        case 23:
            break;
        case 22:
            o = t.stateNode,
            h = t.alternate,
            t.memoizedState !== null ? o._visibility & 2 ? zt(e, t, n, a) : Cl(e, t) : o._visibility & 2 ? zt(e, t, n, a) : (o._visibility |= 2,
            Ta(e, t, n, a, (t.subtreeFlags & 10256) !== 0 || !1)),
            r & 2048 && bu(h, t);
            break;
        case 24:
            zt(e, t, n, a),
            r & 2048 && Su(t.alternate, t);
            break;
        default:
            zt(e, t, n, a)
        }
    }
    function Ta(e, t, n, a, r) {
        for (r = r && ((t.subtreeFlags & 10256) !== 0 || !1),
        t = t.child; t !== null; ) {
            var o = e
              , h = t
              , y = n
              , C = a
              , j = h.flags;
            switch (h.tag) {
            case 0:
            case 11:
            case 15:
                Ta(o, h, y, C, r),
                wl(8, h);
                break;
            case 23:
                break;
            case 22:
                var H = h.stateNode;
                h.memoizedState !== null ? H._visibility & 2 ? Ta(o, h, y, C, r) : Cl(o, h) : (H._visibility |= 2,
                Ta(o, h, y, C, r)),
                r && j & 2048 && bu(h.alternate, h);
                break;
            case 24:
                Ta(o, h, y, C, r),
                r && j & 2048 && Su(h.alternate, h);
                break;
            default:
                Ta(o, h, y, C, r)
            }
            t = t.sibling
        }
    }
    function Cl(e, t) {
        if (t.subtreeFlags & 10256)
            for (t = t.child; t !== null; ) {
                var n = e
                  , a = t
                  , r = a.flags;
                switch (a.tag) {
                case 22:
                    Cl(n, a),
                    r & 2048 && bu(a.alternate, a);
                    break;
                case 24:
                    Cl(n, a),
                    r & 2048 && Su(a.alternate, a);
                    break;
                default:
                    Cl(n, a)
                }
                t = t.sibling
            }
    }
    var Al = 8192;
    function Oa(e, t, n) {
        if (e.subtreeFlags & Al)
            for (e = e.child; e !== null; )
                Gd(e, t, n),
                e = e.sibling
    }
    function Gd(e, t, n) {
        switch (e.tag) {
        case 26:
            Oa(e, t, n),
            e.flags & Al && e.memoizedState !== null && Cy(n, Mt, e.memoizedState, e.memoizedProps);
            break;
        case 5:
            Oa(e, t, n);
            break;
        case 3:
        case 4:
            var a = Mt;
            Mt = sr(e.stateNode.containerInfo),
            Oa(e, t, n),
            Mt = a;
            break;
        case 22:
            e.memoizedState === null && (a = e.alternate,
            a !== null && a.memoizedState !== null ? (a = Al,
            Al = 16777216,
            Oa(e, t, n),
            Al = a) : Oa(e, t, n));
            break;
        default:
            Oa(e, t, n)
        }
    }
    function Yd(e) {
        var t = e.alternate;
        if (t !== null && (e = t.child,
        e !== null)) {
            t.child = null;
            do
                t = e.sibling,
                e.sibling = null,
                e = t;
            while (e !== null)
        }
    }
    function Nl(e) {
        var t = e.deletions;
        if ((e.flags & 16) !== 0) {
            if (t !== null)
                for (var n = 0; n < t.length; n++) {
                    var a = t[n];
                    Fe = a,
                    Xd(a, e)
                }
            Yd(e)
        }
        if (e.subtreeFlags & 10256)
            for (e = e.child; e !== null; )
                Vd(e),
                e = e.sibling
    }
    function Vd(e) {
        switch (e.tag) {
        case 0:
        case 11:
        case 15:
            Nl(e),
            e.flags & 2048 && _n(9, e, e.return);
            break;
        case 3:
            Nl(e);
            break;
        case 12:
            Nl(e);
            break;
        case 22:
            var t = e.stateNode;
            e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3,
            Ki(e)) : Nl(e);
            break;
        default:
            Nl(e)
        }
    }
    function Ki(e) {
        var t = e.deletions;
        if ((e.flags & 16) !== 0) {
            if (t !== null)
                for (var n = 0; n < t.length; n++) {
                    var a = t[n];
                    Fe = a,
                    Xd(a, e)
                }
            Yd(e)
        }
        for (e = e.child; e !== null; ) {
            switch (t = e,
            t.tag) {
            case 0:
            case 11:
            case 15:
                _n(8, t, t.return),
                Ki(t);
                break;
            case 22:
                n = t.stateNode,
                n._visibility & 2 && (n._visibility &= -3,
                Ki(t));
                break;
            default:
                Ki(t)
            }
            e = e.sibling
        }
    }
    function Xd(e, t) {
        for (; Fe !== null; ) {
            var n = Fe;
            switch (n.tag) {
            case 0:
            case 11:
            case 15:
                _n(8, n, t);
                break;
            case 23:
            case 22:
                if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
                    var a = n.memoizedState.cachePool.pool;
                    a != null && a.refCount++
                }
                break;
            case 24:
                cl(n.memoizedState.cache)
            }
            if (a = n.child,
            a !== null)
                a.return = n,
                Fe = a;
            else
                e: for (n = e; Fe !== null; ) {
                    a = Fe;
                    var r = a.sibling
                      , o = a.return;
                    if (zd(a),
                    a === n) {
                        Fe = null;
                        break e
                    }
                    if (r !== null) {
                        r.return = o,
                        Fe = r;
                        break e
                    }
                    Fe = o
                }
        }
    }
    var k0 = {
        getCacheForType: function(e) {
            var t = We(ke)
              , n = t.data.get(e);
            return n === void 0 && (n = e(),
            t.data.set(e, n)),
            n
        },
        cacheSignal: function() {
            return We(ke).controller.signal
        }
    }
      , G0 = typeof WeakMap == "function" ? WeakMap : Map
      , Ee = 0
      , je = null
      , he = null
      , ge = 0
      , Ae = 0
      , vt = null
      , Cn = !1
      , Ra = !1
      , Eu = !1
      , rn = 0
      , Ue = 0
      , An = 0
      , ta = 0
      , wu = 0
      , xt = 0
      , ja = 0
      , Tl = null
      , ot = null
      , _u = !1
      , Ji = 0
      , Qd = 0
      , $i = 1 / 0
      , Wi = null
      , Nn = null
      , Xe = 0
      , Tn = null
      , Da = null
      , sn = 0
      , Cu = 0
      , Au = null
      , Zd = null
      , Ol = 0
      , Nu = null;
    function bt() {
        return (Ee & 2) !== 0 && ge !== 0 ? ge & -ge : U.T !== null ? Mu() : sc()
    }
    function Fd() {
        if (xt === 0)
            if ((ge & 536870912) === 0 || ve) {
                var e = ii;
                ii <<= 1,
                (ii & 3932160) === 0 && (ii = 262144),
                xt = e
            } else
                xt = 536870912;
        return e = pt.current,
        e !== null && (e.flags |= 32),
        xt
    }
    function ct(e, t, n) {
        (e === je && (Ae === 2 || Ae === 9) || e.cancelPendingCommit !== null) && (Ma(e, 0),
        On(e, ge, xt, !1)),
        $a(e, n),
        ((Ee & 2) === 0 || e !== je) && (e === je && ((Ee & 2) === 0 && (ta |= n),
        Ue === 4 && On(e, ge, xt, !1)),
        qt(e))
    }
    function Kd(e, t, n) {
        if ((Ee & 6) !== 0)
            throw Error(u(327));
        var a = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Ja(e, t)
          , r = a ? X0(e, t) : Ou(e, t, !0)
          , o = a;
        do {
            if (r === 0) {
                Ra && !a && On(e, t, 0, !1);
                break
            } else {
                if (n = e.current.alternate,
                o && !Y0(n)) {
                    r = Ou(e, t, !1),
                    o = !1;
                    continue
                }
                if (r === 2) {
                    if (o = t,
                    e.errorRecoveryDisabledLanes & o)
                        var h = 0;
                    else
                        h = e.pendingLanes & -536870913,
                        h = h !== 0 ? h : h & 536870912 ? 536870912 : 0;
                    if (h !== 0) {
                        t = h;
                        e: {
                            var y = e;
                            r = Tl;
                            var C = y.current.memoizedState.isDehydrated;
                            if (C && (Ma(y, h).flags |= 256),
                            h = Ou(y, h, !1),
                            h !== 2) {
                                if (Eu && !C) {
                                    y.errorRecoveryDisabledLanes |= o,
                                    ta |= o,
                                    r = 4;
                                    break e
                                }
                                o = ot,
                                ot = r,
                                o !== null && (ot === null ? ot = o : ot.push.apply(ot, o))
                            }
                            r = h
                        }
                        if (o = !1,
                        r !== 2)
                            continue
                    }
                }
                if (r === 1) {
                    Ma(e, 0),
                    On(e, t, 0, !0);
                    break
                }
                e: {
                    switch (a = e,
                    o = r,
                    o) {
                    case 0:
                    case 1:
                        throw Error(u(345));
                    case 4:
                        if ((t & 4194048) !== t)
                            break;
                    case 6:
                        On(a, t, xt, !Cn);
                        break e;
                    case 2:
                        ot = null;
                        break;
                    case 3:
                    case 5:
                        break;
                    default:
                        throw Error(u(329))
                    }
                    if ((t & 62914560) === t && (r = Ji + 300 - ft(),
                    10 < r)) {
                        if (On(a, t, xt, !Cn),
                        si(a, 0, !0) !== 0)
                            break e;
                        sn = t,
                        a.timeoutHandle = Ch(Jd.bind(null, a, n, ot, Wi, _u, t, xt, ta, ja, Cn, o, "Throttled", -0, 0), r);
                        break e
                    }
                    Jd(a, n, ot, Wi, _u, t, xt, ta, ja, Cn, o, null, -0, 0)
                }
            }
            break
        } while (!0);
        qt(e)
    }
    function Jd(e, t, n, a, r, o, h, y, C, j, H, G, D, L) {
        if (e.timeoutHandle = -1,
        G = t.subtreeFlags,
        G & 8192 || (G & 16785408) === 16785408) {
            G = {
                stylesheets: null,
                count: 0,
                imgCount: 0,
                imgBytes: 0,
                suspenseyImages: [],
                waitingForImages: !0,
                waitingForViewTransition: !1,
                unsuspend: Qt
            },
            Gd(t, o, G);
            var $ = (o & 62914560) === o ? Ji - ft() : (o & 4194048) === o ? Qd - ft() : 0;
            if ($ = Ay(G, $),
            $ !== null) {
                sn = o,
                e.cancelPendingCommit = $(ah.bind(null, e, t, o, n, a, r, h, y, C, H, G, null, D, L)),
                On(e, o, h, !j);
                return
            }
        }
        ah(e, t, o, n, a, r, h, y, C)
    }
    function Y0(e) {
        for (var t = e; ; ) {
            var n = t.tag;
            if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue,
            n !== null && (n = n.stores,
            n !== null)))
                for (var a = 0; a < n.length; a++) {
                    var r = n[a]
                      , o = r.getSnapshot;
                    r = r.value;
                    try {
                        if (!mt(o(), r))
                            return !1
                    } catch {
                        return !1
                    }
                }
            if (n = t.child,
            t.subtreeFlags & 16384 && n !== null)
                n.return = t,
                t = n;
            else {
                if (t === e)
                    break;
                for (; t.sibling === null; ) {
                    if (t.return === null || t.return === e)
                        return !0;
                    t = t.return
                }
                t.sibling.return = t.return,
                t = t.sibling
            }
        }
        return !0
    }
    function On(e, t, n, a) {
        t &= ~wu,
        t &= ~ta,
        e.suspendedLanes |= t,
        e.pingedLanes &= ~t,
        a && (e.warmLanes |= t),
        a = e.expirationTimes;
        for (var r = t; 0 < r; ) {
            var o = 31 - ht(r)
              , h = 1 << o;
            a[o] = -1,
            r &= ~h
        }
        n !== 0 && lc(e, n, t)
    }
    function Ii() {
        return (Ee & 6) === 0 ? (Rl(0),
        !1) : !0
    }
    function Tu() {
        if (he !== null) {
            if (Ae === 0)
                var e = he.return;
            else
                e = he,
                Jt = Zn = null,
                Xs(e),
                wa = null,
                dl = 0,
                e = he;
            for (; e !== null; )
                Ad(e.alternate, e),
                e = e.return;
            he = null
        }
    }
    function Ma(e, t) {
        var n = e.timeoutHandle;
        n !== -1 && (e.timeoutHandle = -1,
        uy(n)),
        n = e.cancelPendingCommit,
        n !== null && (e.cancelPendingCommit = null,
        n()),
        sn = 0,
        Tu(),
        je = e,
        he = n = Ft(e.current, null),
        ge = t,
        Ae = 0,
        vt = null,
        Cn = !1,
        Ra = Ja(e, t),
        Eu = !1,
        ja = xt = wu = ta = An = Ue = 0,
        ot = Tl = null,
        _u = !1,
        (t & 8) !== 0 && (t |= t & 32);
        var a = e.entangledLanes;
        if (a !== 0)
            for (e = e.entanglements,
            a &= t; 0 < a; ) {
                var r = 31 - ht(a)
                  , o = 1 << r;
                t |= e[r],
                a &= ~o
            }
        return rn = t,
        xi(),
        n
    }
    function $d(e, t) {
        se = null,
        U.H = bl,
        t === Ea || t === Ni ? (t = df(),
        Ae = 3) : t === Ds ? (t = df(),
        Ae = 4) : Ae = t === ru ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1,
        vt = t,
        he === null && (Ue = 1,
        Gi(e, _t(t, e.current)))
    }
    function Wd() {
        var e = pt.current;
        return e === null ? !0 : (ge & 4194048) === ge ? Tt === null : (ge & 62914560) === ge || (ge & 536870912) !== 0 ? e === Tt : !1
    }
    function Id() {
        var e = U.H;
        return U.H = bl,
        e === null ? bl : e
    }
    function Pd() {
        var e = U.A;
        return U.A = k0,
        e
    }
    function Pi() {
        Ue = 4,
        Cn || (ge & 4194048) !== ge && pt.current !== null || (Ra = !0),
        (An & 134217727) === 0 && (ta & 134217727) === 0 || je === null || On(je, ge, xt, !1)
    }
    function Ou(e, t, n) {
        var a = Ee;
        Ee |= 2;
        var r = Id()
          , o = Pd();
        (je !== e || ge !== t) && (Wi = null,
        Ma(e, t)),
        t = !1;
        var h = Ue;
        e: do
            try {
                if (Ae !== 0 && he !== null) {
                    var y = he
                      , C = vt;
                    switch (Ae) {
                    case 8:
                        Tu(),
                        h = 6;
                        break e;
                    case 3:
                    case 2:
                    case 9:
                    case 6:
                        pt.current === null && (t = !0);
                        var j = Ae;
                        if (Ae = 0,
                        vt = null,
                        za(e, y, C, j),
                        n && Ra) {
                            h = 0;
                            break e
                        }
                        break;
                    default:
                        j = Ae,
                        Ae = 0,
                        vt = null,
                        za(e, y, C, j)
                    }
                }
                V0(),
                h = Ue;
                break
            } catch (H) {
                $d(e, H)
            }
        while (!0);
        return t && e.shellSuspendCounter++,
        Jt = Zn = null,
        Ee = a,
        U.H = r,
        U.A = o,
        he === null && (je = null,
        ge = 0,
        xi()),
        h
    }
    function V0() {
        for (; he !== null; )
            eh(he)
    }
    function X0(e, t) {
        var n = Ee;
        Ee |= 2;
        var a = Id()
          , r = Pd();
        je !== e || ge !== t ? (Wi = null,
        $i = ft() + 500,
        Ma(e, t)) : Ra = Ja(e, t);
        e: do
            try {
                if (Ae !== 0 && he !== null) {
                    t = he;
                    var o = vt;
                    t: switch (Ae) {
                    case 1:
                        Ae = 0,
                        vt = null,
                        za(e, t, o, 1);
                        break;
                    case 2:
                    case 9:
                        if (cf(o)) {
                            Ae = 0,
                            vt = null,
                            th(t);
                            break
                        }
                        t = function() {
                            Ae !== 2 && Ae !== 9 || je !== e || (Ae = 7),
                            qt(e)
                        }
                        ,
                        o.then(t, t);
                        break e;
                    case 3:
                        Ae = 7;
                        break e;
                    case 4:
                        Ae = 5;
                        break e;
                    case 7:
                        cf(o) ? (Ae = 0,
                        vt = null,
                        th(t)) : (Ae = 0,
                        vt = null,
                        za(e, t, o, 7));
                        break;
                    case 5:
                        var h = null;
                        switch (he.tag) {
                        case 26:
                            h = he.memoizedState;
                        case 5:
                        case 27:
                            var y = he;
                            if (h ? kh(h) : y.stateNode.complete) {
                                Ae = 0,
                                vt = null;
                                var C = y.sibling;
                                if (C !== null)
                                    he = C;
                                else {
                                    var j = y.return;
                                    j !== null ? (he = j,
                                    er(j)) : he = null
                                }
                                break t
                            }
                        }
                        Ae = 0,
                        vt = null,
                        za(e, t, o, 5);
                        break;
                    case 6:
                        Ae = 0,
                        vt = null,
                        za(e, t, o, 6);
                        break;
                    case 8:
                        Tu(),
                        Ue = 6;
                        break e;
                    default:
                        throw Error(u(462))
                    }
                }
                Q0();
                break
            } catch (H) {
                $d(e, H)
            }
        while (!0);
        return Jt = Zn = null,
        U.H = a,
        U.A = r,
        Ee = n,
        he !== null ? 0 : (je = null,
        ge = 0,
        xi(),
        Ue)
    }
    function Q0() {
        for (; he !== null && !mp(); )
            eh(he)
    }
    function eh(e) {
        var t = _d(e.alternate, e, rn);
        e.memoizedProps = e.pendingProps,
        t === null ? er(e) : he = t
    }
    function th(e) {
        var t = e
          , n = t.alternate;
        switch (t.tag) {
        case 15:
        case 0:
            t = vd(n, t, t.pendingProps, t.type, void 0, ge);
            break;
        case 11:
            t = vd(n, t, t.pendingProps, t.type.render, t.ref, ge);
            break;
        case 5:
            Xs(t);
        default:
            Ad(n, t),
            t = he = Ic(t, rn),
            t = _d(n, t, rn)
        }
        e.memoizedProps = e.pendingProps,
        t === null ? er(e) : he = t
    }
    function za(e, t, n, a) {
        Jt = Zn = null,
        Xs(t),
        wa = null,
        dl = 0;
        var r = t.return;
        try {
            if (M0(e, r, t, n, ge)) {
                Ue = 1,
                Gi(e, _t(n, e.current)),
                he = null;
                return
            }
        } catch (o) {
            if (r !== null)
                throw he = r,
                o;
            Ue = 1,
            Gi(e, _t(n, e.current)),
            he = null;
            return
        }
        t.flags & 32768 ? (ve || a === 1 ? e = !0 : Ra || (ge & 536870912) !== 0 ? e = !1 : (Cn = e = !0,
        (a === 2 || a === 9 || a === 3 || a === 6) && (a = pt.current,
        a !== null && a.tag === 13 && (a.flags |= 16384))),
        nh(t, e)) : er(t)
    }
    function er(e) {
        var t = e;
        do {
            if ((t.flags & 32768) !== 0) {
                nh(t, Cn);
                return
            }
            e = t.return;
            var n = U0(t.alternate, t, rn);
            if (n !== null) {
                he = n;
                return
            }
            if (t = t.sibling,
            t !== null) {
                he = t;
                return
            }
            he = t = e
        } while (t !== null);
        Ue === 0 && (Ue = 5)
    }
    function nh(e, t) {
        do {
            var n = H0(e.alternate, e);
            if (n !== null) {
                n.flags &= 32767,
                he = n;
                return
            }
            if (n = e.return,
            n !== null && (n.flags |= 32768,
            n.subtreeFlags = 0,
            n.deletions = null),
            !t && (e = e.sibling,
            e !== null)) {
                he = e;
                return
            }
            he = e = n
        } while (e !== null);
        Ue = 6,
        he = null
    }
    function ah(e, t, n, a, r, o, h, y, C) {
        e.cancelPendingCommit = null;
        do
            tr();
        while (Xe !== 0);
        if ((Ee & 6) !== 0)
            throw Error(u(327));
        if (t !== null) {
            if (t === e.current)
                throw Error(u(177));
            if (o = t.lanes | t.childLanes,
            o |= ys,
            _p(e, n, o, h, y, C),
            e === je && (he = je = null,
            ge = 0),
            Da = t,
            Tn = e,
            sn = n,
            Cu = o,
            Au = r,
            Zd = a,
            (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? (e.callbackNode = null,
            e.callbackPriority = 0,
            J0(ai, function() {
                return uh(),
                null
            })) : (e.callbackNode = null,
            e.callbackPriority = 0),
            a = (t.flags & 13878) !== 0,
            (t.subtreeFlags & 13878) !== 0 || a) {
                a = U.T,
                U.T = null,
                r = X.p,
                X.p = 2,
                h = Ee,
                Ee |= 4;
                try {
                    B0(e, t, n)
                } finally {
                    Ee = h,
                    X.p = r,
                    U.T = a
                }
            }
            Xe = 1,
            lh(),
            ih(),
            rh()
        }
    }
    function lh() {
        if (Xe === 1) {
            Xe = 0;
            var e = Tn
              , t = Da
              , n = (t.flags & 13878) !== 0;
            if ((t.subtreeFlags & 13878) !== 0 || n) {
                n = U.T,
                U.T = null;
                var a = X.p;
                X.p = 2;
                var r = Ee;
                Ee |= 4;
                try {
                    Bd(t, e);
                    var o = Gu
                      , h = Vc(e.containerInfo)
                      , y = o.focusedElem
                      , C = o.selectionRange;
                    if (h !== y && y && y.ownerDocument && Yc(y.ownerDocument.documentElement, y)) {
                        if (C !== null && ds(y)) {
                            var j = C.start
                              , H = C.end;
                            if (H === void 0 && (H = j),
                            "selectionStart"in y)
                                y.selectionStart = j,
                                y.selectionEnd = Math.min(H, y.value.length);
                            else {
                                var G = y.ownerDocument || document
                                  , D = G && G.defaultView || window;
                                if (D.getSelection) {
                                    var L = D.getSelection()
                                      , $ = y.textContent.length
                                      , ae = Math.min(C.start, $)
                                      , Re = C.end === void 0 ? ae : Math.min(C.end, $);
                                    !L.extend && ae > Re && (h = Re,
                                    Re = ae,
                                    ae = h);
                                    var O = Gc(y, ae)
                                      , N = Gc(y, Re);
                                    if (O && N && (L.rangeCount !== 1 || L.anchorNode !== O.node || L.anchorOffset !== O.offset || L.focusNode !== N.node || L.focusOffset !== N.offset)) {
                                        var R = G.createRange();
                                        R.setStart(O.node, O.offset),
                                        L.removeAllRanges(),
                                        ae > Re ? (L.addRange(R),
                                        L.extend(N.node, N.offset)) : (R.setEnd(N.node, N.offset),
                                        L.addRange(R))
                                    }
                                }
                            }
                        }
                        for (G = [],
                        L = y; L = L.parentNode; )
                            L.nodeType === 1 && G.push({
                                element: L,
                                left: L.scrollLeft,
                                top: L.scrollTop
                            });
                        for (typeof y.focus == "function" && y.focus(),
                        y = 0; y < G.length; y++) {
                            var q = G[y];
                            q.element.scrollLeft = q.left,
                            q.element.scrollTop = q.top
                        }
                    }
                    hr = !!ku,
                    Gu = ku = null
                } finally {
                    Ee = r,
                    X.p = a,
                    U.T = n
                }
            }
            e.current = t,
            Xe = 2
        }
    }
    function ih() {
        if (Xe === 2) {
            Xe = 0;
            var e = Tn
              , t = Da
              , n = (t.flags & 8772) !== 0;
            if ((t.subtreeFlags & 8772) !== 0 || n) {
                n = U.T,
                U.T = null;
                var a = X.p;
                X.p = 2;
                var r = Ee;
                Ee |= 4;
                try {
                    Md(e, t.alternate, t)
                } finally {
                    Ee = r,
                    X.p = a,
                    U.T = n
                }
            }
            Xe = 3
        }
    }
    function rh() {
        if (Xe === 4 || Xe === 3) {
            Xe = 0,
            gp();
            var e = Tn
              , t = Da
              , n = sn
              , a = Zd;
            (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? Xe = 5 : (Xe = 0,
            Da = Tn = null,
            sh(e, e.pendingLanes));
            var r = e.pendingLanes;
            if (r === 0 && (Nn = null),
            Fr(n),
            t = t.stateNode,
            dt && typeof dt.onCommitFiberRoot == "function")
                try {
                    dt.onCommitFiberRoot(Ka, t, void 0, (t.current.flags & 128) === 128)
                } catch {}
            if (a !== null) {
                t = U.T,
                r = X.p,
                X.p = 2,
                U.T = null;
                try {
                    for (var o = e.onRecoverableError, h = 0; h < a.length; h++) {
                        var y = a[h];
                        o(y.value, {
                            componentStack: y.stack
                        })
                    }
                } finally {
                    U.T = t,
                    X.p = r
                }
            }
            (sn & 3) !== 0 && tr(),
            qt(e),
            r = e.pendingLanes,
            (n & 261930) !== 0 && (r & 42) !== 0 ? e === Nu ? Ol++ : (Ol = 0,
            Nu = e) : Ol = 0,
            Rl(0)
        }
    }
    function sh(e, t) {
        (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache,
        t != null && (e.pooledCache = null,
        cl(t)))
    }
    function tr() {
        return lh(),
        ih(),
        rh(),
        uh()
    }
    function uh() {
        if (Xe !== 5)
            return !1;
        var e = Tn
          , t = Cu;
        Cu = 0;
        var n = Fr(sn)
          , a = U.T
          , r = X.p;
        try {
            X.p = 32 > n ? 32 : n,
            U.T = null,
            n = Au,
            Au = null;
            var o = Tn
              , h = sn;
            if (Xe = 0,
            Da = Tn = null,
            sn = 0,
            (Ee & 6) !== 0)
                throw Error(u(331));
            var y = Ee;
            if (Ee |= 4,
            Vd(o.current),
            kd(o, o.current, h, n),
            Ee = y,
            Rl(0, !1),
            dt && typeof dt.onPostCommitFiberRoot == "function")
                try {
                    dt.onPostCommitFiberRoot(Ka, o)
                } catch {}
            return !0
        } finally {
            X.p = r,
            U.T = a,
            sh(e, t)
        }
    }
    function oh(e, t, n) {
        t = _t(n, t),
        t = iu(e.stateNode, t, 2),
        e = Sn(e, t, 2),
        e !== null && ($a(e, 2),
        qt(e))
    }
    function Ne(e, t, n) {
        if (e.tag === 3)
            oh(e, e, n);
        else
            for (; t !== null; ) {
                if (t.tag === 3) {
                    oh(t, e, n);
                    break
                } else if (t.tag === 1) {
                    var a = t.stateNode;
                    if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Nn === null || !Nn.has(a))) {
                        e = _t(n, e),
                        n = cd(2),
                        a = Sn(t, n, 2),
                        a !== null && (fd(n, a, t, e),
                        $a(a, 2),
                        qt(a));
                        break
                    }
                }
                t = t.return
            }
    }
    function Ru(e, t, n) {
        var a = e.pingCache;
        if (a === null) {
            a = e.pingCache = new G0;
            var r = new Set;
            a.set(t, r)
        } else
            r = a.get(t),
            r === void 0 && (r = new Set,
            a.set(t, r));
        r.has(n) || (Eu = !0,
        r.add(n),
        e = Z0.bind(null, e, t, n),
        t.then(e, e))
    }
    function Z0(e, t, n) {
        var a = e.pingCache;
        a !== null && a.delete(t),
        e.pingedLanes |= e.suspendedLanes & n,
        e.warmLanes &= ~n,
        je === e && (ge & n) === n && (Ue === 4 || Ue === 3 && (ge & 62914560) === ge && 300 > ft() - Ji ? (Ee & 2) === 0 && Ma(e, 0) : wu |= n,
        ja === ge && (ja = 0)),
        qt(e)
    }
    function ch(e, t) {
        t === 0 && (t = ac()),
        e = Vn(e, t),
        e !== null && ($a(e, t),
        qt(e))
    }
    function F0(e) {
        var t = e.memoizedState
          , n = 0;
        t !== null && (n = t.retryLane),
        ch(e, n)
    }
    function K0(e, t) {
        var n = 0;
        switch (e.tag) {
        case 31:
        case 13:
            var a = e.stateNode
              , r = e.memoizedState;
            r !== null && (n = r.retryLane);
            break;
        case 19:
            a = e.stateNode;
            break;
        case 22:
            a = e.stateNode._retryCache;
            break;
        default:
            throw Error(u(314))
        }
        a !== null && a.delete(t),
        ch(e, n)
    }
    function J0(e, t) {
        return Vr(e, t)
    }
    var nr = null
      , La = null
      , ju = !1
      , ar = !1
      , Du = !1
      , Rn = 0;
    function qt(e) {
        e !== La && e.next === null && (La === null ? nr = La = e : La = La.next = e),
        ar = !0,
        ju || (ju = !0,
        W0())
    }
    function Rl(e, t) {
        if (!Du && ar) {
            Du = !0;
            do
                for (var n = !1, a = nr; a !== null; ) {
                    if (e !== 0) {
                        var r = a.pendingLanes;
                        if (r === 0)
                            var o = 0;
                        else {
                            var h = a.suspendedLanes
                              , y = a.pingedLanes;
                            o = (1 << 31 - ht(42 | e) + 1) - 1,
                            o &= r & ~(h & ~y),
                            o = o & 201326741 ? o & 201326741 | 1 : o ? o | 2 : 0
                        }
                        o !== 0 && (n = !0,
                        mh(a, o))
                    } else
                        o = ge,
                        o = si(a, a === je ? o : 0, a.cancelPendingCommit !== null || a.timeoutHandle !== -1),
                        (o & 3) === 0 || Ja(a, o) || (n = !0,
                        mh(a, o));
                    a = a.next
                }
            while (n);
            Du = !1
        }
    }
    function $0() {
        fh()
    }
    function fh() {
        ar = ju = !1;
        var e = 0;
        Rn !== 0 && sy() && (e = Rn);
        for (var t = ft(), n = null, a = nr; a !== null; ) {
            var r = a.next
              , o = dh(a, t);
            o === 0 ? (a.next = null,
            n === null ? nr = r : n.next = r,
            r === null && (La = n)) : (n = a,
            (e !== 0 || (o & 3) !== 0) && (ar = !0)),
            a = r
        }
        Xe !== 0 && Xe !== 5 || Rl(e),
        Rn !== 0 && (Rn = 0)
    }
    function dh(e, t) {
        for (var n = e.suspendedLanes, a = e.pingedLanes, r = e.expirationTimes, o = e.pendingLanes & -62914561; 0 < o; ) {
            var h = 31 - ht(o)
              , y = 1 << h
              , C = r[h];
            C === -1 ? ((y & n) === 0 || (y & a) !== 0) && (r[h] = wp(y, t)) : C <= t && (e.expiredLanes |= y),
            o &= ~y
        }
        if (t = je,
        n = ge,
        n = si(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1),
        a = e.callbackNode,
        n === 0 || e === t && (Ae === 2 || Ae === 9) || e.cancelPendingCommit !== null)
            return a !== null && a !== null && Xr(a),
            e.callbackNode = null,
            e.callbackPriority = 0;
        if ((n & 3) === 0 || Ja(e, n)) {
            if (t = n & -n,
            t === e.callbackPriority)
                return t;
            switch (a !== null && Xr(a),
            Fr(n)) {
            case 2:
            case 8:
                n = tc;
                break;
            case 32:
                n = ai;
                break;
            case 268435456:
                n = nc;
                break;
            default:
                n = ai
            }
            return a = hh.bind(null, e),
            n = Vr(n, a),
            e.callbackPriority = t,
            e.callbackNode = n,
            t
        }
        return a !== null && a !== null && Xr(a),
        e.callbackPriority = 2,
        e.callbackNode = null,
        2
    }
    function hh(e, t) {
        if (Xe !== 0 && Xe !== 5)
            return e.callbackNode = null,
            e.callbackPriority = 0,
            null;
        var n = e.callbackNode;
        if (tr() && e.callbackNode !== n)
            return null;
        var a = ge;
        return a = si(e, e === je ? a : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1),
        a === 0 ? null : (Kd(e, a, t),
        dh(e, ft()),
        e.callbackNode != null && e.callbackNode === n ? hh.bind(null, e) : null)
    }
    function mh(e, t) {
        if (tr())
            return null;
        Kd(e, t, !0)
    }
    function W0() {
        oy(function() {
            (Ee & 6) !== 0 ? Vr(ec, $0) : fh()
        })
    }
    function Mu() {
        if (Rn === 0) {
            var e = ba;
            e === 0 && (e = li,
            li <<= 1,
            (li & 261888) === 0 && (li = 256)),
            Rn = e
        }
        return Rn
    }
    function gh(e) {
        return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : fi("" + e)
    }
    function ph(e, t) {
        var n = t.ownerDocument.createElement("input");
        return n.name = t.name,
        n.value = t.value,
        e.id && n.setAttribute("form", e.id),
        t.parentNode.insertBefore(n, t),
        e = new FormData(e),
        n.parentNode.removeChild(n),
        e
    }
    function I0(e, t, n, a, r) {
        if (t === "submit" && n && n.stateNode === r) {
            var o = gh((r[lt] || null).action)
              , h = a.submitter;
            h && (t = (t = h[lt] || null) ? gh(t.formAction) : h.getAttribute("formAction"),
            t !== null && (o = t,
            h = null));
            var y = new gi("action","action",null,a,r);
            e.push({
                event: y,
                listeners: [{
                    instance: null,
                    listener: function() {
                        if (a.defaultPrevented) {
                            if (Rn !== 0) {
                                var C = h ? ph(r, h) : new FormData(r);
                                Ps(n, {
                                    pending: !0,
                                    data: C,
                                    method: r.method,
                                    action: o
                                }, null, C)
                            }
                        } else
                            typeof o == "function" && (y.preventDefault(),
                            C = h ? ph(r, h) : new FormData(r),
                            Ps(n, {
                                pending: !0,
                                data: C,
                                method: r.method,
                                action: o
                            }, o, C))
                    },
                    currentTarget: r
                }]
            })
        }
    }
    for (var zu = 0; zu < ps.length; zu++) {
        var Lu = ps[zu]
          , P0 = Lu.toLowerCase()
          , ey = Lu[0].toUpperCase() + Lu.slice(1);
        Dt(P0, "on" + ey)
    }
    Dt(Zc, "onAnimationEnd"),
    Dt(Fc, "onAnimationIteration"),
    Dt(Kc, "onAnimationStart"),
    Dt("dblclick", "onDoubleClick"),
    Dt("focusin", "onFocus"),
    Dt("focusout", "onBlur"),
    Dt(p0, "onTransitionRun"),
    Dt(y0, "onTransitionStart"),
    Dt(v0, "onTransitionCancel"),
    Dt(Jc, "onTransitionEnd"),
    ra("onMouseEnter", ["mouseout", "mouseover"]),
    ra("onMouseLeave", ["mouseout", "mouseover"]),
    ra("onPointerEnter", ["pointerout", "pointerover"]),
    ra("onPointerLeave", ["pointerout", "pointerover"]),
    qn("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")),
    qn("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),
    qn("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]),
    qn("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")),
    qn("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")),
    qn("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
    var jl = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" ")
      , ty = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(jl));
    function yh(e, t) {
        t = (t & 4) !== 0;
        for (var n = 0; n < e.length; n++) {
            var a = e[n]
              , r = a.event;
            a = a.listeners;
            e: {
                var o = void 0;
                if (t)
                    for (var h = a.length - 1; 0 <= h; h--) {
                        var y = a[h]
                          , C = y.instance
                          , j = y.currentTarget;
                        if (y = y.listener,
                        C !== o && r.isPropagationStopped())
                            break e;
                        o = y,
                        r.currentTarget = j;
                        try {
                            o(r)
                        } catch (H) {
                            vi(H)
                        }
                        r.currentTarget = null,
                        o = C
                    }
                else
                    for (h = 0; h < a.length; h++) {
                        if (y = a[h],
                        C = y.instance,
                        j = y.currentTarget,
                        y = y.listener,
                        C !== o && r.isPropagationStopped())
                            break e;
                        o = y,
                        r.currentTarget = j;
                        try {
                            o(r)
                        } catch (H) {
                            vi(H)
                        }
                        r.currentTarget = null,
                        o = C
                    }
            }
        }
    }
    function me(e, t) {
        var n = t[Kr];
        n === void 0 && (n = t[Kr] = new Set);
        var a = e + "__bubble";
        n.has(a) || (vh(t, e, 2, !1),
        n.add(a))
    }
    function Uu(e, t, n) {
        var a = 0;
        t && (a |= 4),
        vh(n, e, a, t)
    }
    var lr = "_reactListening" + Math.random().toString(36).slice(2);
    function Hu(e) {
        if (!e[lr]) {
            e[lr] = !0,
            cc.forEach(function(n) {
                n !== "selectionchange" && (ty.has(n) || Uu(n, !1, e),
                Uu(n, !0, e))
            });
            var t = e.nodeType === 9 ? e : e.ownerDocument;
            t === null || t[lr] || (t[lr] = !0,
            Uu("selectionchange", !1, t))
        }
    }
    function vh(e, t, n, a) {
        switch (Fh(t)) {
        case 2:
            var r = Oy;
            break;
        case 8:
            r = Ry;
            break;
        default:
            r = Iu
        }
        n = r.bind(null, t, n, e),
        r = void 0,
        !as || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (r = !0),
        a ? r !== void 0 ? e.addEventListener(t, n, {
            capture: !0,
            passive: r
        }) : e.addEventListener(t, n, !0) : r !== void 0 ? e.addEventListener(t, n, {
            passive: r
        }) : e.addEventListener(t, n, !1)
    }
    function Bu(e, t, n, a, r) {
        var o = a;
        if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
            e: for (; ; ) {
                if (a === null)
                    return;
                var h = a.tag;
                if (h === 3 || h === 4) {
                    var y = a.stateNode.containerInfo;
                    if (y === r)
                        break;
                    if (h === 4)
                        for (h = a.return; h !== null; ) {
                            var C = h.tag;
                            if ((C === 3 || C === 4) && h.stateNode.containerInfo === r)
                                return;
                            h = h.return
                        }
                    for (; y !== null; ) {
                        if (h = aa(y),
                        h === null)
                            return;
                        if (C = h.tag,
                        C === 5 || C === 6 || C === 26 || C === 27) {
                            a = o = h;
                            continue e
                        }
                        y = y.parentNode
                    }
                }
                a = a.return
            }
        Ec(function() {
            var j = o
              , H = ts(n)
              , G = [];
            e: {
                var D = $c.get(e);
                if (D !== void 0) {
                    var L = gi
                      , $ = e;
                    switch (e) {
                    case "keypress":
                        if (hi(n) === 0)
                            break e;
                    case "keydown":
                    case "keyup":
                        L = Kp;
                        break;
                    case "focusin":
                        $ = "focus",
                        L = ss;
                        break;
                    case "focusout":
                        $ = "blur",
                        L = ss;
                        break;
                    case "beforeblur":
                    case "afterblur":
                        L = ss;
                        break;
                    case "click":
                        if (n.button === 2)
                            break e;
                    case "auxclick":
                    case "dblclick":
                    case "mousedown":
                    case "mousemove":
                    case "mouseup":
                    case "mouseout":
                    case "mouseover":
                    case "contextmenu":
                        L = Cc;
                        break;
                    case "drag":
                    case "dragend":
                    case "dragenter":
                    case "dragexit":
                    case "dragleave":
                    case "dragover":
                    case "dragstart":
                    case "drop":
                        L = Up;
                        break;
                    case "touchcancel":
                    case "touchend":
                    case "touchmove":
                    case "touchstart":
                        L = Wp;
                        break;
                    case Zc:
                    case Fc:
                    case Kc:
                        L = qp;
                        break;
                    case Jc:
                        L = Pp;
                        break;
                    case "scroll":
                    case "scrollend":
                        L = zp;
                        break;
                    case "wheel":
                        L = t0;
                        break;
                    case "copy":
                    case "cut":
                    case "paste":
                        L = Gp;
                        break;
                    case "gotpointercapture":
                    case "lostpointercapture":
                    case "pointercancel":
                    case "pointerdown":
                    case "pointermove":
                    case "pointerout":
                    case "pointerover":
                    case "pointerup":
                        L = Nc;
                        break;
                    case "toggle":
                    case "beforetoggle":
                        L = a0
                    }
                    var ae = (t & 4) !== 0
                      , Re = !ae && (e === "scroll" || e === "scrollend")
                      , O = ae ? D !== null ? D + "Capture" : null : D;
                    ae = [];
                    for (var N = j, R; N !== null; ) {
                        var q = N;
                        if (R = q.stateNode,
                        q = q.tag,
                        q !== 5 && q !== 26 && q !== 27 || R === null || O === null || (q = Pa(N, O),
                        q != null && ae.push(Dl(N, q, R))),
                        Re)
                            break;
                        N = N.return
                    }
                    0 < ae.length && (D = new L(D,$,null,n,H),
                    G.push({
                        event: D,
                        listeners: ae
                    }))
                }
            }
            if ((t & 7) === 0) {
                e: {
                    if (D = e === "mouseover" || e === "pointerover",
                    L = e === "mouseout" || e === "pointerout",
                    D && n !== es && ($ = n.relatedTarget || n.fromElement) && (aa($) || $[na]))
                        break e;
                    if ((L || D) && (D = H.window === H ? H : (D = H.ownerDocument) ? D.defaultView || D.parentWindow : window,
                    L ? ($ = n.relatedTarget || n.toElement,
                    L = j,
                    $ = $ ? aa($) : null,
                    $ !== null && (Re = f($),
                    ae = $.tag,
                    $ !== Re || ae !== 5 && ae !== 27 && ae !== 6) && ($ = null)) : (L = null,
                    $ = j),
                    L !== $)) {
                        if (ae = Cc,
                        q = "onMouseLeave",
                        O = "onMouseEnter",
                        N = "mouse",
                        (e === "pointerout" || e === "pointerover") && (ae = Nc,
                        q = "onPointerLeave",
                        O = "onPointerEnter",
                        N = "pointer"),
                        Re = L == null ? D : Ia(L),
                        R = $ == null ? D : Ia($),
                        D = new ae(q,N + "leave",L,n,H),
                        D.target = Re,
                        D.relatedTarget = R,
                        q = null,
                        aa(H) === j && (ae = new ae(O,N + "enter",$,n,H),
                        ae.target = R,
                        ae.relatedTarget = Re,
                        q = ae),
                        Re = q,
                        L && $)
                            t: {
                                for (ae = ny,
                                O = L,
                                N = $,
                                R = 0,
                                q = O; q; q = ae(q))
                                    R++;
                                q = 0;
                                for (var ee = N; ee; ee = ae(ee))
                                    q++;
                                for (; 0 < R - q; )
                                    O = ae(O),
                                    R--;
                                for (; 0 < q - R; )
                                    N = ae(N),
                                    q--;
                                for (; R--; ) {
                                    if (O === N || N !== null && O === N.alternate) {
                                        ae = O;
                                        break t
                                    }
                                    O = ae(O),
                                    N = ae(N)
                                }
                                ae = null
                            }
                        else
                            ae = null;
                        L !== null && xh(G, D, L, ae, !1),
                        $ !== null && Re !== null && xh(G, Re, $, ae, !0)
                    }
                }
                e: {
                    if (D = j ? Ia(j) : window,
                    L = D.nodeName && D.nodeName.toLowerCase(),
                    L === "select" || L === "input" && D.type === "file")
                        var be = Lc;
                    else if (Mc(D))
                        if (Uc)
                            be = h0;
                        else {
                            be = f0;
                            var P = c0
                        }
                    else
                        L = D.nodeName,
                        !L || L.toLowerCase() !== "input" || D.type !== "checkbox" && D.type !== "radio" ? j && Pr(j.elementType) && (be = Lc) : be = d0;
                    if (be && (be = be(e, j))) {
                        zc(G, be, n, H);
                        break e
                    }
                    P && P(e, D, j),
                    e === "focusout" && j && D.type === "number" && j.memoizedProps.value != null && Ir(D, "number", D.value)
                }
                switch (P = j ? Ia(j) : window,
                e) {
                case "focusin":
                    (Mc(P) || P.contentEditable === "true") && (da = P,
                    hs = j,
                    sl = null);
                    break;
                case "focusout":
                    sl = hs = da = null;
                    break;
                case "mousedown":
                    ms = !0;
                    break;
                case "contextmenu":
                case "mouseup":
                case "dragend":
                    ms = !1,
                    Xc(G, n, H);
                    break;
                case "selectionchange":
                    if (g0)
                        break;
                case "keydown":
                case "keyup":
                    Xc(G, n, H)
                }
                var ce;
                if (os)
                    e: {
                        switch (e) {
                        case "compositionstart":
                            var pe = "onCompositionStart";
                            break e;
                        case "compositionend":
                            pe = "onCompositionEnd";
                            break e;
                        case "compositionupdate":
                            pe = "onCompositionUpdate";
                            break e
                        }
                        pe = void 0
                    }
                else
                    fa ? jc(e, n) && (pe = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (pe = "onCompositionStart");
                pe && (Tc && n.locale !== "ko" && (fa || pe !== "onCompositionStart" ? pe === "onCompositionEnd" && fa && (ce = wc()) : (mn = H,
                ls = "value"in mn ? mn.value : mn.textContent,
                fa = !0)),
                P = ir(j, pe),
                0 < P.length && (pe = new Ac(pe,e,null,n,H),
                G.push({
                    event: pe,
                    listeners: P
                }),
                ce ? pe.data = ce : (ce = Dc(n),
                ce !== null && (pe.data = ce)))),
                (ce = i0 ? r0(e, n) : s0(e, n)) && (pe = ir(j, "onBeforeInput"),
                0 < pe.length && (P = new Ac("onBeforeInput","beforeinput",null,n,H),
                G.push({
                    event: P,
                    listeners: pe
                }),
                P.data = ce)),
                I0(G, e, j, n, H)
            }
            yh(G, t)
        })
    }
    function Dl(e, t, n) {
        return {
            instance: e,
            listener: t,
            currentTarget: n
        }
    }
    function ir(e, t) {
        for (var n = t + "Capture", a = []; e !== null; ) {
            var r = e
              , o = r.stateNode;
            if (r = r.tag,
            r !== 5 && r !== 26 && r !== 27 || o === null || (r = Pa(e, n),
            r != null && a.unshift(Dl(e, r, o)),
            r = Pa(e, t),
            r != null && a.push(Dl(e, r, o))),
            e.tag === 3)
                return a;
            e = e.return
        }
        return []
    }
    function ny(e) {
        if (e === null)
            return null;
        do
            e = e.return;
        while (e && e.tag !== 5 && e.tag !== 27);
        return e || null
    }
    function xh(e, t, n, a, r) {
        for (var o = t._reactName, h = []; n !== null && n !== a; ) {
            var y = n
              , C = y.alternate
              , j = y.stateNode;
            if (y = y.tag,
            C !== null && C === a)
                break;
            y !== 5 && y !== 26 && y !== 27 || j === null || (C = j,
            r ? (j = Pa(n, o),
            j != null && h.unshift(Dl(n, j, C))) : r || (j = Pa(n, o),
            j != null && h.push(Dl(n, j, C)))),
            n = n.return
        }
        h.length !== 0 && e.push({
            event: t,
            listeners: h
        })
    }
    var ay = /\r\n?/g
      , ly = /\u0000|\uFFFD/g;
    function bh(e) {
        return (typeof e == "string" ? e : "" + e).replace(ay, `
`).replace(ly, "")
    }
    function Sh(e, t) {
        return t = bh(t),
        bh(e) === t
    }
    function Oe(e, t, n, a, r, o) {
        switch (n) {
        case "children":
            typeof a == "string" ? t === "body" || t === "textarea" && a === "" || ua(e, a) : (typeof a == "number" || typeof a == "bigint") && t !== "body" && ua(e, "" + a);
            break;
        case "className":
            oi(e, "class", a);
            break;
        case "tabIndex":
            oi(e, "tabindex", a);
            break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
            oi(e, n, a);
            break;
        case "style":
            bc(e, a, o);
            break;
        case "data":
            if (t !== "object") {
                oi(e, "data", a);
                break
            }
        case "src":
        case "href":
            if (a === "" && (t !== "a" || n !== "href")) {
                e.removeAttribute(n);
                break
            }
            if (a == null || typeof a == "function" || typeof a == "symbol" || typeof a == "boolean") {
                e.removeAttribute(n);
                break
            }
            a = fi("" + a),
            e.setAttribute(n, a);
            break;
        case "action":
        case "formAction":
            if (typeof a == "function") {
                e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
                break
            } else
                typeof o == "function" && (n === "formAction" ? (t !== "input" && Oe(e, t, "name", r.name, r, null),
                Oe(e, t, "formEncType", r.formEncType, r, null),
                Oe(e, t, "formMethod", r.formMethod, r, null),
                Oe(e, t, "formTarget", r.formTarget, r, null)) : (Oe(e, t, "encType", r.encType, r, null),
                Oe(e, t, "method", r.method, r, null),
                Oe(e, t, "target", r.target, r, null)));
            if (a == null || typeof a == "symbol" || typeof a == "boolean") {
                e.removeAttribute(n);
                break
            }
            a = fi("" + a),
            e.setAttribute(n, a);
            break;
        case "onClick":
            a != null && (e.onclick = Qt);
            break;
        case "onScroll":
            a != null && me("scroll", e);
            break;
        case "onScrollEnd":
            a != null && me("scrollend", e);
            break;
        case "dangerouslySetInnerHTML":
            if (a != null) {
                if (typeof a != "object" || !("__html"in a))
                    throw Error(u(61));
                if (n = a.__html,
                n != null) {
                    if (r.children != null)
                        throw Error(u(60));
                    e.innerHTML = n
                }
            }
            break;
        case "multiple":
            e.multiple = a && typeof a != "function" && typeof a != "symbol";
            break;
        case "muted":
            e.muted = a && typeof a != "function" && typeof a != "symbol";
            break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "defaultValue":
        case "defaultChecked":
        case "innerHTML":
        case "ref":
            break;
        case "autoFocus":
            break;
        case "xlinkHref":
            if (a == null || typeof a == "function" || typeof a == "boolean" || typeof a == "symbol") {
                e.removeAttribute("xlink:href");
                break
            }
            n = fi("" + a),
            e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
            break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
            a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(n, "" + a) : e.removeAttribute(n);
            break;
        case "inert":
        case "allowFullScreen":
        case "async":
        case "autoPlay":
        case "controls":
        case "default":
        case "defer":
        case "disabled":
        case "disablePictureInPicture":
        case "disableRemotePlayback":
        case "formNoValidate":
        case "hidden":
        case "loop":
        case "noModule":
        case "noValidate":
        case "open":
        case "playsInline":
        case "readOnly":
        case "required":
        case "reversed":
        case "scoped":
        case "seamless":
        case "itemScope":
            a && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
            break;
        case "capture":
        case "download":
            a === !0 ? e.setAttribute(n, "") : a !== !1 && a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(n, a) : e.removeAttribute(n);
            break;
        case "cols":
        case "rows":
        case "size":
        case "span":
            a != null && typeof a != "function" && typeof a != "symbol" && !isNaN(a) && 1 <= a ? e.setAttribute(n, a) : e.removeAttribute(n);
            break;
        case "rowSpan":
        case "start":
            a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a) ? e.removeAttribute(n) : e.setAttribute(n, a);
            break;
        case "popover":
            me("beforetoggle", e),
            me("toggle", e),
            ui(e, "popover", a);
            break;
        case "xlinkActuate":
            Xt(e, "http://www.w3.org/1999/xlink", "xlink:actuate", a);
            break;
        case "xlinkArcrole":
            Xt(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", a);
            break;
        case "xlinkRole":
            Xt(e, "http://www.w3.org/1999/xlink", "xlink:role", a);
            break;
        case "xlinkShow":
            Xt(e, "http://www.w3.org/1999/xlink", "xlink:show", a);
            break;
        case "xlinkTitle":
            Xt(e, "http://www.w3.org/1999/xlink", "xlink:title", a);
            break;
        case "xlinkType":
            Xt(e, "http://www.w3.org/1999/xlink", "xlink:type", a);
            break;
        case "xmlBase":
            Xt(e, "http://www.w3.org/XML/1998/namespace", "xml:base", a);
            break;
        case "xmlLang":
            Xt(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", a);
            break;
        case "xmlSpace":
            Xt(e, "http://www.w3.org/XML/1998/namespace", "xml:space", a);
            break;
        case "is":
            ui(e, "is", a);
            break;
        case "innerText":
        case "textContent":
            break;
        default:
            (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") && (n = Dp.get(n) || n,
            ui(e, n, a))
        }
    }
    function qu(e, t, n, a, r, o) {
        switch (n) {
        case "style":
            bc(e, a, o);
            break;
        case "dangerouslySetInnerHTML":
            if (a != null) {
                if (typeof a != "object" || !("__html"in a))
                    throw Error(u(61));
                if (n = a.__html,
                n != null) {
                    if (r.children != null)
                        throw Error(u(60));
                    e.innerHTML = n
                }
            }
            break;
        case "children":
            typeof a == "string" ? ua(e, a) : (typeof a == "number" || typeof a == "bigint") && ua(e, "" + a);
            break;
        case "onScroll":
            a != null && me("scroll", e);
            break;
        case "onScrollEnd":
            a != null && me("scrollend", e);
            break;
        case "onClick":
            a != null && (e.onclick = Qt);
            break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "innerHTML":
        case "ref":
            break;
        case "innerText":
        case "textContent":
            break;
        default:
            if (!fc.hasOwnProperty(n))
                e: {
                    if (n[0] === "o" && n[1] === "n" && (r = n.endsWith("Capture"),
                    t = n.slice(2, r ? n.length - 7 : void 0),
                    o = e[lt] || null,
                    o = o != null ? o[n] : null,
                    typeof o == "function" && e.removeEventListener(t, o, r),
                    typeof a == "function")) {
                        typeof o != "function" && o !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)),
                        e.addEventListener(t, a, r);
                        break e
                    }
                    n in e ? e[n] = a : a === !0 ? e.setAttribute(n, "") : ui(e, n, a)
                }
        }
    }
    function Pe(e, t, n) {
        switch (t) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
            break;
        case "img":
            me("error", e),
            me("load", e);
            var a = !1, r = !1, o;
            for (o in n)
                if (n.hasOwnProperty(o)) {
                    var h = n[o];
                    if (h != null)
                        switch (o) {
                        case "src":
                            a = !0;
                            break;
                        case "srcSet":
                            r = !0;
                            break;
                        case "children":
                        case "dangerouslySetInnerHTML":
                            throw Error(u(137, t));
                        default:
                            Oe(e, t, o, h, n, null)
                        }
                }
            r && Oe(e, t, "srcSet", n.srcSet, n, null),
            a && Oe(e, t, "src", n.src, n, null);
            return;
        case "input":
            me("invalid", e);
            var y = o = h = r = null
              , C = null
              , j = null;
            for (a in n)
                if (n.hasOwnProperty(a)) {
                    var H = n[a];
                    if (H != null)
                        switch (a) {
                        case "name":
                            r = H;
                            break;
                        case "type":
                            h = H;
                            break;
                        case "checked":
                            C = H;
                            break;
                        case "defaultChecked":
                            j = H;
                            break;
                        case "value":
                            o = H;
                            break;
                        case "defaultValue":
                            y = H;
                            break;
                        case "children":
                        case "dangerouslySetInnerHTML":
                            if (H != null)
                                throw Error(u(137, t));
                            break;
                        default:
                            Oe(e, t, a, H, n, null)
                        }
                }
            pc(e, o, y, C, j, h, r, !1);
            return;
        case "select":
            me("invalid", e),
            a = h = o = null;
            for (r in n)
                if (n.hasOwnProperty(r) && (y = n[r],
                y != null))
                    switch (r) {
                    case "value":
                        o = y;
                        break;
                    case "defaultValue":
                        h = y;
                        break;
                    case "multiple":
                        a = y;
                    default:
                        Oe(e, t, r, y, n, null)
                    }
            t = o,
            n = h,
            e.multiple = !!a,
            t != null ? sa(e, !!a, t, !1) : n != null && sa(e, !!a, n, !0);
            return;
        case "textarea":
            me("invalid", e),
            o = r = a = null;
            for (h in n)
                if (n.hasOwnProperty(h) && (y = n[h],
                y != null))
                    switch (h) {
                    case "value":
                        a = y;
                        break;
                    case "defaultValue":
                        r = y;
                        break;
                    case "children":
                        o = y;
                        break;
                    case "dangerouslySetInnerHTML":
                        if (y != null)
                            throw Error(u(91));
                        break;
                    default:
                        Oe(e, t, h, y, n, null)
                    }
            vc(e, a, r, o);
            return;
        case "option":
            for (C in n)
                n.hasOwnProperty(C) && (a = n[C],
                a != null) && (C === "selected" ? e.selected = a && typeof a != "function" && typeof a != "symbol" : Oe(e, t, C, a, n, null));
            return;
        case "dialog":
            me("beforetoggle", e),
            me("toggle", e),
            me("cancel", e),
            me("close", e);
            break;
        case "iframe":
        case "object":
            me("load", e);
            break;
        case "video":
        case "audio":
            for (a = 0; a < jl.length; a++)
                me(jl[a], e);
            break;
        case "image":
            me("error", e),
            me("load", e);
            break;
        case "details":
            me("toggle", e);
            break;
        case "embed":
        case "source":
        case "link":
            me("error", e),
            me("load", e);
        case "area":
        case "base":
        case "br":
        case "col":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "track":
        case "wbr":
        case "menuitem":
            for (j in n)
                if (n.hasOwnProperty(j) && (a = n[j],
                a != null))
                    switch (j) {
                    case "children":
                    case "dangerouslySetInnerHTML":
                        throw Error(u(137, t));
                    default:
                        Oe(e, t, j, a, n, null)
                    }
            return;
        default:
            if (Pr(t)) {
                for (H in n)
                    n.hasOwnProperty(H) && (a = n[H],
                    a !== void 0 && qu(e, t, H, a, n, void 0));
                return
            }
        }
        for (y in n)
            n.hasOwnProperty(y) && (a = n[y],
            a != null && Oe(e, t, y, a, n, null))
    }
    function iy(e, t, n, a) {
        switch (t) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
            break;
        case "input":
            var r = null
              , o = null
              , h = null
              , y = null
              , C = null
              , j = null
              , H = null;
            for (L in n) {
                var G = n[L];
                if (n.hasOwnProperty(L) && G != null)
                    switch (L) {
                    case "checked":
                        break;
                    case "value":
                        break;
                    case "defaultValue":
                        C = G;
                    default:
                        a.hasOwnProperty(L) || Oe(e, t, L, null, a, G)
                    }
            }
            for (var D in a) {
                var L = a[D];
                if (G = n[D],
                a.hasOwnProperty(D) && (L != null || G != null))
                    switch (D) {
                    case "type":
                        o = L;
                        break;
                    case "name":
                        r = L;
                        break;
                    case "checked":
                        j = L;
                        break;
                    case "defaultChecked":
                        H = L;
                        break;
                    case "value":
                        h = L;
                        break;
                    case "defaultValue":
                        y = L;
                        break;
                    case "children":
                    case "dangerouslySetInnerHTML":
                        if (L != null)
                            throw Error(u(137, t));
                        break;
                    default:
                        L !== G && Oe(e, t, D, L, a, G)
                    }
            }
            Wr(e, h, y, C, j, H, o, r);
            return;
        case "select":
            L = h = y = D = null;
            for (o in n)
                if (C = n[o],
                n.hasOwnProperty(o) && C != null)
                    switch (o) {
                    case "value":
                        break;
                    case "multiple":
                        L = C;
                    default:
                        a.hasOwnProperty(o) || Oe(e, t, o, null, a, C)
                    }
            for (r in a)
                if (o = a[r],
                C = n[r],
                a.hasOwnProperty(r) && (o != null || C != null))
                    switch (r) {
                    case "value":
                        D = o;
                        break;
                    case "defaultValue":
                        y = o;
                        break;
                    case "multiple":
                        h = o;
                    default:
                        o !== C && Oe(e, t, r, o, a, C)
                    }
            t = y,
            n = h,
            a = L,
            D != null ? sa(e, !!n, D, !1) : !!a != !!n && (t != null ? sa(e, !!n, t, !0) : sa(e, !!n, n ? [] : "", !1));
            return;
        case "textarea":
            L = D = null;
            for (y in n)
                if (r = n[y],
                n.hasOwnProperty(y) && r != null && !a.hasOwnProperty(y))
                    switch (y) {
                    case "value":
                        break;
                    case "children":
                        break;
                    default:
                        Oe(e, t, y, null, a, r)
                    }
            for (h in a)
                if (r = a[h],
                o = n[h],
                a.hasOwnProperty(h) && (r != null || o != null))
                    switch (h) {
                    case "value":
                        D = r;
                        break;
                    case "defaultValue":
                        L = r;
                        break;
                    case "children":
                        break;
                    case "dangerouslySetInnerHTML":
                        if (r != null)
                            throw Error(u(91));
                        break;
                    default:
                        r !== o && Oe(e, t, h, r, a, o)
                    }
            yc(e, D, L);
            return;
        case "option":
            for (var $ in n)
                D = n[$],
                n.hasOwnProperty($) && D != null && !a.hasOwnProperty($) && ($ === "selected" ? e.selected = !1 : Oe(e, t, $, null, a, D));
            for (C in a)
                D = a[C],
                L = n[C],
                a.hasOwnProperty(C) && D !== L && (D != null || L != null) && (C === "selected" ? e.selected = D && typeof D != "function" && typeof D != "symbol" : Oe(e, t, C, D, a, L));
            return;
        case "img":
        case "link":
        case "area":
        case "base":
        case "br":
        case "col":
        case "embed":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "source":
        case "track":
        case "wbr":
        case "menuitem":
            for (var ae in n)
                D = n[ae],
                n.hasOwnProperty(ae) && D != null && !a.hasOwnProperty(ae) && Oe(e, t, ae, null, a, D);
            for (j in a)
                if (D = a[j],
                L = n[j],
                a.hasOwnProperty(j) && D !== L && (D != null || L != null))
                    switch (j) {
                    case "children":
                    case "dangerouslySetInnerHTML":
                        if (D != null)
                            throw Error(u(137, t));
                        break;
                    default:
                        Oe(e, t, j, D, a, L)
                    }
            return;
        default:
            if (Pr(t)) {
                for (var Re in n)
                    D = n[Re],
                    n.hasOwnProperty(Re) && D !== void 0 && !a.hasOwnProperty(Re) && qu(e, t, Re, void 0, a, D);
                for (H in a)
                    D = a[H],
                    L = n[H],
                    !a.hasOwnProperty(H) || D === L || D === void 0 && L === void 0 || qu(e, t, H, D, a, L);
                return
            }
        }
        for (var O in n)
            D = n[O],
            n.hasOwnProperty(O) && D != null && !a.hasOwnProperty(O) && Oe(e, t, O, null, a, D);
        for (G in a)
            D = a[G],
            L = n[G],
            !a.hasOwnProperty(G) || D === L || D == null && L == null || Oe(e, t, G, D, a, L)
    }
    function Eh(e) {
        switch (e) {
        case "css":
        case "script":
        case "font":
        case "img":
        case "image":
        case "input":
        case "link":
            return !0;
        default:
            return !1
        }
    }
    function ry() {
        if (typeof performance.getEntriesByType == "function") {
            for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), a = 0; a < n.length; a++) {
                var r = n[a]
                  , o = r.transferSize
                  , h = r.initiatorType
                  , y = r.duration;
                if (o && y && Eh(h)) {
                    for (h = 0,
                    y = r.responseEnd,
                    a += 1; a < n.length; a++) {
                        var C = n[a]
                          , j = C.startTime;
                        if (j > y)
                            break;
                        var H = C.transferSize
                          , G = C.initiatorType;
                        H && Eh(G) && (C = C.responseEnd,
                        h += H * (C < y ? 1 : (y - j) / (C - j)))
                    }
                    if (--a,
                    t += 8 * (o + h) / (r.duration / 1e3),
                    e++,
                    10 < e)
                        break
                }
            }
            if (0 < e)
                return t / e / 1e6
        }
        return navigator.connection && (e = navigator.connection.downlink,
        typeof e == "number") ? e : 5
    }
    var ku = null
      , Gu = null;
    function rr(e) {
        return e.nodeType === 9 ? e : e.ownerDocument
    }
    function wh(e) {
        switch (e) {
        case "http://www.w3.org/2000/svg":
            return 1;
        case "http://www.w3.org/1998/Math/MathML":
            return 2;
        default:
            return 0
        }
    }
    function _h(e, t) {
        if (e === 0)
            switch (t) {
            case "svg":
                return 1;
            case "math":
                return 2;
            default:
                return 0
            }
        return e === 1 && t === "foreignObject" ? 0 : e
    }
    function Yu(e, t) {
        return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null
    }
    var Vu = null;
    function sy() {
        var e = window.event;
        return e && e.type === "popstate" ? e === Vu ? !1 : (Vu = e,
        !0) : (Vu = null,
        !1)
    }
    var Ch = typeof setTimeout == "function" ? setTimeout : void 0
      , uy = typeof clearTimeout == "function" ? clearTimeout : void 0
      , Ah = typeof Promise == "function" ? Promise : void 0
      , oy = typeof queueMicrotask == "function" ? queueMicrotask : typeof Ah < "u" ? function(e) {
        return Ah.resolve(null).then(e).catch(cy)
    }
    : Ch;
    function cy(e) {
        setTimeout(function() {
            throw e
        })
    }
    function jn(e) {
        return e === "head"
    }
    function Nh(e, t) {
        var n = t
          , a = 0;
        do {
            var r = n.nextSibling;
            if (e.removeChild(n),
            r && r.nodeType === 8)
                if (n = r.data,
                n === "/$" || n === "/&") {
                    if (a === 0) {
                        e.removeChild(r),
                        qa(t);
                        return
                    }
                    a--
                } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
                    a++;
                else if (n === "html")
                    Ml(e.ownerDocument.documentElement);
                else if (n === "head") {
                    n = e.ownerDocument.head,
                    Ml(n);
                    for (var o = n.firstChild; o; ) {
                        var h = o.nextSibling
                          , y = o.nodeName;
                        o[Wa] || y === "SCRIPT" || y === "STYLE" || y === "LINK" && o.rel.toLowerCase() === "stylesheet" || n.removeChild(o),
                        o = h
                    }
                } else
                    n === "body" && Ml(e.ownerDocument.body);
            n = r
        } while (n);
        qa(t)
    }
    function Th(e, t) {
        var n = e;
        e = 0;
        do {
            var a = n.nextSibling;
            if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display,
            n.style.display = "none") : (n.style.display = n._stashedDisplay || "",
            n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue,
            n.nodeValue = "") : n.nodeValue = n._stashedText || ""),
            a && a.nodeType === 8)
                if (n = a.data,
                n === "/$") {
                    if (e === 0)
                        break;
                    e--
                } else
                    n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
            n = a
        } while (n)
    }
    function Xu(e) {
        var t = e.firstChild;
        for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
            var n = t;
            switch (t = t.nextSibling,
            n.nodeName) {
            case "HTML":
            case "HEAD":
            case "BODY":
                Xu(n),
                Jr(n);
                continue;
            case "SCRIPT":
            case "STYLE":
                continue;
            case "LINK":
                if (n.rel.toLowerCase() === "stylesheet")
                    continue
            }
            e.removeChild(n)
        }
    }
    function fy(e, t, n, a) {
        for (; e.nodeType === 1; ) {
            var r = n;
            if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
                if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
                    break
            } else if (a) {
                if (!e[Wa])
                    switch (t) {
                    case "meta":
                        if (!e.hasAttribute("itemprop"))
                            break;
                        return e;
                    case "link":
                        if (o = e.getAttribute("rel"),
                        o === "stylesheet" && e.hasAttribute("data-precedence"))
                            break;
                        if (o !== r.rel || e.getAttribute("href") !== (r.href == null || r.href === "" ? null : r.href) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin) || e.getAttribute("title") !== (r.title == null ? null : r.title))
                            break;
                        return e;
                    case "style":
                        if (e.hasAttribute("data-precedence"))
                            break;
                        return e;
                    case "script":
                        if (o = e.getAttribute("src"),
                        (o !== (r.src == null ? null : r.src) || e.getAttribute("type") !== (r.type == null ? null : r.type) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin)) && o && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                            break;
                        return e;
                    default:
                        return e
                    }
            } else if (t === "input" && e.type === "hidden") {
                var o = r.name == null ? null : "" + r.name;
                if (r.type === "hidden" && e.getAttribute("name") === o)
                    return e
            } else
                return e;
            if (e = Ot(e.nextSibling),
            e === null)
                break
        }
        return null
    }
    function dy(e, t, n) {
        if (t === "")
            return null;
        for (; e.nodeType !== 3; )
            if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = Ot(e.nextSibling),
            e === null))
                return null;
        return e
    }
    function Oh(e, t) {
        for (; e.nodeType !== 8; )
            if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Ot(e.nextSibling),
            e === null))
                return null;
        return e
    }
    function Qu(e) {
        return e.data === "$?" || e.data === "$~"
    }
    function Zu(e) {
        return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading"
    }
    function hy(e, t) {
        var n = e.ownerDocument;
        if (e.data === "$~")
            e._reactRetry = t;
        else if (e.data !== "$?" || n.readyState !== "loading")
            t();
        else {
            var a = function() {
                t(),
                n.removeEventListener("DOMContentLoaded", a)
            };
            n.addEventListener("DOMContentLoaded", a),
            e._reactRetry = a
        }
    }
    function Ot(e) {
        for (; e != null; e = e.nextSibling) {
            var t = e.nodeType;
            if (t === 1 || t === 3)
                break;
            if (t === 8) {
                if (t = e.data,
                t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
                    break;
                if (t === "/$" || t === "/&")
                    return null
            }
        }
        return e
    }
    var Fu = null;
    function Rh(e) {
        e = e.nextSibling;
        for (var t = 0; e; ) {
            if (e.nodeType === 8) {
                var n = e.data;
                if (n === "/$" || n === "/&") {
                    if (t === 0)
                        return Ot(e.nextSibling);
                    t--
                } else
                    n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++
            }
            e = e.nextSibling
        }
        return null
    }
    function jh(e) {
        e = e.previousSibling;
        for (var t = 0; e; ) {
            if (e.nodeType === 8) {
                var n = e.data;
                if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
                    if (t === 0)
                        return e;
                    t--
                } else
                    n !== "/$" && n !== "/&" || t++
            }
            e = e.previousSibling
        }
        return null
    }
    function Dh(e, t, n) {
        switch (t = rr(n),
        e) {
        case "html":
            if (e = t.documentElement,
            !e)
                throw Error(u(452));
            return e;
        case "head":
            if (e = t.head,
            !e)
                throw Error(u(453));
            return e;
        case "body":
            if (e = t.body,
            !e)
                throw Error(u(454));
            return e;
        default:
            throw Error(u(451))
        }
    }
    function Ml(e) {
        for (var t = e.attributes; t.length; )
            e.removeAttributeNode(t[0]);
        Jr(e)
    }
    var Rt = new Map
      , Mh = new Set;
    function sr(e) {
        return typeof e.getRootNode == "function" ? e.getRootNode() : e.nodeType === 9 ? e : e.ownerDocument
    }
    var un = X.d;
    X.d = {
        f: my,
        r: gy,
        D: py,
        C: yy,
        L: vy,
        m: xy,
        X: Sy,
        S: by,
        M: Ey
    };
    function my() {
        var e = un.f()
          , t = Ii();
        return e || t
    }
    function gy(e) {
        var t = la(e);
        t !== null && t.tag === 5 && t.type === "form" ? $f(t) : un.r(e)
    }
    var Ua = typeof document > "u" ? null : document;
    function zh(e, t, n) {
        var a = Ua;
        if (a && typeof t == "string" && t) {
            var r = Et(t);
            r = 'link[rel="' + e + '"][href="' + r + '"]',
            typeof n == "string" && (r += '[crossorigin="' + n + '"]'),
            Mh.has(r) || (Mh.add(r),
            e = {
                rel: e,
                crossOrigin: n,
                href: t
            },
            a.querySelector(r) === null && (t = a.createElement("link"),
            Pe(t, "link", e),
            Ze(t),
            a.head.appendChild(t)))
        }
    }
    function py(e) {
        un.D(e),
        zh("dns-prefetch", e, null)
    }
    function yy(e, t) {
        un.C(e, t),
        zh("preconnect", e, t)
    }
    function vy(e, t, n) {
        un.L(e, t, n);
        var a = Ua;
        if (a && e && t) {
            var r = 'link[rel="preload"][as="' + Et(t) + '"]';
            t === "image" && n && n.imageSrcSet ? (r += '[imagesrcset="' + Et(n.imageSrcSet) + '"]',
            typeof n.imageSizes == "string" && (r += '[imagesizes="' + Et(n.imageSizes) + '"]')) : r += '[href="' + Et(e) + '"]';
            var o = r;
            switch (t) {
            case "style":
                o = Ha(e);
                break;
            case "script":
                o = Ba(e)
            }
            Rt.has(o) || (e = v({
                rel: "preload",
                href: t === "image" && n && n.imageSrcSet ? void 0 : e,
                as: t
            }, n),
            Rt.set(o, e),
            a.querySelector(r) !== null || t === "style" && a.querySelector(zl(o)) || t === "script" && a.querySelector(Ll(o)) || (t = a.createElement("link"),
            Pe(t, "link", e),
            Ze(t),
            a.head.appendChild(t)))
        }
    }
    function xy(e, t) {
        un.m(e, t);
        var n = Ua;
        if (n && e) {
            var a = t && typeof t.as == "string" ? t.as : "script"
              , r = 'link[rel="modulepreload"][as="' + Et(a) + '"][href="' + Et(e) + '"]'
              , o = r;
            switch (a) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
                o = Ba(e)
            }
            if (!Rt.has(o) && (e = v({
                rel: "modulepreload",
                href: e
            }, t),
            Rt.set(o, e),
            n.querySelector(r) === null)) {
                switch (a) {
                case "audioworklet":
                case "paintworklet":
                case "serviceworker":
                case "sharedworker":
                case "worker":
                case "script":
                    if (n.querySelector(Ll(o)))
                        return
                }
                a = n.createElement("link"),
                Pe(a, "link", e),
                Ze(a),
                n.head.appendChild(a)
            }
        }
    }
    function by(e, t, n) {
        un.S(e, t, n);
        var a = Ua;
        if (a && e) {
            var r = ia(a).hoistableStyles
              , o = Ha(e);
            t = t || "default";
            var h = r.get(o);
            if (!h) {
                var y = {
                    loading: 0,
                    preload: null
                };
                if (h = a.querySelector(zl(o)))
                    y.loading = 5;
                else {
                    e = v({
                        rel: "stylesheet",
                        href: e,
                        "data-precedence": t
                    }, n),
                    (n = Rt.get(o)) && Ku(e, n);
                    var C = h = a.createElement("link");
                    Ze(C),
                    Pe(C, "link", e),
                    C._p = new Promise(function(j, H) {
                        C.onload = j,
                        C.onerror = H
                    }
                    ),
                    C.addEventListener("load", function() {
                        y.loading |= 1
                    }),
                    C.addEventListener("error", function() {
                        y.loading |= 2
                    }),
                    y.loading |= 4,
                    ur(h, t, a)
                }
                h = {
                    type: "stylesheet",
                    instance: h,
                    count: 1,
                    state: y
                },
                r.set(o, h)
            }
        }
    }
    function Sy(e, t) {
        un.X(e, t);
        var n = Ua;
        if (n && e) {
            var a = ia(n).hoistableScripts
              , r = Ba(e)
              , o = a.get(r);
            o || (o = n.querySelector(Ll(r)),
            o || (e = v({
                src: e,
                async: !0
            }, t),
            (t = Rt.get(r)) && Ju(e, t),
            o = n.createElement("script"),
            Ze(o),
            Pe(o, "link", e),
            n.head.appendChild(o)),
            o = {
                type: "script",
                instance: o,
                count: 1,
                state: null
            },
            a.set(r, o))
        }
    }
    function Ey(e, t) {
        un.M(e, t);
        var n = Ua;
        if (n && e) {
            var a = ia(n).hoistableScripts
              , r = Ba(e)
              , o = a.get(r);
            o || (o = n.querySelector(Ll(r)),
            o || (e = v({
                src: e,
                async: !0,
                type: "module"
            }, t),
            (t = Rt.get(r)) && Ju(e, t),
            o = n.createElement("script"),
            Ze(o),
            Pe(o, "link", e),
            n.head.appendChild(o)),
            o = {
                type: "script",
                instance: o,
                count: 1,
                state: null
            },
            a.set(r, o))
        }
    }
    function Lh(e, t, n, a) {
        var r = (r = de.current) ? sr(r) : null;
        if (!r)
            throw Error(u(446));
        switch (e) {
        case "meta":
        case "title":
            return null;
        case "style":
            return typeof n.precedence == "string" && typeof n.href == "string" ? (t = Ha(n.href),
            n = ia(r).hoistableStyles,
            a = n.get(t),
            a || (a = {
                type: "style",
                instance: null,
                count: 0,
                state: null
            },
            n.set(t, a)),
            a) : {
                type: "void",
                instance: null,
                count: 0,
                state: null
            };
        case "link":
            if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
                e = Ha(n.href);
                var o = ia(r).hoistableStyles
                  , h = o.get(e);
                if (h || (r = r.ownerDocument || r,
                h = {
                    type: "stylesheet",
                    instance: null,
                    count: 0,
                    state: {
                        loading: 0,
                        preload: null
                    }
                },
                o.set(e, h),
                (o = r.querySelector(zl(e))) && !o._p && (h.instance = o,
                h.state.loading = 5),
                Rt.has(e) || (n = {
                    rel: "preload",
                    as: "style",
                    href: n.href,
                    crossOrigin: n.crossOrigin,
                    integrity: n.integrity,
                    media: n.media,
                    hrefLang: n.hrefLang,
                    referrerPolicy: n.referrerPolicy
                },
                Rt.set(e, n),
                o || wy(r, e, n, h.state))),
                t && a === null)
                    throw Error(u(528, ""));
                return h
            }
            if (t && a !== null)
                throw Error(u(529, ""));
            return null;
        case "script":
            return t = n.async,
            n = n.src,
            typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (t = Ba(n),
            n = ia(r).hoistableScripts,
            a = n.get(t),
            a || (a = {
                type: "script",
                instance: null,
                count: 0,
                state: null
            },
            n.set(t, a)),
            a) : {
                type: "void",
                instance: null,
                count: 0,
                state: null
            };
        default:
            throw Error(u(444, e))
        }
    }
    function Ha(e) {
        return 'href="' + Et(e) + '"'
    }
    function zl(e) {
        return 'link[rel="stylesheet"][' + e + "]"
    }
    function Uh(e) {
        return v({}, e, {
            "data-precedence": e.precedence,
            precedence: null
        })
    }
    function wy(e, t, n, a) {
        e.querySelector('link[rel="preload"][as="style"][' + t + "]") ? a.loading = 1 : (t = e.createElement("link"),
        a.preload = t,
        t.addEventListener("load", function() {
            return a.loading |= 1
        }),
        t.addEventListener("error", function() {
            return a.loading |= 2
        }),
        Pe(t, "link", n),
        Ze(t),
        e.head.appendChild(t))
    }
    function Ba(e) {
        return '[src="' + Et(e) + '"]'
    }
    function Ll(e) {
        return "script[async]" + e
    }
    function Hh(e, t, n) {
        if (t.count++,
        t.instance === null)
            switch (t.type) {
            case "style":
                var a = e.querySelector('style[data-href~="' + Et(n.href) + '"]');
                if (a)
                    return t.instance = a,
                    Ze(a),
                    a;
                var r = v({}, n, {
                    "data-href": n.href,
                    "data-precedence": n.precedence,
                    href: null,
                    precedence: null
                });
                return a = (e.ownerDocument || e).createElement("style"),
                Ze(a),
                Pe(a, "style", r),
                ur(a, n.precedence, e),
                t.instance = a;
            case "stylesheet":
                r = Ha(n.href);
                var o = e.querySelector(zl(r));
                if (o)
                    return t.state.loading |= 4,
                    t.instance = o,
                    Ze(o),
                    o;
                a = Uh(n),
                (r = Rt.get(r)) && Ku(a, r),
                o = (e.ownerDocument || e).createElement("link"),
                Ze(o);
                var h = o;
                return h._p = new Promise(function(y, C) {
                    h.onload = y,
                    h.onerror = C
                }
                ),
                Pe(o, "link", a),
                t.state.loading |= 4,
                ur(o, n.precedence, e),
                t.instance = o;
            case "script":
                return o = Ba(n.src),
                (r = e.querySelector(Ll(o))) ? (t.instance = r,
                Ze(r),
                r) : (a = n,
                (r = Rt.get(o)) && (a = v({}, n),
                Ju(a, r)),
                e = e.ownerDocument || e,
                r = e.createElement("script"),
                Ze(r),
                Pe(r, "link", a),
                e.head.appendChild(r),
                t.instance = r);
            case "void":
                return null;
            default:
                throw Error(u(443, t.type))
            }
        else
            t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance,
            t.state.loading |= 4,
            ur(a, n.precedence, e));
        return t.instance
    }
    function ur(e, t, n) {
        for (var a = n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'), r = a.length ? a[a.length - 1] : null, o = r, h = 0; h < a.length; h++) {
            var y = a[h];
            if (y.dataset.precedence === t)
                o = y;
            else if (o !== r)
                break
        }
        o ? o.parentNode.insertBefore(e, o.nextSibling) : (t = n.nodeType === 9 ? n.head : n,
        t.insertBefore(e, t.firstChild))
    }
    function Ku(e, t) {
        e.crossOrigin == null && (e.crossOrigin = t.crossOrigin),
        e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy),
        e.title == null && (e.title = t.title)
    }
    function Ju(e, t) {
        e.crossOrigin == null && (e.crossOrigin = t.crossOrigin),
        e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy),
        e.integrity == null && (e.integrity = t.integrity)
    }
    var or = null;
    function Bh(e, t, n) {
        if (or === null) {
            var a = new Map
              , r = or = new Map;
            r.set(n, a)
        } else
            r = or,
            a = r.get(n),
            a || (a = new Map,
            r.set(n, a));
        if (a.has(e))
            return a;
        for (a.set(e, null),
        n = n.getElementsByTagName(e),
        r = 0; r < n.length; r++) {
            var o = n[r];
            if (!(o[Wa] || o[Je] || e === "link" && o.getAttribute("rel") === "stylesheet") && o.namespaceURI !== "http://www.w3.org/2000/svg") {
                var h = o.getAttribute(t) || "";
                h = e + h;
                var y = a.get(h);
                y ? y.push(o) : a.set(h, [o])
            }
        }
        return a
    }
    function qh(e, t, n) {
        e = e.ownerDocument || e,
        e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null)
    }
    function _y(e, t, n) {
        if (n === 1 || t.itemProp != null)
            return !1;
        switch (e) {
        case "meta":
        case "title":
            return !0;
        case "style":
            if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
                break;
            return !0;
        case "link":
            if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
                break;
            return t.rel === "stylesheet" ? (e = t.disabled,
            typeof t.precedence == "string" && e == null) : !0;
        case "script":
            if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
                return !0
        }
        return !1
    }
    function kh(e) {
        return !(e.type === "stylesheet" && (e.state.loading & 3) === 0)
    }
    function Cy(e, t, n, a) {
        if (n.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (n.state.loading & 4) === 0) {
            if (n.instance === null) {
                var r = Ha(a.href)
                  , o = t.querySelector(zl(r));
                if (o) {
                    t = o._p,
                    t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++,
                    e = cr.bind(e),
                    t.then(e, e)),
                    n.state.loading |= 4,
                    n.instance = o,
                    Ze(o);
                    return
                }
                o = t.ownerDocument || t,
                a = Uh(a),
                (r = Rt.get(r)) && Ku(a, r),
                o = o.createElement("link"),
                Ze(o);
                var h = o;
                h._p = new Promise(function(y, C) {
                    h.onload = y,
                    h.onerror = C
                }
                ),
                Pe(o, "link", a),
                n.instance = o
            }
            e.stylesheets === null && (e.stylesheets = new Map),
            e.stylesheets.set(n, t),
            (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++,
            n = cr.bind(e),
            t.addEventListener("load", n),
            t.addEventListener("error", n))
        }
    }
    var $u = 0;
    function Ay(e, t) {
        return e.stylesheets && e.count === 0 && dr(e, e.stylesheets),
        0 < e.count || 0 < e.imgCount ? function(n) {
            var a = setTimeout(function() {
                if (e.stylesheets && dr(e, e.stylesheets),
                e.unsuspend) {
                    var o = e.unsuspend;
                    e.unsuspend = null,
                    o()
                }
            }, 6e4 + t);
            0 < e.imgBytes && $u === 0 && ($u = 62500 * ry());
            var r = setTimeout(function() {
                if (e.waitingForImages = !1,
                e.count === 0 && (e.stylesheets && dr(e, e.stylesheets),
                e.unsuspend)) {
                    var o = e.unsuspend;
                    e.unsuspend = null,
                    o()
                }
            }, (e.imgBytes > $u ? 50 : 800) + t);
            return e.unsuspend = n,
            function() {
                e.unsuspend = null,
                clearTimeout(a),
                clearTimeout(r)
            }
        }
        : null
    }
    function cr() {
        if (this.count--,
        this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
            if (this.stylesheets)
                dr(this, this.stylesheets);
            else if (this.unsuspend) {
                var e = this.unsuspend;
                this.unsuspend = null,
                e()
            }
        }
    }
    var fr = null;
    function dr(e, t) {
        e.stylesheets = null,
        e.unsuspend !== null && (e.count++,
        fr = new Map,
        t.forEach(Ny, e),
        fr = null,
        cr.call(e))
    }
    function Ny(e, t) {
        if (!(t.state.loading & 4)) {
            var n = fr.get(e);
            if (n)
                var a = n.get(null);
            else {
                n = new Map,
                fr.set(e, n);
                for (var r = e.querySelectorAll("link[data-precedence],style[data-precedence]"), o = 0; o < r.length; o++) {
                    var h = r[o];
                    (h.nodeName === "LINK" || h.getAttribute("media") !== "not all") && (n.set(h.dataset.precedence, h),
                    a = h)
                }
                a && n.set(null, a)
            }
            r = t.instance,
            h = r.getAttribute("data-precedence"),
            o = n.get(h) || a,
            o === a && n.set(null, r),
            n.set(h, r),
            this.count++,
            a = cr.bind(this),
            r.addEventListener("load", a),
            r.addEventListener("error", a),
            o ? o.parentNode.insertBefore(r, o.nextSibling) : (e = e.nodeType === 9 ? e.head : e,
            e.insertBefore(r, e.firstChild)),
            t.state.loading |= 4
        }
    }
    var Ul = {
        $$typeof: Y,
        Provider: null,
        Consumer: null,
        _currentValue: te,
        _currentValue2: te,
        _threadCount: 0
    };
    function Ty(e, t, n, a, r, o, h, y, C) {
        this.tag = 1,
        this.containerInfo = e,
        this.pingCache = this.current = this.pendingChildren = null,
        this.timeoutHandle = -1,
        this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null,
        this.callbackPriority = 0,
        this.expirationTimes = Qr(-1),
        this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0,
        this.entanglements = Qr(0),
        this.hiddenUpdates = Qr(null),
        this.identifierPrefix = a,
        this.onUncaughtError = r,
        this.onCaughtError = o,
        this.onRecoverableError = h,
        this.pooledCache = null,
        this.pooledCacheLanes = 0,
        this.formState = C,
        this.incompleteTransitions = new Map
    }
    function Gh(e, t, n, a, r, o, h, y, C, j, H, G) {
        return e = new Ty(e,t,n,h,C,j,H,G,y),
        t = 1,
        o === !0 && (t |= 24),
        o = gt(3, null, null, t),
        e.current = o,
        o.stateNode = e,
        t = Os(),
        t.refCount++,
        e.pooledCache = t,
        t.refCount++,
        o.memoizedState = {
            element: a,
            isDehydrated: n,
            cache: t
        },
        Ms(o),
        e
    }
    function Yh(e) {
        return e ? (e = ga,
        e) : ga
    }
    function Vh(e, t, n, a, r, o) {
        r = Yh(r),
        a.context === null ? a.context = r : a.pendingContext = r,
        a = bn(t),
        a.payload = {
            element: n
        },
        o = o === void 0 ? null : o,
        o !== null && (a.callback = o),
        n = Sn(e, a, t),
        n !== null && (ct(n, e, t),
        ml(n, e, t))
    }
    function Xh(e, t) {
        if (e = e.memoizedState,
        e !== null && e.dehydrated !== null) {
            var n = e.retryLane;
            e.retryLane = n !== 0 && n < t ? n : t
        }
    }
    function Wu(e, t) {
        Xh(e, t),
        (e = e.alternate) && Xh(e, t)
    }
    function Qh(e) {
        if (e.tag === 13 || e.tag === 31) {
            var t = Vn(e, 67108864);
            t !== null && ct(t, e, 67108864),
            Wu(e, 67108864)
        }
    }
    function Zh(e) {
        if (e.tag === 13 || e.tag === 31) {
            var t = bt();
            t = Zr(t);
            var n = Vn(e, t);
            n !== null && ct(n, e, t),
            Wu(e, t)
        }
    }
    var hr = !0;
    function Oy(e, t, n, a) {
        var r = U.T;
        U.T = null;
        var o = X.p;
        try {
            X.p = 2,
            Iu(e, t, n, a)
        } finally {
            X.p = o,
            U.T = r
        }
    }
    function Ry(e, t, n, a) {
        var r = U.T;
        U.T = null;
        var o = X.p;
        try {
            X.p = 8,
            Iu(e, t, n, a)
        } finally {
            X.p = o,
            U.T = r
        }
    }
    function Iu(e, t, n, a) {
        if (hr) {
            var r = Pu(a);
            if (r === null)
                Bu(e, t, a, mr, n),
                Kh(e, a);
            else if (Dy(r, e, t, n, a))
                a.stopPropagation();
            else if (Kh(e, a),
            t & 4 && -1 < jy.indexOf(e)) {
                for (; r !== null; ) {
                    var o = la(r);
                    if (o !== null)
                        switch (o.tag) {
                        case 3:
                            if (o = o.stateNode,
                            o.current.memoizedState.isDehydrated) {
                                var h = Bn(o.pendingLanes);
                                if (h !== 0) {
                                    var y = o;
                                    for (y.pendingLanes |= 2,
                                    y.entangledLanes |= 2; h; ) {
                                        var C = 1 << 31 - ht(h);
                                        y.entanglements[1] |= C,
                                        h &= ~C
                                    }
                                    qt(o),
                                    (Ee & 6) === 0 && ($i = ft() + 500,
                                    Rl(0))
                                }
                            }
                            break;
                        case 31:
                        case 13:
                            y = Vn(o, 2),
                            y !== null && ct(y, o, 2),
                            Ii(),
                            Wu(o, 2)
                        }
                    if (o = Pu(a),
                    o === null && Bu(e, t, a, mr, n),
                    o === r)
                        break;
                    r = o
                }
                r !== null && a.stopPropagation()
            } else
                Bu(e, t, a, null, n)
        }
    }
    function Pu(e) {
        return e = ts(e),
        eo(e)
    }
    var mr = null;
    function eo(e) {
        if (mr = null,
        e = aa(e),
        e !== null) {
            var t = f(e);
            if (t === null)
                e = null;
            else {
                var n = t.tag;
                if (n === 13) {
                    if (e = d(t),
                    e !== null)
                        return e;
                    e = null
                } else if (n === 31) {
                    if (e = m(t),
                    e !== null)
                        return e;
                    e = null
                } else if (n === 3) {
                    if (t.stateNode.current.memoizedState.isDehydrated)
                        return t.tag === 3 ? t.stateNode.containerInfo : null;
                    e = null
                } else
                    t !== e && (e = null)
            }
        }
        return mr = e,
        null
    }
    function Fh(e) {
        switch (e) {
        case "beforetoggle":
        case "cancel":
        case "click":
        case "close":
        case "contextmenu":
        case "copy":
        case "cut":
        case "auxclick":
        case "dblclick":
        case "dragend":
        case "dragstart":
        case "drop":
        case "focusin":
        case "focusout":
        case "input":
        case "invalid":
        case "keydown":
        case "keypress":
        case "keyup":
        case "mousedown":
        case "mouseup":
        case "paste":
        case "pause":
        case "play":
        case "pointercancel":
        case "pointerdown":
        case "pointerup":
        case "ratechange":
        case "reset":
        case "resize":
        case "seeked":
        case "submit":
        case "toggle":
        case "touchcancel":
        case "touchend":
        case "touchstart":
        case "volumechange":
        case "change":
        case "selectionchange":
        case "textInput":
        case "compositionstart":
        case "compositionend":
        case "compositionupdate":
        case "beforeblur":
        case "afterblur":
        case "beforeinput":
        case "blur":
        case "fullscreenchange":
        case "focus":
        case "hashchange":
        case "popstate":
        case "select":
        case "selectstart":
            return 2;
        case "drag":
        case "dragenter":
        case "dragexit":
        case "dragleave":
        case "dragover":
        case "mousemove":
        case "mouseout":
        case "mouseover":
        case "pointermove":
        case "pointerout":
        case "pointerover":
        case "scroll":
        case "touchmove":
        case "wheel":
        case "mouseenter":
        case "mouseleave":
        case "pointerenter":
        case "pointerleave":
            return 8;
        case "message":
            switch (pp()) {
            case ec:
                return 2;
            case tc:
                return 8;
            case ai:
            case yp:
                return 32;
            case nc:
                return 268435456;
            default:
                return 32
            }
        default:
            return 32
        }
    }
    var to = !1
      , Dn = null
      , Mn = null
      , zn = null
      , Hl = new Map
      , Bl = new Map
      , Ln = []
      , jy = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
    function Kh(e, t) {
        switch (e) {
        case "focusin":
        case "focusout":
            Dn = null;
            break;
        case "dragenter":
        case "dragleave":
            Mn = null;
            break;
        case "mouseover":
        case "mouseout":
            zn = null;
            break;
        case "pointerover":
        case "pointerout":
            Hl.delete(t.pointerId);
            break;
        case "gotpointercapture":
        case "lostpointercapture":
            Bl.delete(t.pointerId)
        }
    }
    function ql(e, t, n, a, r, o) {
        return e === null || e.nativeEvent !== o ? (e = {
            blockedOn: t,
            domEventName: n,
            eventSystemFlags: a,
            nativeEvent: o,
            targetContainers: [r]
        },
        t !== null && (t = la(t),
        t !== null && Qh(t)),
        e) : (e.eventSystemFlags |= a,
        t = e.targetContainers,
        r !== null && t.indexOf(r) === -1 && t.push(r),
        e)
    }
    function Dy(e, t, n, a, r) {
        switch (t) {
        case "focusin":
            return Dn = ql(Dn, e, t, n, a, r),
            !0;
        case "dragenter":
            return Mn = ql(Mn, e, t, n, a, r),
            !0;
        case "mouseover":
            return zn = ql(zn, e, t, n, a, r),
            !0;
        case "pointerover":
            var o = r.pointerId;
            return Hl.set(o, ql(Hl.get(o) || null, e, t, n, a, r)),
            !0;
        case "gotpointercapture":
            return o = r.pointerId,
            Bl.set(o, ql(Bl.get(o) || null, e, t, n, a, r)),
            !0
        }
        return !1
    }
    function Jh(e) {
        var t = aa(e.target);
        if (t !== null) {
            var n = f(t);
            if (n !== null) {
                if (t = n.tag,
                t === 13) {
                    if (t = d(n),
                    t !== null) {
                        e.blockedOn = t,
                        uc(e.priority, function() {
                            Zh(n)
                        });
                        return
                    }
                } else if (t === 31) {
                    if (t = m(n),
                    t !== null) {
                        e.blockedOn = t,
                        uc(e.priority, function() {
                            Zh(n)
                        });
                        return
                    }
                } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
                    e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
                    return
                }
            }
        }
        e.blockedOn = null
    }
    function gr(e) {
        if (e.blockedOn !== null)
            return !1;
        for (var t = e.targetContainers; 0 < t.length; ) {
            var n = Pu(e.nativeEvent);
            if (n === null) {
                n = e.nativeEvent;
                var a = new n.constructor(n.type,n);
                es = a,
                n.target.dispatchEvent(a),
                es = null
            } else
                return t = la(n),
                t !== null && Qh(t),
                e.blockedOn = n,
                !1;
            t.shift()
        }
        return !0
    }
    function $h(e, t, n) {
        gr(e) && n.delete(t)
    }
    function My() {
        to = !1,
        Dn !== null && gr(Dn) && (Dn = null),
        Mn !== null && gr(Mn) && (Mn = null),
        zn !== null && gr(zn) && (zn = null),
        Hl.forEach($h),
        Bl.forEach($h)
    }
    function pr(e, t) {
        e.blockedOn === t && (e.blockedOn = null,
        to || (to = !0,
        i.unstable_scheduleCallback(i.unstable_NormalPriority, My)))
    }
    var yr = null;
    function Wh(e) {
        yr !== e && (yr = e,
        i.unstable_scheduleCallback(i.unstable_NormalPriority, function() {
            yr === e && (yr = null);
            for (var t = 0; t < e.length; t += 3) {
                var n = e[t]
                  , a = e[t + 1]
                  , r = e[t + 2];
                if (typeof a != "function") {
                    if (eo(a || n) === null)
                        continue;
                    break
                }
                var o = la(n);
                o !== null && (e.splice(t, 3),
                t -= 3,
                Ps(o, {
                    pending: !0,
                    data: r,
                    method: n.method,
                    action: a
                }, a, r))
            }
        }))
    }
    function qa(e) {
        function t(C) {
            return pr(C, e)
        }
        Dn !== null && pr(Dn, e),
        Mn !== null && pr(Mn, e),
        zn !== null && pr(zn, e),
        Hl.forEach(t),
        Bl.forEach(t);
        for (var n = 0; n < Ln.length; n++) {
            var a = Ln[n];
            a.blockedOn === e && (a.blockedOn = null)
        }
        for (; 0 < Ln.length && (n = Ln[0],
        n.blockedOn === null); )
            Jh(n),
            n.blockedOn === null && Ln.shift();
        if (n = (e.ownerDocument || e).$$reactFormReplay,
        n != null)
            for (a = 0; a < n.length; a += 3) {
                var r = n[a]
                  , o = n[a + 1]
                  , h = r[lt] || null;
                if (typeof o == "function")
                    h || Wh(n);
                else if (h) {
                    var y = null;
                    if (o && o.hasAttribute("formAction")) {
                        if (r = o,
                        h = o[lt] || null)
                            y = h.formAction;
                        else if (eo(r) !== null)
                            continue
                    } else
                        y = h.action;
                    typeof y == "function" ? n[a + 1] = y : (n.splice(a, 3),
                    a -= 3),
                    Wh(n)
                }
            }
    }
    function Ih() {
        function e(o) {
            o.canIntercept && o.info === "react-transition" && o.intercept({
                handler: function() {
                    return new Promise(function(h) {
                        return r = h
                    }
                    )
                },
                focusReset: "manual",
                scroll: "manual"
            })
        }
        function t() {
            r !== null && (r(),
            r = null),
            a || setTimeout(n, 20)
        }
        function n() {
            if (!a && !navigation.transition) {
                var o = navigation.currentEntry;
                o && o.url != null && navigation.navigate(o.url, {
                    state: o.getState(),
                    info: "react-transition",
                    history: "replace"
                })
            }
        }
        if (typeof navigation == "object") {
            var a = !1
              , r = null;
            return navigation.addEventListener("navigate", e),
            navigation.addEventListener("navigatesuccess", t),
            navigation.addEventListener("navigateerror", t),
            setTimeout(n, 100),
            function() {
                a = !0,
                navigation.removeEventListener("navigate", e),
                navigation.removeEventListener("navigatesuccess", t),
                navigation.removeEventListener("navigateerror", t),
                r !== null && (r(),
                r = null)
            }
        }
    }
    function no(e) {
        this._internalRoot = e
    }
    vr.prototype.render = no.prototype.render = function(e) {
        var t = this._internalRoot;
        if (t === null)
            throw Error(u(409));
        var n = t.current
          , a = bt();
        Vh(n, a, e, t, null, null)
    }
    ,
    vr.prototype.unmount = no.prototype.unmount = function() {
        var e = this._internalRoot;
        if (e !== null) {
            this._internalRoot = null;
            var t = e.containerInfo;
            Vh(e.current, 2, null, e, null, null),
            Ii(),
            t[na] = null
        }
    }
    ;
    function vr(e) {
        this._internalRoot = e
    }
    vr.prototype.unstable_scheduleHydration = function(e) {
        if (e) {
            var t = sc();
            e = {
                blockedOn: null,
                target: e,
                priority: t
            };
            for (var n = 0; n < Ln.length && t !== 0 && t < Ln[n].priority; n++)
                ;
            Ln.splice(n, 0, e),
            n === 0 && Jh(e)
        }
    }
    ;
    var Ph = l.version;
    if (Ph !== "19.2.4")
        throw Error(u(527, Ph, "19.2.4"));
    X.findDOMNode = function(e) {
        var t = e._reactInternals;
        if (t === void 0)
            throw typeof e.render == "function" ? Error(u(188)) : (e = Object.keys(e).join(","),
            Error(u(268, e)));
        return e = p(t),
        e = e !== null ? x(e) : null,
        e = e === null ? null : e.stateNode,
        e
    }
    ;
    var zy = {
        bundleType: 0,
        version: "19.2.4",
        rendererPackageName: "react-dom",
        currentDispatcherRef: U,
        reconcilerVersion: "19.2.4"
    };
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
        var xr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
        if (!xr.isDisabled && xr.supportsFiber)
            try {
                Ka = xr.inject(zy),
                dt = xr
            } catch {}
    }
    return Xl.createRoot = function(e, t) {
        if (!c(e))
            throw Error(u(299));
        var n = !1
          , a = ""
          , r = rd
          , o = sd
          , h = ud;
        return t != null && (t.unstable_strictMode === !0 && (n = !0),
        t.identifierPrefix !== void 0 && (a = t.identifierPrefix),
        t.onUncaughtError !== void 0 && (r = t.onUncaughtError),
        t.onCaughtError !== void 0 && (o = t.onCaughtError),
        t.onRecoverableError !== void 0 && (h = t.onRecoverableError)),
        t = Gh(e, 1, !1, null, null, n, a, null, r, o, h, Ih),
        e[na] = t.current,
        Hu(e),
        new no(t)
    }
    ,
    Xl.hydrateRoot = function(e, t, n) {
        if (!c(e))
            throw Error(u(299));
        var a = !1
          , r = ""
          , o = rd
          , h = sd
          , y = ud
          , C = null;
        return n != null && (n.unstable_strictMode === !0 && (a = !0),
        n.identifierPrefix !== void 0 && (r = n.identifierPrefix),
        n.onUncaughtError !== void 0 && (o = n.onUncaughtError),
        n.onCaughtError !== void 0 && (h = n.onCaughtError),
        n.onRecoverableError !== void 0 && (y = n.onRecoverableError),
        n.formState !== void 0 && (C = n.formState)),
        t = Gh(e, 1, !0, t, n ?? null, a, r, C, o, h, y, Ih),
        t.context = Yh(null),
        n = t.current,
        a = bt(),
        a = Zr(a),
        r = bn(a),
        r.callback = null,
        Sn(n, r, a),
        n = a,
        t.current.lanes = n,
        $a(t, n),
        qt(t),
        e[na] = t.current,
        Hu(e),
        new vr(t)
    }
    ,
    Xl.version = "19.2.4",
    Xl
}
var lg;
function Xx() {
    if (lg)
        return wo.exports;
    lg = 1;
    function i() {
        if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
            try {
                __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i)
            } catch (l) {
                console.error(l)
            }
    }
    return i(),
    wo.exports = Vx(),
    wo.exports
}
var Qx = Xx();
var ig = "popstate";
function rg(i) {
    return typeof i == "object" && i != null && "pathname"in i && "search"in i && "hash"in i && "state"in i && "key"in i
}
function Zx(i={}) {
    function l(u, c) {
        let f = c.state?.masked
          , {pathname: d, search: m, hash: g} = f || u.location;
        return Lo("", {
            pathname: d,
            search: m,
            hash: g
        }, c.state && c.state.usr || null, c.state && c.state.key || "default", f ? {
            pathname: u.location.pathname,
            search: u.location.search,
            hash: u.location.hash
        } : void 0)
    }
    function s(u, c) {
        return typeof c == "string" ? c : Il(c)
    }
    return Kx(l, s, null, i)
}
function Qe(i, l) {
    if (i === !1 || i === null || typeof i > "u")
        throw new Error(l)
}
function Vt(i, l) {
    if (!i) {
        typeof console < "u" && console.warn(l);
        try {
            throw new Error(l)
        } catch {}
    }
}
function Fx() {
    return Math.random().toString(36).substring(2, 10)
}
function sg(i, l) {
    return {
        usr: i.state,
        key: i.key,
        idx: l,
        masked: i.unstable_mask ? {
            pathname: i.pathname,
            search: i.search,
            hash: i.hash
        } : void 0
    }
}
function Lo(i, l, s=null, u, c) {
    return {
        pathname: typeof i == "string" ? i : i.pathname,
        search: "",
        hash: "",
        ...typeof l == "string" ? Pl(l) : l,
        state: s,
        key: l && l.key || u || Fx(),
        unstable_mask: c
    }
}
function Il({pathname: i="/", search: l="", hash: s=""}) {
    return l && l !== "?" && (i += l.charAt(0) === "?" ? l : "?" + l),
    s && s !== "#" && (i += s.charAt(0) === "#" ? s : "#" + s),
    i
}
function Pl(i) {
    let l = {};
    if (i) {
        let s = i.indexOf("#");
        s >= 0 && (l.hash = i.substring(s),
        i = i.substring(0, s));
        let u = i.indexOf("?");
        u >= 0 && (l.search = i.substring(u),
        i = i.substring(0, u)),
        i && (l.pathname = i)
    }
    return l
}
function Kx(i, l, s, u={}) {
    let {window: c=document.defaultView, v5Compat: f=!1} = u
      , d = c.history
      , m = "POP"
      , g = null
      , p = x();
    p == null && (p = 0,
    d.replaceState({
        ...d.state,
        idx: p
    }, ""));
    function x() {
        return (d.state || {
            idx: null
        }).idx
    }
    function v() {
        m = "POP";
        let _ = x()
          , M = _ == null ? null : _ - p;
        p = _,
        g && g({
            action: m,
            location: T.location,
            delta: M
        })
    }
    function E(_, M) {
        m = "PUSH";
        let k = rg(_) ? _ : Lo(T.location, _, M);
        p = x() + 1;
        let Y = sg(k, p)
          , K = T.createHref(k.unstable_mask || k);
        try {
            d.pushState(Y, "", K)
        } catch (W) {
            if (W instanceof DOMException && W.name === "DataCloneError")
                throw W;
            c.location.assign(K)
        }
        f && g && g({
            action: m,
            location: T.location,
            delta: 1
        })
    }
    function S(_, M) {
        m = "REPLACE";
        let k = rg(_) ? _ : Lo(T.location, _, M);
        p = x();
        let Y = sg(k, p)
          , K = T.createHref(k.unstable_mask || k);
        d.replaceState(Y, "", K),
        f && g && g({
            action: m,
            location: T.location,
            delta: 0
        })
    }
    function w(_) {
        return Jx(_)
    }
    let T = {
        get action() {
            return m
        },
        get location() {
            return i(c, d)
        },
        listen(_) {
            if (g)
                throw new Error("A history only accepts one active listener");
            return c.addEventListener(ig, v),
            g = _,
            () => {
                c.removeEventListener(ig, v),
                g = null
            }
        },
        createHref(_) {
            return l(c, _)
        },
        createURL: w,
        encodeLocation(_) {
            let M = w(_);
            return {
                pathname: M.pathname,
                search: M.search,
                hash: M.hash
            }
        },
        push: E,
        replace: S,
        go(_) {
            return d.go(_)
        }
    };
    return T
}
function Jx(i, l=!1) {
    let s = "http://localhost";
    typeof window < "u" && (s = window.location.origin !== "null" ? window.location.origin : window.location.href),
    Qe(s, "No window.location.(origin|href) available to create URL");
    let u = typeof i == "string" ? i : Il(i);
    return u = u.replace(/ $/, "%20"),
    !l && u.startsWith("//") && (u = s + u),
    new URL(u,s)
}
function Xg(i, l, s="/") {
    return $x(i, l, s, !1)
}
function $x(i, l, s, u) {
    let c = typeof l == "string" ? Pl(l) : l
      , f = on(c.pathname || "/", s);
    if (f == null)
        return null;
    let d = Qg(i);
    Wx(d);
    let m = null;
    for (let g = 0; m == null && g < d.length; ++g) {
        let p = ub(f);
        m = rb(d[g], p, u)
    }
    return m
}
function Qg(i, l=[], s=[], u="", c=!1) {
    let f = (d, m, g=c, p) => {
        let x = {
            relativePath: p === void 0 ? d.path || "" : p,
            caseSensitive: d.caseSensitive === !0,
            childrenIndex: m,
            route: d
        };
        if (x.relativePath.startsWith("/")) {
            if (!x.relativePath.startsWith(u) && g)
                return;
            Qe(x.relativePath.startsWith(u), `Absolute route path "${x.relativePath}" nested under path "${u}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`),
            x.relativePath = x.relativePath.slice(u.length)
        }
        let v = Yt([u, x.relativePath])
          , E = s.concat(x);
        d.children && d.children.length > 0 && (Qe(d.index !== !0, `Index routes must not have child routes. Please remove all child routes from route path "${v}".`),
        Qg(d.children, l, E, v, g)),
        !(d.path == null && !d.index) && l.push({
            path: v,
            score: lb(v, d.index),
            routesMeta: E
        })
    }
    ;
    return i.forEach( (d, m) => {
        if (d.path === "" || !d.path?.includes("?"))
            f(d, m);
        else
            for (let g of Zg(d.path))
                f(d, m, !0, g)
    }
    ),
    l
}
function Zg(i) {
    let l = i.split("/");
    if (l.length === 0)
        return [];
    let[s,...u] = l
      , c = s.endsWith("?")
      , f = s.replace(/\?$/, "");
    if (u.length === 0)
        return c ? [f, ""] : [f];
    let d = Zg(u.join("/"))
      , m = [];
    return m.push(...d.map(g => g === "" ? f : [f, g].join("/"))),
    c && m.push(...d),
    m.map(g => i.startsWith("/") && g === "" ? "/" : g)
}
function Wx(i) {
    i.sort( (l, s) => l.score !== s.score ? s.score - l.score : ib(l.routesMeta.map(u => u.childrenIndex), s.routesMeta.map(u => u.childrenIndex)))
}
var Ix = /^:[\w-]+$/
  , Px = 3
  , eb = 2
  , tb = 1
  , nb = 10
  , ab = -2
  , ug = i => i === "*";
function lb(i, l) {
    let s = i.split("/")
      , u = s.length;
    return s.some(ug) && (u += ab),
    l && (u += eb),
    s.filter(c => !ug(c)).reduce( (c, f) => c + (Ix.test(f) ? Px : f === "" ? tb : nb), u)
}
function ib(i, l) {
    return i.length === l.length && i.slice(0, -1).every( (u, c) => u === l[c]) ? i[i.length - 1] - l[l.length - 1] : 0
}
function rb(i, l, s=!1) {
    let {routesMeta: u} = i
      , c = {}
      , f = "/"
      , d = [];
    for (let m = 0; m < u.length; ++m) {
        let g = u[m]
          , p = m === u.length - 1
          , x = f === "/" ? l : l.slice(f.length) || "/"
          , v = Mr({
            path: g.relativePath,
            caseSensitive: g.caseSensitive,
            end: p
        }, x)
          , E = g.route;
        if (!v && p && s && !u[u.length - 1].route.index && (v = Mr({
            path: g.relativePath,
            caseSensitive: g.caseSensitive,
            end: !1
        }, x)),
        !v)
            return null;
        Object.assign(c, v.params),
        d.push({
            params: c,
            pathname: Yt([f, v.pathname]),
            pathnameBase: db(Yt([f, v.pathnameBase])),
            route: E
        }),
        v.pathnameBase !== "/" && (f = Yt([f, v.pathnameBase]))
    }
    return d
}
function Mr(i, l) {
    typeof i == "string" && (i = {
        path: i,
        caseSensitive: !1,
        end: !0
    });
    let[s,u] = sb(i.path, i.caseSensitive, i.end)
      , c = l.match(s);
    if (!c)
        return null;
    let f = c[0]
      , d = f.replace(/(.)\/+$/, "$1")
      , m = c.slice(1);
    return {
        params: u.reduce( (p, {paramName: x, isOptional: v}, E) => {
            if (x === "*") {
                let w = m[E] || "";
                d = f.slice(0, f.length - w.length).replace(/(.)\/+$/, "$1")
            }
            const S = m[E];
            return v && !S ? p[x] = void 0 : p[x] = (S || "").replace(/%2F/g, "/"),
            p
        }
        , {}),
        pathname: f,
        pathnameBase: d,
        pattern: i
    }
}
function sb(i, l=!1, s=!0) {
    Vt(i === "*" || !i.endsWith("*") || i.endsWith("/*"), `Route path "${i}" will be treated as if it were "${i.replace(/\*$/, "/*")}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${i.replace(/\*$/, "/*")}".`);
    let u = []
      , c = "^" + i.replace(/\/*\*?$/, "").replace(/^\/*/, "/").replace(/[\\.*+^${}|()[\]]/g, "\\$&").replace(/\/:([\w-]+)(\?)?/g, (d, m, g, p, x) => {
        if (u.push({
            paramName: m,
            isOptional: g != null
        }),
        g) {
            let v = x.charAt(p + d.length);
            return v && v !== "/" ? "/([^\\/]*)" : "(?:/([^\\/]*))?"
        }
        return "/([^\\/]+)"
    }
    ).replace(/\/([\w-]+)\?(\/|$)/g, "(/$1)?$2");
    return i.endsWith("*") ? (u.push({
        paramName: "*"
    }),
    c += i === "*" || i === "/*" ? "(.*)$" : "(?:\\/(.+)|\\/*)$") : s ? c += "\\/*$" : i !== "" && i !== "/" && (c += "(?:(?=\\/|$))"),
    [new RegExp(c,l ? void 0 : "i"), u]
}
function ub(i) {
    try {
        return i.split("/").map(l => decodeURIComponent(l).replace(/\//g, "%2F")).join("/")
    } catch (l) {
        return Vt(!1, `The URL path "${i}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${l}).`),
        i
    }
}
function on(i, l) {
    if (l === "/")
        return i;
    if (!i.toLowerCase().startsWith(l.toLowerCase()))
        return null;
    let s = l.endsWith("/") ? l.length - 1 : l.length
      , u = i.charAt(s);
    return u && u !== "/" ? null : i.slice(s) || "/"
}
var ob = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
function cb(i, l="/") {
    let {pathname: s, search: u="", hash: c=""} = typeof i == "string" ? Pl(i) : i, f;
    return s ? (s = s.replace(/\/\/+/g, "/"),
    s.startsWith("/") ? f = og(s.substring(1), "/") : f = og(s, l)) : f = l,
    {
        pathname: f,
        search: hb(u),
        hash: mb(c)
    }
}
function og(i, l) {
    let s = l.replace(/\/+$/, "").split("/");
    return i.split("/").forEach(c => {
        c === ".." ? s.length > 1 && s.pop() : c !== "." && s.push(c)
    }
    ),
    s.length > 1 ? s.join("/") : "/"
}
function No(i, l, s, u) {
    return `Cannot include a '${i}' character in a manually specified \`to.${l}\` field [${JSON.stringify(u)}].  Please separate it out to the \`to.${s}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`
}
function fb(i) {
    return i.filter( (l, s) => s === 0 || l.route.path && l.route.path.length > 0)
}
function Fg(i) {
    let l = fb(i);
    return l.map( (s, u) => u === l.length - 1 ? s.pathname : s.pathnameBase)
}
function Zo(i, l, s, u=!1) {
    let c;
    typeof i == "string" ? c = Pl(i) : (c = {
        ...i
    },
    Qe(!c.pathname || !c.pathname.includes("?"), No("?", "pathname", "search", c)),
    Qe(!c.pathname || !c.pathname.includes("#"), No("#", "pathname", "hash", c)),
    Qe(!c.search || !c.search.includes("#"), No("#", "search", "hash", c)));
    let f = i === "" || c.pathname === "", d = f ? "/" : c.pathname, m;
    if (d == null)
        m = s;
    else {
        let v = l.length - 1;
        if (!u && d.startsWith("..")) {
            let E = d.split("/");
            for (; E[0] === ".."; )
                E.shift(),
                v -= 1;
            c.pathname = E.join("/")
        }
        m = v >= 0 ? l[v] : "/"
    }
    let g = cb(c, m)
      , p = d && d !== "/" && d.endsWith("/")
      , x = (f || d === ".") && s.endsWith("/");
    return !g.pathname.endsWith("/") && (p || x) && (g.pathname += "/"),
    g
}
var Yt = i => i.join("/").replace(/\/\/+/g, "/")
  , db = i => i.replace(/\/+$/, "").replace(/^\/*/, "/")
  , hb = i => !i || i === "?" ? "" : i.startsWith("?") ? i : "?" + i
  , mb = i => !i || i === "#" ? "" : i.startsWith("#") ? i : "#" + i
  , gb = class {
    constructor(i, l, s, u=!1) {
        this.status = i,
        this.statusText = l || "",
        this.internal = u,
        s instanceof Error ? (this.data = s.toString(),
        this.error = s) : this.data = s
    }
}
;
function pb(i) {
    return i != null && typeof i.status == "number" && typeof i.statusText == "string" && typeof i.internal == "boolean" && "data"in i
}
function yb(i) {
    return i.map(l => l.route.path).filter(Boolean).join("/").replace(/\/\/*/g, "/") || "/"
}
var Kg = typeof window < "u" && typeof window.document < "u" && typeof window.document.createElement < "u";
function Jg(i, l) {
    let s = i;
    if (typeof s != "string" || !ob.test(s))
        return {
            absoluteURL: void 0,
            isExternal: !1,
            to: s
        };
    let u = s
      , c = !1;
    if (Kg)
        try {
            let f = new URL(window.location.href)
              , d = s.startsWith("//") ? new URL(f.protocol + s) : new URL(s)
              , m = on(d.pathname, l);
            d.origin === f.origin && m != null ? s = m + d.search + d.hash : c = !0
        } catch {
            Vt(!1, `<Link to="${s}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`)
        }
    return {
        absoluteURL: u,
        isExternal: c,
        to: s
    }
}
Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
var $g = ["POST", "PUT", "PATCH", "DELETE"];
new Set($g);
var vb = ["GET", ...$g];
new Set(vb);
var Za = z.createContext(null);
Za.displayName = "DataRouter";
var Ur = z.createContext(null);
Ur.displayName = "DataRouterState";
var xb = z.createContext(!1)
  , Wg = z.createContext({
    isTransitioning: !1
});
Wg.displayName = "ViewTransition";
var bb = z.createContext(new Map);
bb.displayName = "Fetchers";
var Sb = z.createContext(null);
Sb.displayName = "Await";
var jt = z.createContext(null);
jt.displayName = "Navigation";
var Hr = z.createContext(null);
Hr.displayName = "Location";
var cn = z.createContext({
    outlet: null,
    matches: [],
    isDataRoute: !1
});
cn.displayName = "Route";
var Fo = z.createContext(null);
Fo.displayName = "RouteError";
var Ig = "REACT_ROUTER_ERROR"
  , Eb = "REDIRECT"
  , wb = "ROUTE_ERROR_RESPONSE";
function _b(i) {
    if (i.startsWith(`${Ig}:${Eb}:{`))
        try {
            let l = JSON.parse(i.slice(28));
            if (typeof l == "object" && l && typeof l.status == "number" && typeof l.statusText == "string" && typeof l.location == "string" && typeof l.reloadDocument == "boolean" && typeof l.replace == "boolean")
                return l
        } catch {}
}
function Cb(i) {
    if (i.startsWith(`${Ig}:${wb}:{`))
        try {
            let l = JSON.parse(i.slice(40));
            if (typeof l == "object" && l && typeof l.status == "number" && typeof l.statusText == "string")
                return new gb(l.status,l.statusText,l.data)
        } catch {}
}
function Ab(i, {relative: l}={}) {
    Qe(ei(), "useHref() may be used only in the context of a <Router> component.");
    let {basename: s, navigator: u} = z.useContext(jt)
      , {hash: c, pathname: f, search: d} = ti(i, {
        relative: l
    })
      , m = f;
    return s !== "/" && (m = f === "/" ? s : Yt([s, f])),
    u.createHref({
        pathname: m,
        search: d,
        hash: c
    })
}
function ei() {
    return z.useContext(Hr) != null
}
function fn() {
    return Qe(ei(), "useLocation() may be used only in the context of a <Router> component."),
    z.useContext(Hr).location
}
var Pg = "You should call navigate() in a React.useEffect(), not when your component is first rendered.";
function ep(i) {
    z.useContext(jt).static || z.useLayoutEffect(i)
}
function tp() {
    let {isDataRoute: i} = z.useContext(cn);
    return i ? qb() : Nb()
}
function Nb() {
    Qe(ei(), "useNavigate() may be used only in the context of a <Router> component.");
    let i = z.useContext(Za)
      , {basename: l, navigator: s} = z.useContext(jt)
      , {matches: u} = z.useContext(cn)
      , {pathname: c} = fn()
      , f = JSON.stringify(Fg(u))
      , d = z.useRef(!1);
    return ep( () => {
        d.current = !0
    }
    ),
    z.useCallback( (g, p={}) => {
        if (Vt(d.current, Pg),
        !d.current)
            return;
        if (typeof g == "number") {
            s.go(g);
            return
        }
        let x = Zo(g, JSON.parse(f), c, p.relative === "path");
        i == null && l !== "/" && (x.pathname = x.pathname === "/" ? l : Yt([l, x.pathname])),
        (p.replace ? s.replace : s.push)(x, p.state, p)
    }
    , [l, s, f, c, i])
}
z.createContext(null);
function ti(i, {relative: l}={}) {
    let {matches: s} = z.useContext(cn)
      , {pathname: u} = fn()
      , c = JSON.stringify(Fg(s));
    return z.useMemo( () => Zo(i, JSON.parse(c), u, l === "path"), [i, c, u, l])
}
function Tb(i, l) {
    return np(i)
}
function np(i, l, s) {
    Qe(ei(), "useRoutes() may be used only in the context of a <Router> component.");
    let {navigator: u} = z.useContext(jt)
      , {matches: c} = z.useContext(cn)
      , f = c[c.length - 1]
      , d = f ? f.params : {}
      , m = f ? f.pathname : "/"
      , g = f ? f.pathnameBase : "/"
      , p = f && f.route;
    {
        let _ = p && p.path || "";
        lp(m, !p || _.endsWith("*") || _.endsWith("*?"), `You rendered descendant <Routes> (or called \`useRoutes()\`) at "${m}" (under <Route path="${_}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${_}"> to <Route path="${_ === "/" ? "*" : `${_}/*`}">.`)
    }
    let x = fn(), v;
    v = x;
    let E = v.pathname || "/"
      , S = E;
    if (g !== "/") {
        let _ = g.replace(/^\//, "").split("/");
        S = "/" + E.replace(/^\//, "").split("/").slice(_.length).join("/")
    }
    let w = Xg(i, {
        pathname: S
    });
    return Vt(p || w != null, `No routes matched location "${v.pathname}${v.search}${v.hash}" `),
    Vt(w == null || w[w.length - 1].route.element !== void 0 || w[w.length - 1].route.Component !== void 0 || w[w.length - 1].route.lazy !== void 0, `Matched leaf route at location "${v.pathname}${v.search}${v.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`),
    Mb(w && w.map(_ => Object.assign({}, _, {
        params: Object.assign({}, d, _.params),
        pathname: Yt([g, u.encodeLocation ? u.encodeLocation(_.pathname.replace(/\?/g, "%3F").replace(/#/g, "%23")).pathname : _.pathname]),
        pathnameBase: _.pathnameBase === "/" ? g : Yt([g, u.encodeLocation ? u.encodeLocation(_.pathnameBase.replace(/\?/g, "%3F").replace(/#/g, "%23")).pathname : _.pathnameBase])
    })), c, s)
}
function Ob() {
    let i = Bb()
      , l = pb(i) ? `${i.status} ${i.statusText}` : i instanceof Error ? i.message : JSON.stringify(i)
      , s = i instanceof Error ? i.stack : null
      , u = "rgba(200,200,200, 0.5)"
      , c = {
        padding: "0.5rem",
        backgroundColor: u
    }
      , f = {
        padding: "2px 4px",
        backgroundColor: u
    }
      , d = null;
    return console.error("Error handled by React Router default ErrorBoundary:", i),
    d = z.createElement(z.Fragment, null, z.createElement("p", null, "💿 Hey developer 👋"), z.createElement("p", null, "You can provide a way better UX than this when your app throws errors by providing your own ", z.createElement("code", {
        style: f
    }, "ErrorBoundary"), " or", " ", z.createElement("code", {
        style: f
    }, "errorElement"), " prop on your route.")),
    z.createElement(z.Fragment, null, z.createElement("h2", null, "Unexpected Application Error!"), z.createElement("h3", {
        style: {
            fontStyle: "italic"
        }
    }, l), s ? z.createElement("pre", {
        style: c
    }, s) : null, d)
}
var Rb = z.createElement(Ob, null)
  , ap = class extends z.Component {
    constructor(i) {
        super(i),
        this.state = {
            location: i.location,
            revalidation: i.revalidation,
            error: i.error
        }
    }
    static getDerivedStateFromError(i) {
        return {
            error: i
        }
    }
    static getDerivedStateFromProps(i, l) {
        return l.location !== i.location || l.revalidation !== "idle" && i.revalidation === "idle" ? {
            error: i.error,
            location: i.location,
            revalidation: i.revalidation
        } : {
            error: i.error !== void 0 ? i.error : l.error,
            location: l.location,
            revalidation: i.revalidation || l.revalidation
        }
    }
    componentDidCatch(i, l) {
        this.props.onError ? this.props.onError(i, l) : console.error("React Router caught the following error during render", i)
    }
    render() {
        let i = this.state.error;
        if (this.context && typeof i == "object" && i && "digest"in i && typeof i.digest == "string") {
            const s = Cb(i.digest);
            s && (i = s)
        }
        let l = i !== void 0 ? z.createElement(cn.Provider, {
            value: this.props.routeContext
        }, z.createElement(Fo.Provider, {
            value: i,
            children: this.props.component
        })) : this.props.children;
        return this.context ? z.createElement(jb, {
            error: i
        }, l) : l
    }
}
;
ap.contextType = xb;
var To = new WeakMap;
function jb({children: i, error: l}) {
    let {basename: s} = z.useContext(jt);
    if (typeof l == "object" && l && "digest"in l && typeof l.digest == "string") {
        let u = _b(l.digest);
        if (u) {
            let c = To.get(l);
            if (c)
                throw c;
            let f = Jg(u.location, s);
            if (Kg && !To.get(l))
                if (f.isExternal || u.reloadDocument)
                    window.location.href = f.absoluteURL || f.to;
                else {
                    const d = Promise.resolve().then( () => window.__reactRouterDataRouter.navigate(f.to, {
                        replace: u.replace
                    }));
                    throw To.set(l, d),
                    d
                }
            return z.createElement("meta", {
                httpEquiv: "refresh",
                content: `0;url=${f.absoluteURL || f.to}`
            })
        }
    }
    return i
}
function Db({routeContext: i, match: l, children: s}) {
    let u = z.useContext(Za);
    return u && u.static && u.staticContext && (l.route.errorElement || l.route.ErrorBoundary) && (u.staticContext._deepestRenderedBoundaryId = l.route.id),
    z.createElement(cn.Provider, {
        value: i
    }, s)
}
function Mb(i, l=[], s) {
    let u = s?.state;
    if (i == null) {
        if (!u)
            return null;
        if (u.errors)
            i = u.matches;
        else if (l.length === 0 && !u.initialized && u.matches.length > 0)
            i = u.matches;
        else
            return null
    }
    let c = i
      , f = u?.errors;
    if (f != null) {
        let x = c.findIndex(v => v.route.id && f?.[v.route.id] !== void 0);
        Qe(x >= 0, `Could not find a matching route for errors on route IDs: ${Object.keys(f).join(",")}`),
        c = c.slice(0, Math.min(c.length, x + 1))
    }
    let d = !1
      , m = -1;
    if (s && u) {
        d = u.renderFallback;
        for (let x = 0; x < c.length; x++) {
            let v = c[x];
            if ((v.route.HydrateFallback || v.route.hydrateFallbackElement) && (m = x),
            v.route.id) {
                let {loaderData: E, errors: S} = u
                  , w = v.route.loader && !E.hasOwnProperty(v.route.id) && (!S || S[v.route.id] === void 0);
                if (v.route.lazy || w) {
                    s.isStatic && (d = !0),
                    m >= 0 ? c = c.slice(0, m + 1) : c = [c[0]];
                    break
                }
            }
        }
    }
    let g = s?.onError
      , p = u && g ? (x, v) => {
        g(x, {
            location: u.location,
            params: u.matches?.[0]?.params ?? {},
            unstable_pattern: yb(u.matches),
            errorInfo: v
        })
    }
    : void 0;
    return c.reduceRight( (x, v, E) => {
        let S, w = !1, T = null, _ = null;
        u && (S = f && v.route.id ? f[v.route.id] : void 0,
        T = v.route.errorElement || Rb,
        d && (m < 0 && E === 0 ? (lp("route-fallback", !1, "No `HydrateFallback` element provided to render during initial hydration"),
        w = !0,
        _ = null) : m === E && (w = !0,
        _ = v.route.hydrateFallbackElement || null)));
        let M = l.concat(c.slice(0, E + 1))
          , k = () => {
            let Y;
            return S ? Y = T : w ? Y = _ : v.route.Component ? Y = z.createElement(v.route.Component, null) : v.route.element ? Y = v.route.element : Y = x,
            z.createElement(Db, {
                match: v,
                routeContext: {
                    outlet: x,
                    matches: M,
                    isDataRoute: u != null
                },
                children: Y
            })
        }
        ;
        return u && (v.route.ErrorBoundary || v.route.errorElement || E === 0) ? z.createElement(ap, {
            location: u.location,
            revalidation: u.revalidation,
            component: T,
            error: S,
            children: k(),
            routeContext: {
                outlet: null,
                matches: M,
                isDataRoute: !0
            },
            onError: p
        }) : k()
    }
    , null)
}
function Ko(i) {
    return `${i} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`
}
function zb(i) {
    let l = z.useContext(Za);
    return Qe(l, Ko(i)),
    l
}
function Lb(i) {
    let l = z.useContext(Ur);
    return Qe(l, Ko(i)),
    l
}
function Ub(i) {
    let l = z.useContext(cn);
    return Qe(l, Ko(i)),
    l
}
function Jo(i) {
    let l = Ub(i)
      , s = l.matches[l.matches.length - 1];
    return Qe(s.route.id, `${i} can only be used on routes that contain a unique "id"`),
    s.route.id
}
function Hb() {
    return Jo("useRouteId")
}
function Bb() {
    let i = z.useContext(Fo)
      , l = Lb("useRouteError")
      , s = Jo("useRouteError");
    return i !== void 0 ? i : l.errors?.[s]
}
function qb() {
    let {router: i} = zb("useNavigate")
      , l = Jo("useNavigate")
      , s = z.useRef(!1);
    return ep( () => {
        s.current = !0
    }
    ),
    z.useCallback(async (c, f={}) => {
        Vt(s.current, Pg),
        s.current && (typeof c == "number" ? await i.navigate(c) : await i.navigate(c, {
            fromRouteId: l,
            ...f
        }))
    }
    , [i, l])
}
var cg = {};
function lp(i, l, s) {
    !l && !cg[i] && (cg[i] = !0,
    Vt(!1, s))
}
z.memo(kb);
function kb({routes: i, future: l, state: s, isStatic: u, onError: c}) {
    return np(i, void 0, {
        state: s,
        isStatic: u,
        onError: c
    })
}
function Gb({basename: i="/", children: l=null, location: s, navigationType: u="POP", navigator: c, static: f=!1, unstable_useTransitions: d}) {
    Qe(!ei(), "You cannot render a <Router> inside another <Router>. You should never have more than one in your app.");
    let m = i.replace(/^\/*/, "/")
      , g = z.useMemo( () => ({
        basename: m,
        navigator: c,
        static: f,
        unstable_useTransitions: d,
        future: {}
    }), [m, c, f, d]);
    typeof s == "string" && (s = Pl(s));
    let {pathname: p="/", search: x="", hash: v="", state: E=null, key: S="default", unstable_mask: w} = s
      , T = z.useMemo( () => {
        let _ = on(p, m);
        return _ == null ? null : {
            location: {
                pathname: _,
                search: x,
                hash: v,
                state: E,
                key: S,
                unstable_mask: w
            },
            navigationType: u
        }
    }
    , [m, p, x, v, E, S, u, w]);
    return Vt(T != null, `<Router basename="${m}"> is not able to match the URL "${p}${x}${v}" because it does not start with the basename, so the <Router> won't render anything.`),
    T == null ? null : z.createElement(jt.Provider, {
        value: g
    }, z.createElement(Hr.Provider, {
        children: l,
        value: T
    }))
}
var Nr = "get"
  , Tr = "application/x-www-form-urlencoded";
function Br(i) {
    return typeof HTMLElement < "u" && i instanceof HTMLElement
}
function Yb(i) {
    return Br(i) && i.tagName.toLowerCase() === "button"
}
function Vb(i) {
    return Br(i) && i.tagName.toLowerCase() === "form"
}
function Xb(i) {
    return Br(i) && i.tagName.toLowerCase() === "input"
}
function Qb(i) {
    return !!(i.metaKey || i.altKey || i.ctrlKey || i.shiftKey)
}
function Zb(i, l) {
    return i.button === 0 && (!l || l === "_self") && !Qb(i)
}
var Ar = null;
function Fb() {
    if (Ar === null)
        try {
            new FormData(document.createElement("form"),0),
            Ar = !1
        } catch {
            Ar = !0
        }
    return Ar
}
var Kb = new Set(["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"]);
function Oo(i) {
    return i != null && !Kb.has(i) ? (Vt(!1, `"${i}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${Tr}"`),
    null) : i
}
function Jb(i, l) {
    let s, u, c, f, d;
    if (Vb(i)) {
        let m = i.getAttribute("action");
        u = m ? on(m, l) : null,
        s = i.getAttribute("method") || Nr,
        c = Oo(i.getAttribute("enctype")) || Tr,
        f = new FormData(i)
    } else if (Yb(i) || Xb(i) && (i.type === "submit" || i.type === "image")) {
        let m = i.form;
        if (m == null)
            throw new Error('Cannot submit a <button> or <input type="submit"> without a <form>');
        let g = i.getAttribute("formaction") || m.getAttribute("action");
        if (u = g ? on(g, l) : null,
        s = i.getAttribute("formmethod") || m.getAttribute("method") || Nr,
        c = Oo(i.getAttribute("formenctype")) || Oo(m.getAttribute("enctype")) || Tr,
        f = new FormData(m,i),
        !Fb()) {
            let {name: p, type: x, value: v} = i;
            if (x === "image") {
                let E = p ? `${p}.` : "";
                f.append(`${E}x`, "0"),
                f.append(`${E}y`, "0")
            } else
                p && f.append(p, v)
        }
    } else {
        if (Br(i))
            throw new Error('Cannot submit element that is not <form>, <button>, or <input type="submit|image">');
        s = Nr,
        u = null,
        c = Tr,
        d = i
    }
    return f && c === "text/plain" && (d = f,
    f = void 0),
    {
        action: u,
        method: s.toLowerCase(),
        encType: c,
        formData: f,
        body: d
    }
}
Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
function $o(i, l) {
    if (i === !1 || i === null || typeof i > "u")
        throw new Error(l)
}
function $b(i, l, s, u) {
    let c = typeof i == "string" ? new URL(i,typeof window > "u" ? "server://singlefetch/" : window.location.origin) : i;
    return s ? c.pathname.endsWith("/") ? c.pathname = `${c.pathname}_.${u}` : c.pathname = `${c.pathname}.${u}` : c.pathname === "/" ? c.pathname = `_root.${u}` : l && on(c.pathname, l) === "/" ? c.pathname = `${l.replace(/\/$/, "")}/_root.${u}` : c.pathname = `${c.pathname.replace(/\/$/, "")}.${u}`,
    c
}
async function Wb(i, l) {
    if (i.id in l)
        return l[i.id];
    try {
        let s = await import(i.module);
        return l[i.id] = s,
        s
    } catch (s) {
        return console.error(`Error loading route module \`${i.module}\`, reloading page...`),
        console.error(s),
        window.__reactRouterContext && window.__reactRouterContext.isSpaMode,
        window.location.reload(),
        new Promise( () => {}
        )
    }
}
function Ib(i) {
    return i == null ? !1 : i.href == null ? i.rel === "preload" && typeof i.imageSrcSet == "string" && typeof i.imageSizes == "string" : typeof i.rel == "string" && typeof i.href == "string"
}
async function Pb(i, l, s) {
    let u = await Promise.all(i.map(async c => {
        let f = l.routes[c.route.id];
        if (f) {
            let d = await Wb(f, s);
            return d.links ? d.links() : []
        }
        return []
    }
    ));
    return a1(u.flat(1).filter(Ib).filter(c => c.rel === "stylesheet" || c.rel === "preload").map(c => c.rel === "stylesheet" ? {
        ...c,
        rel: "prefetch",
        as: "style"
    } : {
        ...c,
        rel: "prefetch"
    }))
}
function fg(i, l, s, u, c, f) {
    let d = (g, p) => s[p] ? g.route.id !== s[p].route.id : !0
      , m = (g, p) => s[p].pathname !== g.pathname || s[p].route.path?.endsWith("*") && s[p].params["*"] !== g.params["*"];
    return f === "assets" ? l.filter( (g, p) => d(g, p) || m(g, p)) : f === "data" ? l.filter( (g, p) => {
        let x = u.routes[g.route.id];
        if (!x || !x.hasLoader)
            return !1;
        if (d(g, p) || m(g, p))
            return !0;
        if (g.route.shouldRevalidate) {
            let v = g.route.shouldRevalidate({
                currentUrl: new URL(c.pathname + c.search + c.hash,window.origin),
                currentParams: s[0]?.params || {},
                nextUrl: new URL(i,window.origin),
                nextParams: g.params,
                defaultShouldRevalidate: !0
            });
            if (typeof v == "boolean")
                return v
        }
        return !0
    }
    ) : []
}
function e1(i, l, {includeHydrateFallback: s}={}) {
    return t1(i.map(u => {
        let c = l.routes[u.route.id];
        if (!c)
            return [];
        let f = [c.module];
        return c.clientActionModule && (f = f.concat(c.clientActionModule)),
        c.clientLoaderModule && (f = f.concat(c.clientLoaderModule)),
        s && c.hydrateFallbackModule && (f = f.concat(c.hydrateFallbackModule)),
        c.imports && (f = f.concat(c.imports)),
        f
    }
    ).flat(1))
}
function t1(i) {
    return [...new Set(i)]
}
function n1(i) {
    let l = {}
      , s = Object.keys(i).sort();
    for (let u of s)
        l[u] = i[u];
    return l
}
function a1(i, l) {
    let s = new Set;
    return new Set(l),
    i.reduce( (u, c) => {
        let f = JSON.stringify(n1(c));
        return s.has(f) || (s.add(f),
        u.push({
            key: f,
            link: c
        })),
        u
    }
    , [])
}
function ip() {
    let i = z.useContext(Za);
    return $o(i, "You must render this element inside a <DataRouterContext.Provider> element"),
    i
}
function l1() {
    let i = z.useContext(Ur);
    return $o(i, "You must render this element inside a <DataRouterStateContext.Provider> element"),
    i
}
var Wo = z.createContext(void 0);
Wo.displayName = "FrameworkContext";
function rp() {
    let i = z.useContext(Wo);
    return $o(i, "You must render this element inside a <HydratedRouter> element"),
    i
}
function i1(i, l) {
    let s = z.useContext(Wo)
      , [u,c] = z.useState(!1)
      , [f,d] = z.useState(!1)
      , {onFocus: m, onBlur: g, onMouseEnter: p, onMouseLeave: x, onTouchStart: v} = l
      , E = z.useRef(null);
    z.useEffect( () => {
        if (i === "render" && d(!0),
        i === "viewport") {
            let T = M => {
                M.forEach(k => {
                    d(k.isIntersecting)
                }
                )
            }
              , _ = new IntersectionObserver(T,{
                threshold: .5
            });
            return E.current && _.observe(E.current),
            () => {
                _.disconnect()
            }
        }
    }
    , [i]),
    z.useEffect( () => {
        if (u) {
            let T = setTimeout( () => {
                d(!0)
            }
            , 100);
            return () => {
                clearTimeout(T)
            }
        }
    }
    , [u]);
    let S = () => {
        c(!0)
    }
      , w = () => {
        c(!1),
        d(!1)
    }
    ;
    return s ? i !== "intent" ? [f, E, {}] : [f, E, {
        onFocus: Ql(m, S),
        onBlur: Ql(g, w),
        onMouseEnter: Ql(p, S),
        onMouseLeave: Ql(x, w),
        onTouchStart: Ql(v, S)
    }] : [!1, E, {}]
}
function Ql(i, l) {
    return s => {
        i && i(s),
        s.defaultPrevented || l(s)
    }
}
function r1({page: i, ...l}) {
    let {router: s} = ip()
      , u = z.useMemo( () => Xg(s.routes, i, s.basename), [s.routes, i, s.basename]);
    return u ? z.createElement(u1, {
        page: i,
        matches: u,
        ...l
    }) : null
}
function s1(i) {
    let {manifest: l, routeModules: s} = rp()
      , [u,c] = z.useState([]);
    return z.useEffect( () => {
        let f = !1;
        return Pb(i, l, s).then(d => {
            f || c(d)
        }
        ),
        () => {
            f = !0
        }
    }
    , [i, l, s]),
    u
}
function u1({page: i, matches: l, ...s}) {
    let u = fn()
      , {future: c, manifest: f, routeModules: d} = rp()
      , {basename: m} = ip()
      , {loaderData: g, matches: p} = l1()
      , x = z.useMemo( () => fg(i, l, p, f, u, "data"), [i, l, p, f, u])
      , v = z.useMemo( () => fg(i, l, p, f, u, "assets"), [i, l, p, f, u])
      , E = z.useMemo( () => {
        if (i === u.pathname + u.search + u.hash)
            return [];
        let T = new Set
          , _ = !1;
        if (l.forEach(k => {
            let Y = f.routes[k.route.id];
            !Y || !Y.hasLoader || (!x.some(K => K.route.id === k.route.id) && k.route.id in g && d[k.route.id]?.shouldRevalidate || Y.hasClientLoader ? _ = !0 : T.add(k.route.id))
        }
        ),
        T.size === 0)
            return [];
        let M = $b(i, m, c.unstable_trailingSlashAwareDataRequests, "data");
        return _ && T.size > 0 && M.searchParams.set("_routes", l.filter(k => T.has(k.route.id)).map(k => k.route.id).join(",")),
        [M.pathname + M.search]
    }
    , [m, c.unstable_trailingSlashAwareDataRequests, g, u, f, x, l, i, d])
      , S = z.useMemo( () => e1(v, f), [v, f])
      , w = s1(v);
    return z.createElement(z.Fragment, null, E.map(T => z.createElement("link", {
        key: T,
        rel: "prefetch",
        as: "fetch",
        href: T,
        ...s
    })), S.map(T => z.createElement("link", {
        key: T,
        rel: "modulepreload",
        href: T,
        ...s
    })), w.map( ({key: T, link: _}) => z.createElement("link", {
        key: T,
        nonce: s.nonce,
        ..._,
        crossOrigin: _.crossOrigin ?? s.crossOrigin
    })))
}
function o1(...i) {
    return l => {
        i.forEach(s => {
            typeof s == "function" ? s(l) : s != null && (s.current = l)
        }
        )
    }
}
var c1 = typeof window < "u" && typeof window.document < "u" && typeof window.document.createElement < "u";
try {
    c1 && (window.__reactRouterVersion = "7.13.1")
} catch {}
function f1({basename: i, children: l, unstable_useTransitions: s, window: u}) {
    let c = z.useRef();
    c.current == null && (c.current = Zx({
        window: u,
        v5Compat: !0
    }));
    let f = c.current
      , [d,m] = z.useState({
        action: f.action,
        location: f.location
    })
      , g = z.useCallback(p => {
        s === !1 ? m(p) : z.startTransition( () => m(p))
    }
    , [s]);
    return z.useLayoutEffect( () => f.listen(g), [f, g]),
    z.createElement(Gb, {
        basename: i,
        children: l,
        location: d.location,
        navigationType: d.action,
        navigator: f,
        unstable_useTransitions: s
    })
}
var sp = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i
  , up = z.forwardRef(function({onClick: l, discover: s="render", prefetch: u="none", relative: c, reloadDocument: f, replace: d, unstable_mask: m, state: g, target: p, to: x, preventScrollReset: v, viewTransition: E, unstable_defaultShouldRevalidate: S, ...w}, T) {
    let {basename: _, navigator: M, unstable_useTransitions: k} = z.useContext(jt)
      , Y = typeof x == "string" && sp.test(x)
      , K = Jg(x, _);
    x = K.to;
    let W = Ab(x, {
        relative: c
    })
      , ue = fn()
      , I = null;
    if (m) {
        let fe = Zo(m, [], ue.unstable_mask ? ue.unstable_mask.pathname : "/", !0);
        _ !== "/" && (fe.pathname = fe.pathname === "/" ? _ : Yt([_, fe.pathname])),
        I = M.createHref(fe)
    }
    let[ye,Ce,V] = i1(u, w)
      , Q = g1(x, {
        replace: d,
        unstable_mask: m,
        state: g,
        target: p,
        preventScrollReset: v,
        relative: c,
        viewTransition: E,
        unstable_defaultShouldRevalidate: S,
        unstable_useTransitions: k
    });
    function F(fe) {
        l && l(fe),
        fe.defaultPrevented || Q(fe)
    }
    let ne = !(K.isExternal || f)
      , oe = z.createElement("a", {
        ...w,
        ...V,
        href: (ne ? I : void 0) || K.absoluteURL || W,
        onClick: ne ? F : l,
        ref: o1(T, Ce),
        target: p,
        "data-discover": !Y && s === "render" ? "true" : void 0
    });
    return ye && !Y ? z.createElement(z.Fragment, null, oe, z.createElement(r1, {
        page: W
    })) : oe
});
up.displayName = "Link";
var d1 = z.forwardRef(function({"aria-current": l="page", caseSensitive: s=!1, className: u="", end: c=!1, style: f, to: d, viewTransition: m, children: g, ...p}, x) {
    let v = ti(d, {
        relative: p.relative
    })
      , E = fn()
      , S = z.useContext(Ur)
      , {navigator: w, basename: T} = z.useContext(jt)
      , _ = S != null && b1(v) && m === !0
      , M = w.encodeLocation ? w.encodeLocation(v).pathname : v.pathname
      , k = E.pathname
      , Y = S && S.navigation && S.navigation.location ? S.navigation.location.pathname : null;
    s || (k = k.toLowerCase(),
    Y = Y ? Y.toLowerCase() : null,
    M = M.toLowerCase()),
    Y && T && (Y = on(Y, T) || Y);
    const K = M !== "/" && M.endsWith("/") ? M.length - 1 : M.length;
    let W = k === M || !c && k.startsWith(M) && k.charAt(K) === "/", ue = Y != null && (Y === M || !c && Y.startsWith(M) && Y.charAt(M.length) === "/"), I = {
        isActive: W,
        isPending: ue,
        isTransitioning: _
    }, ye = W ? l : void 0, Ce;
    typeof u == "function" ? Ce = u(I) : Ce = [u, W ? "active" : null, ue ? "pending" : null, _ ? "transitioning" : null].filter(Boolean).join(" ");
    let V = typeof f == "function" ? f(I) : f;
    return z.createElement(up, {
        ...p,
        "aria-current": ye,
        className: Ce,
        ref: x,
        style: V,
        to: d,
        viewTransition: m
    }, typeof g == "function" ? g(I) : g)
});
d1.displayName = "NavLink";
var h1 = z.forwardRef( ({discover: i="render", fetcherKey: l, navigate: s, reloadDocument: u, replace: c, state: f, method: d=Nr, action: m, onSubmit: g, relative: p, preventScrollReset: x, viewTransition: v, unstable_defaultShouldRevalidate: E, ...S}, w) => {
    let {unstable_useTransitions: T} = z.useContext(jt)
      , _ = v1()
      , M = x1(m, {
        relative: p
    })
      , k = d.toLowerCase() === "get" ? "get" : "post"
      , Y = typeof m == "string" && sp.test(m)
      , K = W => {
        if (g && g(W),
        W.defaultPrevented)
            return;
        W.preventDefault();
        let ue = W.nativeEvent.submitter
          , I = ue?.getAttribute("formmethod") || d
          , ye = () => _(ue || W.currentTarget, {
            fetcherKey: l,
            method: I,
            navigate: s,
            replace: c,
            state: f,
            relative: p,
            preventScrollReset: x,
            viewTransition: v,
            unstable_defaultShouldRevalidate: E
        });
        T && s !== !1 ? z.startTransition( () => ye()) : ye()
    }
    ;
    return z.createElement("form", {
        ref: w,
        method: k,
        action: M,
        onSubmit: u ? g : K,
        ...S,
        "data-discover": !Y && i === "render" ? "true" : void 0
    })
}
);
h1.displayName = "Form";
function m1(i) {
    return `${i} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`
}
function op(i) {
    let l = z.useContext(Za);
    return Qe(l, m1(i)),
    l
}
function g1(i, {target: l, replace: s, unstable_mask: u, state: c, preventScrollReset: f, relative: d, viewTransition: m, unstable_defaultShouldRevalidate: g, unstable_useTransitions: p}={}) {
    let x = tp()
      , v = fn()
      , E = ti(i, {
        relative: d
    });
    return z.useCallback(S => {
        if (Zb(S, l)) {
            S.preventDefault();
            let w = s !== void 0 ? s : Il(v) === Il(E)
              , T = () => x(i, {
                replace: w,
                unstable_mask: u,
                state: c,
                preventScrollReset: f,
                relative: d,
                viewTransition: m,
                unstable_defaultShouldRevalidate: g
            });
            p ? z.startTransition( () => T()) : T()
        }
    }
    , [v, x, E, s, u, c, l, i, f, d, m, g, p])
}
var p1 = 0
  , y1 = () => `__${String(++p1)}__`;
function v1() {
    let {router: i} = op("useSubmit")
      , {basename: l} = z.useContext(jt)
      , s = Hb()
      , u = i.fetch
      , c = i.navigate;
    return z.useCallback(async (f, d={}) => {
        let {action: m, method: g, encType: p, formData: x, body: v} = Jb(f, l);
        if (d.navigate === !1) {
            let E = d.fetcherKey || y1();
            await u(E, s, d.action || m, {
                unstable_defaultShouldRevalidate: d.unstable_defaultShouldRevalidate,
                preventScrollReset: d.preventScrollReset,
                formData: x,
                body: v,
                formMethod: d.method || g,
                formEncType: d.encType || p,
                flushSync: d.flushSync
            })
        } else
            await c(d.action || m, {
                unstable_defaultShouldRevalidate: d.unstable_defaultShouldRevalidate,
                preventScrollReset: d.preventScrollReset,
                formData: x,
                body: v,
                formMethod: d.method || g,
                formEncType: d.encType || p,
                replace: d.replace,
                state: d.state,
                fromRouteId: s,
                flushSync: d.flushSync,
                viewTransition: d.viewTransition
            })
    }
    , [u, c, l, s])
}
function x1(i, {relative: l}={}) {
    let {basename: s} = z.useContext(jt)
      , u = z.useContext(cn);
    Qe(u, "useFormAction must be used inside a RouteContext");
    let[c] = u.matches.slice(-1)
      , f = {
        ...ti(i || ".", {
            relative: l
        })
    }
      , d = fn();
    if (i == null) {
        f.search = d.search;
        let m = new URLSearchParams(f.search)
          , g = m.getAll("index");
        if (g.some(x => x === "")) {
            m.delete("index"),
            g.filter(v => v).forEach(v => m.append("index", v));
            let x = m.toString();
            f.search = x ? `?${x}` : ""
        }
    }
    return (!i || i === ".") && c.route.index && (f.search = f.search ? f.search.replace(/^\?/, "?index&") : "?index"),
    s !== "/" && (f.pathname = f.pathname === "/" ? s : Yt([s, f.pathname])),
    Il(f)
}
function b1(i, {relative: l}={}) {
    let s = z.useContext(Wg);
    Qe(s != null, "`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?");
    let {basename: u} = op("useViewTransitionState")
      , c = ti(i, {
        relative: l
    });
    if (!s.isTransitioning)
        return !1;
    let f = on(s.currentLocation.pathname, u) || s.currentLocation.pathname
      , d = on(s.nextLocation.pathname, u) || s.nextLocation.pathname;
    return Mr(c.pathname, d) != null || Mr(c.pathname, f) != null
}
function S1() {
    const i = fn();
    return b.jsxs("div", {
        className: "relative flex flex-col items-center justify-center h-screen text-center px-4",
        children: [b.jsx("h1", {
            className: "absolute bottom-0 text-9xl md:text-[12rem] font-black text-gray-50 select-none pointer-events-none z-0",
            children: "404"
        }), b.jsxs("div", {
            className: "relative z-10",
            children: [b.jsx("h1", {
                className: "text-xl md:text-2xl font-semibold mt-6",
                children: "This page has not been generated"
            }), b.jsx("p", {
                className: "mt-2 text-base text-gray-400 font-mono",
                children: i.pathname
            }), b.jsx("p", {
                className: "mt-4 text-lg md:text-xl text-gray-500",
                children: "Tell me more about this page, so I can generate it"
            })]
        })]
    })
}
function E1({onSubmit: i}) {
    const [l,s] = z.useState(!1)
      , [u,c] = z.useState({
        x: 0,
        y: 0
    })
      , f = z.useRef(null);
    return z.useEffect( () => {
        const d = setTimeout( () => s(!0), 100);
        return () => clearTimeout(d)
    }
    , []),
    z.useEffect( () => {
        const d = m => {
            if (f.current) {
                const g = f.current.getBoundingClientRect();
                c({
                    x: (m.clientX - g.left) / g.width * 100,
                    y: (m.clientY - g.top) / g.height * 100
                })
            }
        }
        ;
        return window.addEventListener("mousemove", d),
        () => window.removeEventListener("mousemove", d)
    }
    , []),
    b.jsxs("section", {
        ref: f,
        className: "relative min-h-screen flex items-center overflow-hidden bg-[#050A12]",
        children: [b.jsxs("div", {
            className: "absolute inset-0",
            children: [b.jsx("img", {
                src: "https://readdy.ai/api/search-image?query=ultra%20modern%20luxury%20financial%20district%20skyline%20at%20night%20with%20golden%20light%20reflections%20on%20glass%20skyscrapers%2C%20dramatic%20cinematic%20atmosphere%2C%20deep%20dark%20navy%20sky%20with%20stars%2C%20bokeh%20city%20lights%2C%20premium%20fintech%20aesthetic%2C%20hyper%20realistic%20photography%2C%208k%20quality%2C%20dark%20moody%20tones%20with%20gold%20accents&width=1920&height=1080&seq=eai-hero-bg-dark-v3&orientation=landscape",
                alt: "EAI Group Background",
                className: "w-full h-full object-cover object-center opacity-30"
            }), b.jsx("div", {
                className: "absolute inset-0 bg-gradient-to-br from-[#050A12]/95 via-[#050A12]/80 to-[#0A1628]/90"
            }), b.jsx("div", {
                className: "absolute inset-0 opacity-20 transition-all duration-700 ease-out pointer-events-none",
                style: {
                    background: `radial-gradient(ellipse 60% 50% at ${u.x}% ${u.y}%, rgba(212,175,55,0.25) 0%, transparent 70%)`
                }
            })]
        }), b.jsx("div", {
            className: "absolute inset-0 opacity-[0.04]",
            style: {
                backgroundImage: "linear-gradient(rgba(212,175,55,1) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,1) 1px, transparent 1px)",
                backgroundSize: "80px 80px"
            }
        }), b.jsx("div", {
            className: "absolute top-1/4 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl animate-pulse",
            style: {
                background: "radial-gradient(circle, #D4AF37, transparent)"
            }
        }), b.jsx("div", {
            className: "absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full opacity-8 blur-3xl",
            style: {
                background: "radial-gradient(circle, #6B8E23, transparent)",
                animation: "pulse 4s ease-in-out infinite 1s"
            }
        }), [...Array(12)].map( (d, m) => b.jsx("div", {
            className: "absolute w-1 h-1 rounded-full bg-[#D4AF37]",
            style: {
                left: `${10 + m * 8}%`,
                top: `${20 + m % 5 * 15}%`,
                opacity: .3 + m % 4 * .15,
                animation: `float ${3 + m % 3}s ease-in-out infinite ${m * .4}s`
            }
        }, m)), b.jsx("div", {
            className: "relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-32 w-full",
            children: b.jsxs("div", {
                className: "grid lg:grid-cols-5 gap-16 items-center",
                children: [b.jsx("div", {
                    className: "lg:col-span-3",
                    children: b.jsxs("div", {
                        className: "transition-all duration-1000",
                        style: {
                            opacity: l ? 1 : 0,
                            transform: l ? "translateY(0)" : "translateY(40px)"
                        },
                        children: [b.jsxs("div", {
                            className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8 border border-[#D4AF37]/40 bg-[#D4AF37]/5 backdrop-blur-sm",
                            children: [b.jsx("span", {
                                className: "w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"
                            }), b.jsx("span", {
                                className: "text-[#D4AF37] text-xs font-bold tracking-[0.2em] uppercase",
                                children: "FCRA Certified Auditing"
                            })]
                        }), b.jsxs("h1", {
                            className: "mb-8",
                            children: [b.jsx("span", {
                                className: "block text-5xl md:text-6xl lg:text-7xl font-light text-white/80 leading-tight transition-all duration-1000 delay-200",
                                style: {
                                    opacity: l ? 1 : 0,
                                    transform: l ? "translateX(0)" : "translateX(-30px)"
                                },
                                children: "Deja de ser"
                            }), b.jsx("span", {
                                className: "block text-5xl md:text-6xl lg:text-7xl font-black leading-tight transition-all duration-1000 delay-300",
                                style: {
                                    opacity: l ? 1 : 0,
                                    transform: l ? "translateX(0)" : "translateX(-30px)",
                                    background: "linear-gradient(135deg, #D4AF37 0%, #F5E27A 50%, #B8941F 100%)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                    backgroundClip: "text"
                                },
                                children: "invisible"
                            }), b.jsx("span", {
                                className: "block text-4xl md:text-5xl lg:text-6xl font-light text-white/70 leading-tight transition-all duration-1000 delay-400",
                                style: {
                                    opacity: l ? 1 : 0,
                                    transform: l ? "translateX(0)" : "translateX(-30px)"
                                },
                                children: "para los bancos."
                            })]
                        }), b.jsxs("p", {
                            className: "text-gray-400 text-lg leading-relaxed mb-10 max-w-xl transition-all duration-1000 delay-500",
                            style: {
                                opacity: l ? 1 : 0,
                                transform: l ? "translateY(0)" : "translateY(20px)"
                            },
                            children: ["No solo reparamos crédito; auditamos la integridad de tus datos bajo leyes federales para que te conviertas en", " ", b.jsx("span", {
                                className: "text-[#D4AF37] font-semibold",
                                children: "Bank-Ready"
                            }), "."]
                        }), b.jsxs("form", {
                            id: "hero-form",
                            "data-readdy-form": !0,
                            onSubmit: i,
                            className: "transition-all duration-1000 delay-700",
                            style: {
                                opacity: l ? 1 : 0,
                                transform: l ? "translateY(0)" : "translateY(20px)"
                            },
                            children: [b.jsxs("div", {
                                className: "flex flex-col sm:flex-row gap-3 mb-4",
                                children: [b.jsx("input", {
                                    type: "text",
                                    name: "nombre",
                                    placeholder: "Tu nombre completo",
                                    required: !0,
                                    className: "flex-1 px-5 py-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/60 focus:bg-white/8 transition-all text-sm"
                                }), b.jsx("input", {
                                    type: "email",
                                    name: "email",
                                    placeholder: "Correo electrónico",
                                    required: !0,
                                    className: "flex-1 px-5 py-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/60 focus:bg-white/8 transition-all text-sm"
                                })]
                            }), b.jsxs("div", {
                                className: "flex flex-col sm:flex-row gap-3",
                                children: [b.jsx("input", {
                                    type: "tel",
                                    name: "telefono",
                                    placeholder: "Tu teléfono",
                                    required: !0,
                                    className: "flex-1 px-5 py-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/60 focus:bg-white/8 transition-all text-sm"
                                }), b.jsxs("button", {
                                    type: "submit",
                                    className: "flex-1 sm:flex-none px-8 py-4 rounded-xl font-bold text-black text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer group transition-all duration-300 hover:shadow-[0_0_40px_rgba(212,175,55,0.5)] hover:scale-[1.02]",
                                    style: {
                                        background: "linear-gradient(135deg, #D4AF37 0%, #F5E27A 50%, #B8941F 100%)"
                                    },
                                    children: ["Quiero mi Auditoría", b.jsx("i", {
                                        className: "ri-arrow-right-line text-lg group-hover:translate-x-1 transition-transform"
                                    })]
                                })]
                            })]
                        }), b.jsxs("div", {
                            className: "flex items-center gap-2 text-gray-600 text-xs mt-4 transition-all duration-1000 delay-1000",
                            style: {
                                opacity: l ? 1 : 0
                            },
                            children: [b.jsx("i", {
                                className: "ri-shield-check-line text-[#D4AF37]"
                            }), b.jsx("span", {
                                children: "100% Confidencial • Sin Compromiso • Respuesta en 24h"
                            })]
                        })]
                    })
                }), b.jsx("div", {
                    className: "lg:col-span-2 transition-all duration-1200 delay-300",
                    style: {
                        opacity: l ? 1 : 0,
                        transform: l ? "translateX(0) scale(1)" : "translateX(40px) scale(0.95)"
                    },
                    children: b.jsxs("div", {
                        className: "relative",
                        children: [b.jsx("div", {
                            className: "absolute -inset-4 rounded-3xl opacity-30 blur-2xl",
                            style: {
                                background: "linear-gradient(135deg, #D4AF37, #6B8E23)"
                            }
                        }), b.jsxs("div", {
                            className: "relative rounded-3xl overflow-hidden border border-[#D4AF37]/20 shadow-2xl",
                            children: [b.jsx("img", {
                                src: "https://readdy.ai/api/search-image?query=confident%20successful%20latino%20financial%20strategist%20professional%20man%20in%20premium%20dark%20suit%2C%20modern%20luxury%20office%20with%20floor%20to%20ceiling%20windows%2C%20city%20skyline%20background%20at%20night%2C%20dramatic%20cinematic%20lighting%20with%20golden%20rim%20light%2C%20high%20end%20corporate%20portrait%20photography%2C%20sharp%20focus%2C%208k%20quality&width=600&height=780&seq=eai-hero-portrait-dark-v3&orientation=portrait",
                                alt: "Emmanuel - CEO EAI Group",
                                className: "w-full h-full object-cover object-top",
                                style: {
                                    minHeight: "480px"
                                }
                            }), b.jsx("div", {
                                className: "absolute inset-0 bg-gradient-to-t from-[#050A12] via-transparent to-transparent"
                            }), b.jsx("div", {
                                className: "absolute bottom-6 left-6 right-6",
                                children: b.jsx("div", {
                                    className: "grid grid-cols-3 gap-3",
                                    children: [{
                                        value: "500+",
                                        label: "Clientes"
                                    }, {
                                        value: "$20M+",
                                        label: "Capital"
                                    }, {
                                        value: "4.9★",
                                        label: "Rating"
                                    }].map(d => b.jsxs("div", {
                                        className: "bg-black/60 backdrop-blur-md rounded-xl p-3 text-center border border-white/10",
                                        children: [b.jsx("p", {
                                            className: "text-[#D4AF37] font-black text-lg leading-none",
                                            children: d.value
                                        }), b.jsx("p", {
                                            className: "text-gray-400 text-xs mt-1",
                                            children: d.label
                                        })]
                                    }, d.label))
                                })
                            })]
                        })]
                    })
                })]
            })
        }), b.jsxs("div", {
            className: "absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40",
            children: [b.jsx("span", {
                className: "text-gray-500 text-xs tracking-widest uppercase",
                children: "Scroll"
            }), b.jsx("div", {
                className: "w-px h-12 bg-gradient-to-b from-[#D4AF37] to-transparent animate-pulse"
            })]
        }), b.jsx("style", {
            children: `
        @keyframes float {
          0%, 100% { transform: translateY(0px); opacity: 0.3; }
          50% { transform: translateY(-12px); opacity: 0.7; }
        }
      `
        })]
    })
}
const w1 = [{
    icon: "ri-close-circle-line",
    title: "Aplicaciones Denegadas",
    desc: "¿Cansado de que te rechacen sin explicación clara, aunque creas tener buen crédito?",
    color: "#E53E3E"
}, {
    icon: "ri-funds-box-line",
    title: "Capital Inalcanzable",
    desc: "¿Tus ahorros se estancan mientras el capital del banco parece imposible de alcanzar?",
    color: "#D4AF37"
}, {
    icon: "ri-file-damage-line",
    title: "Perfil Sin Sustancia",
    desc: '¿Te han dicho que tu DTI es muy alto o que tu perfil no tiene la "sustancia" necesaria?',
    color: "#6B8E23"
}];
function _1() {
    const [i,l] = z.useState(!1)
      , s = z.useRef(null);
    return z.useEffect( () => {
        const u = new IntersectionObserver( ([c]) => {
            c.isIntersecting && l(!0)
        }
        ,{
            threshold: .2
        });
        return s.current && u.observe(s.current),
        () => u.disconnect()
    }
    , []),
    b.jsxs("section", {
        ref: s,
        className: "py-28 bg-[#070D18] relative overflow-hidden",
        children: [b.jsx("div", {
            className: "absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent"
        }), b.jsx("div", {
            className: "absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent"
        }), b.jsx("div", {
            className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full opacity-5 blur-3xl",
            style: {
                background: "radial-gradient(ellipse, #D4AF37, transparent)"
            }
        }), b.jsxs("div", {
            className: "max-w-6xl mx-auto px-6 lg:px-12",
            children: [b.jsxs("div", {
                className: "text-center mb-20 transition-all duration-1000",
                style: {
                    opacity: i ? 1 : 0,
                    transform: i ? "translateY(0)" : "translateY(40px)"
                },
                children: [b.jsx("span", {
                    className: "inline-block text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-4",
                    children: "El Problema Real"
                }), b.jsxs("h2", {
                    className: "text-4xl lg:text-5xl font-black text-white leading-tight mb-6",
                    children: ["¿Tu score de 700 no es suficiente", b.jsx("br", {}), b.jsx("span", {
                        style: {
                            background: "linear-gradient(135deg, #D4AF37, #F5E27A)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text"
                        },
                        children: "para que te digan que SÍ?"
                    })]
                }), b.jsx("p", {
                    className: "text-gray-400 text-lg max-w-3xl mx-auto leading-relaxed",
                    children: 'Muchos creen que el puntaje lo es todo, pero el sistema ha cambiado. Los bancos hoy rechazan a miles de personas con "buen crédito" porque su estructura financiera está vacía o llena de errores de reporte.'
                })]
            }), b.jsx("div", {
                className: "grid md:grid-cols-3 gap-6 mb-16",
                children: w1.map( (u, c) => b.jsxs("div", {
                    className: "group relative rounded-2xl p-8 border border-white/5 bg-white/[0.03] backdrop-blur-sm hover:border-[#D4AF37]/30 transition-all duration-500 cursor-default overflow-hidden",
                    style: {
                        opacity: i ? 1 : 0,
                        transform: i ? "translateY(0)" : "translateY(50px)",
                        transition: `all 0.8s ease ${.2 + c * .15}s`
                    },
                    children: [b.jsx("div", {
                        className: "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl",
                        style: {
                            background: `radial-gradient(ellipse at 50% 0%, ${u.color}15, transparent 70%)`
                        }
                    }), b.jsx("div", {
                        className: "w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110",
                        style: {
                            background: `${u.color}15`,
                            border: `1px solid ${u.color}30`
                        },
                        children: b.jsx("i", {
                            className: `${u.icon} text-2xl`,
                            style: {
                                color: u.color
                            }
                        })
                    }), b.jsx("h3", {
                        className: "text-white font-bold text-xl mb-3",
                        children: u.title
                    }), b.jsx("p", {
                        className: "text-gray-500 text-sm leading-relaxed",
                        children: u.desc
                    }), b.jsx("div", {
                        className: "absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500 rounded-full",
                        style: {
                            background: `linear-gradient(90deg, ${u.color}, transparent)`
                        }
                    })]
                }, u.title))
            }), b.jsx("div", {
                className: "text-center transition-all duration-1000 delay-700",
                style: {
                    opacity: i ? 1 : 0,
                    transform: i ? "translateY(0)" : "translateY(30px)"
                },
                children: b.jsxs("div", {
                    className: "inline-block relative px-10 py-6 rounded-2xl border border-[#D4AF37]/20 bg-[#D4AF37]/5",
                    children: [b.jsx("span", {
                        className: "text-[#D4AF37] text-3xl font-serif absolute -top-4 left-6 opacity-50",
                        children: '"'
                    }), b.jsx("p", {
                        className: "text-xl font-semibold text-white italic",
                        children: "Es hora de dejar de adivinar y empezar a aplicar estrategia."
                    }), b.jsx("span", {
                        className: "text-[#D4AF37] text-3xl font-serif absolute -bottom-6 right-6 opacity-50",
                        children: '"'
                    })]
                })
            })]
        })]
    })
}
const Ro = [{
    num: "01",
    title: "Auditoría Profunda",
    desc: "Identificamos errores que los algoritmos bancarios usan para rechazarte. Análisis completo bajo estándares FCRA.",
    icon: "ri-search-eye-line"
}, {
    num: "02",
    title: "Cumplimiento Legal",
    desc: "Forzamos a los burós a reportar solo información 100% veraz y verificable bajo la ley federal.",
    icon: "ri-scales-3-line"
}, {
    num: "03",
    title: "Estructura de Funding",
    desc: "Preparamos tu perfil para tarjetas de $20k+, préstamos comerciales o tu primera hipoteca.",
    icon: "ri-building-4-line"
}]
  , C1 = [{
    label: "Análisis basado en FCRA",
    eai: !0,
    generic: !1
}, {
    label: "Cumplimiento Metro 2",
    eai: !0,
    generic: !1
}, {
    label: "Estrategia de funding",
    eai: !0,
    generic: !1
}, {
    label: "Optimización DTI",
    eai: !0,
    generic: !1
}, {
    label: "Plantillas genéricas",
    eai: !1,
    generic: !0
}, {
    label: "Resultados verificables",
    eai: !0,
    generic: !1
}];
function A1() {
    const [i,l] = z.useState(!1)
      , [s,u] = z.useState(0)
      , c = z.useRef(null);
    return z.useEffect( () => {
        const f = new IntersectionObserver( ([d]) => {
            d.isIntersecting && l(!0)
        }
        ,{
            threshold: .15
        });
        return c.current && f.observe(c.current),
        () => f.disconnect()
    }
    , []),
    z.useEffect( () => {
        if (!i)
            return;
        const f = setInterval( () => {
            u(d => (d + 1) % Ro.length)
        }
        , 2500);
        return () => clearInterval(f)
    }
    , [i]),
    b.jsxs("section", {
        id: "metodologia",
        ref: c,
        className: "py-28 bg-[#050A12] relative overflow-hidden",
        children: [b.jsx("div", {
            className: "absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent"
        }), b.jsx("div", {
            className: "absolute inset-0 opacity-5",
            children: b.jsx("img", {
                src: "https://readdy.ai/api/search-image?query=abstract%20financial%20data%20visualization%20with%20glowing%20lines%20and%20nodes%20on%20dark%20background%2C%20digital%20network%20pattern%2C%20futuristic%20technology%20concept%2C%20dark%20navy%20background%20with%20golden%20light%20traces&width=1920&height=1080&seq=eai-method-bg-v2&orientation=landscape",
                alt: "",
                className: "w-full h-full object-cover"
            })
        }), b.jsxs("div", {
            className: "relative z-10 max-w-7xl mx-auto px-6 lg:px-12",
            children: [b.jsxs("div", {
                className: "text-center mb-20 transition-all duration-1000",
                style: {
                    opacity: i ? 1 : 0,
                    transform: i ? "translateY(0)" : "translateY(40px)"
                },
                children: [b.jsx("span", {
                    className: "inline-block text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-4",
                    children: "Nuestra Metodología"
                }), b.jsxs("h2", {
                    className: "text-4xl lg:text-5xl font-black text-white mb-4",
                    children: ["Auditoría de Datos", " ", b.jsx("span", {
                        className: "text-gray-500 font-light",
                        children: "vs."
                    }), " ", b.jsx("span", {
                        className: "text-gray-400 font-light",
                        children: "Reparación Común"
                    })]
                }), b.jsx("p", {
                    className: "text-gray-500 max-w-2xl mx-auto",
                    children: "Mientras otros envían plantillas genéricas, nosotros usamos la ley federal FCRA y estándares Metro 2 para exigir precisión total."
                })]
            }), b.jsxs("div", {
                className: "grid lg:grid-cols-2 gap-8",
                children: [b.jsx("div", {
                    className: "transition-all duration-1000 delay-200",
                    style: {
                        opacity: i ? 1 : 0,
                        transform: i ? "translateX(0)" : "translateX(-40px)"
                    },
                    children: b.jsxs("div", {
                        className: "rounded-3xl overflow-hidden border border-white/5 bg-white/[0.02] backdrop-blur-sm p-8 lg:p-10 h-full",
                        children: [b.jsx("div", {
                            className: "space-y-6",
                            children: Ro.map( (f, d) => b.jsxs("div", {
                                className: `flex gap-6 p-6 rounded-2xl transition-all duration-500 cursor-pointer ${s === d ? "bg-[#D4AF37]/10 border border-[#D4AF37]/30" : "border border-transparent hover:bg-white/[0.03]"}`,
                                onClick: () => u(d),
                                children: [b.jsx("div", {
                                    className: "flex-shrink-0",
                                    children: b.jsx("div", {
                                        className: `w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-500 ${s === d ? "bg-[#D4AF37]" : "bg-white/5 border border-white/10"}`,
                                        children: b.jsx("i", {
                                            className: `${f.icon} text-2xl transition-colors duration-500 ${s === d ? "text-black" : "text-gray-500"}`
                                        })
                                    })
                                }), b.jsxs("div", {
                                    children: [b.jsxs("div", {
                                        className: "flex items-center gap-3 mb-2",
                                        children: [b.jsx("span", {
                                            className: `text-xs font-bold tracking-widest transition-colors duration-500 ${s === d ? "text-[#D4AF37]" : "text-gray-600"}`,
                                            children: f.num
                                        }), b.jsx("h3", {
                                            className: `font-bold text-lg transition-colors duration-500 ${s === d ? "text-white" : "text-gray-400"}`,
                                            children: f.title
                                        })]
                                    }), b.jsx("p", {
                                        className: `text-sm leading-relaxed transition-colors duration-500 ${s === d ? "text-gray-300" : "text-gray-600"}`,
                                        children: f.desc
                                    })]
                                })]
                            }, f.num))
                        }), b.jsx("div", {
                            className: "flex gap-2 mt-8 justify-center",
                            children: Ro.map( (f, d) => b.jsx("button", {
                                onClick: () => u(d),
                                className: `h-1 rounded-full transition-all duration-500 cursor-pointer ${s === d ? "w-8 bg-[#D4AF37]" : "w-2 bg-white/20"}`
                            }, d))
                        })]
                    })
                }), b.jsx("div", {
                    className: "transition-all duration-1000 delay-400",
                    style: {
                        opacity: i ? 1 : 0,
                        transform: i ? "translateX(0)" : "translateX(40px)"
                    },
                    children: b.jsxs("div", {
                        className: "rounded-3xl overflow-hidden border border-white/5 bg-white/[0.02] backdrop-blur-sm p-8 lg:p-10 h-full",
                        children: [b.jsxs("div", {
                            className: "flex items-center justify-between mb-8 pb-4 border-b border-white/10",
                            children: [b.jsx("span", {
                                className: "text-gray-500 text-sm font-medium",
                                children: "Característica"
                            }), b.jsxs("div", {
                                className: "flex gap-8",
                                children: [b.jsx("div", {
                                    className: "text-center",
                                    children: b.jsx("span", {
                                        className: "text-[#D4AF37] text-sm font-black tracking-wide",
                                        children: "EAI Group"
                                    })
                                }), b.jsx("div", {
                                    className: "text-center",
                                    children: b.jsx("span", {
                                        className: "text-gray-600 text-sm font-medium",
                                        children: "Genérico"
                                    })
                                })]
                            })]
                        }), b.jsx("div", {
                            className: "space-y-2",
                            children: C1.map( (f, d) => b.jsxs("div", {
                                className: "flex items-center justify-between py-4 px-4 rounded-xl hover:bg-white/[0.03] transition-all duration-300 group",
                                style: {
                                    opacity: i ? 1 : 0,
                                    transition: `all 0.6s ease ${.5 + d * .1}s`
                                },
                                children: [b.jsx("span", {
                                    className: "text-gray-400 text-sm group-hover:text-gray-300 transition-colors",
                                    children: f.label
                                }), b.jsxs("div", {
                                    className: "flex gap-10 pr-2",
                                    children: [b.jsx("div", {
                                        className: "w-6 h-6 flex items-center justify-center",
                                        children: f.eai ? b.jsx("div", {
                                            className: "w-6 h-6 rounded-full bg-[#D4AF37]/20 flex items-center justify-center",
                                            children: b.jsx("i", {
                                                className: "ri-check-line text-[#D4AF37] text-sm"
                                            })
                                        }) : b.jsx("div", {
                                            className: "w-6 h-6 rounded-full bg-red-500/10 flex items-center justify-center",
                                            children: b.jsx("i", {
                                                className: "ri-close-line text-red-500 text-sm"
                                            })
                                        })
                                    }), b.jsx("div", {
                                        className: "w-6 h-6 flex items-center justify-center",
                                        children: f.generic ? b.jsx("div", {
                                            className: "w-6 h-6 rounded-full bg-[#D4AF37]/20 flex items-center justify-center",
                                            children: b.jsx("i", {
                                                className: "ri-check-line text-[#D4AF37] text-sm"
                                            })
                                        }) : b.jsx("div", {
                                            className: "w-6 h-6 rounded-full bg-red-500/10 flex items-center justify-center",
                                            children: b.jsx("i", {
                                                className: "ri-close-line text-red-500 text-sm"
                                            })
                                        })
                                    })]
                                })]
                            }, f.label))
                        }), b.jsx("div", {
                            className: "mt-8 p-4 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-center",
                            children: b.jsxs("p", {
                                className: "text-[#D4AF37] font-bold text-sm",
                                children: [b.jsx("i", {
                                    className: "ri-award-line mr-2"
                                }), "Resultados verificables garantizados"]
                            })
                        })]
                    })
                })]
            })]
        })]
    })
}
const N1 = [{
    tag: "NEGOCIOS",
    tagColor: "#6B8E23",
    icon: "ri-building-2-line",
    title: "Dueños de Negocio",
    desc: "Separa tu crédito personal del comercial y accede a capital (OPM) para escalar sin tocar tus ahorros.",
    items: ["Líneas de crédito comercial hasta $250k", "Separación de crédito personal y comercial", "Estrategias de OPM (Other People's Money)"],
    image: "https://readdy.ai/api/search-image?query=successful%20latino%20business%20owner%20in%20modern%20office%20reviewing%20financial%20documents%2C%20dark%20professional%20environment%20with%20warm%20golden%20desk%20lamp%2C%20confident%20entrepreneur%20portrait%2C%20premium%20corporate%20photography%2C%20dark%20moody%20tones&width=600&height=400&seq=eai-sol-business-dark&orientation=landscape"
}, {
    tag: "TRANSPORTE",
    tagColor: "#D4AF37",
    icon: "ri-truck-line",
    title: "Truck Drivers",
    desc: "Deja de ser solo un chofer. Construye la estructura crediticia para convertirte en dueño de tu propia flota.",
    items: ["Financiamiento para tu primer camión", "Estructura para ser dueño-operador", "Expansión a múltiples unidades"],
    image: "https://readdy.ai/api/search-image?query=professional%20truck%20driver%20standing%20proudly%20next%20to%20modern%20semi%20truck%20at%20sunset%2C%20dramatic%20cinematic%20lighting%2C%20dark%20moody%20sky%20with%20golden%20hour%20light%2C%20success%20and%20ownership%20concept%2C%20high%20quality%20photography&width=600&height=400&seq=eai-sol-truck-dark&orientation=landscape"
}, {
    tag: "VIVIENDA",
    tagColor: "#E8A87C",
    icon: "ri-home-heart-line",
    title: "Primeros Compradores",
    desc: "Optimizamos tu DTI y perfil para que califiques a la mejor tasa de interés del mercado.",
    items: ["Optimización de ratio deuda-ingreso", "Preparación para pre-aprobación hipotecaria", "Acceso a las mejores tasas de interés"],
    image: "https://readdy.ai/api/search-image?query=happy%20latino%20family%20standing%20in%20front%20of%20their%20new%20modern%20home%20at%20dusk%2C%20warm%20golden%20light%20from%20windows%2C%20suburban%20neighborhood%2C%20dream%20home%20ownership%20concept%2C%20cinematic%20photography%20dark%20sky&width=600&height=400&seq=eai-sol-home-dark&orientation=landscape"
}, {
    tag: "EXPRESS",
    tagColor: "#E53E3E",
    icon: "ri-speed-up-line",
    title: "Optimización Express",
    desc: "Estrategias de utilización para subir puntos estratégicos en tiempo récord.",
    items: ["Aumento rápido de puntaje crediticio", "Optimización de utilización de crédito", "Resultados en 30-60 días"],
    image: "https://readdy.ai/api/search-image?query=credit%20score%20gauge%20rising%20to%20excellent%20level%20on%20dark%20digital%20screen%2C%20financial%20data%20analytics%20dashboard%2C%20glowing%20green%20and%20gold%20indicators%2C%20modern%20fintech%20interface%2C%20dark%20background%20with%20neon%20accents&width=600&height=400&seq=eai-sol-express-dark&orientation=landscape"
}];
function T1() {
    const [i,l] = z.useState(!1)
      , [s,u] = z.useState(null)
      , c = z.useRef(null);
    return z.useEffect( () => {
        const f = new IntersectionObserver( ([d]) => {
            d.isIntersecting && l(!0)
        }
        ,{
            threshold: .1
        });
        return c.current && f.observe(c.current),
        () => f.disconnect()
    }
    , []),
    b.jsxs("section", {
        id: "soluciones",
        ref: c,
        className: "py-28 bg-[#070D18] relative overflow-hidden",
        children: [b.jsx("div", {
            className: "absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent"
        }), b.jsx("div", {
            className: "absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent"
        }), b.jsxs("div", {
            className: "max-w-7xl mx-auto px-6 lg:px-12",
            children: [b.jsxs("div", {
                className: "text-center mb-20 transition-all duration-1000",
                style: {
                    opacity: i ? 1 : 0,
                    transform: i ? "translateY(0)" : "translateY(40px)"
                },
                children: [b.jsx("span", {
                    className: "inline-block text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-4",
                    children: "Soluciones"
                }), b.jsxs("h2", {
                    className: "text-4xl lg:text-5xl font-black text-white mb-4",
                    children: ["Estrategias diseñadas para", " ", b.jsx("span", {
                        style: {
                            background: "linear-gradient(135deg, #D4AF37, #F5E27A)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text"
                        },
                        children: "tu meta real"
                    })]
                }), b.jsx("p", {
                    className: "text-gray-500 max-w-xl mx-auto",
                    children: "Soluciones personalizadas según tu objetivo financiero específico"
                })]
            }), b.jsx("div", {
                className: "grid md:grid-cols-2 gap-6",
                children: N1.map( (f, d) => b.jsxs("div", {
                    className: "group relative rounded-3xl overflow-hidden border border-white/5 cursor-pointer transition-all duration-500 hover:border-[#D4AF37]/30 hover:shadow-[0_0_60px_rgba(212,175,55,0.08)]",
                    style: {
                        opacity: i ? 1 : 0,
                        transform: i ? "translateY(0)" : "translateY(50px)",
                        transition: `all 0.8s ease ${.1 + d * .15}s`
                    },
                    onMouseEnter: () => u(d),
                    onMouseLeave: () => u(null),
                    children: [b.jsxs("div", {
                        className: "absolute inset-0",
                        children: [b.jsx("img", {
                            src: f.image,
                            alt: f.title,
                            className: "w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        }), b.jsx("div", {
                            className: "absolute inset-0 bg-gradient-to-t from-[#050A12] via-[#050A12]/80 to-[#050A12]/40"
                        }), b.jsx("div", {
                            className: "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                            style: {
                                background: `radial-gradient(ellipse at 50% 100%, ${f.tagColor}20, transparent 70%)`
                            }
                        })]
                    }), b.jsxs("div", {
                        className: "relative z-10 p-8 lg:p-10 min-h-[340px] flex flex-col justify-end",
                        children: [b.jsx("div", {
                            className: "absolute top-6 right-6",
                            children: b.jsx("span", {
                                className: "px-3 py-1 rounded-full text-xs font-black tracking-widest",
                                style: {
                                    background: `${f.tagColor}20`,
                                    color: f.tagColor,
                                    border: `1px solid ${f.tagColor}40`
                                },
                                children: f.tag
                            })
                        }), b.jsx("div", {
                            className: "w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110",
                            style: {
                                background: `${f.tagColor}20`,
                                border: `1px solid ${f.tagColor}40`
                            },
                            children: b.jsx("i", {
                                className: `${f.icon} text-xl`,
                                style: {
                                    color: f.tagColor
                                }
                            })
                        }), b.jsx("h3", {
                            className: "text-white font-black text-2xl mb-3",
                            children: f.title
                        }), b.jsx("p", {
                            className: "text-gray-400 text-sm leading-relaxed mb-5",
                            children: f.desc
                        }), b.jsx("div", {
                            className: "space-y-2 overflow-hidden transition-all duration-500",
                            style: {
                                maxHeight: s === d ? "200px" : "0px",
                                opacity: s === d ? 1 : 0
                            },
                            children: f.items.map(m => b.jsxs("div", {
                                className: "flex items-center gap-2",
                                children: [b.jsx("i", {
                                    className: "ri-check-line text-sm flex-shrink-0",
                                    style: {
                                        color: f.tagColor
                                    }
                                }), b.jsx("span", {
                                    className: "text-gray-300 text-xs",
                                    children: m
                                })]
                            }, m))
                        }), b.jsxs("a", {
                            href: "#cta-final",
                            className: "inline-flex items-center gap-2 text-sm font-bold mt-5 transition-all duration-300 group-hover:gap-3",
                            style: {
                                color: f.tagColor
                            },
                            children: ["Más información", b.jsx("i", {
                                className: "ri-arrow-right-line"
                            })]
                        })]
                    })]
                }, f.title))
            })]
        })]
    })
}
const O1 = [{
    value: "500+",
    label: "Clientes Transformados",
    icon: "ri-user-star-line"
}, {
    value: "$20M+",
    label: "Capital Accedido",
    icon: "ri-money-dollar-circle-line"
}, {
    value: "4.9★",
    label: "Rating Promedio",
    icon: "ri-star-line"
}, {
    value: "8+",
    label: "Años de Experiencia",
    icon: "ri-time-line"
}];
function R1() {
    const [i,l] = z.useState(!1)
      , s = z.useRef(null);
    return z.useEffect( () => {
        const u = new IntersectionObserver( ([c]) => {
            c.isIntersecting && l(!0)
        }
        ,{
            threshold: .15
        });
        return s.current && u.observe(s.current),
        () => u.disconnect()
    }
    , []),
    b.jsxs("section", {
        id: "nosotros",
        ref: s,
        className: "py-28 bg-[#050A12] relative overflow-hidden",
        children: [b.jsx("div", {
            className: "absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent"
        }), b.jsxs("div", {
            className: "absolute right-0 top-0 bottom-0 w-1/2 opacity-10",
            children: [b.jsx("img", {
                src: "https://readdy.ai/api/search-image?query=abstract%20luxury%20gold%20texture%20pattern%20with%20geometric%20lines%20and%20bokeh%20light%20effects%20on%20very%20dark%20black%20background%2C%20premium%20financial%20brand%20aesthetic%2C%20elegant%20metallic%20surface%2C%20high%20contrast%20dark%20photography&width=960&height=1080&seq=eai-authority-bg-v2&orientation=portrait",
                alt: "",
                className: "w-full h-full object-cover object-left"
            }), b.jsx("div", {
                className: "absolute inset-0 bg-gradient-to-r from-[#050A12] to-transparent"
            })]
        }), b.jsx("div", {
            className: "relative z-10 max-w-7xl mx-auto px-6 lg:px-12",
            children: b.jsxs("div", {
                className: "grid lg:grid-cols-2 gap-16 items-center",
                children: [b.jsx("div", {
                    className: "transition-all duration-1000",
                    style: {
                        opacity: i ? 1 : 0,
                        transform: i ? "translateX(0)" : "translateX(-50px)"
                    },
                    children: b.jsxs("div", {
                        className: "relative",
                        children: [b.jsx("div", {
                            className: "absolute -inset-6 rounded-3xl blur-3xl opacity-20",
                            style: {
                                background: "linear-gradient(135deg, #D4AF37, #6B8E23)"
                            }
                        }), b.jsxs("div", {
                            className: "relative rounded-3xl overflow-hidden border border-[#D4AF37]/15",
                            children: [b.jsx("img", {
                                src: "https://readdy.ai/api/search-image?query=charismatic%20successful%20latino%20entrepreneur%20CEO%20in%20premium%20black%20suit%20standing%20confidently%20in%20luxury%20dark%20office%2C%20dramatic%20side%20lighting%20with%20golden%20rim%20light%20creating%20silhouette%20effect%2C%20cinematic%20portrait%20photography%2C%20dark%20background%20with%20bokeh%20city%20lights%2C%20high%20end%20executive%20portrait%2C%208k%20quality&width=700&height=900&seq=eai-emmanuel-dark-v3&orientation=portrait",
                                alt: "Emmanuel - CEO de EAI Group",
                                className: "w-full object-cover object-top",
                                style: {
                                    minHeight: "520px"
                                }
                            }), b.jsx("div", {
                                className: "absolute inset-0 bg-gradient-to-t from-[#050A12] via-transparent to-transparent"
                            }), b.jsx("div", {
                                className: "absolute bottom-8 left-8 right-8",
                                children: b.jsx("div", {
                                    className: "bg-black/70 backdrop-blur-xl rounded-2xl p-5 border border-[#D4AF37]/20",
                                    children: b.jsxs("div", {
                                        className: "flex items-center gap-4",
                                        children: [b.jsx("div", {
                                            className: "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                                            style: {
                                                background: "linear-gradient(135deg, #D4AF37, #B8941F)"
                                            },
                                            children: b.jsx("i", {
                                                className: "ri-user-star-fill text-black text-xl"
                                            })
                                        }), b.jsxs("div", {
                                            children: [b.jsx("p", {
                                                className: "text-white font-black text-lg leading-none",
                                                children: "Emmanuel"
                                            }), b.jsx("p", {
                                                className: "text-[#D4AF37] text-sm mt-1",
                                                children: "CEO & Founder · EAI Group"
                                            })]
                                        })]
                                    })
                                })
                            })]
                        }), b.jsxs("div", {
                            className: "absolute -right-6 top-16 bg-[#0A1628]/90 backdrop-blur-xl rounded-2xl p-5 border border-[#D4AF37]/20 shadow-2xl hidden lg:block",
                            children: [b.jsx("p", {
                                className: "text-[#D4AF37] font-black text-3xl leading-none",
                                children: "FCRA"
                            }), b.jsx("p", {
                                className: "text-gray-400 text-xs mt-1",
                                children: "Certified"
                            })]
                        })]
                    })
                }), b.jsxs("div", {
                    className: "transition-all duration-1000 delay-300",
                    style: {
                        opacity: i ? 1 : 0,
                        transform: i ? "translateX(0)" : "translateX(50px)"
                    },
                    children: [b.jsx("span", {
                        className: "inline-block text-[#D4AF37] text-xs font-bold tracking-[0.25em] uppercase mb-4",
                        children: "Nuestra Historia"
                    }), b.jsxs("h2", {
                        className: "text-4xl lg:text-5xl font-black text-white leading-tight mb-8",
                        children: ["De la cabina de un camión", b.jsx("br", {}), b.jsx("span", {
                            style: {
                                background: "linear-gradient(135deg, #D4AF37, #F5E27A)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                backgroundClip: "text"
                            },
                            children: "a estratega financiero"
                        })]
                    }), b.jsxs("div", {
                        className: "relative pl-6 mb-10 border-l-2 border-[#D4AF37]/40",
                        children: [b.jsx("span", {
                            className: "absolute -top-4 -left-3 text-[#D4AF37] text-5xl font-serif opacity-40 leading-none",
                            children: '"'
                        }), b.jsx("p", {
                            className: "text-gray-300 text-lg leading-relaxed italic",
                            children: "Sé lo que es trabajar duro 12 horas al día y sentir que el sistema no está de tu lado. Yo estuve ahí. Mi éxito no fue suerte, fue entender las reglas del juego bancario. Hoy, mi misión en EAI Group es darle a nuestra comunidad latina las herramientas legales para que el dinero deje de ser un obstáculo y se convierta en su mayor aliado."
                        }), b.jsx("p", {
                            className: "text-[#D4AF37] font-semibold text-sm mt-4",
                            children: "— Emmanuel, CEO de EAI Group"
                        })]
                    }), b.jsx("div", {
                        className: "grid grid-cols-2 gap-4",
                        children: O1.map( (u, c) => b.jsxs("div", {
                            className: "rounded-2xl p-5 border border-white/5 bg-white/[0.03] hover:border-[#D4AF37]/20 transition-all duration-300 group",
                            style: {
                                opacity: i ? 1 : 0,
                                transition: `all 0.6s ease ${.5 + c * .1}s`
                            },
                            children: [b.jsx("div", {
                                className: "w-8 h-8 flex items-center justify-center mb-3",
                                children: b.jsx("i", {
                                    className: `${u.icon} text-xl text-[#D4AF37]`
                                })
                            }), b.jsx("p", {
                                className: "text-white font-black text-2xl leading-none",
                                children: u.value
                            }), b.jsx("p", {
                                className: "text-gray-500 text-xs mt-1",
                                children: u.label
                            })]
                        }, u.label))
                    })]
                })]
            })
        })]
    })
}
function j1({onSubmit: i}) {
    const [l,s] = z.useState(!1)
      , u = z.useRef(null);
    return z.useEffect( () => {
        const c = new IntersectionObserver( ([f]) => {
            f.isIntersecting && s(!0)
        }
        ,{
            threshold: .1
        });
        return u.current && c.observe(u.current),
        () => c.disconnect()
    }
    , []),
    b.jsxs("section", {
        id: "cta-final",
        ref: u,
        className: "relative py-32 overflow-hidden bg-[#070D18]",
        children: [b.jsx("div", {
            className: "absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent"
        }), b.jsxs("div", {
            className: "absolute inset-0",
            children: [b.jsx("img", {
                src: "https://readdy.ai/api/search-image?query=luxury%20dark%20financial%20office%20interior%20with%20panoramic%20city%20view%20at%20night%2C%20floor%20to%20ceiling%20glass%20windows%20reflecting%20golden%20city%20lights%2C%20premium%20executive%20workspace%2C%20cinematic%20dark%20atmosphere%20with%20warm%20golden%20bokeh%2C%20ultra%20high%20quality%20photography&width=1920&height=900&seq=eai-cta-dark-bg-v3&orientation=landscape",
                alt: "",
                className: "w-full h-full object-cover object-center opacity-20"
            }), b.jsx("div", {
                className: "absolute inset-0 bg-gradient-to-br from-[#070D18]/95 via-[#070D18]/85 to-[#050A12]/95"
            }), b.jsx("div", {
                className: "absolute inset-0 opacity-30",
                style: {
                    background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(212,175,55,0.08), transparent 70%)"
                }
            })]
        }), b.jsx("div", {
            className: "absolute top-16 left-16 hidden lg:block transition-all duration-1000 delay-200",
            style: {
                opacity: l ? 1 : 0,
                transform: l ? "translateY(0)" : "translateY(-20px)"
            },
            children: b.jsxs("div", {
                className: "bg-black/60 backdrop-blur-xl rounded-2xl px-6 py-4 border border-[#D4AF37]/20",
                children: [b.jsx("p", {
                    className: "text-[#D4AF37] font-black text-2xl",
                    children: "500+"
                }), b.jsx("p", {
                    className: "text-gray-400 text-xs",
                    children: "Clientes"
                })]
            })
        }), b.jsx("div", {
            className: "absolute top-16 right-16 hidden lg:block transition-all duration-1000 delay-300",
            style: {
                opacity: l ? 1 : 0,
                transform: l ? "translateY(0)" : "translateY(-20px)"
            },
            children: b.jsxs("div", {
                className: "bg-black/60 backdrop-blur-xl rounded-2xl px-6 py-4 border border-[#D4AF37]/20",
                children: [b.jsx("p", {
                    className: "text-[#D4AF37] font-black text-2xl",
                    children: "$20M+"
                }), b.jsx("p", {
                    className: "text-gray-400 text-xs",
                    children: "Capital Accedido"
                })]
            })
        }), b.jsx("div", {
            className: "absolute bottom-16 left-16 hidden lg:block transition-all duration-1000 delay-400",
            style: {
                opacity: l ? 1 : 0,
                transform: l ? "translateY(0)" : "translateY(20px)"
            },
            children: b.jsxs("div", {
                className: "bg-black/60 backdrop-blur-xl rounded-2xl px-6 py-4 border border-[#D4AF37]/20",
                children: [b.jsx("p", {
                    className: "text-[#D4AF37] font-black text-2xl",
                    children: "4.9★"
                }), b.jsx("p", {
                    className: "text-gray-400 text-xs",
                    children: "Rating"
                })]
            })
        }), b.jsx("div", {
            className: "relative z-10 max-w-3xl mx-auto px-6 text-center",
            children: b.jsxs("div", {
                className: "transition-all duration-1000",
                style: {
                    opacity: l ? 1 : 0,
                    transform: l ? "translateY(0)" : "translateY(40px)"
                },
                children: [b.jsxs("div", {
                    className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/5 mb-8",
                    children: [b.jsx("span", {
                        className: "w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"
                    }), b.jsx("span", {
                        className: "text-[#D4AF37] text-xs font-bold tracking-[0.2em] uppercase",
                        children: "Evaluación Gratuita"
                    })]
                }), b.jsxs("h2", {
                    className: "text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-tight mb-6",
                    children: ["El capital que necesitas está a una", " ", b.jsx("span", {
                        style: {
                            background: "linear-gradient(135deg, #D4AF37 0%, #F5E27A 50%, #B8941F 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text"
                        },
                        children: "auditoría de distancia"
                    })]
                }), b.jsx("p", {
                    className: "text-gray-400 text-lg mb-12 max-w-xl mx-auto leading-relaxed",
                    children: "No permitas que un reporte mal estructurado limite tu futuro. Deja que los expertos en cumplimiento legal tomen el control."
                }), b.jsxs("form", {
                    id: "footer-form",
                    "data-readdy-form": !0,
                    onSubmit: i,
                    className: "w-full",
                    children: [b.jsxs("div", {
                        className: "grid md:grid-cols-2 gap-4 mb-4",
                        children: [b.jsx("input", {
                            type: "text",
                            name: "nombre",
                            placeholder: "Nombre completo",
                            required: !0,
                            className: "px-5 py-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/60 transition-all text-sm"
                        }), b.jsx("input", {
                            type: "email",
                            name: "email",
                            placeholder: "Correo electrónico",
                            required: !0,
                            className: "px-5 py-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/60 transition-all text-sm"
                        })]
                    }), b.jsxs("div", {
                        className: "grid md:grid-cols-2 gap-4 mb-6",
                        children: [b.jsx("input", {
                            type: "tel",
                            name: "telefono",
                            placeholder: "Teléfono",
                            required: !0,
                            className: "px-5 py-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]/60 transition-all text-sm"
                        }), b.jsxs("select", {
                            name: "servicio",
                            required: !0,
                            className: "px-5 py-4 rounded-xl bg-[#0A1628] border border-white/10 text-gray-300 focus:outline-none focus:border-[#D4AF37]/60 transition-all text-sm cursor-pointer",
                            children: [b.jsx("option", {
                                value: "",
                                children: "Selecciona un servicio"
                            }), b.jsx("option", {
                                value: "Dueños de Negocio",
                                children: "Dueños de Negocio"
                            }), b.jsx("option", {
                                value: "Truck Drivers",
                                children: "Truck Drivers"
                            }), b.jsx("option", {
                                value: "Primera Casa",
                                children: "Primera Casa"
                            }), b.jsx("option", {
                                value: "Optimización Express",
                                children: "Optimización Express"
                            })]
                        })]
                    }), b.jsxs("button", {
                        type: "submit",
                        className: "w-full py-5 rounded-xl font-black text-black text-base flex items-center justify-center gap-3 whitespace-nowrap cursor-pointer group transition-all duration-300 hover:shadow-[0_0_60px_rgba(212,175,55,0.4)] hover:scale-[1.01]",
                        style: {
                            background: "linear-gradient(135deg, #D4AF37 0%, #F5E27A 50%, #B8941F 100%)"
                        },
                        children: ["Agendar mi Evaluación Estratégica", b.jsx("i", {
                            className: "ri-arrow-right-line text-xl group-hover:translate-x-2 transition-transform"
                        })]
                    })]
                }), b.jsxs("div", {
                    className: "flex items-center justify-center gap-2 text-gray-600 text-xs mt-5",
                    children: [b.jsx("i", {
                        className: "ri-shield-check-line text-[#D4AF37]"
                    }), b.jsx("span", {
                        children: "100% Confidencial • Sin Compromiso • Respuesta en 24h"
                    })]
                })]
            })
        })]
    })
}
function D1() {
    return b.jsxs("footer", {
        className: "bg-[#030710] relative overflow-hidden",
        children: [b.jsx("div", {
            className: "absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent"
        }), b.jsx("div", {
            className: "absolute inset-0 flex items-center justify-center pointer-events-none select-none",
            children: b.jsx("span", {
                className: "text-white font-black select-none",
                style: {
                    fontSize: "18rem",
                    opacity: .015,
                    letterSpacing: "-0.05em"
                },
                children: "EAI"
            })
        }), b.jsxs("div", {
            className: "relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-20",
            children: [b.jsxs("div", {
                className: "grid md:grid-cols-4 gap-12 mb-16",
                children: [b.jsxs("div", {
                    children: [b.jsx("div", {
                        className: "mb-5",
                        children: b.jsx("img", {
                            src: "https://public.readdy.ai/ai/img_res/9738a911-f039-45c1-88fd-812fbabb48b4.png",
                            alt: "EAI Group Logo",
                            className: "h-10 w-auto brightness-0 invert"
                        })
                    }), b.jsx("p", {
                        className: "text-gray-500 text-sm leading-relaxed mb-6 italic",
                        children: "Transformando vidas a través de la educación financiera estratégica para la comunidad latina."
                    }), b.jsx("div", {
                        className: "flex gap-3",
                        children: [{
                            icon: "ri-facebook-fill",
                            href: "#"
                        }, {
                            icon: "ri-instagram-line",
                            href: "#"
                        }, {
                            icon: "ri-linkedin-fill",
                            href: "#"
                        }, {
                            icon: "ri-tiktok-line",
                            href: "#"
                        }].map(i => b.jsx("a", {
                            href: i.href,
                            className: "w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-gray-500 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-all duration-300 cursor-pointer",
                            children: b.jsx("i", {
                                className: `${i.icon} text-sm`
                            })
                        }, i.icon))
                    })]
                }), b.jsxs("div", {
                    children: [b.jsx("h4", {
                        className: "text-[#D4AF37] font-bold text-xs uppercase tracking-[0.2em] mb-6",
                        children: "Servicios"
                    }), b.jsx("ul", {
                        className: "space-y-3",
                        children: ["Auditoría de Crédito", "Crédito Comercial", "Financiamiento", "Consultoría Hipotecaria", "Optimización Express"].map(i => b.jsx("li", {
                            children: b.jsxs("a", {
                                href: "#soluciones",
                                className: "text-gray-500 hover:text-[#D4AF37] text-sm transition-colors duration-200 flex items-center gap-2 group cursor-pointer",
                                children: [b.jsx("span", {
                                    className: "w-1 h-1 rounded-full bg-[#D4AF37]/40 group-hover:bg-[#D4AF37] transition-colors"
                                }), i]
                            })
                        }, i))
                    })]
                }), b.jsxs("div", {
                    children: [b.jsx("h4", {
                        className: "text-[#D4AF37] font-bold text-xs uppercase tracking-[0.2em] mb-6",
                        children: "Recursos"
                    }), b.jsx("ul", {
                        className: "space-y-3",
                        children: ["Blog", "Casos de Éxito", "Preguntas Frecuentes", "Términos y Condiciones", "Política de Privacidad"].map(i => b.jsx("li", {
                            children: b.jsxs("a", {
                                href: "#",
                                className: "text-gray-500 hover:text-[#D4AF37] text-sm transition-colors duration-200 flex items-center gap-2 group cursor-pointer",
                                children: [b.jsx("span", {
                                    className: "w-1 h-1 rounded-full bg-[#D4AF37]/40 group-hover:bg-[#D4AF37] transition-colors"
                                }), i]
                            })
                        }, i))
                    })]
                }), b.jsxs("div", {
                    children: [b.jsx("h4", {
                        className: "text-white font-bold text-sm mb-2",
                        children: "Mantente Informado"
                    }), b.jsx("p", {
                        className: "text-gray-500 text-xs mb-5 leading-relaxed",
                        children: "Recibe tips exclusivos sobre estrategia financiera y crédito."
                    }), b.jsxs("div", {
                        className: "flex gap-2",
                        children: [b.jsx("input", {
                            type: "email",
                            placeholder: "Tu email",
                            className: "flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37]/50 transition-all text-xs"
                        }), b.jsx("button", {
                            className: "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all duration-300",
                            style: {
                                background: "linear-gradient(135deg, #D4AF37, #B8941F)"
                            },
                            children: b.jsx("i", {
                                className: "ri-arrow-right-line text-black text-base"
                            })
                        })]
                    }), b.jsx("div", {
                        className: "mt-6 flex flex-wrap gap-2",
                        children: ["FCRA Certified", "Metro 2", "Confidencial"].map(i => b.jsx("span", {
                            className: "px-3 py-1 rounded-full text-xs font-semibold border border-[#D4AF37]/20 text-[#D4AF37]/70 bg-[#D4AF37]/5",
                            children: i
                        }, i))
                    })]
                })]
            }), b.jsxs("div", {
                className: "border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4",
                children: [b.jsx("p", {
                    className: "text-gray-600 text-xs",
                    children: "© 2025 EAI Group. Todos los derechos reservados."
                }), b.jsx("div", {
                    className: "flex gap-6",
                    children: ["Privacidad", "Términos", "Cookies"].map(i => b.jsx("a", {
                        href: "#",
                        className: "text-gray-600 hover:text-[#D4AF37] text-xs transition-colors cursor-pointer",
                        children: i
                    }, i))
                })]
            })]
        })]
    })
}
function M1() {
    const [i,l] = z.useState(!1)
      , [s,u] = z.useState(!1)
      , [c,f] = z.useState(!1);
    z.useEffect( () => {
        const p = () => l(window.scrollY > 60);
        return window.addEventListener("scroll", p),
        () => window.removeEventListener("scroll", p)
    }
    , []);
    const d = async p => {
        p.preventDefault();
        const x = p.currentTarget
          , v = new FormData(x);
        try {
            (await fetch("https://readdy.ai/api/form/d6h13iqpd4a8ta1lefb0", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams(v).toString()
            })).ok && (u(!0),
            x.reset(),
            setTimeout( () => u(!1), 5e3))
        } catch (E) {
            console.error(E)
        }
    }
      , m = async p => {
        p.preventDefault();
        const x = p.currentTarget
          , v = new FormData(x);
        try {
            (await fetch("https://readdy.ai/api/form/d6h13jipd4a8ta1lefbg", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams(v).toString()
            })).ok && (u(!0),
            x.reset(),
            setTimeout( () => u(!1), 5e3))
        } catch (E) {
            console.error(E)
        }
    }
      , g = [{
        label: "Metodología",
        href: "#metodologia"
    }, {
        label: "Soluciones",
        href: "#soluciones"
    }, {
        label: "Nosotros",
        href: "#nosotros"
    }];
    return b.jsxs("div", {
        className: "min-h-screen bg-[#050A12]",
        style: {
            fontFamily: "'Inter', sans-serif"
        },
        children: [b.jsxs("nav", {
            className: `fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${i ? "bg-[#050A12]/95 backdrop-blur-xl border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.5)]" : "bg-transparent"}`,
            children: [b.jsx("div", {
                className: "max-w-7xl mx-auto px-6 lg:px-12",
                children: b.jsxs("div", {
                    className: "flex items-center justify-between h-20",
                    children: [b.jsx("a", {
                        href: "/",
                        className: "flex items-center cursor-pointer",
                        children: b.jsx("img", {
                            src: "https://public.readdy.ai/ai/img_res/9738a911-f039-45c1-88fd-812fbabb48b4.png",
                            alt: "EAI Group",
                            className: "h-10 w-auto brightness-0 invert"
                        })
                    }), b.jsx("div", {
                        className: "hidden md:flex items-center gap-8",
                        children: g.map(p => b.jsx("a", {
                            href: p.href,
                            className: "text-sm font-medium text-gray-400 hover:text-[#D4AF37] transition-colors duration-200 cursor-pointer",
                            children: p.label
                        }, p.label))
                    }), b.jsxs("button", {
                        onClick: () => document.getElementById("cta-final")?.scrollIntoView({
                            behavior: "smooth"
                        }),
                        className: "hidden md:flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-black whitespace-nowrap cursor-pointer transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02]",
                        style: {
                            background: "linear-gradient(135deg, #D4AF37, #B8941F)"
                        },
                        children: ["Contactar", b.jsx("i", {
                            className: "ri-arrow-right-up-line"
                        })]
                    }), b.jsx("button", {
                        className: "md:hidden w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white cursor-pointer",
                        onClick: () => f(!c),
                        children: b.jsx("i", {
                            className: `${c ? "ri-close-line" : "ri-menu-3-line"} text-2xl`
                        })
                    })]
                })
            }), b.jsx("div", {
                className: `md:hidden transition-all duration-300 overflow-hidden ${c ? "max-h-64 opacity-100" : "max-h-0 opacity-0"}`,
                children: b.jsxs("div", {
                    className: "bg-[#050A12]/98 backdrop-blur-xl border-t border-white/5 px-6 py-4 space-y-4",
                    children: [g.map(p => b.jsx("a", {
                        href: p.href,
                        className: "block text-gray-400 hover:text-[#D4AF37] text-sm font-medium py-2 transition-colors cursor-pointer",
                        onClick: () => f(!1),
                        children: p.label
                    }, p.label)), b.jsx("button", {
                        onClick: () => {
                            f(!1),
                            document.getElementById("cta-final")?.scrollIntoView({
                                behavior: "smooth"
                            })
                        }
                        ,
                        className: "w-full py-3 rounded-xl text-sm font-bold text-black whitespace-nowrap cursor-pointer",
                        style: {
                            background: "linear-gradient(135deg, #D4AF37, #B8941F)"
                        },
                        children: "Agendar Evaluación"
                    })]
                })
            })]
        }), b.jsx(E1, {
            onSubmit: d
        }), b.jsx(_1, {}), b.jsx(A1, {}), b.jsx(T1, {}), b.jsx(R1, {}), b.jsx(j1, {
            onSubmit: m
        }), b.jsx(D1, {}), s && b.jsx("div", {
            className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm",
            children: b.jsxs("div", {
                className: "relative rounded-3xl p-10 max-w-sm mx-4 text-center border border-[#D4AF37]/20 shadow-2xl",
                style: {
                    background: "linear-gradient(135deg, #0A1628, #050A12)"
                },
                children: [b.jsx("div", {
                    className: "absolute inset-0 rounded-3xl opacity-20 blur-2xl",
                    style: {
                        background: "radial-gradient(circle, #D4AF37, transparent)"
                    }
                }), b.jsxs("div", {
                    className: "relative z-10",
                    children: [b.jsx("div", {
                        className: "w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6",
                        style: {
                            background: "linear-gradient(135deg, #D4AF37, #B8941F)"
                        },
                        children: b.jsx("i", {
                            className: "ri-check-line text-4xl text-black"
                        })
                    }), b.jsx("h3", {
                        className: "text-2xl font-black text-white mb-3",
                        children: "¡Solicitud Enviada!"
                    }), b.jsx("p", {
                        className: "text-gray-400 text-sm leading-relaxed mb-8",
                        children: "Gracias por tu interés. Nuestro equipo se pondrá en contacto contigo en las próximas 24 horas."
                    }), b.jsx("button", {
                        onClick: () => u(!1),
                        className: "w-full py-3 rounded-xl font-bold text-black text-sm cursor-pointer transition-all hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] whitespace-nowrap",
                        style: {
                            background: "linear-gradient(135deg, #D4AF37, #B8941F)"
                        },
                        children: "Cerrar"
                    })]
                })]
            })
        }), b.jsx("style", {
            children: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
      `
        })]
    })
}
const cp = [{
    path: "/",
    element: b.jsx(M1, {})
}, {
    path: "*",
    element: b.jsx(S1, {})
}]
  , z1 = Object.freeze(Object.defineProperty({
    __proto__: null,
    default: cp
}, Symbol.toStringTag, {
    value: "Module"
}));
let fp;
const L1 = new Promise(i => {
    fp = i
}
);
function dp() {
    const i = Tb(cp)
      , l = tp();
    return z.useEffect( () => {
        window.REACT_APP_NAVIGATE = l,
        fp(window.REACT_APP_NAVIGATE)
    }
    ),
    i
}
const U1 = Object.freeze(Object.defineProperty({
    __proto__: null,
    AppRoutes: dp,
    navigatePromise: L1
}, Symbol.toStringTag, {
    value: "Module"
}));
function H1() {
    return b.jsx(wx, {
        i18n: et,
        children: b.jsx(f1, {
            basename: "/preview/dd94bc43-fa08-4f26-af70-a43d458cfe61/6784216",
            children: b.jsx(dp, {})
        })
    })
}
Qx.createRoot(document.getElementById("root")).render(b.jsx(z.StrictMode, {
    children: b.jsx(H1, {})
}));
//# sourceMappingURL=index-CK7iG3xR.js.map
