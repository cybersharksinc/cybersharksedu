#!/usr/bin/env python3
"""Add scoped case-study typography to existing story pages, without rewriting content."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
STORIES = ROOT / 'case-studies' / 'stories'


def update_page(page):
  source = page.read_text(encoding='utf-8')
  if '<main' not in source.lower():
    print(f'Skipped {page.relative_to(ROOT)}: no main element')
    return False

  relative_css = Path(__import__('os').path.relpath(ROOT / 'assets' / 'case-studies.css', page.parent)).as_posix()
  stylesheet = f'<link rel="stylesheet" href="{relative_css}">'

  if not re.search(r'<link\b[^>]*href=["\'][^"\']*case-studies\.css["\']', source, re.I):
    source = re.sub(r'</head\s*>', f'  {stylesheet}\n</head>', source, count=1, flags=re.I)

  def add_class(match):
    opening = match.group(0)
    existing = re.search(r'\bclass\s*=\s*(["\'])(.*?)\1', opening, re.I | re.S)
    if existing:
      classes = existing.group(2).split()
      if 'case-study-article' not in classes:
        classes.append('case-study-article')
      return opening[:existing.start()] + f'class={existing.group(1)}{" ".join(classes)}{existing.group(1)}' + opening[existing.end():]
    return opening[:-1] + ' class="case-study-article">'

  source = re.sub(r'<main\b[^>]*>', add_class, source, count=1, flags=re.I)
  original = page.read_text(encoding='utf-8')
  if source != original:
    page.write_text(source, encoding='utf-8')
    print(f'Updated {page.relative_to(ROOT)}')
    return True
  print(f'Already updated {page.relative_to(ROOT)}')
  return False


def main():
  if not STORIES.exists():
    print('No case-studies/stories folder found. No article pages changed.')
    return
  pages = sorted(STORIES.rglob('index.html'))
  updated = sum(update_page(page) for page in pages)
  print(f'Checked {len(pages)} article pages; updated {updated}.')


if __name__ == '__main__':
  main()
