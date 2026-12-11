/**
 * dsh-sidebar-strip — 宿主半边（空逻辑）
 *
 * 功能全部在 lib/client.js。宿主半边存在的唯一理由，是让这个包成为
 * cordis 树上的一行：dsh-client-modules 只扫描「Loader 条目里声明了
 * dsh.client 的包」，没有宿主条目，client.js 不会被送到浏览器。
 *
 * 纪律：apply 绝不抛错、不声明服务、不启动日志噪音。
 */
export function apply(ctx) {
  void ctx
}
