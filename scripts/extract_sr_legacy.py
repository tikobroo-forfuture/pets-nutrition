"""Extract USDA SR Legacy (FoodData Central CSV, 2018-04) values for the app's foods.
Usage: python3 -I extract_sr_legacy.py <sr_legacy_csv_dir> <raw_dir>
Writes raw/sr_legacy.txt (fdcId|description|nutrient_nbr=value;...) for every 'fdc:<id>' food listed in build_data.py.
If the v1.1 files raw/fdc_direct.txt and raw/gopher.txt are present, their values are cross-checked against SR Legacy."""
import csv, os, sys
SRC, RAW = sys.argv[1], sys.argv[2]
NBRS = ['255','208','203','204','207','205','291','301','303','304','305','306','307','309','312','315','317','318','319','320','321',
        '324','323','430','404','405','406','410','415','417','418','421','618','619','620','629','621',
        '501','502','503','504','505','506','507','508','509','510','511','512','263','262']
nid2nbr = {}
for r in csv.DictReader(open(os.path.join(SRC, 'nutrient.csv'), encoding='utf-8')):
    nbr = r['nutrient_nbr'].split('.')[0]
    if nbr in NBRS: nid2nbr[r['id']] = nbr
ndb2fdc = {r['NDB_number'].zfill(5): r['fdc_id'] for r in csv.DictReader(open(os.path.join(SRC, 'sr_legacy_food.csv'), encoding='utf-8'))}
desc = {r['fdc_id']: r['description'] for r in csv.DictReader(open(os.path.join(SRC, 'food.csv'), encoding='utf-8'))}

def parse(path, has_desc):
    out = {}
    if not os.path.exists(path): return out
    for line in open(path, encoding='utf-8'):
        line = line.strip()
        if not line: continue
        parts = line.split('|')
        key, rest = parts[0], parts[-1]
        out[key] = {k: (None if v == 'NA' else float(v)) for k, v in (kv.split('=') for kv in rest.split(';'))}
    return out
direct = parse(os.path.join(RAW, 'fdc_direct.txt'), False)
gopher = parse(os.path.join(RAW, 'gopher.txt'), True)
# fdcIds the app uses (build_data.py FOODS); v1.1 raw files are used only for the cross-check when present
import re
want = set(re.findall(r"'fdc:(\d+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_data.py'), encoding='utf-8').read()))
want |= set(direct) | {ndb2fdc[n] for n in gopher if n in ndb2fdc}
missing_ndb = [n for n in gopher if n not in ndb2fdc]
vals = {f: {} for f in want}
for r in csv.DictReader(open(os.path.join(SRC, 'food_nutrient.csv'), encoding='utf-8')):
    f = r['fdc_id']
    if f in vals and r['nutrient_id'] in nid2nbr:
        vals[f][nid2nbr[r['nutrient_id']]] = float(r['amount'])
with open(os.path.join(RAW, 'sr_legacy.txt'), 'w', encoding='utf-8') as fh:
    for f in sorted(vals):
        if not vals[f]: continue
        fh.write(f + '|' + desc.get(f, '') + '|' + ';'.join('%s=%s' % (k, ('%g' % vals[f][k]) if k in vals[f] else 'NA') for k in NBRS) + '\n')
# cross-checks
def close(a, b): return abs(a - b) <= max(0.011, 0.02 * max(abs(a), abs(b)))
nd = 0; diffs = []
for f, d in direct.items():
    if not vals.get(f): diffs.append((f, 'not in SR Legacy (FDC id from another dataset)')); continue
    for k, v in d.items():
        if v is None or k not in vals[f]: continue
        nd += 1
        if not close(v, vals[f][k]): diffs.append((f, k, v, vals[f][k]))
G2N = dict(water='255',kcal='208',prot='203',fat='204',carb='205',fib='291',ca='301',fe='303',mg='304',p='305',k='306',na='307',zn='309',
           cu='312',mn='315',se='317',vaiu='318',ret='319',bcar='321',vdiu='324',ve='323',vk='430',b1='404',b2='405',b3='406',b5='410',
           b6='415',fol='417',b12='418',chol='421',trp='501',thr='502',ile='503',leu='504',lys='505',met='506',cys='507',phe='508',
           tyr='509',val='510',arg='511',his='512',theob='263',caff='262')
ng = 0
for n, d in gopher.items():
    f = ndb2fdc.get(n)
    if not f: continue
    for k, v in d.items():
        nb = G2N.get(k)
        if v is None or nb is None or nb not in vals[f]: continue
        ng += 1
        if not close(v, vals[f][nb]): diffs.append(('ndb' + n, k, v, vals[f][nb]))
print('NDB->fdcId for gopher items:', {n: ndb2fdc.get(n) for n in gopher})
print('missing NDB:', missing_ndb)
print('compared fdc_direct values:', nd, ' gopher values:', ng, ' differences:', len(diffs))
for x in diffs: print('  ', x)
