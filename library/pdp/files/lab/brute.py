"""هل يخفي التجزئةُ رقمَ الهوية؟ نجرّب كل أرقام الهوية الممكنة في صيغة المعمل: 9 ثم ثماني خانات ثم خانة التحقق، أي 100 مليون رقم.
الأهداف: بصمات SHA-256 لستة آلاف مستفيد، من الملف release/hashed.csv، بلا أي مفتاح."""
import hashlib, multiprocessing as mp, sys, time, csv, os
TARGET=set(); SALT=b""
def init(t,s): global TARGET,SALT; TARGET,SALT=t,s
def ck(d,start):  # مجموع لون لجزء من الأرقام يبدأ من الخانة start
    s=0
    for i,c in enumerate(d,start):
        x=int(c)*(2 if i%2==0 else 1); s+=x-9 if x>9 else x
    return s
def block(hi):
    sha=hashlib.sha256; hits=[]; p="9%04d"%hi; base=ck(p,0); T=TARGET; pre=sha(SALT+p.encode())
    for tail,ts in TAILS:
        h=pre.copy(); h.update(tail+DIG[(base+ts)%10])
        if h.digest() in T: hits.append((h.hexdigest(),p+(tail+DIG[(base+ts)%10]).decode()))
    return hits
DIG=[b"0",b"9",b"8",b"7",b"6",b"5",b"4",b"3",b"2",b"1"]
TAILS=[(b"%04d"%i,ck("%04d"%i,5)) for i in range(10000)]
def attack(targets,salt=b""):
    t=time.time(); found={}
    with mp.Pool(initializer=init,initargs=({bytes.fromhex(x) for x in targets},salt)) as p:
        for r in p.imap_unordered(block,range(10000),chunksize=50): found.update(r)
    return found,time.time()-t
if __name__=="__main__":
    rows=list(csv.DictReader(open(sys.argv[1],encoding="utf-8")))
    plain,keyed,salted=({r[c] for r in rows} for c in ("sha256","hmac","sha256_salted"))
    f,sec=attack(plain|keyed)      # التخمين نفسه يُقارن بالبصمات العادية وبصمات HMAC معًا
    g,sec2=attack(salted,b"pdp-lab-2026:")
    print("جُرّب 100000000 رقم في كل حالة")
    print(f"تجزئة بلا مفتاح: كُشف {len(plain&f.keys())} من {len(rows)}")
    print(f"تجزئة بملح ثابت عرفه المهاجم: كُشف {len(g)} من {len(rows)}")
    print(f"HMAC بمفتاح لا يعرفه المهاجم: كُشف {len(keyed&f.keys())} من {len(rows)}")
    print(f"الزمن: {sec:.0f} و{sec2:.0f} ثانية على {mp.cpu_count()} أنوية",file=sys.stderr)
