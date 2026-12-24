"""هل أخطأ قارئ النسب الذي كتبناه؟ نقارن علاقات القيمة في العروض بدالة lineage الجاهزة في sqlglot."""
import os,pathlib,psycopg2,sqlglot
from sqlglot import exp
from sqlglot.lineage import lineage
cur=psycopg2.connect(os.environ["DATABASE_URL"]).cursor()
cur.execute("SELECT schema,tbl,col,dtype FROM cat.scan WHERE scan_no=1"); schema={}
for s,t,c,d in cur.fetchall(): schema.setdefault(s,{}).setdefault(t,{})[c]=d
lib=set()
for n in sqlglot.parse((pathlib.Path(__file__).parent/"pipeline/40_mart.sql").read_text(encoding="utf-8"),read="postgres"):
    if not isinstance(n,exp.Create): continue
    for col in schema["mart"][n.this.name]:
        for leaf in lineage(col,n.expression.sql("postgres"),schema=schema,dialect="postgres").walk():
            if isinstance(leaf.expression,exp.Table): lib.add((leaf.expression.db,leaf.expression.name,leaf.name.split(".")[-1].strip('"'),n.this.name,col))
cur.execute("SELECT from_schema,from_table,from_col,to_table,to_col FROM cat.edge WHERE kind='value' AND evidence='40_mart.sql'"); ours=set(cur.fetchall())
print(f"علاقات القيمة في العروض: قارئنا {len(ours)}، ودالة sqlglot {len(lib)}، والمشترك {len(ours&lib)}"); print("عندنا وليست عندها:",sorted(ours-lib)); print("عندها وليست عندنا:",sorted(lib-ours))
