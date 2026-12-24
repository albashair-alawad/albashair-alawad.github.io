"""يولّد بيانات ثلاثة أنظمة مصدرية وقاموسًا وسجل استخدام. كل شيء مولّد، ولا يصف جهة أو منشأة أو شخصًا حقيقيًا."""
import csv, random, datetime as d
R=random.Random(20261224); D=d.date
def w(n,h,rows):
    with open(f"data/{n}.csv","w",newline="",encoding="utf-8") as f: c=csv.writer(f); c.writerow(h); c.writerows(rows)
cities=["C1","C2","C3","C4"]; depts=[f"D{i:02d}" for i in range(1,13)]; sect=["الخدمات","العمليات","الدعم"]
V=[(f"V{i:04d}",f"مورد تجريبي {i:03d}",f"90{R.randrange(10**7,10**8)}",f"SA00{i:020d}",R.choice(cities),R.choices("AS",[94,6])[0],D(2026,1,1)+d.timedelta(R.randrange(330))) for i in range(1,301)]
w("vendor",["vendor_no","nm","cr_no","iban","city_cd","st_cd","upd_dt"],V)
w("dept",["dept_cd","dept_nm","sector","mgr_no","active_yn"],[(c,f"إدارة {i+1}",sect[i%3],f"E{100+i}","N" if i==11 else "Y") for i,c in enumerate(depts)])
po=[];inv=[];pay=[]
for i in range(1,2001):
    v=R.choice(V)[0]; amt=round(R.lognormvariate(10,.8),2); c=D(2026,1,1)+d.timedelta(R.randrange(300)); po.append((f"PO{i:05d}",v,R.choice(depts),amt,"SAR",c,R.choices("OC",[70,30])[0]))
    for _ in range(R.choice((1,1,1,2,3))):
        n=len(inv)+1; dt=c+d.timedelta(R.randrange(5,30)); due=dt+d.timedelta(30); st=R.choices("PAXD",[72,18,5,5])[0]
        gross=round(amt*R.uniform(.2,.6)*1.15,2); inv.append((f"INV{n:05d}",f"PO{i:05d}",gross,0.15,dt,due,st))
        if st=="P": pay.append((f"PM{len(pay)+1:05d}",f"INV{n:05d}",due+d.timedelta(int(R.gauss(4,14))),gross,R.choice(("T","T","T","K"))))
w("po",["po_no","vendor_no","dept_cd","amt","cur","crt_dt","st_cd"],po)
w("inv",["inv_no","po_no","amt","vat_rt","inv_dt","due_dt","st_cd"],inv)
w("pay",["pay_no","inv_no","pay_dt","amt","mth_cd"],pay)
w("survey",["survey_no","cr_no","score","sent_dt","note"],[(f"S{i:04d}",R.choice(V)[2],R.choices((1,2,3,4,5),(5,10,25,35,25))[0],D(2026,2,1)+d.timedelta(R.randrange(280)),R.choice(("","تأخر في التسليم","تعامل جيد","التغليف ناقص"))) for i in range(1,1101)])
# سجل استخدام الدليل: 60 مستخدمًا مسجلًا، وحساب آلي واحد يستعلم كل ساعة
log=[]; users=[f"U{i:02d}" for i in range(1,61)]; active=users[:22]; t0=d.datetime(2026,9,1,8)
for u in active:
    for _ in range(R.randrange(4,40)):
        t=t0+d.timedelta(days=R.randrange(90),hours=R.randrange(9),minutes=R.randrange(60)); log.append((u,"login",t))
        for k in range(R.randrange(0,5)): log.append((u,"search",t+d.timedelta(minutes=k+1)))
        if R.random()<.12: log.append((u,"annotate",t+d.timedelta(minutes=9)))
        if R.random()<.05: log.append((u,"rate",t+d.timedelta(minutes=10)))
for u in users[22:30]: log.append((u,"login",t0+d.timedelta(days=R.randrange(5),hours=2)))
for h in range(90*24): log+= [("svc_scan","login",t0+d.timedelta(hours=h)),("svc_scan","search",t0+d.timedelta(hours=h,minutes=1))]
w("account",["user_id","kind"],[(u,"شخص") for u in users]+[("svc_scan","آلي")])
w("usage",["user_id","action","at"],sorted(log,key=lambda x:(x[2],x[0])))
print(len(po),len(inv),len(pay),len(log))
