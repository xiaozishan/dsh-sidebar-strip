#!/usr/bin/env bash
# dsh-sidebar-strip installer — 幂等、带备份、可回滚
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROFILE="${1:-$HOME/.dsh/profiles/desktop}"

if [ ! -f "$PROFILE/package.json" ]; then
  echo "错误：找不到 profile 的 package.json：$PROFILE" >&2
  echo "用法：bash install.sh [profile 目录]" >&2
  exit 1
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="$PROFILE/package.json.bak.$STAMP"
cp "$PROFILE/package.json" "$BACKUP"

mkdir -p "$PROFILE/local-plugins"
rm -rf "$PROFILE/local-plugins/dsh-sidebar-strip"
cp -R "$HERE" "$PROFILE/local-plugins/dsh-sidebar-strip"
rm -rf "$PROFILE/node_modules/dsh-sidebar-strip"
cp -R "$HERE" "$PROFILE/node_modules/dsh-sidebar-strip"

python3 - "$PROFILE/package.json" <<'PY'
import json, sys
path = sys.argv[1]
with open(path, encoding="utf-8") as handle:
    data = json.load(handle)
deps = data.setdefault("dependencies", {})
deps["dsh-sidebar-strip"] = "file:./local-plugins/dsh-sidebar-strip"
profile = data.setdefault("dsh", {}).setdefault("profile", {})
bundles = profile.setdefault("bundles", [])
if "dsh-sidebar-strip" not in bundles:
    bundles.append("dsh-sidebar-strip")
with open(path, "w", encoding="utf-8") as handle:
    json.dump(data, handle, ensure_ascii=False, indent=2)
    handle.write("\n")
print("package.json 已更新：dsh-sidebar-strip 已加入 dependencies 与 dsh.profile.bundles")
PY

echo
echo "已安装到：$PROFILE"
echo "备份：$BACKUP"
echo "重启 DeepSeek Harness 后生效（侧栏插件入口会变成一行图标条）。"
echo
echo "回滚："
echo "  cp '$BACKUP' '$PROFILE/package.json'"
echo "  rm -rf '$PROFILE/node_modules/dsh-sidebar-strip' '$PROFILE/local-plugins/dsh-sidebar-strip'"
