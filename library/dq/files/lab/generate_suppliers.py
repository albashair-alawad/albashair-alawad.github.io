#!/usr/bin/env python3
"""Synthetic establishments in three systems, with planted, documented faults.
Nothing here is real: unified numbers start 7999, CR numbers 9900, VAT 3999,
IBANs carry check digits 00 (never valid), phones start 0110 (no such range).
Fixed seed: the same files come out on every run."""
import csv, random, datetime as dt, pathlib, sys
R = random.Random(20261224)
OUT = pathlib.Path(__file__).parent / "data"; OUT.mkdir(exist_ok=True)
N = 400
A = "رواسي مدار سديم وتد ركاز مرسى بيارق نسق دروب ضفاف ينابيع أصداء إشراق آفاق أوتاد غيمة سنابل مرافئ أشرعة قوافل معالم ربوة هضاب إيلاف أركان واحة نخيل بوصلة جسور منارة".split()
B = "الشرق الغرب الشمال الجنوب الوادي الساحل الواحة النخبة الريادة الصفوة الإتقان الأمانة الجزيرة القمة الأصالة البادية المدينة الحديثة العاصمة الرائدة".split()
ACT = ["للتجارة","للمقاولات","للصيانة والتشغيل","للخدمات اللوجستية","لتقنية المعلومات","للأغذية","للتوريدات الطبية","للأثاث المكتبي","للطباعة والتغليف","للنقليات","للأنظمة الأمنية","للاستشارات الهندسية"]
CITY = {"الرياض":("1",["العليا","الملز","الياسمين","النسيم"]),"جدة":("2",["الروضة","السلامة","الصفا"]),"الدمام":("3",["الشاطئ","الفيصلية","النور"]),
        "المدينة المنورة":("4",["العزيزية","قباء"]),"أبها":("6",["المنسك","الموظفين"]),"تبوك":("7",["المروج","الورود"]),"جازان":("8",["الشاطئ","الروضة"])}
D = lambda y,m,d: dt.date(y,m,d)
def rday(a,b): return a + dt.timedelta(days=R.randrange((b-a).days+1))
def addr():
    c = R.choices(list(CITY),weights=[40,22,14,8,6,5,5])[0]; p,ds = CITY[c]
    # Jazan-like code starting with 0 is planted on purpose for the leading-zero test
    code = ("0" if c=="جازان" else p) + f"{R.randrange(1000,9999)}"
    return c, R.choice(ds), code
def phone(): return "0110" + f"{R.randrange(0,1000000):06d}"
ents=[]; used=set(); i=0
while len(ents)<N:
    n=(R.choice(A),R.choice(B),R.choice(ACT))
    if n in used: continue
    used.add(n); i+=1
    legal=R.choices(["شركة","مؤسسة"],[70,30])[0]
    suf="المحدودة" if legal=="شركة" and R.random()<.6 else ""
    old,new=addr(),None
    moved=R.random()<.30; new=addr() if moved else old
    p_old=phone(); changed=R.random()<.35
    ents.append(dict(eid=i,legal=legal,core=f"{n[0]} {n[1]}",act=n[2],suf=suf,
        uni=f"7999{i*7+100000:06d}",cr=f"9900{i*13+200000:06d}",vat=f"3999{i*17+1000000:010d}3",
        iban=f"SA0099{i*19+10**9:018d}",a_old=old,a_new=new,moved=rday(D(2024,6,1),D(2026,3,31)) if moved else None,
        p_old=p_old,p_new=phone() if changed else p_old,pch=rday(D(2024,6,1),D(2026,3,31)) if changed else None))
    # sister company: same brand and address, same VAT group number, different establishment
    if R.random()<.05 and len(ents)<N:
        m=(n[0],n[1],R.choice([a for a in ACT if a!=n[2]]))
        if m in used: continue
        used.add(m); s=dict(ents[-1]); i+=1
        s.update(eid=i,act=m[2],uni=f"7999{i*7+100000:06d}",cr=f"9900{i*13+200000:06d}",iban=f"SA0099{i*19+10**9:018d}")
        ents.append(s)
def spell(s):
    for a,b,p in [("أ","ا",.5),("إ","ا",.5),("آ","ا",.5),("ة","ه",.3),("ى","ي",.4)]:
        if R.random()<p: s=s.replace(a,b)
    if R.random()<.06 and len(s)>8:
        k=R.randrange(1,len(s)-2)
        if s[k]!=" " and s[k+1]!=" ": s=s[:k]+s[k+1]+s[k]+s[k+2:]
    return s
def name(e,src):
    L,S=e["legal"],e["suf"]
    if src=="PRT": return " ".join(x for x in (L,e["core"],e["act"],S) if x)
    r=R.random()
    if src=="CRM": s=(f'{e["core"]} {e["act"]}' if r<.45 else f'{L} {e["core"]} {e["act"]}')
    else:
        s=f'{L} {e["core"]} {e["act"]}' + ((" "+R.choice(["المحدودة","ذ.م.م","ذ م م"])) if S and r<.7 else "")
    return spell(s)
def swap(x):
    k=R.randrange(5,len(x)-2); return x[:k]+x[k+1]+x[k]+x[k+2:]
rows=[]; truth=[]; seq={"CRM":0,"FIN":0,"PRT":0}
BATCH=D(2026,6,1)
def emit(e,src,dup=False):
    seq[src]+=1; key={"CRM":"C","FIN":"F","PRT":"P"}[src]+f"{seq[src]:04d}"
    conf=rday(D(2024,1,1),D(2026,11,30)) if src!="PRT" else rday(D(2025,1,1),D(2026,11,30))
    ad=e["a_new"] if (not e["moved"] or conf>=e["moved"]) else e["a_old"]
    ph=e["p_new"] if (not e["pch"] or conf>=e["pch"]) else e["p_old"]
    upd,by=conf,"user"
    if src=="CRM" and conf<BATCH and R.random()<.55: upd,by=BATCH,"batch"     # bulk job touched the row, nobody confirmed it
    uni=e["uni"]; cr=e["cr"]; vat=e["vat"]; iban=""
    if src=="CRM":
        uni=uni if R.random()<.35 else ""; cr=cr if R.random()<.70 else R.choice(["","0000000000","1111111111"]); vat=vat if R.random()<.30 else ""
        if vat and R.random()<.05: vat=vat[:14]
    if src=="FIN":
        uni=uni if R.random()<.55 else ""; cr=cr if R.random()<.80 else ""; vat=vat if R.random()<.90 else "300000000000003"
        iban=e["iban"]
        if R.random()<.04: iban=iban[:-4]+f"{R.randrange(10000):04d}"
        if cr and R.random()<.03: cr=swap(cr)
    if src=="PRT":
        iban=e["iban"] if R.random()<.9 else ""
    city,dist,pc=ad
    if src=="CRM" and R.random()<.25: pc=""
    if src=="CRM" and R.random()<.15: dist=""
    if src=="FIN" and R.random()<.30: ph=""
    rows.append([src,key,name(e,src),uni,cr,vat,iban,city,dist,pc,ph,conf.isoformat(),upd.isoformat(),by])
    truth.append([src,key,e["eid"]]); return key
fin_keys=[]
for e in ents:
    s=[x for x,p in (("CRM",.75),("FIN",.60),("PRT",.55)) if R.random()<p] or [R.choice(["CRM","FIN","PRT"])]
    for x in s:
        k=emit(e,x)
        if x=="FIN": fin_keys.append(k)
        if x!="PRT" and R.random()<.08:
            k=emit(e,x,True)
            if x=="FIN": fin_keys.append(k)
# rows that must be rejected before matching (no usable name)
for _ in range(4):
    seq["CRM"]+=1; k=f"C{seq['CRM']:04d}"
    rows.append(["CRM",k,R.choice(["","-","اختبار","test"]),"","","","","الرياض","","","","2025-02-01","2025-02-01","user"]); truth.append(["CRM",k,-seq["CRM"]])
R.shuffle(rows)
inv=[]
for n in range(1500):
    inv.append([f"INV{n+1:05d}",R.choice(fin_keys),f"{R.randrange(50000,9000000)/100:.2f}",rday(D(2026,7,1),D(2026,12,15)).isoformat()])
def w(f,h,r):
    with open(OUT/f,"w",newline="",encoding="utf-8") as o: c=csv.writer(o,lineterminator="\n"); c.writerow(h); c.writerows(r)
H="src,src_key,name_ar,unified_no,cr_no,vat_no,iban,city,district,postal_code,phone,confirmed_at,updated_at,updated_by".split(",")
w("sources.csv",H,rows); w("invoices.csv","invoice_id,fin_key,open_amount,due_date".split(","),inv)
w("truth_links.csv","src,src_key,entity_id".split(","),truth)
w("truth_entities.csv","entity_id,legal_name,unified_no,cr_no,vat_no,iban,city,district,postal_code,phone".split(","),
  [[e["eid"]," ".join(x for x in (e["legal"],e["core"],e["act"],e["suf"]) if x),e["uni"],e["cr"],e["vat"],e["iban"],*e["a_new"],e["p_new"]] for e in ents])
print(len(ents),"entities",len(rows),"records",seq,len(inv),"invoices")
