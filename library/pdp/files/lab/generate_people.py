"""بيانات أشخاص مولّدة بالكامل. لا سجل هنا يخص شخصًا حقيقيًا.
رقم الهوية يبدأ بـ9 (الأرقام الفعلية تبدأ بـ1 أو 2)، وكل هاتف بـ000، والبريد على example.com، والآيبان برقم تحقق 00.
أسماء العائلات مأخوذة من مصطلحات الفلك، والمدن والأحياء رموز.

ما زُرع عمدًا:
1. ملف قديم أسماء أعمدته f1 إلى f8، وفيه هوية واسم وهاتف سقط صفره.
2. ملاحظات تذاكر فيها أرقام هوية وهواتف وبريد، بعضها بأرقام عربية مشرقية أو بفواصل، ومعها أرقام مرجعية من عشر خانات.
   وبعض الهويات سقطت منها خانة، وبعضها كُتب بلا كلمة تدل عليه.
3. رقم زيارة من عشر خانات يشبه رقم الهوية.
4. مجموعة الخدمة الصحية مرتبطة بالعمر، كما يحدث في الواقع.
"""
import csv, random, datetime as dt, pathlib
R=random.Random(20261224); D=pathlib.Path(__file__).parent/"data"; D.mkdir(exist_ok=True)
def luhn_check(body):
    s=0
    for i,c in enumerate(body):
        x=int(c)*(2 if i%2==0 else 1); s+=x-9 if x>9 else x
    return str((10-s%10)%10)
def nid(seen):
    while True:
        b="9"+"".join(R.choice("0123456789") for _ in range(8)); v=b+luhn_check(b)
        if v not in seen: seen.add(v); return v
MALE="محمد أحمد عبدالله سعد خالد فهد ناصر إبراهيم يوسف علي عمر حسن طارق ماجد سلمان بدر زياد هشام وليد راشد".split()
FEM="نورة سارة فاطمة عائشة مريم هند ليلى أمل ريم منى سلمى هدى لمى دانة خديجة زينب عبير سمية جواهر رنا".split()
FAM="الشفقي السديمي المجري المداري النيزكي المحوري الحضيضي الأفقي الطيفي الكوكبي السمتي النظيري الإكليلي الأوجي المذنبي الكسوفي الضوئي المحاقي الزحلي الذيلي".split()
CITY={"مدينة ألف":18,"مدينة باء":13,"مدينة جيم":9}
DIST=[(c,f"{c.split()[1]}-{i:02d}") for c,n in CITY.items() for i in range(1,n+1)]
W=[R.uniform(.5,2) for _ in DIST]
seen=set(); pop=[]
def birth():
    a=min(94,max(1,int(R.triangular(1,95,30)))); return dt.date(2026,12,1)-dt.timedelta(days=int(a*365.25)+R.randrange(365))
for i in range(40000):
    g=R.choice("مف"); f=R.choice(MALE if g=="م" else FEM); c,d=R.choices(DIST,W)[0]
    pop.append(dict(person=i+1,nid=nid(seen),name=f"{f} {R.choice(MALE)} {R.choice(FAM)}",gender="ذكر" if g=="م" else "أنثى",birth_date=birth(),city=c,district=d))
def age(p): return (dt.date(2026,12,1)-p["birth_date"]).days//365
def phone(): return "000"+"".join(R.choice("0123456789") for _ in range(7))
GROUPS=["متابعة السكري","ضغط الدم","الصحة النفسية","العظام والمفاصل","الأسنان","العيون","التطعيم","صحة الأم"]
def group(p):
    a=age(p); w=[1,1,2,2,5,3,2,0]
    if a<13: w=[.3,.1,.5,.7,4,2,12,0]
    elif a>=65: w=[10,9,.6,3,.7,1.5,.4,0]
    elif a>=45: w=[6,6,2,4,3,3,.5,0]
    if p["gender"]=="أنثى" and 20<=a<45: w[7]=6
    return R.choices(GROUPS,w)[0]
def out(n,rows,cols=None):
    cols=cols or list(rows[0])
    with open(D/n,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,cols,extrasaction="ignore",lineterminator="\n"); w.writeheader(); w.writerows(rows)
ben=[]
for i,p in enumerate(R.sample(pop,6000)):
    ph=phone()
    ben.append(dict(ben_id=f"B{100000+i}",nid=p["nid"],full_name=p["name"],gender=p["gender"],birth_date=p["birth_date"],mobile=ph,email=f"b{100000+i}@example.com" if R.random()<.7 else "",
      city=p["city"],district=p["district"],edu_level=R.choice(["ابتدائي","متوسط","ثانوي","جامعي","دراسات عليا"]) if age(p)>18 else "",iban="SA00"+"".join(R.choice("0123456789") for _ in range(20)),
      reg_date=dt.date(2025,1,1)+dt.timedelta(days=R.randrange(690)),_p=p,_g=group(p)))
out("beneficiary.csv",ben,"ben_id nid full_name gender birth_date mobile email city district edu_level iban reg_date".split())
out("truth_person.csv",[dict(ben_id=b["ben_id"],person=b["_p"]["person"]) for b in ben])
staff=[dict(staff_no=f"E{1000+i}",staff_name=f"{R.choice(MALE+FEM)} {R.choice(MALE)} {R.choice(FAM)}",work_email=f"e{1000+i}@example.com",ext=str(R.randrange(200,999)),dept=R.choice(["الاستقبال","التمريض","العيادات","الدعم"])) for i in range(60)]
out("staff.csv",staff)
fac=[dict(facility_id=f"F{i+1:02d}",facility_name=f"مركز {d}",district=d,switchboard="0009"+f"{R.randrange(10**6):06d}",info_mail=f"info{i+1:02d}@example.com") for i,(c,d) in enumerate(DIST[::2])]
out("facility.csv",fac)
svc=[dict(service_code=f"S{i+1:02d}",service_name=n,price=R.choice([80,120,150,200,250])) for i,n in enumerate(GROUPS)]
out("service.csv",svc); code={s["service_name"]:s["service_code"] for s in svc}
vis=[]; n=2610000000+R.randrange(10**6)
for b in ben:
    for _ in range(1+min(6,int(R.expovariate(.75)))):
        g=b["_g"] if R.random()<.8 else group(b["_p"]); n+=R.randrange(1,60)
        vis.append(dict(visit_no=str(n),ben_id=b["ben_id"],visit_date=dt.date(2026,1,1)+dt.timedelta(days=R.randrange(334)),service_code=code[g],facility_id=R.choice(fac)["facility_id"],staff_no=R.choice(staff)["staff_no"],fee=R.choice([0,0,80,120,150])))
R.shuffle(vis); out("visit.csv",vis)
old=[dict(f1=b["nid"],f2=b["full_name"],f3=b["birth_date"].strftime("%Y%m%d"),f4=R.randrange(50,900),f5=b["mobile"][1:],f6=str(R.randrange(3*10**9,4*10**9)),f7=b["city"],f8=R.choice("YN")) for b in R.sample(ben,2000)]
out("legacy_export.csv",old)
EAST=str.maketrans("0123456789","٠١٢٣٤٥٦٧٨٩"); tk=[]; men=[]
OPEN=["طلب تعديل موعد.","لم تصل رسالة التأكيد.","استفسار عن نتيجة الفحص.","شكوى من طول الانتظار.","طلب نقل الملف إلى مركز آخر.","تحديث بيانات التواصل."]
for i in range(3000):
    b=R.choice(ben); t=f"T{50000+i}"; parts=[R.choice(OPEN)]
    def say(kind,raw,tpl):
        shown=raw
        if kind=="nid" and R.random()<.06: k=R.randrange(1,9); shown=raw[:k]+raw[k+1:]
        elif kind=="phone" and R.random()<.08: shown=raw[1:]
        elif kind=="phone" and R.random()<.3: shown=R.choice([f"{raw[:3]} {raw[3:6]} {raw[6:]}",f"{raw[:3]}-{raw[3:]}"])
        if kind!="email" and R.random()<.3: shown=shown.translate(EAST)
        parts.append(tpl.format(shown)); men.append(dict(ticket_no=t,kind=kind,value=raw,shown=shown))
    if R.random()<.18: say("phone",b["mobile"] if R.random()<.7 else phone(),R.choice(["رقمه الجديد {}.","يرجى الاتصال على {}.","التواصل عبر {} مساءً."]))
    if R.random()<.10: say("nid",b["nid"],R.choice(["الهوية {}.","رقم الهوية {} حسب إفادته.","أرسل صورة بطاقته ورقمها {}.","بيانات المستفيد {} غير محدثة.","الملف باسم {} لا يفتح."]))
    if R.random()<.06: say("email",b["email"] or f"x{i}@example.com",R.choice(["البريد {}.","أرسلوا النتيجة إلى {}."]))
    if R.random()<.08: say("name",b["full_name"],R.choice(["المتصل {}.","ولي الأمر {} يتابع الطلب."]))
    if R.random()<.30: say("reference",("0"+str(R.randrange(10**8,10**9))) if R.random()<.04 else str(R.randrange(3*10**9,10**10-1)),R.choice(["مرجع الطلب {}.","رقم المعاملة {}.","يتبع البلاغ {}."]*4+["طلب تجديد الهوية {} لم يكتمل."]))
    tail=parts[1:]; R.shuffle(tail)
    tk.append(dict(ticket_no=t,ben_id=b["ben_id"],opened_at=dt.date(2026,6,1)+dt.timedelta(days=R.randrange(180)),channel=R.choice(["هاتف","بوابة","بريد"]),notes=" ".join(parts[:1]+tail)))
out("ticket.csv",tk); out("truth_mention.csv",men)
out("public_list.csv",[dict(member_no=f"M{i+1:04d}",member_name=p["name"],gender=p["gender"],birth_date=p["birth_date"],city=p["city"],district=p["district"],person=p["person"]) for i,p in enumerate(R.sample(pop,2000))])
print(len(pop),len(ben),len(vis),len(tk),len(men),len(old),len(staff),len(fac))
