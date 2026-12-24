"""خط النسب على مستوى العمود من نص SQL: قيمة (value) لما حُسب منه العمود، وأثر (effect) لما ظهر في شرط أو ربط أو تجميع أو ترتيب."""
import os,re,pathlib,psycopg2,psycopg2.extras,sqlglot
from sqlglot import exp
from sqlglot.optimizer.qualify import qualify
P=pathlib.Path(__file__).parent/"pipeline"
c=psycopg2.connect(os.environ["DATABASE_URL"]); cur=c.cursor()
cur.execute("""SELECT n.nspname, r.relname, a.attname, format_type(a.atttypid,a.atttypmod) FROM pg_attribute a JOIN pg_class r ON r.oid=a.attrelid JOIN pg_namespace n ON n.oid=r.relnamespace
WHERE n.nspname IN ('erp','hr','portal','stg','core','mart') AND r.relkind IN ('r','p','f','v','m') AND NOT r.relispartition AND a.attnum>0 AND NOT a.attisdropped""")
schema={}
for s,t,col,ty in cur.fetchall(): schema.setdefault(s,{}).setdefault(t,{})[col]=ty
def statement(node):
    """يرجع (الهدف، أعمدته، الاستعلام) لكل أمر يكتب في جدول أو يعرّف عرضًا."""
    if isinstance(node,exp.Insert) and node.find(exp.Select): t=node.this; return t.this,[x.name for x in t.expressions],node.expression
    if isinstance(node,exp.Create) and isinstance(node.expression,exp.Select): return node.this,None,node.expression
    return None
edges={}; skipped=[]
for f in ("10_stage.sql","20_core.sql","25_payment.sql","40_mart.sql"):
    for node in sqlglot.parse((P/f).read_text(encoding="utf-8"),read="postgres",error_level=sqlglot.ErrorLevel.IGNORE):
        if not node: continue
        st=statement(node)
        if not st or node.find(exp.With,exp.SetOperation) or len(list(node.find_all(exp.Select)))>1:
            why="فيه أكثر من استعلام" if st else "إجراء، ونصه الداخلي لا يُقرأ" if node.args.get("kind")=="PROCEDURE" else "لا يكتب بيانات"
            skipped.append((f,node.key.upper(),why)); continue
        target,names,q=st; q=qualify(q,schema=schema,dialect="postgres",quote_identifiers=False)
        alias={t.alias_or_name:(t.db,t.name) for t in q.find_all(exp.Table)}; to=(target.db,target.name)
        src=lambda e:{alias[x.table]+(x.name,) for x in e.find_all(exp.Column) if x.table in alias}
        outs=[(names[i] if names else e.alias_or_name,e) for i,e in enumerate(q.expressions)]
        effect={}
        for key in ("where","group","having","order"):
            for s in src(q.args[key]) if q.args.get(key) else (): effect.setdefault(s,set()).add(key)
        for j in q.args.get("joins") or []:
            for s in src(j): effect.setdefault(s,set()).add("join")
        for name,e in outs:
            win=set().union(*[src(x) for w in e.find_all(exp.Window) for x in (w.args.get("order"),*(w.args.get("partition_by") or [])) if x])
            for s in src(e): edges[(*s,*to,name)]=("value",",".join(sorted(effect.get(s,()))),f)
            for s in (effect.keys()|win)-src(e): edges[(*s,*to,name)]=("effect",",".join(sorted(effect.get(s,{"window"}))),f)
cur.execute("CREATE TABLE IF NOT EXISTS cat.edge(from_schema text, from_table text, from_col text, to_schema text, to_table text, to_col text, kind text, clause text, evidence text); TRUNCATE cat.edge")
psycopg2.extras.execute_values(cur,"INSERT INTO cat.edge VALUES %s",sorted((*k,*v) for k,v in edges.items())); c.commit()
v=sum(x[0]=="value" for x in edges.values()); print(len(edges),"علاقة من نص SQL:",v,"قيمة و",len(edges)-v,"أثر"); print("أوامر لم تُقرأ:",len(skipped)); [print(" ",*x) for x in skipped]
