#!/usr/bin/env python3
"""Read-only contributor checks. Run from repository root with --root ."""
import argparse, json, sys
from pathlib import Path

KINDS=('simulators','blog','lessons','projects','resources')

def main():
    ap=argparse.ArgumentParser(description='Validate Cybersharks content metadata and references')
    ap.add_argument('--root',type=Path,default=Path('.'))
    args=ap.parse_args();root=args.root.resolve();errors=[];warnings=[];count=0
    def error(path,msg):errors.append(f'{path.relative_to(root)}: {msg}')
    def warn(path,msg):warnings.append(f'{path.relative_to(root)}: {msg}')
    for kind in KINDS:
        base=root/kind
        if not base.exists():continue
        for folder in base.rglob('*'):
            if not folder.is_dir():continue
            if any(p.startswith(('.', '_')) for p in folder.relative_to(base).parts):continue
            meta=folder/'metadata.json'; page=folder/'index.html'
            if not meta.exists() and not page.exists():continue
            count+=1;info={}
            if meta.exists():
                try:
                    info=json.loads(meta.read_text(encoding='utf-8'))
                    if not isinstance(info,dict):raise ValueError('must be an object')
                except (ValueError,UnicodeError) as ex:error(meta,f'invalid JSON: {ex}');continue
                for key in ('title','description','category','difficulty','date'):
                    if key in info and not isinstance(info[key],str):error(meta,f'{key} must be a string')
                for key in ('tags','courses'):
                    if key in info and (not isinstance(info[key],list) or not all(isinstance(x,str) for x in info[key])):error(meta,f'{key} must be an array of strings')
                if 'published' in info and not isinstance(info['published'],bool):error(meta,'published must be a boolean')
                if info.get('published') is False:warn(meta,'draft excluded from catalog but still publicly accessible if deployed')
            if kind=='simulators' and page.exists():
                html=page.read_text(encoding='utf-8')
                if 'simulator-toolbar.js' not in html:warn(page,'shared simulator toolbar loader not found')
                if 'cs-reference-url' in html and 'cs-reference-data' not in html:warn(page,'reference page configured without searchable dataset')
                if 'Export evidence' not in html and 'export' not in html.lower():warn(page,'evidence export not apparent; verify manually')
                if 'CYBERSHARKS_SITE_ROOT' not in html:warn(page,'site-root bootstrap not detected; verify nested paths manually')
            if kind=='resources' and page.exists():
                dataset=folder/'commands.json'
                if dataset.exists():
                    try:
                        entries=json.loads(dataset.read_text(encoding='utf-8'))['entries']
                        if not isinstance(entries,list):raise ValueError('entries must be an array')
                        ids=set()
                        for e in entries:
                            if not isinstance(e,dict):raise ValueError('entry must be an object')
                            for field in ('id','term','category','definition','example','options'):
                                if not isinstance(e.get(field),str) or not e[field]:raise ValueError(f'missing or invalid {field}')
                            if e['id'] in ids:raise ValueError('duplicate id '+e['id'])
                            ids.add(e['id'])
                    except (ValueError,KeyError,UnicodeError) as ex:error(dataset,f'invalid command reference: {ex}')
    glossary=root/'assets/glossary.json'
    if glossary.exists():
        try:
            data=json.loads(glossary.read_text(encoding='utf-8'))
            seen=set();names=set()
            for e in data['entries']:
                for k in ('id','term','category','definition'):
                    if not isinstance(e.get(k),str) or not e[k]:raise ValueError(f'glossary entry missing {k}')
                if e['id'] in seen:raise ValueError('duplicate glossary id '+e['id'])
                if e['term'].casefold() in names:raise ValueError('duplicate glossary term '+e['term'])
                if not isinstance(e.get('aliases',[]),list):raise ValueError('aliases must be an array')
                seen.add(e['id']);names.add(e['term'].casefold())
        except (ValueError,KeyError,UnicodeError) as ex:error(glossary,f'invalid glossary: {ex}')
    print(f'Checked {count} content folders; {len(errors)} errors, {len(warnings)} warnings')
    for m in warnings:print('WARNING:',m)
    for m in errors:print('ERROR:',m)
    return 1 if errors else 0
if __name__=='__main__':sys.exit(main())
