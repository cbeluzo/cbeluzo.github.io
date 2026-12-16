import csv,zipfile,io,collections,datetime,json,hashlib,re
import argparse
parser=argparse.ArgumentParser(description="Auditoria anual do SINASC e mortalidade infantil")
parser.add_argument("ano", type=int, nargs="?", default=2025)
Y=parser.parse_args().ano
C=collections.Counter
uf={11,12,13,14,15,16,17,21,22,23,24,25,26,27,28,29,31,32,33,35,41,42,43,50,51,52,53}
def br(x):return len(x)>=2 and x[:2].isdigit() and int(x[:2]) in uf
def date(x):
 if 2020<=Y<=2023 and len(x)==7 and x.isdigit():x=x.zfill(8)
 try:return datetime.date(int(x[4:]),int(x[2:4]),int(x[:2]))
 except:return None
bn=C()
with zipfile.ZipFile(f'SINASC_{Y}.zip') as z,z.open(z.namelist()[0]) as f:
 src=io.TextIOWrapper(f,encoding='latin1',newline='')
 header=src.readline()
 # A edição de 2010–2013 usa vírgulas; reconhecer os campos pelo cabeçalho,
 # sem depender da posição, inclusive quando há uma coluna de índice.
 for delimiter in (';', ','):
  h=[k.strip().upper() for k in next(csv.reader([header],delimiter=delimiter))]
  if 'DTNASC' in h and 'CODMUNRES' in h:break
 else:raise ValueError('Cabeçalho SINASC não reconhecido')
 r=csv.reader(src,delimiter=delimiter);i=h.index('DTNASC');j=h.index('CODMUNRES')
 for row in r:
  bn['total']+=1
  if len(row)!=len(h):bn['ragged_row']+=1;continue
  if row[i][-4:]!=str(Y):bn['other_year']+=1;continue
  if not br(row[j]):bn['outside_or_unknown']+=1;continue
  bn['eligible']+=1
  if date(row[i]) is None:bn['invalid_date']+=1
print('Births',bn,flush=True)
gp=collections.defaultdict(C); sx=collections.defaultdict(C); qual=collections.defaultdict(C); aq=C()
with zipfile.ZipFile(f'SIM_{Y}.zip') as z,z.open(z.namelist()[0]) as f:
 r=csv.reader(io.TextIOWrapper(f,encoding='latin1'),delimiter=';');h=[k.upper() for k in next(r)];i={k:h.index(k) for k in ['TIPOBITO','DTOBITO','CODMUNRES','IDADE','DTNASC','CAUSABAS','SEXO']}
 for row in r:
  if row[i['TIPOBITO']]!='2' or row[i['DTOBITO']][-4:]!=str(Y) or not br(row[i['CODMUNRES']]):continue
  x=row[i['IDADE']]
  if 2020<=Y<=2023 and 1<=len(x)<3 and x.isdigit() and int(x)<=59:x=x.zfill(3)
  if len(x)!=3 or not x.isdigit() or (x[0] not in '0123' and x!='400'):continue
  if x[0] in '0123' and int(x[1:])>{'0':59,'1':23,'2':29,'3':11}[x[0]]:continue
  code=row[i['CAUSABAS']].strip().upper().replace('.','');c='SEM' if not code else code[:3] if re.fullmatch('[A-Z][0-9]{2}[0-9]?',code) else 'INV'; u=int(x[0]);n=int(x[1:]);d=None
  if u in (0,1):d=0
  elif u==2:d=n
  elif u==3 and n>=1:d=30
  else:
   dd=date(row[i['DTOBITO']]);b=date(row[i['DTNASC']]);d=(dd-b).days if dd and b and 0<=(dd-b).days<=364 else None
   aq['zero_month_age']+=1
   if d is None:aq['unassigned_subperiod']+=1
   else:aq['recovered_subperiod']+=1
  labels=['infantil']
  if d is not None:
   if d<7: labels+=['neonatal','precoce']
   elif d<28:labels+=['neonatal','tardia']
   else:labels+=['pos']
  else:labels+=['infantil_sem_subperiodo']
  for g in labels:
   gp[g][c]+=1;sx[g][row[i['SEXO']]]+=1
   if date(row[i['DTNASC']]) is None:qual[g]['invalid_or_missing_birthdate']+=1
print('Infant',[(k,sum(v.values()),v.most_common(3)) for k,v in gp.items()],aq,flush=True)
json.dump({'births':bn,'groups':gp,'sex':sx,'quality':qual,'subperiod_audit':aq,'sha256':hashlib.file_digest(open(f'SINASC_{Y}.zip','rb'),'sha256').hexdigest()},open(f'neonatal_audit_{Y}.json','w'),ensure_ascii=False)
