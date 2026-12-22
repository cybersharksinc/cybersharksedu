#!/usr/bin/env python3
"""Generate the Cybersharks catalog from approved public content folders."""
from pathlib import Path
import json, re, html

ROOT=Path(__file__).resolve().parents[1]
KINDS=('simulators','blog','lessons','projects','resources','about')
IGNORE={'index.html','404.html'}
INTERNAL_DIRS={'launch'}

def title(s):
    return s.replace('-',' ').replace('_',' ').strip().title()

def safe(p):
    return p.relative_to(ROOT).as_posix()

def readmeta(folder):
    p=folder/'metadata.json'
    if not p.exists():return {}
    obj=json.loads(p.read_text(encoding='utf-8'))
    if not isinstance(obj,dict):raise ValueError(str(p)+' must contain an object')
    return obj

def inline(s):
    s=html.escape(s)
    s=re.sub(r'\[([^\]]+)\]\((https?://[^\s)]+)\)',lambda m:'<a href="'+html.escape(m.group(2),quote=True)+'" rel="noopener noreferrer">'+m.group(1)+'</a>',s)
    s=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
    return s

def markdown_page(source,dest,name):
    lines=source.read_text(encoding='utf-8').splitlines();body=[];para=[];listing=[]
    def flush():
        if para:body.append('<p>'+inline(' '.join(para))+'</p>');para.clear()
        if listing:body.append('<ul>'+''.join('<li>'+inline(x)+'</li>' for x in listing)+'</ul>');listing.clear()
    for line in lines:
        if not line.strip():flush();continue
        m=re.match(r'^(#{1,4})\s+(.+)$',line)
        if m:flush();level=len(m.group(1));body.append(f'<h{level}>'+inline(m.group(2))+f'</h{level}>')
        elif line.startswith('- '):
            if para:flush()
            listing.append(line[2:])
        else:
            if listing:flush()
            para.append(line.strip())
    flush()
    depth=len(dest.relative_to(ROOT).parts)-1
    prefix='../'*depth
    page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(name)+' | Cybersharks</title><link rel="stylesheet" href="'+prefix+'assets/style.css"></head><body data-depth="'+str(depth)+'"><header id="site-header"></header><main class="article">'+''.join(body)+'</main><footer id="site-footer"></footer><script src="'+prefix+'assets/site.js"></script></body></html>'
    dest.write_text(page,encoding='utf-8')

def main():
    records=[]
    for kind in KINDS:
        base=ROOT/kind
        if not base.exists():continue
        for folder in sorted([base,*base.rglob('*')]):
            if not folder.is_dir() or any(x.startswith('.') or x.startswith('_') for x in folder.relative_to(base).parts):continue
            if kind=='simulators' and 'launch' in folder.relative_to(base).parts:continue
            if folder==base:continue
            meta=readmeta(folder)
            if meta.get('published') is False:continue
            target=folder/'index.html';source=folder/'index.md'
            if source.is_file():
                markdown_page(source,target,str(meta.get('title') or title(folder.name)))
            candidates=[target] if target.is_file() else sorted(p for p in folder.glob('*.html') if p.name not in IGNORE)
            for file in candidates:
                if not file.is_file():continue
                rel=file.relative_to(base)
                parts=rel.parts[:-1]
                category=meta.get('category') or (title(parts[0]) if parts else title(folder.name))
                label=meta.get('title') if file==target else None
                if not label:label=title(folder.name if file==target else file.stem)
                record={'kind':kind,'title':str(label),'category':str(category),'url':safe(file),'description':str(meta.get('description','')),'tags':meta.get('tags',[]),'courses':meta.get('courses',[]),'difficulty':str(meta.get('difficulty','')),'date':str(meta.get('date',''))}
                if not isinstance(record['tags'],list) or not isinstance(record['courses'],list):raise ValueError('tags/courses must be arrays in '+str(folder))
                # An icon belongs to the containing folder, not the entire content category.
                icon=folder/'icon.webp'
                if icon.is_file():record['icon']=safe(icon)
                # Preserve folder icons at every level for dynamically generated cards.
                folder_icons={}
                current=folder
                while current!=base and base in current.parents:
                    candidate=current/'icon.webp'
                    if candidate.is_file():
                        folder_icons[safe(current)]=safe(candidate)
                    current=current.parent
                if folder_icons:record['folder_icons']=folder_icons
                records.append(record)
    out=ROOT/'assets/catalog.json';out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(records,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    print(f'Catalog generated: {len(records)} items')
if __name__=='__main__':main()
