import csv,zipfile,io,collections,json,datetime,hashlib,re,openpyxl
from pathlib import Path
C=collections.Counter
with zipfile.ZipFile('CID10CSV.zip') as z:
 def read(n): return list(csv.DictReader(io.TextIOWrapper(z.open(n),encoding='latin1'),delimiter=';'))
 cats={r['CAT']:r['DESCRICAO'] for r in read('CID-10-CATEGORIAS.CSV')}
 sub={r['SUBCAT']:r for r in read('CID-10-SUBCATEGORIAS.CSV')}
pop={}; s=openpyxl.load_workbook('ibge_2024_quinquenal.xlsx',read_only=True,data_only=True).active
for row in s.iter_rows(min_row=6,values_only=True):
 if row[0]=='GRUPO ETÁRIO': col=row.index(2025);continue
 if row[1]=='Ambos' and row[3]=='BR': pop[int(row[0].strip()[:2])]=int(row[col])
def age(x):
 if len(x)!=3 or not x.isdigit():return None
 u,n=int(x[0]),int(x[1:])
 if u in (0,1,2,3) and n<={0:59,1:23,2:29,3:11}[u]:return 0
 if u==4:return n
 if u==5:return 100+n
 return None
def dg(a):return -1 if a is None else min(100,a//5*5)
def date(x):
 if not x or len(x)!=8 or not x.isdigit(): return None
 try:return datetime.date(int(x[4:]),int(x[2:4]),int(x[:2]))
 except ValueError:return None
def age_dob(d,b):
 if not d or not b or b>d:return None
 a=d.year-b.year-((d.month,d.day)<(b.month,b.day))
 return a if 0<=a<=124 else None
groups=collections.defaultdict(C); alt=collections.defaultdict(C); rec=collections.defaultdict(C)
sex=collections.defaultdict(C); q=collections.defaultdict(C); totals=C(); invalid=C(); unmatched=C(); causes=C(); subflags=C(); digestset=set(); ids=set()
residence=C()
with zipfile.ZipFile('SIM_2025.zip') as z, z.open(z.namelist()[0]) as f:
 header=f.readline().decode('latin1'); h=next(csv.reader([header],delimiter=';')); ix={k:h.index(k) for k in ['contador','TIPOBITO','DTOBITO','DTNASC','IDADE','CAUSABAS','SEXO','CODMUNRES']}; t=0
 for line in f:
  row=next(csv.reader([line.decode('latin1')],delimiter=';'));t+=1
  if len(row)!=len(h): totals['ragged_row']+=1;continue
  totals['records']+=1
  if row[ix['TIPOBITO']]!='2':totals['not_nonfetal']+=1;continue
  if row[ix['DTOBITO']][-4:]!='2025':totals['not_year']+=1;continue
  totals['eligible']+=1
  record_id=row[ix['contador']]; totals['counter_duplicates']+=record_id in ids;ids.add(record_id)
  hh=hashlib.blake2b(line.split(b';',1)[1],digest_size=16).digest()
  totals['identical_except_counter']+=hh in digestset;digestset.add(hh)
  a=age(row[ix['IDADE']]);g=dg(a); code=row[ix['CAUSABAS']].strip().upper().replace('.',''); c=code[:3] if code else 'SEM'
  if not code:totals['empty_cause']+=1
  if not re.fullmatch('[A-Z][0-9]{2}[0-9]?',code):invalid[code]+=1
  if c not in cats:unmatched[c]+=1
  if code not in sub:subflags[code]+=1
  if a is None:totals['unknown_age']+=1
  if a is not None and a>=120:totals['age120plus']+=1;q[g]['age120plus']+=1
  d=date(row[ix['DTOBITO']]); b=date(row[ix['DTNASC']]); aa=age_dob(d,b); gg=dg(aa)
  if not d:totals['invalid_death_date']+=1;q[g]['invalid_death_date']+=1
  if not b:totals['invalid_or_missing_birthdate']+=1;q[g]['invalid_or_missing_birthdate']+=1
  if aa is None:totals['date_age_unusable']+=1;q[g]['date_age_unusable']+=1
  elif a is None:totals['unknown_age_recoverable']+=1;rec[gg][c]+=1
  else:
   totals['both_ages']+=1
   if a!=aa:totals['age_year_diff']+=1;q[g]['age_year_diff']+=1
   if g!=gg:totals['group_diff']+=1;q[g]['group_diff']+=1
  groups[g][c]+=1; alt[gg if aa is not None else g][c]+=1; sex[g][row[ix['SEXO']]]+=1;causes[c]+=1
  residence[row[ix['CODMUNRES']][:2]]+=1
  if t%500000==0:print('processed',t,flush=True)
print('AUDIT',totals);print('categories unmatched',unmatched,'subcat unmatched',subflags,'invalid',invalid,'population',pop);print('quality',dict(q));print('residence',residence);print('sex',dict(sex))
out={'groups':groups,'alt':alt,'recovered':rec,'sex':sex,'quality':q,'totals':totals,'invalid':invalid,'unmatched':unmatched,'subflags':subflags,'causes':causes,'cats':cats,'pop':pop,'residence':residence,'sha256':{p.name:hashlib.file_digest(open(p,'rb'),'sha256').hexdigest() for p in [Path('SIM_2025.zip'),Path('CID10CSV.zip'),Path('ibge_2024_quinquenal.xlsx')]}}
json.dump(out,open('sim_audit.json','w'),ensure_ascii=False)
