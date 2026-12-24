"""تسعة تغييرات تصل من فريق المصدر. لكل منها: هل كشفته مقارنة الهيكل؟ هل كشفته مقارنة المحتوى؟ هل فشل التحميل؟ وما الذي تغيّر فعلًا في التقارير؟"""
import os,sys,pathlib,psycopg2,psycopg2.extras
H=pathlib.Path(__file__).parent; sys.path.insert(0,str(H/"pipeline"))
import run; from truth import picture
c=psycopg2.connect(os.environ["DATABASE_URL"]); cur=c.cursor()
def q(s,a=None): cur.execute(s,a); return cur.fetchall()
SHAPE="""SELECT n.nspname||'.'||r.relname, a.attnum, a.attname, format_type(a.atttypid,a.atttypmod) FROM pg_attribute a JOIN pg_class r ON r.oid=a.attrelid JOIN pg_namespace n ON n.oid=r.relnamespace
WHERE n.nspname IN ('erp','hr','portal') AND r.relkind='r' AND a.attnum>0 AND NOT a.attisdropped"""
def shape(): return {(t,n):(name,ty) for t,n,name,ty in q(SHAPE)}
def shape_diff(a,b):
    out=[]
    for k in sorted(a.keys()|b.keys()):
        if k not in b: out.append(f"حذف {a[k][0]}")
        elif k not in a: out.append(f"إضافة {b[k][0]}")
        else:
            if a[k][0]!=b[k][0]: out.append(f"تغيير اسم {a[k][0]} إلى {b[k][0]}")
            if a[k][1]!=b[k][1]: out.append(f"تغيير نوع {b[k][0]} من {a[k][1]} إلى {b[k][1]}")
    return out
def content():
    """بصمة لكل عمود: نسبة الفارغ، ومجموعة القيم إن كانت 20 فأقل، والوسيط إن كان رقمًا."""
    out={}
    for (t,_),(col,ty) in shape().items():
        cur.execute(f"SELECT count(DISTINCT {col}), avg(({col} IS NULL)::int) FROM {t}"); n,empty=cur.fetchone(); out[t,col,"الفارغ"]=float(empty)
        cur.execute(f"SELECT string_agg(DISTINCT {col}::text,'|' ORDER BY {col}::text) FROM {t}")
        out[t,col,"القيم"]=cur.fetchone()[0] if n<=20 else "أكثر من 20"
        if ty.startswith(("numeric","int")):
            cur.execute(f"SELECT percentile_cont(.5) WITHIN GROUP (ORDER BY {col}) FROM {t}"); out[t,col,"الوسيط"]=float(cur.fetchone()[0])
    return out
def content_diff(a,b):
    out=[]
    for k in a.keys()&b.keys():
        if k[2]=="القيم" and a[k]!=b[k]:
            new=set((b[k] or "").split("|"))-set((a[k] or "").split("|"))
            if new and len(new)<=3: out.append(f"{k[1]}: قيمة جديدة {'، '.join(sorted(new))}")
            elif new: out.append(f"{k[1]}: تغيّرت القيم")
        if k[2]=="الفارغ" and abs(b[k]-a[k])>.05: out.append(f"{k[1]}: نسبة الفارغ تغيّرت")
        if k[2]=="الوسيط" and a[k] and abs(b[k]/a[k]-1)>.05: out.append(f"{k[1]}: الوسيط تغيّر {100*(b[k]/a[k]-1):+.1f}%")
    return sorted(out)
# الشهر الجديد عيّنة من فواتير سابقة بتواريخ متأخرة 30 يومًا، ومعها دفعاتها بالمبلغ الشامل
NEW="""CREATE TEMP TABLE n ON COMMIT DROP AS SELECT * FROM erp.inv ORDER BY md5(inv_no) LIMIT 200;
INSERT INTO erp.pay SELECT 'N'||p.pay_no,'N'||p.inv_no,p.pay_dt+30,p.amt,p.mth_cd FROM erp.pay p JOIN n USING(inv_no);
INSERT INTO erp.inv SELECT 'N'||inv_no,po_no,%s,vat_rt,inv_dt+30,due_dt+30,st_cd FROM n"""
CH=[("إعادة تسمية due_dt إلى due_date","erp.inv.due_dt","ALTER TABLE erp.inv RENAME COLUMN due_dt TO due_date"),
("حذف upd_dt من الموردين","erp.vendor.upd_dt","ALTER TABLE erp.vendor DROP COLUMN upd_dt"),
("إضافة project_no إلى أوامر الشراء","","ALTER TABLE erp.po ADD COLUMN project_no varchar(12)"),
("توسيع sector إلى 60 حرفًا","hr.dept.sector","ALTER TABLE hr.dept ALTER COLUMN sector TYPE varchar(60)"),
("مبلغ الفاتورة صار قبل الضريبة","erp.inv.amt","UPDATE erp.inv SET amt=round(amt/(1+vat_rt),2)"),
("حالة جديدة H لفواتير موقوفة","erp.inv.st_cd","UPDATE erp.inv SET st_cd='H' WHERE st_cd='A' AND abs(hashtext(inv_no))%5<2"),
("درجة المورد صارت من 100","portal.survey.score","UPDATE portal.survey SET score=score*20"),
("شهر عادي: 200 فاتورة جديدة","",NEW%"amt"),
("200 فاتورة جديدة مبلغها قبل الضريبة","",NEW%"round(amt/(1+vat_rt),2)")]
# قاعدة بين جدولين: ما دُفع على الفاتورة يساوي مبلغها
MATCH="SELECT count(*) FROM (SELECT inv_no, sum(amt) AS paid FROM erp.pay GROUP BY 1) p JOIN erp.inv i USING(inv_no) WHERE p.paid<>i.amt"
KEY="""SELECT (SELECT round(sum(net_spend)) FROM mart.m_month_spend),(SELECT count(*) FROM mart.v_top_vendor),(SELECT round(sum(open_amount)) FROM mart.v_open_payable)"""
s0,c0,p0=shape(),content(),picture(cur); k0=q(KEY)[0]; rows=[]
for no,(name,col,sql) in enumerate(CH,1):
    cur.execute("SAVEPOINT x"); cur.execute(sql); sd,cd,bad=shape_diff(s0,shape()),content_diff(c0,content()),q(MATCH)[0][0]
    pred=None if not col else q("SELECT count(*) FROM cat.guess WHERE method LIKE 'هـ%%' AND from_schema||'.'||from_table||'.'||from_col=%s",(col,))[0][0]
    try: run.load(cur); p=picture(cur); hit=[k for k in p if p[k]!=p0[k]]; k=q(KEY)[0]; st="نجح"
    except psycopg2.Error as e: hit=None; k=(None,)*3; st="فشل: "+str(e).splitlines()[0]
    out=None
    if hit is not None and col: out=sum(1 for x in hit if not q("SELECT 1 FROM cat.guess WHERE method LIKE 'هـ%%' AND from_schema||'.'||from_table||'.'||from_col=%s AND (to_schema,to_table,to_col)=(%s,%s,%s)",(col,*x)))
    rows.append((no,name,"، ".join(sd) or None,"، ".join(cd) or None,bad,st,pred,None if hit is None else len(hit),out,*k)); cur.execute("ROLLBACK TO x")
# الترتيب: مجموعة الأرقام لا تتغير، والمراكز تتغير
cur.execute("SAVEPOINT x"); before=dict(q("SELECT vendor_name,position FROM mart.v_top_vendor")); cur.execute("UPDATE erp.inv SET amt=amt*1.1 WHERE abs(hashtext(inv_no))%5=0"); run.load(cur); after=dict(q("SELECT vendor_name,position FROM mart.v_top_vendor")); moved=sum(before[k]!=after.get(k) for k in before)
c.rollback()
cur.execute("""DROP TABLE IF EXISTS cat.change; CREATE TABLE cat.change(no int, change text, shape_diff text, content_diff text, unmatched int, load_result text, predicted int, changed int, unpredicted int, net_spend numeric, top_vendors int, open_amount numeric);
DROP TABLE IF EXISTS cat.moved; CREATE TABLE cat.moved(vendors int, moved int)""")
psycopg2.extras.execute_values(cur,"INSERT INTO cat.change VALUES %s",[(0,"قبل أي تغيير",None,None,q(MATCH)[0][0],"نجح",None,None,None,*k0)]+rows); cur.execute("INSERT INTO cat.moved VALUES (%s,%s)",(len(before),moved)); c.commit()
