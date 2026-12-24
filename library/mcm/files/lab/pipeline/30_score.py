"""خطوة خارج قاعدة البيانات: متوسط تقييم المورد، لمن له ثلاثة تقييمات فأكثر."""
def run(cur):
    cur.execute("SELECT cr_no, score FROM portal.survey"); by={}
    for cr,s in cur.fetchall():
        if s is not None: by.setdefault(cr,[]).append(float(s))
    cur.execute("TRUNCATE core.vendor_score")
    rows=[(k,round(sum(v)/len(v),2),len(v)) for k,v in by.items() if k and len(v)>=3]
    if rows: cur.execute("INSERT INTO core.vendor_score VALUES "+",".join(cur.mogrify("(%s,%s,%s)",r).decode() for r in rows))
