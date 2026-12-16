import csv,zipfile,io,collections,datetime,json,hashlib
C=collections.Counter
uf={11,12,13,14,15,16,17,21,22,23,24,25,26,27,28,29,31,32,33,35,41,42,43,50,51,52,53}
def br(x):return len(x)>=2 and x[:2].isdigit() and int(x[:2]) in uf
def date(x):
 try:return datetime.date(int(x[4:]),int(x[2:4]),int(x[:2]))
 except:return None
bn=C()
with zipfile.ZipFile('SINASC_2025.zip') as z,z.open(z.namelist()[0]) as f:
 r=csv.reader(io.TextIOWrapper(f,encoding='latin1'),delimiter=';');h=next(r);i=h.index('DTNASC');j=h.index('CODMUNRES')
 for row in r:
  bn['total']+=1
  if row[i][-4:]!='2025':bn['other_year']+=1;continue
  if not br(row[j]):bn['outside_or_unknown']+=1;continue
  bn['eligible']+=1
  if date(row[i]) is None:bn['invalid_date']+=1
print('Births',bn,flush=True)
gp=collections.defaultdict(C); sx=collections.defaultdict(C); qual=collections.defaultdict(C); aq=C()
with zipfile.ZipFile('SIM_2025.zip') as z,z.open(z.namelist()[0]) as f:
 r=csv.reader(io.TextIOWrapper(f,encoding='latin1'),delimiter=';');h=next(r);i={k:h.index(k) for k in ['TIPOBITO','DTOBITO','CODMUNRES','IDADE','DTNASC','CAUSABAS','SEXO']}
 for row in r:
  if row[i['TIPOBITO']]!='2' or row[i['DTOBITO']][-4:]!='2025' or not br(row[i['CODMUNRES']]):continue
  x=row[i['IDADE']]
  if x[0] not in '0123' and x!='400':continue
  c=row[i['CAUSABAS']][:3]; u=int(x[0]);n=int(x[1:]);d=None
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
json.dump({'births':bn,'groups':gp,'sex':sx,'quality':qual,'subperiod_audit':aq,'sha256':hashlib.file_digest(open('SINASC_2025.zip','rb'),'sha256').hexdigest()},open('neonatal_audit.json','w'),ensure_ascii=False)
