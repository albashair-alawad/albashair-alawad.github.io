#!/usr/bin/env python3
"""Daily supplier-registration feed for the monitoring step, with two planted faults.
Everything here is generated: CR numbers start 9900 or are obvious fillers, phones start 0110.
Fault A (special cause): on 2026-09-06 the counter form v3.2 made the CR number mandatory.
Fault B (common cause): file uploads always drop the leading zero of postal codes, from day one.
The fix (form v3.3, 2026-10-25) is ASSUMED by this generator to work; it proves nothing about a real form."""
import csv, random, datetime as dt, pathlib
R = random.Random(20261225)
OUT = pathlib.Path(__file__).parent / "data"; OUT.mkdir(exist_ok=True)
START, END = dt.date(2026,5,31), dt.date(2026,11,26)          # 26 weeks, Sunday to Thursday
V32, V33 = dt.date(2026,9,6), dt.date(2026,10,25)
BRANCH = {"الرياض":(24,.25,"1"),"جدة":(18,.75,"2"),"الدمام":(10,.30,"3"),"جازان":(8,.35,"0")}   # requests a day, share at the counter, first postal digit
NO_CR = .20            # applicants who really have no CR number to give
FILL = ["0000000000"]*6 + ["1111111111"]*3 + ["1234567890"]
rows=[]; truth=[]; n=0; day=START
while day<=END:
    if day.weekday() in (6,0,1,2,3):                          # Sunday .. Thursday
        for br,(per_day,counter,digit) in BRANCH.items():
            for _ in range(max(1,round(R.gauss(per_day,per_day**.5)))):
                n+=1
                ch = "counter" if R.random()<counter else ("file" if R.random()<.30 else "web")
                form = {"counter":"3.1" if day<V32 else "3.2" if day<V33 else "3.3","web":"2.7","file":"T1"}[ch]
                has = R.random()>=NO_CR
                cr, reason = (f"9900{R.randrange(10**6):06d}" if has else ""), ""
                if ch=="counter":
                    if form=="3.1" and not has and R.random()<.12: cr=R.choice(FILL)   # a few did it before too
                    if form=="3.2" and not has: cr=R.choice(FILL)
                    if form=="3.3" and not has:
                        if R.random()<.95: reason=R.choice(["جهة غير ملزمة","وثيقة عمل حر","تحت التأسيس"])
                        else: cr=R.choice(FILL)
                elif not has and R.random()<.02: cr=R.choice(FILL)
                if cr and R.random()<.01: cr=cr[:-1]          # typing slip, all channels, all period
                pc=digit+f"{R.randrange(1000,9999)}"
                truth.append([f"RQ{n:05d}",int(has),pc])
                if ch=="file": pc=str(int(pc))
                ph="" if R.random()<.04 else f"0110{R.randrange(10**6):06d}"
                rows.append([f"RQ{n:05d}",day.isoformat(),br,ch,form,f"E{R.randrange(1,5)}" if ch!="counter" else f"{ {'الرياض':'R','جدة':'J','الدمام':'D','جازان':'Z'}[br] }{R.randrange(1,7)}",cr,reason,pc,ph])
    day+=dt.timedelta(days=1)
with open(OUT/"registrations.csv","w",newline="",encoding="utf-8") as o:
    c=csv.writer(o,lineterminator="\n"); c.writerow("request_id,created_on,branch,channel,form_version,entered_by,cr_no,no_cr_reason,postal_code,phone".split(",")); c.writerows(rows)
with open(OUT/"truth_registrations.csv","w",newline="",encoding="utf-8") as o:
    c=csv.writer(o,lineterminator="\n"); c.writerow(["request_id","has_cr","postal_code"]); c.writerows(truth)
print(len(rows),"requests")
