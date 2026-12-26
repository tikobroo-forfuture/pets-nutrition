"""Extract selected foods from the Japanese food composition tables (MEXT, 8th ed., 2023 supplement, files dated 2026-03-27).
Usage: python3 -I extract_mext.py <dir with *_02.xlsx, *_04.xlsx, *_09.xlsx> <out raw/mext.txt>
_02 = main table (per 100 g edible portion), _04 = amino acids table 1 (mg/100 g), _09 = fatty acids table 1 (mg/100 g).
Output line: food_code|Japanese name|key=value;... with keys and units the app uses (see build_data.py)."""
import glob, os, sys, openpyxl
SRC, OUT = sys.argv[1], sys.argv[2]
CODES = ['11227','11220','11288','11224','11230','11232','11163','11131','11133','11166','11089','11092','11247',
         '10003','10005','10047','10154','10155','10134','10136','10086','10252','10212','10260',
         '12004','12005','12010','01088','01168','01085','02007',
         '06049','06062','06215','06264','06087','06268','07107','07109','09041','09017',
         # v2.3
         '11229','11077','11231','11233','10173','10241','10171','10266','10216','10445','10045','10092',
         '10415','10346','10362','01184','02061','02049','05011','04032','04033','06016','04063','04051',
         '06299','06166','06266','06181','08040','08002','08048','08005','07088','07111','14024','09004',
         '06207']
PLANT = ('01', '02', '04', '05', '06', '07', '08')
def table(suffix, id_row):
    path = glob.glob(os.path.join(SRC, '*_%s.xlsx' % suffix))[0]
    rows = list(openpyxl.load_workbook(path, read_only=True)['表全体'].iter_rows(values_only=True))
    ids = [str(c).strip() if c else None for c in rows[id_row]]
    out = {}
    for r in rows[id_row + 1:]:
        if r[1] and str(r[1]).strip() in CODES:
            out[str(r[1]).strip()] = (str(r[3]).replace('\u3000', ' '), {ids[i]: r[i] for i in range(len(ids)) if ids[i]})
    return out
def val(x):
    """MEXT notation: '-' not analysed, 'Tr' trace, '(n)' estimated value, '(0)' estimated zero."""
    if x is None: return None
    s = str(x).strip().strip('()').strip()
    if s in ('', '-', '*'): return None
    if s == 'Tr': return 0.0
    return float(s)
main, aa, fa = table('02', 11), table('04', 4), table('09', 4)
missing = [c for c in CODES if c not in main]
if missing: sys.exit('codes not in main table: %s' % missing)
def r6(x): return None if x is None else round(x, 6)
lines = []
for c in CODES:
    name, m = main[c]; g = lambda k: val(m.get(k))
    a = aa.get(c, (None, {}))[1]; ga = lambda k: None if val(a.get(k)) is None else val(a.get(k)) / 1000
    f = fa.get(c, (None, {}))[1]; gf = lambda k: val(f.get(k))
    mg2g = lambda x: None if x is None else x / 1000
    ret, bc = g('RETOL'), g('CARTBEQ')
    epa, dha = gf('F20D5N3'), gf('F22D6N3')
    n = dict(water=g('WATER'), kcal_usda=g('ENERC_KCAL'), protein=g('PROT-'), fat=g('FAT-'), carb=g('CHOCDF-'), fiber=g('FIB-'),
        calcium=mg2g(g('CA')), iron=g('FE'), magnesium=mg2g(g('MG')), phosphorus=mg2g(g('P')), potassium=mg2g(g('K')),
        sodium=mg2g(g('NA')), zinc=g('ZN'), copper=g('CU'), manganese=g('MN'), selenium=g('SE'),
        iodine=None if g('ID') is None else g('ID') / 1000, biotin=g('BIOT'),
        vit_a_iu_usda=None if ret is None else ret / 0.3 + (bc or 0) / 0.6, retinol_ug=ret, bcar_ug=bc,  # carotene not analysed ('-') counted as 0
        vit_d=None if g('VITD') is None else g('VITD') * 40, vit_e_mg=g('TOCPHA'), vit_k=g('VITK'),
        thiamine=g('THIA'), riboflavin=g('RIBF'), niacin=g('NIA'), pantothenic=g('PANTAC'), vit_b6=g('VITB6A'), folate=g('FOL'),
        vit_b12=g('VITB12'), choline=None,
        linoleic=mg2g(gf('F18D2N6')), alpha_linolenic=mg2g(gf('F18D3N3')), arachidonic=gf('F20D4N6'),
        epa_dha=None if epa is None or dha is None else (epa + dha) / 1000,
        tryptophan=ga('TRP'), threonine=ga('THR'), isoleucine=ga('ILE'), leucine=ga('LEU'), lysine=ga('LYS'), methionine=ga('MET'),
        cystine=ga('CYS'), phenylalanine=ga('PHE'), tyrosine=ga('TYR'), valine=ga('VAL'), arginine=ga('ARG'), histidine=ga('HIS'))
    if c[:2] in PLANT:  # plants contain no arachidonic acid, EPA or DHA; the table leaves them '-'
        for k in ('arachidonic', 'epa_dha'):
            if n[k] is None: n[k] = 0.0
    lines.append(c + '|' + name + '|' + ';'.join('%s=%s' % (k, 'NA' if v is None else '%g' % r6(v)) for k, v in n.items()))
open(OUT, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(len(lines), 'foods ->', OUT, '| with amino acids:', sum(c in aa for c in CODES), '| with fatty acids:', sum(c in fa for c in CODES))
