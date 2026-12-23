#!/usr/bin/env python3
"""Download externally hosted Commons images into the local AI recognition media folder.

Run from the repository root after copying the expanded question bank.
This script modifies only the question bank and its media folder.
"""

import json
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
BANK_PATH = ROOT / 'assets/assessment-data/question-bank/ai/recognition.json'
MEDIA_FOLDER = BANK_PATH.parent / 'media'


def main():
  bank = json.loads(BANK_PATH.read_text(encoding='utf-8'))
  MEDIA_FOLDER.mkdir(parents=True, exist_ok=True)
  downloaded = 0

  for question in bank['questions']:
    media = question.get('media', {})
    url = media.get('src', '')

    if media.get('type') != 'image' or not url.startswith('https://commons.wikimedia.org/'):
      continue

    filename = urlparse(url).path.rsplit('/', 1)[-1]
    from urllib.parse import unquote
    filename = unquote(filename)
    destination = MEDIA_FOLDER / filename

    if not destination.exists():
      request = Request(url, headers={'User-Agent': 'CybersharksEducationalProject/1.0'})
      with urlopen(request, timeout=45) as response:
        content_type = response.headers.get('Content-Type', '')
        if not content_type.startswith('image/'):
          raise ValueError(f'Unexpected response for {url}: {content_type}')
        destination.write_bytes(response.read())
      downloaded += 1

    media['src'] = 'media/' + filename

  BANK_PATH.write_text(json.dumps(bank, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
  print(f'Localized {downloaded} new images. All image references now point to local files.')


if __name__ == '__main__':
  main()
