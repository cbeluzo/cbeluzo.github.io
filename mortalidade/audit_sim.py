import csv,zipfile,io,collections,json,datetime,hashlib,re,openpyxl
from pathlib import Path
import argparse
parser=argparse.ArgumentParser(description="Auditoria anual do SIM")
parser.add_argument("ano", type=int, nargs="?", default=2025)
Y=parser.parse_args().ano
UF={"11","12","13","14","15","16","17","21","22","23","24","25","26","27","28","29","31","32","33","35","41","42","43","50","51","52","53"}
C=collections.Counter
with zipfile.ZipFile('CID10CSV.zip') as z:
 def read(n): return list(csv.DictReader(io.TextIOWrapper(z.open(n),encoding='latin1'),delimiter=';'))
 cats={r['CAT']:r['DESCRICAO'] for r in read('CID-10-CATEGORIAS.CSV')}
 sub={r['SUBCAT']:r for r in read('CID-10-SUBCATEGORIAS.CSV')}
pop={}; s=openpyxl.load_workbook('ibge_2024_quinquenal.xlsx',read_only=True,data_only=True).active
for row in s.iter_rows(min_row=6,values_only=True):
 if row[0]=='GRUPO ETÁRIO': col=row.index(Y);continue
 if row[1]=='Ambos' and row[3]=='BR': pop[int(row[0].strip()[:2])]=int(row[col])
def age(x):
 if 2020<=Y<=2023 and 1<=len(x)<3 and x.isdigit() and int(x)<=59:x=x.zfill(3)
 if len(x)!=3 or not x.isdigit():return None
 u,n=int(x[0]),int(x[1:])
 if u in (0,1,2,3) and n<={0:59,1:23,2:29,3:11}[u]:return 0
 if u==4:return n
 if u==5:return 100+n
 return None
def dg(a):return -1 if a is None else min(100,a//5*5)
def date(x):
 if 2020<=Y<=2023 and len(x)==7 and x.isdigit():x=x.zfill(8)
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
with zipfile.ZipFile(f'SIM_{Y}.zip') as z, z.open(z.namelist()[0]) as f:
 header=f.readline().decode('latin1'); h=[k.upper() for k in next(csv.reader([header],delimiter=';'))]; ix={k:h.index(k.upper()) for k in ['contador','TIPOBITO','DTOBITO','DTNASC','IDADE','CAUSABAS','SEXO','CODMUNRES']}; t=0
 for line in f:
  row=next(csv.reader([line.decode('latin1')],delimiter=';'));t+=1
  if len(row)!=len(h): totals['ragged_row']+=1;continue
  totals['records']+=1
  if row[ix['TIPOBITO']]!='2':totals['not_nonfetal']+=1;continue
  if row[ix['DTOBITO']][-4:]!=str(Y):totals['not_year']+=1;continue
  if row[ix['CODMUNRES']][:2] not in UF:totals['outside_or_unknown']+=1;continue
  totals['eligible']+=1
  record_id=row[ix['contador']]; totals['counter_duplicates']+=record_id in ids;ids.add(record_id)
  raw_without_counter=line.split(b';',1)[1] if ix['contador']==0 else line.rsplit(b';',1)[0] if ix['contador']==len(h)-1 else repr(row[:ix['contador']]+row[ix['contador']+1:]).encode('utf-8')
  hh=hashlib.blake2b(raw_without_counter,digest_size=16).digest()
  totals['identical_except_counter']+=hh in digestset;digestset.add(hh)
  raw_age=row[ix['IDADE']]; raw_death=row[ix['DTOBITO']]; raw_birth=row[ix['DTNASC']]
  if 2020<=Y<=2023:
   totals['age_zeropad']+=1<=len(raw_age)<3 and raw_age.isdigit() and int(raw_age)<=59
   totals['death_date_zeropad']+=len(raw_death)==7 and raw_death.isdigit()
   totals['birth_date_zeropad']+=len(raw_birth)==7 and raw_birth.isdigit()
  a=age(raw_age);g=dg(a); code=row[ix['CAUSABAS']].strip().upper().replace('.','')
  if not code:
   totals['empty_cause']+=1;c='SEM'
  elif not re.fullmatch('[A-Z][0-9]{2}[0-9]?',code):
   invalid[code]+=1;c='INV'
  else:
   c=code[:3]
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
out={'groups':groups,'alt':alt,'recovered':rec,'sex':sex,'quality':q,'totals':totals,'invalid':invalid,'unmatched':unmatched,'subflags':subflags,'causes':causes,'cats':cats,'pop':pop,'residence':residence,'sha256':{p.name:hashlib.file_digest(open(p,'rb'),'sha256').hexdigest() for p in [Path(f'SIM_{Y}.zip'),Path('CID10CSV.zip'),Path('ibge_2024_quinquenal.xlsx')]}}
json.dump(out,open(f'sim_audit_{Y}.json','w'),ensure_ascii=False)
