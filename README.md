# dsh-sidebar-strip

[![npm](https://img.shields.io/npm/v/dsh-sidebar-strip.svg)](https://www.npmjs.com/package/dsh-sidebar-strip)

把 DeepSeek Harness 侧边栏里「每个插件入口各占一行」的竖列，收成**顶部一行图标条**，超出宽度时**横向滑动**。展开态生效；56px 收起态（rail）保持原样。

## 长什么样

- 一行 34×34 的图标按钮（插件 / 插件市场 / 记忆 / Ops / 搜索 / 论文阅读 / 编排 / 用量统计 / 定时任务 …），间距 2px
- 选中项：官方淡底 + 16×2px 底部短条
- 悬停：原生 title 提示名称（展开态官方 Tooltip 本身是禁用的，文字标签已隐藏）
- 超出：隐藏滚动条；触控板横滑、Shift+滚轮、在条上竖向滚轮都会横滑；滑到两端后把滚动交还页面
- More 按钮「⋯」用 `position: sticky` 钉在条尾，图标从它下面滑过；底色是半透明毛玻璃（macOS 侧栏是 vibrancy 材质，实色会露出一块色斑）。点开仍是官方 `sidebar.panellist.actions` 菜单
- 「取消固定」图钉在条内隐藏（34px 宽放不下），仍可在 More 菜单里切换固定状态

## 安装

```bash
bash install.sh                 # 默认装到 ~/.dsh/profiles/desktop
# 或指定 profile：
bash install.sh ~/.dsh/profiles/desktop
```

也可以直接从 npm 装（先把包装进 profile，再手写一条 bundle 记录）：

```bash
cd ~/.dsh/profiles/desktop
npm i dsh-sidebar-strip
# 然后在同一目录的 package.json 里，把 "dsh-sidebar-strip" 加到 dsh.profile.bundles 末尾
```

`install.sh` 会把这两步一次做完。安装脚本会：

1. 备份 `profile/package.json` 为 `package.json.bak.<时间戳>`
2. 复制本包到 `profile/local-plugins/dsh-sidebar-strip` 与 `profile/node_modules/dsh-sidebar-strip`
3. 在 `dependencies` 里写入 `"dsh-sidebar-strip": "file:./local-plugins/dsh-sidebar-strip"`
4. 在 `dsh.profile.bundles` 末尾追加 `dsh-sidebar-strip`（幂等）

装完**重启 DeepSeek Harness** 生效。回滚命令脚本末尾会打印。

## 原理

DSH 的客户端插件模型（见 `@deepseek-ai/dsh-client-modules`）：

- 宿主 Loader 里有一行 `sidebar-strip → dsh-sidebar-strip`（本包的 `cordis.patch.yml` 用 `insert` 注册，profile 的 `bundles` 让它被加载）
- `dsh-client-modules` 扫描到该包的 `package.json` 声明了 `dsh.client`，就把 `exports["./client"]` 的产物挂到 `/plugins/dsh-sidebar-strip/client.js`
- 浏览器加载该脚本，它只调用 `window.__ModuleLoader__.load({ id, factory })` 注册工厂；`immediately: true` 让它在启动时就物化
- 工厂里注入一张 `<style data-plugin-css="dsh-sidebar-strip">`，并用属性选择器改布局

选择器用 `[class*='panelList']` 这类「local 名子串」而不是固定类名：CSS Modules 的哈希前缀（当前 `kB3qhq_`）会随宿主构建变化，local 名稳定。

macOS 的窗口用 `vibrancy: "menu"` + 透明底色，侧栏是透出桌面材质的；因此条尾 More 的底色用 `color-mix(... 78%, transparent)` 加 `backdrop-filter: blur(20px)`，而不是实色。

展开/收起的区分靠 `data-sidebar-scrollport`：ui-sidebar 只在 wide 时给滚动区打这个属性，所以收起态 36×36 的 rail 不受任何影响。

## 已知边界

- 纯表面改造：不改 DOM、不注册插槽、不碰会话/插件数据；宿主升级后若 local 名或 `data-sidebar-scrollport` 改名，需要同步调整选择器（会在 README 记一笔）
- 图标仍是宿主渲染的 16px SVG（wide 档原尺寸），插件不做放大，避免模糊
- 若某个插件入口不提供图标，空格仍会占 34px
- 官方 Tooltip 在 wide 档禁用，因此用原生 title 兜底（约 1s 延迟，样式跟随系统）

## 变更记录

- **0.1.1** — 修图标不居中：宿主 `panelRow` 里那个空的 `.panelTrailing` 带 `margin-left: auto`，会把按钮内的剩余空间全吃掉，令 `justify-content: center` 失效，图标贴在 34px 按钮的左边缘（底色/选中条仍居中，看起来就是「点击位置和绘制位置不一致」）。现在条内直接隐藏 `.panelTrailing`，并把宽高/内边距/对齐都用 `!important` 钉死；另外插件重复加载时就地更新自己的 `<style>`，不必重启即可换到新 CSS。
- **0.1.0** — 首个版本：单行图标条、横向滑动、More 毛玻璃吸右、隐藏图钉。

## 卸载

```bash
rm -rf ~/.dsh/profiles/desktop/node_modules/dsh-sidebar-strip \
       ~/.dsh/profiles/desktop/local-plugins/dsh-sidebar-strip
# 再从 package.json 的 dependencies 与 dsh.profile.bundles 移除 dsh-sidebar-strip（或用备份还原）
```
