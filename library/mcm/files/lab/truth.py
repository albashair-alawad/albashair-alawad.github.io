"""حقيقة مستقلة عن أي أداة: غيّر عمودًا واحدًا في المصدر، أعد تشغيل خط البيانات، وانظر أي عمود في طبقة التقارير تغيّر. كل تجربة داخل معاملة يُتراجع عنها."""
import os,sys,pathlib,psycopg2,psycopg2.extras
sys.path.insert(0,str(pathlib.Path(__file__).parent/"pipeline")); import run
def cols(cur,schemas):
    cur.execute("""SELECT n.nspname, r.relname, a.attname, t.typcategory FROM pg_attribute a JOIN pg_class r ON r.oid=a.attrelid JOIN pg_namespace n ON n.oid=r.relnamespace JOIN pg_type t ON t.oid=a.atttypid
    WHERE n.nspname=ANY(%s) AND r.relkind IN ('r','p','f','v','m') AND NOT r.relispartition AND a.attnum>0 AND NOT a.attisdropped ORDER BY 1,2,a.attnum""",(schemas,)); return cur.fetchall()
def picture(cur):
    out={}; MART=cols(cur,["mart"])
    for t in sorted({(s,t) for s,t,_,_ in MART}):
        names=[x[2] for x in MART if x[:2]==t]
        cur.execute("SELECT "+",".join(f"md5(coalesce(string_agg({n}::text,'|' ORDER BY {n}::text),''))" for n in names)+f" FROM {t[0]}.{t[1]}")
        out.update({(*t,n):h for n,h in zip(names,cur.fetchone())})
    return out
def ways(s,t,col,cat):
    some=f"abs(hashtext({t}::text))%5=0"
    if cat=="N": return [f"{col}={col}*1.1 WHERE {some}",f"{col}={col}*2"]
    if cat=="D": return [f"{col}={col}+400 WHERE {some}",f"{col}={col}-45"]
    return [f"{col}=(SELECT max({col}) FROM {s}.{t}) WHERE {some}",f"{col}=left({col},greatest(length({col})-1,0))||'Z'",f"{col}=NULL WHERE {some}"]
if __name__=="__main__":
    c=psycopg2.connect(os.environ["DATABASE_URL"]); cur=c.cursor()
    before=picture(cur); seen=set(); runs=0; trials=[]
    for s,t,col,cat in cols(cur,["erp","hr","portal"]):
        for w in ways(s,t,col,cat):
            cur.execute("SAVEPOINT x"); cur.execute(f"UPDATE {s}.{t} SET {w}"); run.load(cur); runs+=1
            hit={(s,t,col,*k) for k,h in picture(cur).items() if h!=before[k]}; seen|=hit; trials.append((runs,f"{s}.{t}.{col}",w,len(hit))); cur.execute("ROLLBACK TO x")
    c.rollback(); cur.execute("DROP TABLE IF EXISTS cat.truth; DROP TABLE IF EXISTS cat.trial; CREATE TABLE cat.trial(no int, field text, way text, changed int); CREATE TABLE cat.truth(from_schema text, from_table text, from_col text, to_schema text, to_table text, to_col text)")
    psycopg2.extras.execute_values(cur,"INSERT INTO cat.truth VALUES %s",sorted(seen)); psycopg2.extras.execute_values(cur,"INSERT INTO cat.trial VALUES %s",trials); c.commit(); print(runs,"تجربة،",len(seen),"علاقة ثبتت بالتغيير")
