"""القاعدة نفسها في أداة Presidio: مكوّن تعرّف مخصص للهوية بخانة التحقق، ومكوّن البريد الجاهز، على الملاحظات بعد توحيد الأرقام."""
import csv, re
from presidio_analyzer import PatternRecognizer, Pattern
from presidio_analyzer.predefined_recognizers import EmailRecognizer
def luhn_ok(v):
    s=0
    for i,c in enumerate(v):
        x=int(c)*(2 if i%2==0 else 1); s+=x-9 if x>9 else x
    return s%10==0
class LabId(PatternRecognizer):
    def __init__(self): super().__init__(supported_entity="LAB_ID",patterns=[Pattern("ten",r"(?<![0-9])[1-9][0-9]{9}(?![0-9])",.4)],supported_language="ar")
    def validate_result(self,text): return luhn_ok(text)
norm=lambda t: re.sub(r"(?<=[0-9])[ -](?=[0-9])","",t.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩","0123456789")))
rows=list(csv.DictReader(open("data/ticket.csv",encoding="utf-8"))); ids=LabId(); mail=EmailRecognizer(supported_language="ar"); n=e=0
for r in rows:
    t=norm(r["notes"]); n+=len(ids.analyze(t,["LAB_ID"],None)); e+=len(mail.analyze(t,["EMAIL_ADDRESS"],None))
print(f"Presidio: أرقام اجتازت خانة التحقق {n}، وعناوين بريد {e}")
