#!/usr/bin/env node
/**
 * 目的：团队统一使用 uview-plus 的 up- 前缀，避免 u- / up- 混用导致风格与类型提示混乱。
 * 说明：仅扫描 src 目录下的源码文件；发现 "<u-" 或 "</u-" 直接退出非 0。
 */

const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const srcRoot = path.join(projectRoot, "src");

const IGNORE_DIRS = new Set(["node_modules", "dist", ".git"]);
const TARGET_EXTS = new Set([".vue", ".ts", ".tsx", ".js", ".jsx"]);

// 同时匹配 <u-xxx> 与 </u-xxx>
const U_PREFIX_TAG_RE = /<\s*\/?\s*u-/i;

function walk(dir, outFiles) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (IGNORE_DIRS.has(ent.name)) continue;
      walk(full, outFiles);
      continue;
    }

    if (!ent.isFile()) continue;
    const ext = path.extname(ent.name).toLowerCase();
    if (TARGET_EXTS.has(ext)) outFiles.push(full);
  }
}

function findViolations(files) {
  const hits = [];

  for (const file of files) {
    let content;
    try {
      content = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }

    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (U_PREFIX_TAG_RE.test(line)) {
        hits.push({
          file,
          line: i + 1,
          text: line.trim(),
        });
      }
    }
  }

  return hits;
}

function main() {
  if (!fs.existsSync(srcRoot)) {
    console.error(`[check-up-prefix] 未找到 src 目录：${srcRoot}`);
    process.exit(1);
  }

  const files = [];
  walk(srcRoot, files);

  const hits = findViolations(files);
  if (hits.length === 0) return;

  console.error("检测到使用 u- 前缀组件（禁止）：请统一改为 up- 前缀（uview-plus）。");
  console.error("命中位置：");

  for (const h of hits) {
    const rel = path.relative(projectRoot, h.file);
    console.error(`- ${rel}:${h.line}  ${h.text}`);
  }

  console.error("\n提示：例如把 <u-button> 改为 <up-button>。");
  process.exit(1);
}

main();

