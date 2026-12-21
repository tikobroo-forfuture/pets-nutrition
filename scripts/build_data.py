import csv, json, sys, os
RAW = sys.argv[1]; REQ = sys.argv[2]; OUT = sys.argv[3]
def num(v):
    v = v.strip()
    if v in ('NA', ''): return None
    return float(v)
# ---- USDA SR Legacy (local FoodData Central CSV 2018-04, extracted by extract_sr_legacy.py; nutrient numbers) ----
fdc = {}; SR_DESC = {}
for line in open(os.path.join(RAW, 'sr_legacy.txt'), encoding='utf-8'):
    line=line.strip()
    if not line: continue
    fid, desc, rest = line.split('|')
    d = {}
    for kv in rest.split(';'):
        k, v = kv.split('='); d[k] = num(v)
    fdc[fid] = d; SR_DESC[fid] = desc
# ---- Japanese food composition tables (MEXT 2023), extracted by extract_mext.py; app keys and units ----
mext = {}
for line in open(os.path.join(RAW, 'mext.txt'), encoding='utf-8'):
    line=line.strip()
    if not line: continue
    code, name, rest = line.split('|')
    mext[code] = (name, {k: num(v) for k, v in (kv.split('=') for kv in rest.split(';'))})
def from_fdc(d):
    g = lambda k: d.get(k)
    mg2g = lambda x: None if x is None else round(x/1000, 6)
    s = lambda *ks: None if any(d.get(k) is None for k in ks) else round(sum(d[k] for k in ks), 6)
    aa = g('620')
    return dict(water=g('255'), kcal_usda=g('208'), protein=g('203'), fat=g('204'), carb=g('205'), fiber=g('291'),
        calcium=mg2g(g('301')), iron=g('303'), magnesium=mg2g(g('304')), phosphorus=mg2g(g('305')), potassium=mg2g(g('306')),
        sodium=mg2g(g('307')), zinc=g('309'), copper=g('312'), manganese=g('315'), selenium=g('317'),
        vit_a_iu_usda=g('318'), retinol_ug=g('319'), bcar_ug=g('321'), vit_d=g('324'), vit_e_mg=g('323'), vit_k=g('430'),
        thiamine=g('404'), riboflavin=g('405'), niacin=g('406'), pantothenic=g('410'), vit_b6=g('415'), folate=g('417'),
        vit_b12=g('418'), choline=g('421'), linoleic=g('618'), alpha_linolenic=g('619'),
        arachidonic=None if aa is None else round(aa*1000, 3), epa_dha=s('629','621'),
        tryptophan=g('501'), threonine=g('502'), isoleucine=g('503'), leucine=g('504'), lysine=g('505'), methionine=g('506'),
        cystine=g('507'), phenylalanine=g('508'), tyrosine=g('509'), valine=g('510'), arginine=g('511'), histidine=g('512'),
        iodine=None, biotin=None, theobromine=g('263'), caffeine=g('262'))
FDC_URL = 'https://fdc.nal.usda.gov/food-details/{}/nutrients'
# id, source key, group, name_th, fdcId (confirmed or None), ndb, note, toxic
FOODS = [
 ('fdc_171477','fdc:171477','meat','อกไก่อบ (เนื้อล้วน ไม่มีหนัง)',171477,'05064',None,None),
 ('fdc_172388','fdc:172388','meat','สะโพกไก่อบ (เนื้อล้วน ไม่มีหนัง)',172388,None,None,None),
 ('fdc_171054','fdc:171054','meat','เนื้อไก่อบ ทั้งตัว (เนื้อล้วน ไม่มีหนัง)',171054,None,None,None),
 ('sr_05009','fdc:171450','meat','เนื้อไก่อบ ทั้งตัว (รวมหนัง)',171450,'05009','ไขมันสูงกว่าเนื้อล้วนเกือบเท่าตัว',None),
 ('fdc_167903','fdc:167903','meat','หมูสับสุก',167903,'10220',None,None),
 ('fdc_174034','fdc:174034','meat','เนื้อวัวบดสุก (เนื้อ 85% ไขมัน 15%)',174034,None,None,None),
 ('sr_05142','fdc:172411','meat','เนื้อเป็ดอบ (เนื้อล้วน ไม่มีหนัง)',172411,'05142',None,None),
 ('sr_05027','fdc:171060','organ','ตับไก่ดิบ',171060,'05027','ตับมีวิตามินเอสูง ให้ในปริมาณจำกัด',None),
 ('sr_05024','fdc:171457','organ','กึ๋นไก่ต้ม',171457,'05024','ไม่มีข้อมูลกรดอะมิโนแยกชนิด',None),
 ('fdc_171059','fdc:171059','organ','หัวใจไก่ต้ม',171059,'05026',None,None),
 ('fdc_168626','fdc:168626','organ','ตับวัวตุ๋น',168626,None,'ตับมีวิตามินเอและทองแดงสูง ให้ในปริมาณจำกัด',None),
 ('fdc_167863','fdc:167863','organ','ตับหมูตุ๋น',167863,None,'ตับมีวิตามินเอสูง ให้ในปริมาณจำกัด',None),
 ('fdc_175168','fdc:175168','fish','ปลาแซลมอน (เลี้ยง) สุก อบหรือย่าง',175168,'15237',None,None),
 ('fdc_175139','fdc:175139','fish','ปลาซาร์ดีนกระป๋องในน้ำมัน (สะเด็ดน้ำมัน รวมก้าง)',175139,'15088','มีโซเดียมสูงกว่าปลาสด',None),
 ('fdc_173709','fdc:173709','fish','ทูน่ากระป๋องในน้ำ (เนื้อสีอ่อน สะเด็ดน้ำ)',173709,None,'มีโซเดียมสูงกว่าปลาสด',None),
 ('fdc_175177','fdc:175177','fish','ปลานิลสุก (อบหรือย่าง)',175177,None,None,None),
 ('sr_15047','fdc:175120','fish','ปลาแมคเคอเรลแอตแลนติกสุก',175120,'15047','เป็นปลาแมคเคอเรลแอตแลนติก ไม่ใช่ปลาทูไทย',None),
 ('sr_15235','fdc:175166','fish','ปลาดุกอเมริกัน (เลี้ยง) สุก',175166,'15235','เป็นปลาดุกพันธุ์ channel catfish ของอเมริกา ไม่ใช่ปลาดุกไทย',None),
 ('fdc_171971','fdc:171971','fish','กุ้งต้ม',171971,None,'ตัวอย่างของ USDA อาจมีสารเติมแต่ง โซเดียมจึงสูงมาก (947 มก./100 ก.) กุ้งสดต้มเองน่าจะต่ำกว่า',None),
 ('fdc_171287','fdc:171287','egg','ไข่ไก่ดิบ (ทั้งฟอง)',171287,'01123',None,None),
 ('sr_01129','fdc:173424','egg','ไข่ไก่ต้มสุก (ทั้งฟอง)',173424,'01129',None,None),
 ('sr_01125','fdc:172184','egg','ไข่แดงดิบ',172184,'01125',None,None),
 ('fdc_171284','fdc:171284','egg','โยเกิร์ตรสธรรมชาติ (นมไขมันเต็ม)',171284,None,'สัตว์บางตัวย่อยแล็กโทสไม่ได้',None),
 ('fdc_168880','fdc:168880','grain','ข้าวสวย (ข้าวขาวเมล็ดกลาง เสริมวิตามิน)',168880,'20051','ข้าวอเมริกันเสริมธาตุเหล็กและวิตามินบี ข้าวหอมมะลิไทยมีค่าเหล่านี้ต่ำกว่า',None),
 ('sr_20045','fdc:168878','grain','ข้าวสวย (ข้าวขาวเมล็ดยาว เสริมวิตามิน)',168878,'20045','ข้าวอเมริกันเสริมธาตุเหล็กและวิตามินบี',None),
 ('fdc_169757','fdc:169757','grain','ข้าวสวย (ข้าวขาวเมล็ดยาว ไม่เสริมวิตามิน)',169757,None,'ใกล้เคียงข้าวไทยที่ไม่ได้เสริมวิตามินมากกว่าข้าวเสริมวิตามิน',None),
 ('fdc_169704','fdc:169704','grain','ข้าวกล้องหุงสุก (เมล็ดยาว)',169704,None,None,None),
 ('fdc_173905','fdc:173905','grain','ข้าวโอ๊ตต้มน้ำ (ไม่ใส่เกลือ)',173905,None,None,None),
 ('fdc_170440','fdc:170440','grain','มันฝรั่งต้ม (ไม่มีเปลือก ไม่ใส่เกลือ)',170440,'11367',None,None),
 ('fdc_168484','fdc:168484','grain','มันเทศต้ม (ไม่มีเปลือก)',168484,None,'วิตามินเอในมันเทศเป็นเบตาแคโรทีน แมวใช้ไม่ได้',None),
 ('fdc_168449','fdc:168449','veg','ฟักทองต้ม (ไม่ใส่เกลือ)',168449,'11423','วิตามินเอในฟักทองเป็นเบตาแคโรทีน แมวใช้ไม่ได้',None),
 ('fdc_170393','fdc:170393','veg','แครอทดิบ',170393,'11124','วิตามินเอในแครอทเป็นเบตาแคโรทีน แมวใช้ไม่ได้',None),
 ('fdc_170394','fdc:170394','veg','แครอทต้ม (ไม่ใส่เกลือ)',170394,'11125','วิตามินเอในแครอทเป็นเบตาแคโรทีน แมวใช้ไม่ได้',None),
 ('fdc_169976','fdc:169976','veg','กะหล่ำปลีต้ม (ไม่ใส่เกลือ)',169976,'11110',None,None),
 ('sr_11117','fdc:170391','veg','ผักกาดกวางตุ้งฮ่องกง (บกฉ่อย) ต้ม',170391,'11117',None,None),
 ('sr_11458','fdc:168463','veg','ปวยเล้ง (ผักโขมฝรั่ง) ต้ม',168463,'11458','มีออกซาเลตสูง',None),
 ('sr_09040','fdc:173944','fruit','กล้วยหอม (ผลสด)',173944,'09040',None,None),
 ('fdc_171688','fdc:171688','fruit','แอปเปิ้ล (ทั้งเปลือก)',171688,None,'ควรคว้านเมล็ดและแกนออกก่อนให้',None),
 ('fdc_171411','fdc:171411','oil','น้ำมันถั่วเหลือง',171411,None,None,None),
 ('fdc_171029','fdc:171029','oil','น้ำมันข้าวโพด',171029,None,None,None),
 ('fdc_171026','fdc:171026','oil','น้ำมันดอกคำฝอย (ไลโนเลอิกเกิน 70%)',171026,None,None,None),
 ('fdc_171412','fdc:171412','oil','น้ำมันมะพร้าว',171412,'04047','มีกรดไลโนเลอิกน้อย',None),
 ('fdc_173578','fdc:173578','oil','น้ำมันปลาซาร์ดีน',173578,None,'ไม่มีข้อมูลวิตามินอีในชุดนี้ น้ำมันปลาที่ขายมักเติมวิตามินอี ให้ดูฉลาก',None),
 ('fdc_173577','fdc:173577','oil','น้ำมันตับปลาค็อด',173577,None,'วิตามินเอและดีสูงมาก (100,000 IU และ 10,000 IU ต่อ 100 ก.) ใช้ปริมาณน้อยและเช็กค่าสูงสุด',None),
 ('sr_11215','fdc:169230','warn','กระเทียมสด',169230,'11215',None,'onion_garlic'),
 ('sr_19904','fdc:170273','warn','ดาร์กช็อกโกแลต 70–85%',170273,'19904',None,'chocolate'),
]
# old ids (v1.0) that now point to an item read directly from USDA FDC
ALIASES = {'sr_15237':'fdc_175168','sr_15088':'fdc_175139','sr_10220':'fdc_167903','sr_05026':'fdc_171059','sr_01123':'fdc_171287',
           'sr_04047':'fdc_171412','sr_11423':'fdc_168449','sr_11125':'fdc_170394','sr_11110':'fdc_169976'}

# Japanese foods (MEXT 2023): id, MEXT food code, group, name_th, note
MEXT_URL = 'https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html'
MEXT_FOODS = [
 ('jp_11227','11227','meat','สันในไก่ (ไก่เนื้อ) ดิบ',None),
 ('jp_11220','11220','meat','อกไก่ไม่มีหนัง (ไก่เนื้อ) ดิบ',None),
 ('jp_11288','11288','meat','อกไก่ไม่มีหนัง (ไก่เนื้อ) ย่าง',None),
 ('jp_11224','11224','meat','สะโพกไก่ไม่มีหนัง (ไก่เนื้อ) ดิบ','ตารางไม่ได้วัดเบตาแคโรทีน วิตามินเอสำหรับสุนัขคิดจากเรตินอลอย่างเดียว'),
 ('jp_11230','11230','meat','ไก่บด ดิบ',None),
 ('jp_11163','11163','meat','หมูบด ดิบ',None),
 ('jp_11131','11131','meat','สะโพกหมู ไม่ติดมัน ดิบ',None),
 ('jp_11133','11133','meat','สะโพกหมู ไม่ติดมัน ต้ม',None),
 ('jp_11089','11089','meat','เนื้อวัวบด ดิบ',None),
 ('jp_11247','11247','meat','เนื้อเป็ดไม่มีหนัง ดิบ',None),
 ('jp_11232','11232','organ','ตับไก่ดิบ','ตับมีวิตามินเอสูง ให้ในปริมาณจำกัด'),
 ('jp_11166','11166','organ','ตับหมูดิบ','ตับมีวิตามินเอสูง ให้ในปริมาณจำกัด'),
 ('jp_11092','11092','organ','ตับวัวดิบ','ตับมีวิตามินเอและทองแดงสูง ให้ในปริมาณจำกัด'),
 ('jp_10003','10003','fish','ปลาสีกุนญี่ปุ่น (อาจิ) ดิบ ติดหนัง',None),
 ('jp_10005','10005','fish','ปลาสีกุนญี่ปุ่น (อาจิ) ย่าง ติดหนัง',None),
 ('jp_10047','10047','fish','ปลาซาร์ดีนญี่ปุ่น (มาอิวาชิ) ดิบ',None),
 ('jp_10154','10154','fish','ปลาซาบะ (แมคเคอเรลญี่ปุ่น) ดิบ',None),
 ('jp_10155','10155','fish','ปลาซาบะ (แมคเคอเรลญี่ปุ่น) ต้ม',None),
 ('jp_10134','10134','fish','ปลาแซลมอนชุม (ปลาแซลมอนป่า) ดิบ','ปลาดิบบางชนิดมีเอนไซม์ทำลายวิตามินบี 1 ควรทำให้สุกก่อนให้'),
 ('jp_10136','10136','fish','ปลาแซลมอนชุม (ปลาแซลมอนป่า) ย่าง',None),
 ('jp_10086','10086','fish','ปลาโอแถบ (คัตสึโอะ) ดิบ',None),
 ('jp_10252','10252','fish','ปลาทูน่าครีบเหลือง ดิบ',None),
 ('jp_10212','10212','fish','ปลานิล ดิบ','ตารางไม่มีค่าซีลีเนียม ไอโอดีน และไบโอตินของปลานิล'),
 ('jp_10260','10260','fish','ทูน่ากระป๋องในน้ำ (เนื้อสีอ่อน)','ตารางไม่มีค่าซีลีเนียม ไอโอดีน และไบโอติน'),
 ('jp_12004','12004','egg','ไข่ไก่ดิบ (ทั้งฟอง)','ไข่ขาวดิบมีอะวิดินที่จับไบโอติน ถ้าให้บ่อยควรทำให้สุก'),
 ('jp_12005','12005','egg','ไข่ไก่ต้ม (ทั้งฟอง)',None),
 ('jp_12010','12010','egg','ไข่แดงดิบ',None),
 ('jp_01088','01088','grain','ข้าวสวย (ข้าวญี่ปุ่นเมล็ดสั้น ไม่เสริมวิตามิน)',None),
 ('jp_01168','01168','grain','ข้าวสวย (ข้าวเมล็ดยาวแบบอินดิกา ไม่เสริมวิตามิน)','ข้าวกลุ่มเดียวกับข้าวไทย'),
 ('jp_01085','01085','grain','ข้าวกล้องหุงสุก (ข้าวญี่ปุ่น)',None),
 ('jp_02007','02007','grain','มันเทศนึ่ง (ไม่มีเปลือก)','วิตามินเอในมันเทศเป็นเบตาแคโรทีน แมวใช้ไม่ได้'),
 ('jp_06049','06049','veg','ฟักทองต้ม','วิตามินเอในฟักทองเป็นเบตาแคโรทีน แมวใช้ไม่ได้'),
 ('jp_06062','06062','veg','กะหล่ำปลีต้ม',None),
 ('jp_06215','06215','veg','แครอทต้ม (ไม่มีเปลือก)','วิตามินเอในแครอทเป็นเบตาแคโรทีน แมวใช้ไม่ได้'),
 ('jp_06264','06264','veg','บรอกโคลีต้ม',None),
 ('jp_06087','06087','veg','ผักโขมญี่ปุ่น (โคมัตสึนะ) ต้ม',None),
 ('jp_06268','06268','veg','ปวยเล้ง (ผักโขมฝรั่ง) ต้ม','มีออกซาเลตสูง'),
 ('jp_07107','07107','fruit','กล้วยหอม (ผลสด)',None),
 ('jp_07109','07109','fruit','มะละกอสุก',None),
 ('jp_09041','09041','supp','สาหร่ายวากาเมะแห้ง แช่น้ำแล้ว','ไอโอดีนสูงมาก (1,300 มคก./100 ก.) ใช้ปริมาณน้อยและเช็กค่าสูงสุดของไอโอดีน'),
 ('jp_09017','09017','supp','สาหร่ายคอมบุแห้ง (มาคอมบุ)','ไอโอดีนสูงมาก (200,000 มคก./100 ก. คือ 2 มก. ต่อ 1 ก.) แค่ไม่กี่กรัมก็เกินค่าสูงสุดได้ ไอโอดีนในสาหร่ายแต่ละชุดต่างกันมาก'),
]
foods = []
for fid, src, grp, th, fdcid, ndb, note, tox in FOODS:
    key = src.split(':')[1]
    n = from_fdc(fdc[key])
    if grp in ('grain', 'veg', 'fruit'):  # plants contain no arachidonic acid, EPA or DHA; USDA often leaves them blank
        for k in ('arachidonic', 'epa_dha'):
            if n[k] is None: n[k] = 0.0
    foods.append(dict(id=fid, group=grp, name_th=th, name_en=SR_DESC[key], fdcId=fdcid, ndb=ndb, source='usda_sr_legacy', note=note, toxic=tox,
                      url=FDC_URL.format(fdcid) if fdcid else None, n=n))
for fid, code, grp, th, note in MEXT_FOODS:
    name_ja, n = mext[code]; n = dict(n, theobromine=None, caffeine=None)
    foods.append(dict(id=fid, group=grp, name_th=th, name_en=name_ja, fdcId=None, ndb=None, mext=code, source='mext2023', note=note, toxic=None,
                      url=MEXT_URL, n=n))
assert all(set(f['n']) == set(foods[0]['n']) for f in foods), 'nutrient keys differ between sources'
# calcium carbonate by formula
ca_frac = 40.078/(40.078+12.011+3*15.999)
cc = {k: None for k in foods[0]['n']}
cc.update(dict(water=0, protein=0, fat=0, carb=0, fiber=0, calcium=round(ca_frac*100, 3), kcal_usda=0))
foods.append(dict(id='calc_caco3', group='supp', name_th='แคลเซียมคาร์บอเนต (ผงบริสุทธิ์)', name_en='Calcium carbonate, pure',
    fdcId=None, ndb=None, source='formula', note='คำนวณจากสูตรเคมี CaCO3 (Ca 40.078, C 12.011, O 15.999 g/mol) = แคลเซียม %.1f%% ใช้กับผงบริสุทธิ์เท่านั้น ผลิตภัณฑ์ยี่ห้อต่างๆ ให้ดูฉลาก' % (ca_frac*100), toxic=None, url=None, n=cc))
eg = dict(cc); eg['calcium'] = round(ca_frac*100*0.90, 2)
foods.append(dict(id='calc_eggshell', group='supp', name_th='ผงเปลือกไข่ (ค่าประมาณ)', name_en='Eggshell powder, estimate',
    fdcId=None, ndb=None, source='estimate', note='ค่าประมาณ: เปลือกไข่เป็นแคลเซียมคาร์บอเนต 85–95%% (Therdthai และคณะ 2023, Heliyon 9:e13093) จึงมีแคลเซียมราว %.0f–%.0f%% แอปใช้ค่ากลาง %.1f%% ไม่มีข้อมูลแร่ธาตุอื่น' % (ca_frac*85, ca_frac*95, ca_frac*90),
    toxic=None, url='https://pmc.ncbi.nlm.nih.gov/articles/PMC9925872/', n=eg))
# warning-only items (no nutrient data)
for tid, th in [('onion_garlic','หัวหอม ต้นหอม (ตระกูล Allium)'),('grapes_raisins','องุ่น'),('grapes_raisins','ลูกเกด'),
                ('macadamia','ถั่วแมคคาเดเมีย'),('xylitol','ไซลิทอล (สารให้ความหวาน)'),('alcohol','เครื่องดื่มแอลกอฮอล์'),
                ('caffeine','กาแฟ ชา'),('raw_yeast_dough','แป้งขนมปังดิบที่มียีสต์')]:
    foods.append(dict(id='warn_'+th[:6]+tid, group='warn', name_th=th, name_en=None, fdcId=None, ndb=None, source='none', note='ใส่ไว้เพื่อเตือนเท่านั้น ไม่มีข้อมูลสารอาหาร', toxic=tid, url=None, n=None))
for i,f in enumerate(foods):
    if f['id'].startswith('warn_'): f['id'] = 'warn_%02d' % i
# requirements
rows = []
for r in csv.DictReader(open(REQ)):
    rows.append([r['standard'], r['species'], r['life_stage'], r['nutrient'], r['unit'],
                 float(r['min']) if r['min'] else None, float(r['max']) if r['max'] else None, r['max_type'] or None, r['note'] or None, r['verified']])
data = dict(as_of='2026-12-20', version='1.2', foods=foods, req=rows, aliases=ALIASES)
for extra in ('energy.json', 'toxic_foods.json'):
    data[extra.split('.')[0]] = json.load(open(os.path.join(os.path.dirname(REQ), extra)))
with open(OUT, 'w') as fh:
    fh.write('/* Generated by build_data.py from raw/ (USDA SR Legacy, MEXT 2023) and the requirement data files. Do not edit by hand. */\n')
    fh.write('window.PN_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(foods), 'foods,', len(rows), 'requirement rows ->', OUT, os.path.getsize(OUT), 'bytes')
