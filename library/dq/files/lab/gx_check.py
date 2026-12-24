#!/usr/bin/env python3
"""The same rules in Great Expectations 1.25, compared with the SQL engine count by count."""
import os, sys, pandas as pd, great_expectations as gx, psycopg2, warnings, logging
warnings.filterwarnings("ignore"); logging.disable(logging.CRITICAL); os.environ["TQDM_DISABLE"]="1"
db=psycopg2.connect(os.environ["DATABASE_URL"])
df=pd.read_csv(os.path.join(os.path.dirname(os.path.abspath(__file__)),"data","sources.csv"),dtype=str)
E=gx.expectations; ctx=gx.get_context(mode="ephemeral"); src=ctx.data_sources.add_pandas("lab")
FAKE=["0000000000","1111111111","1234567890"]
erp=df[df.src.isin(["CRM","FIN"])]; crm,fin,prt=(df[df.src==s] for s in ("CRM","FIN","PRT"))
CHECKS=[("R01",erp,E.ExpectColumnValuesToNotBeNull(column="cr_no",mostly=.90)),
 ("R02",df,E.ExpectColumnValuesToNotBeInSet(column="cr_no",value_set=FAKE)),
 ("R04",df,E.ExpectColumnValuesToMatchRegex(column="vat_no",regex=r"^3(?!00000000000003$)\d{13}3$",mostly=.98)),
 ("R05",df[df.src.isin(["FIN","PRT"])],E.ExpectColumnValuesToNotBeNull(column="iban",mostly=.95)),
 ("R06",df,E.ExpectColumnValuesToMatchRegex(column="postal_code",regex=r"^\d{5}$",mostly=.99)),
 ("R07",df,E.ExpectColumnValuesToNotBeNull(column="phone",mostly=.95)),
 ("R08",df[df.cr_no.str.match(r"^9900\d{6}$",na=False)],E.ExpectCompoundColumnsToBeUnique(column_list=["src","cr_no"],mostly=.99))]
cur=db.cursor(); print(f"{'rule':5}{'gx_checked':>11}{'gx_failed':>10}{'gx_success':>11}{'sql_checked':>12}{'sql_failed':>11}  same")
for i,(rid,frame,exp) in enumerate(CHECKS):
    b=src.add_dataframe_asset(f"a{i}").add_batch_definition_whole_dataframe("all").get_batch({"dataframe":frame.reset_index(drop=True)})
    r=b.validate(exp); q=r.result
    miss=q.get("missing_count",0) or 0; checked=q["element_count"]-(0 if "NotBeNull" in type(exp).__name__ else miss)
    cur.execute("SELECT checked, failed FROM dq.scorecard WHERE rule_id=%s AND run_at='2026-12-15 06:00+03'",(rid,)); c,f=cur.fetchone()
    print(f"{rid:5}{checked:>11}{q['unexpected_count']:>10}{str(r.success):>11}{c:>12}{f:>11}  {'yes' if (c,f)==(checked,q['unexpected_count']) else 'NO'}")
