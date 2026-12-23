#!/usr/bin/env python3
"""Build the public Cybersharks catalog from published resource folders."""

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KINDS = (
  "simulators",
  "blog",
  "lessons",
  "projects",
  "resources",
  "about",
  "assessments",
  "case-studies",
)
IGNORE = {"index.html", "404.html"}
INTERNAL_DIRS = {"launch", "engine", "builder", "question-bank", "definitions"}


def title(value):
  return value.replace("-", " ").replace("_", " ").strip().title()


def safe(path):
  return path.relative_to(ROOT).as_posix()


def readmeta(folder):
  path = folder / "metadata.json"
  if not path.exists():
    return {}
  data = json.loads(path.read_text(encoding="utf-8"))
  if not isinstance(data, dict):
    raise ValueError(f"{path} must contain an object")
  return data


def inline(value):
  value = html.escape(value)
  value = re.sub(
    r"\[([^\]]+)\]\((https?://[^\s)]+)\)",
    lambda match: (
      '<a href="' + html.escape(match.group(2), quote=True)
      + '" rel="noopener noreferrer">' + match.group(1) + '</a>'
    ),
    value,
  )
  return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", value)


def markdown_page(source, destination, name):
  body = []
  paragraph = []
  bullets = []

  def flush():
    if paragraph:
      body.append("<p>" + inline(" ".join(paragraph)) + "</p>")
      paragraph.clear()
    if bullets:
      body.append("<ul>" + "".join("<li>" + inline(item) + "</li>" for item in bullets) + "</ul>")
      bullets.clear()

  for line in source.read_text(encoding="utf-8").splitlines():
    if not line.strip():
      flush()
      continue
    heading = re.match(r"^(#{1,4})\s+(.+)$", line)
    if heading:
      flush()
      level = len(heading.group(1))
      body.append(f"<h{level}>" + inline(heading.group(2)) + f"</h{level}>")
    elif line.startswith("- "):
      if paragraph:
        flush()
      bullets.append(line[2:])
    else:
      if bullets:
        flush()
      paragraph.append(line.strip())
  flush()

  depth = len(destination.relative_to(ROOT).parts) - 1
  prefix = "../" * depth
  lines = [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    f"  <title>{html.escape(name)} | Cybersharks</title>",
    f'  <link rel="stylesheet" href="{prefix}assets/style.css">',
    "</head>",
    f'<body data-depth="{depth}">',
    '  <header id="site-header"></header>',
    '  <main class="article">',
  ]
  lines.extend("    " + item for item in body)
  lines.extend([
    "  </main>",
    '  <footer id="site-footer"></footer>',
    f'  <script src="{prefix}assets/site.js"></script>',
    "</body>",
    "</html>",
  ])
  destination.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
  records = []
  for kind in KINDS:
    base = ROOT / kind
    if not base.exists():
      continue

    folders = [base] + sorted(path for path in base.rglob("*") if path.is_dir())
    for folder in folders:
      if folder == base:
        continue
      parts = folder.relative_to(base).parts
      if any(part.startswith((".", "_")) or part in INTERNAL_DIRS for part in parts):
        continue
      metadata = readmeta(folder)
      if metadata.get("published") is False:
        continue

      target = folder / "index.html"
      source = folder / "index.md"
      if source.is_file():
        markdown_page(source, target, str(metadata.get("title") or title(folder.name)))

      candidates = [target] if target.is_file() else sorted(
        path for path in folder.glob("*.html") if path.name not in IGNORE
      )
      for file in candidates:
        category = metadata.get("category") or title(parts[0])
        label = metadata.get("title") if file == target else None
        label = label or title(folder.name if file == target else file.stem)
        record = {
          "kind": kind,
          "title": str(label),
          "category": str(category),
          "url": safe(file),
          "description": str(metadata.get("description", "")),
          "tags": metadata.get("tags", []),
          "courses": metadata.get("courses", []),
          "difficulty": str(metadata.get("difficulty", "")),
          "date": str(metadata.get("date", "")),
        }
        if not isinstance(record["tags"], list) or not isinstance(record["courses"], list):
          raise ValueError(f"tags/courses must be arrays in {folder}")
        icon = folder / "icon.webp"
        if icon.is_file():
          record["icon"] = safe(icon)
        folder_icons = {}
        current = folder
        while current != base and base in current.parents:
          icon_file = current / "icon.webp"
          if icon_file.is_file():
            folder_icons[safe(current)] = safe(icon_file)
          current = current.parent
        if folder_icons:
          record["folder_icons"] = folder_icons
        records.append(record)

  destination = ROOT / "assets" / "catalog.json"
  destination.parent.mkdir(parents=True, exist_ok=True)
  destination.write_text(json.dumps(records, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
  print(f"Catalog generated: {len(records)} items")


if __name__ == "__main__":
  main()
