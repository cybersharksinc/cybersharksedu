#!/usr/bin/env python3
"""Update lesson HTML entrypoints to use the shared depth-independent loader.

Run from the repository root:
    python3 scripts/upgrade_lesson_entrypoints.py

This script edits only lesson pages containing #lesson-root. It does not
change lesson.json, metadata.json, category pages, or the catalog scanner.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
LESSONS = ROOT / 'lessons'
LOADER = '''    <script>
      (() => {
        const marker = '/lessons/';
        const index = location.pathname.indexOf(marker);
        const base = index >= 0
          ? location.pathname.slice(0, index + 1)
          : '/';

        const loader = document.createElement('script');
        loader.src = base + 'assets/lessons/loader.js';
        document.head.append(loader);
      })();
    </script>'''


def update(path):
    html = path.read_text(encoding='utf-8')
    if 'id="lesson-root"' not in html and "id='lesson-root'" not in html:
        return False
    if 'assets/lessons/loader.js' in html:
        return False

    # Only remove stylesheet/script references belonging to the lesson renderer.
    html = re.sub(r'^[ \t]*<link\b[^>]*href=["\'][^"\']*assets/lessons/lesson\.css["\'][^>]*>\s*\n?', '', html, flags=re.M)
    html = re.sub(r'^[ \t]*<script\b[^>]*src=["\'][^"\']*assets/lessons/lesson\.js["\'][^>]*>\s*</script>\s*\n?', '', html, flags=re.M)
    if '</body>' not in html:
        raise ValueError(f'Missing </body>: {path}')
    html = html.replace('</body>', LOADER + '\n  </body>', 1)
    path.write_text(html, encoding='utf-8')
    return True


def main():
    if not LESSONS.is_dir():
        raise SystemExit('Run this script inside the Cybersharks repository.')
    changed = 0
    for path in sorted(LESSONS.rglob('index.html')):
        if update(path):
            print('Updated:', path.relative_to(ROOT))
            changed += 1
    print(f'Updated {changed} lesson entrypoints. Existing catalog scanner unchanged.')


if __name__ == '__main__':
    main()
