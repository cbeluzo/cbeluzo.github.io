"""Inspect only aggregate, whitelisted representations of SEXO from verified sources."""
from collections import Counter
from pathlib import Path
import argparse,csv,io,zipfile,json,unicodedata,re
import territorial_sinasc as sinasc
def classify(raw):
    # Report only predetermined SEXO representations; arbitrary input never logged.
    s=unicodedata.normalize('NFKD',raw.strip().casefold())
    s=''.join(c for c in s if not unicodedata.combining(c))
    safe={'':'empty','m':'letter_m','f':'letter_f','i':'letter_i','masc':'masc','fem':'fem','masculino':'masculino','feminino':'feminino','ignorado':'ignorado','indeterminado':'indeterminado','nao informado':'nao_informado','desconhecido':'desconhecido','male':'male','female':'female','unknown':'unknown'}
    if s in safe: return safe[s]+('_padded' if raw!=raw.strip() else '')
    if re.fullmatch(r'0*[0129](?:[.,]0+)?',s):
        m=re.fullmatch(r'(0*[0129])(?:[.,](0+))?',s)
        n=str(int(m.group(1)))
        return 'numeric_'+n+('_leading_zeros' if len(m.group(1))>1 else '')+('_decimal' if m.group(2) else '')+('_padded' if raw!=raw.strip() else '')
    return 'other_redacted'
def main():
    a=argparse.ArgumentParser();a.add_argument('--year',type=int,required=True);a.add_argument('--inputs',type=Path,required=True);a=a.parse_args()
    c=Counter()
    with zipfile.ZipFile(a.inputs/f'SINASC_{a.year}.zip') as z:
        n=next(n for n in z.namelist() if n.lower().endswith('.csv'))
        with z.open(n) as f,io.TextIOWrapper(f,encoding='latin1',newline='') as txt:
            d,h=sinasc.identify_header(txt.readline());i,j,k=(h.index(x) for x in ('DTNASC','CODMUNRES','SEXO'))
            for row in csv.reader(txt,delimiter=d):
                if len(row)==len(h) and row[i][-4:]==str(a.year) and row[j][:2] in sinasc.UF_SET:c[classify(row[k])]+=1
    print(json.dumps({'year':a.year,'eligible':sum(c.values()),'sex_representation':dict(c)},sort_keys=True))
if __name__=='__main__':main()
