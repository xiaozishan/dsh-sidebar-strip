/**
 * dsh-sidebar-strip — 客户端半边
 *
 * 把侧边栏里「每个插件入口各占一行」的竖列，收成「顶部一行图标条」：
 *   - 入口 = 34×34 图标按钮，只留图标，名称走原生 title
 *   - 超出宽度时横向滑动（触控板 / Shift+滚轮 / 在条上竖向滚轮）
 *   - More「⋯」用 position:sticky 固定在条尾，始终可点
 *   - 只在展开态生效：ui-sidebar 仅展开时给滚动区打 data-sidebar-scrollport
 *
 * 选择器用 [class*='panelList'] 这种 local 名子串：CSS Modules 的哈希前缀
 * 会随宿主构建变化（当前 kB3qhq_），local 名是稳定的。
 *
 * 全插件只有一张 <style> + 两个 document 级事件代理，不改 DOM 结构、
 * 不注册插槽、不碰业务数据。
 */
window.__ModuleLoader__.load({
  id: "dsh-sidebar-strip",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;

    var STYLE_MARKER = "dsh-sidebar-strip";
    var NAV = "[data-sidebar-scrollport] nav[class*='panelList']";

    var CSS = [
      "/* ── 单行插件条（仅展开态） ── */",
      NAV + " {",
      "  flex-direction: row;",
      "  flex-wrap: nowrap;",
      "  align-items: center;",
      "  gap: 2px;",
      "  overflow-x: auto;",
      "  overflow-y: hidden;",
      "  padding-block: 2px;",
      "  margin-bottom: 8px;",
      "  scrollbar-width: none;",
      "  -ms-overflow-style: none;",
      "}",
      NAV + "::-webkit-scrollbar {",
      "  display: none;",
      "  width: 0;",
      "  height: 0;",
      "}",
      "",
      "/* 入口外壳：方形、不伸缩、无横向内缩 */",
      NAV + " > [class*='panelEntry'] {",
      "  flex: 0 0 auto;",
      "  border-inline: 0;",
      "  border-radius: 10px;",
      "}",
      NAV + " [class*='panelEntryWide'] > *:first-child {",
      "  flex: 0 0 auto;",
      "}",
      "",
      "/* 行 = 34×34 图标按钮 */",
      NAV + " [class*='panelRow'] {",
      "  width: 34px !important;",
      "  min-width: 34px !important;",
      "  height: 34px !important;",
      "  min-height: 34px !important;",
      "  margin: 0 !important;",
      "  padding: 0 !important;",
      "  gap: 0 !important;",
      "  border-inline: 0 !important;",
      "  border-radius: 10px;",
      "  justify-content: center !important;",
      "  background: transparent;",
      "  box-sizing: border-box;",
      "}",
      NAV + " [class*='panelEntryWide'] [class*='panelRow'] {",
      "  width: 34px !important;",
      "  padding: 0 !important;",
      "  padding-right: 0 !important;",
      "}",
      "",
      "/* 宿主 PanelRow 每次都会渲染一个 tail span（.panelTrailing，margin-left:auto）。",
      "   在 34px 里这个 auto 外边距会吃掉全部剩余空间，让 justify-content:center 失效：",
      "   图标贴左，而 hover 底色 / 选中条仍按 34px 居中 —— 就是「点的地方和画的地方不一样」。",
      "   条里只放图标，指标信息交给 More 菜单，所以这里直接不让它参与布局。 */",
      NAV + " [class*='panelTrailing'] {",
      "  display: none !important;",
      "}",
      "",
      "/* 只留图标：藏起文字标签与「取消固定」图钉（固定状态仍可在 More 菜单切换） */",
      NAV + " [class*='panelTitle'],",
      NAV + " [class*='panelUnpin'] {",
      "  display: none !important;",
      "}",
      "",
      "/* More 固定在条尾：图标从它下面滑过。macOS 侧栏是 vibrancy 材质，",
      "   用实色会露出一块色斑，所以底色做成半透明毛玻璃。 */",
      NAV + " > [class*='moreAnchor'] {",
      "  position: sticky;",
      "  right: 0;",
      "  z-index: 2;",
      "  flex: 0 0 auto;",
      "  flex-direction: row;",
      "  background: var(--dsw-specific-sidebar-fill, #f9fafb);",
      "  background: color-mix(in srgb, var(--dsw-specific-sidebar-fill, #f9fafb) 78%, transparent);",
      "  -webkit-backdrop-filter: blur(20px) saturate(1.8);",
      "  backdrop-filter: blur(20px) saturate(1.8);",
      "  border-radius: 10px;",
      "}",
      "",
      "/* 选中：官方淡底 + 16×2px 底部短条 */",
      NAV + " [class*='panelEntryActive'] {",
      "  position: relative;",
      "}",
      NAV + " [class*='panelEntryActive']::after {",
      "  content: '';",
      "  position: absolute;",
      "  left: 50%;",
      "  bottom: 2px;",
      "  width: 16px;",
      "  height: 2px;",
      "  border-radius: 1px;",
      "  background: var(--dsw-alias-state-business-primary, #2563eb);",
      "  transform: translateX(-50%);",
      "  pointer-events: none;",
      "}",
      "",
      "/* 键盘焦点环不被 overflow 裁掉 */",
      NAV + " [class*='panelRow']:focus-visible {",
      "  outline-offset: -2px;",
      "}",
    ].join("\n");

    function installStyles() {
      try {
        if (typeof document === "undefined" || !document.head) return null;
        var existing = document.querySelector("style[data-plugin-css='" + STYLE_MARKER + "']");
        if (existing) {
          /* 插件热重载时把旧样式就地更新，避免沿用上一版 CSS。 */
          if (existing.textContent !== CSS) existing.textContent = CSS;
          return existing;
        }
        var style = document.createElement("style");
        style.setAttribute("data-plugin-css", STYLE_MARKER);
        style.textContent = CSS;
        document.head.appendChild(style);
        return style;
      } catch (error) {
        return null;
      }
    }

    function stripOf(target) {
      try {
        return target && target.closest ? target.closest(NAV) : null;
      } catch (error) {
        return null;
      }
    }

    function buttonOf(target) {
      var el = target;
      while (el && el !== document.body) {
        if (el.tagName === "BUTTON" && el.getAttribute("aria-label")) return el;
        el = el.parentElement;
      }
      return null;
    }

    /** 悬停补一个原生 title：展开态官方 Tooltip 是禁用的，文字标签已被藏起。 */
    function onPointerOver(event) {
      var button = buttonOf(event.target);
      if (button === null) return;
      var strip = stripOf(button);
      if (strip === null || button.closest("nav") !== strip) return;
      if (!button.hasAttribute("title")) {
        var label = button.getAttribute("aria-label");
        if (label) button.setAttribute("title", label);
      }
    }

    /** 竖向滚轮在条上转成横滑；滑到两端时把滚动交还页面。 */
    function onWheel(event) {
      var strip = stripOf(event.target);
      if (strip === null) return;
      var max = strip.scrollWidth - strip.clientWidth;
      if (max <= 1) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      var delta = event.deltaY;
      if ((delta < 0 && strip.scrollLeft <= 0) || (delta > 0 && strip.scrollLeft >= max - 1)) return;
      strip.scrollLeft = Math.max(0, Math.min(max, strip.scrollLeft + delta));
      event.preventDefault();
    }

    function cleanup() {
      try { document.removeEventListener("pointerover", onPointerOver, true); } catch (error) { /* 忽略 */ }
      try { document.removeEventListener("wheel", onWheel, true); } catch (error) { /* 忽略 */ }
    }

    function apply(ctx) {
      installStyles();
      try { document.addEventListener("pointerover", onPointerOver, true); } catch (error) { /* 忽略 */ }
      try {
        document.addEventListener("wheel", onWheel, { capture: true, passive: false });
      } catch (error) {
        try { document.addEventListener("wheel", onWheel, true); } catch (ignored) { /* 忽略 */ }
      }
      try {
        if (ctx && typeof ctx.effect === "function") return ctx.effect(function () { return cleanup; });
        if (ctx && typeof ctx.on === "function") return ctx.on("dispose", cleanup);
      } catch (error) { /* 忽略 */ }
      return cleanup;
    }

    /* 物化即注入，避免「插件已启用但样式还没到」的一帧竖排。 */
    installStyles();

    exports.name = "sidebar-strip";
    exports.inject = [];
    exports.apply = apply;
    exports.__internals = { CSS: CSS, installStyles: installStyles };

    return module.exports;
  },
});
