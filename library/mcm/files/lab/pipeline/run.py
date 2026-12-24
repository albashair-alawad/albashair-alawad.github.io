"""يشغّل خط البيانات كاملًا على اتصال مفتوح، فيمكن تجربته داخل معاملة ثم التراجع عنها."""
import os,sys,importlib.util,pathlib,psycopg2
H=pathlib.Path(__file__).parent; sql=lambda f:(H/f).read_text(encoding="utf-8")
sp=importlib.util.spec_from_file_location("score",H/"30_score.py"); score=importlib.util.module_from_spec(sp); sp.loader.exec_module(score)
STAGE,CORE=sql("10_stage.sql"),sql("20_core.sql")
def load(cur):
    cur.execute(STAGE); cur.execute(CORE); cur.execute("CALL core.load_payment('pay')"); score.run(cur); cur.execute("REFRESH MATERIALIZED VIEW mart.m_month_spend")
if __name__=="__main__":
    c=psycopg2.connect(os.environ["DATABASE_URL"]); cur=c.cursor()
    for f in ("00_tables.sql","25_payment.sql","40_mart.sql"): cur.execute(sql(f))
    load(cur); c.commit()
