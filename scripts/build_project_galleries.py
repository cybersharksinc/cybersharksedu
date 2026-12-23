#!/usr/bin/env python3
"""Generate public project gallery manifests from image files."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ART_ROOT = ROOT / 'projects' / 'art'

IMAGE_EXTENSIONS = {
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.avif'
}


def discover_galleries():
  """Find every art directory containing supported images."""
  galleries = []

  if not ART_ROOT.is_dir():
    return galleries

  for folder in sorted([ART_ROOT, *ART_ROOT.rglob('*')]):
    if not folder.is_dir():
      continue

    images = [
      path
      for path in folder.iterdir()
      if path.is_file()
      and path.suffix.lower() in IMAGE_EXTENSIONS
    ]

    if images:
      galleries.append(folder)

  return galleries


def build_gallery(folder):
  """Write a JSON manifest for images in a gallery folder."""
  if not folder.is_dir():
    return

  captions_path = folder / 'captions.json'
  captions = {}

  if captions_path.exists():
    captions = json.loads(captions_path.read_text(encoding='utf-8'))
    if not isinstance(captions, dict):
      raise ValueError(f'{captions_path} must contain a JSON object')

  images = []

  for path in sorted(folder.iterdir(), key=lambda entry: entry.name.lower()):
    if not path.is_file() or path.suffix.lower() not in IMAGE_EXTENSIONS:
      continue

    details = captions.get(path.name, {})
    if not isinstance(details, dict):
      raise ValueError(f'Caption for {path.name} must be an object')

    images.append({
      'file': path.name,
      'title': str(details.get('title') or path.stem.replace('-', ' ').replace('_', ' ').title()),
      'credit': str(details.get('credit') or ''),
      'description': str(details.get('description') or '')
    })

  manifest = folder / 'gallery.json'
  manifest.write_text(
    json.dumps(images, ensure_ascii=False, indent=2) + '\n',
    encoding='utf-8'
  )
  print(f'Generated {manifest.relative_to(ROOT)}: {len(images)} images')


def main():
  """Generate manifests for all discovered art galleries."""
  galleries = discover_galleries()

  for gallery in galleries:
    build_gallery(gallery)

  print(f'Generated {len(galleries)} art galleries.')


if __name__ == '__main__':
  main()
