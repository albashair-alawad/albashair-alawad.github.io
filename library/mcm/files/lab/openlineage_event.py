"""يكتب نسب تقرير الدفعات المتأخرة بمواصفة OpenLineage، ليقرأه أي دليل يدعمها."""
import os,json,psycopg2
from openlineage.client.generated.column_lineage_dataset import ColumnLineageDatasetFacet as Facet, Fields, InputField, Transformation
from openlineage.client.event_v2 import DatasetEvent, StaticDataset
from openlineage.client.serde import Serde
cur=psycopg2.connect(os.environ["DATABASE_URL"]).cursor(); NS="postgres://mcmlab"
cur.execute("SELECT to_col,from_schema||'.'||from_table,from_col,kind FROM cat.all_edge WHERE to_schema='mart' AND to_table='v_late_payment' ORDER BY 1,4 DESC,2,3"); f={}
for col,t,c,k in cur.fetchall(): f.setdefault(col,[]).append(InputField(namespace=NS,name=t,field=c,transformations=[Transformation(type="DIRECT" if k=="value" else "INDIRECT")]))
ev=DatasetEvent(eventTime="2026-12-24T09:00:00Z",producer="https://albashairalawad.com/library/mcm/",dataset=StaticDataset(namespace=NS,name="mart.v_late_payment",facets={"columnLineage":Facet(fields={k:Fields(inputFields=v) for k,v in f.items()})}))
print(json.dumps(json.loads(Serde.to_json(ev)),ensure_ascii=False,indent=1))
