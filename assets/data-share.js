/* synthetic demonstration data for the data sharing & open data dashboard */
window.SHR={
 "stages": [
  {
   "ar": "قيد التقييم",
   "en": "Under assessment"
  },
  {
   "ar": "بانتظار مسؤول الأعمال",
   "en": "Awaiting business owner"
  },
  {
   "ar": "بانتظار التوقيع",
   "en": "Awaiting signature"
  },
  {
   "ar": "بانتظار التسليم",
   "en": "Awaiting delivery"
  },
  {
   "ar": "مشاركة سارية",
   "en": "Active sharing"
  },
  {
   "ar": "بانتظار الإقفال",
   "en": "Awaiting closure"
  },
  {
   "ar": "مُقفلة",
   "en": "Closed"
  }
 ],
 "types": [
  {
   "ar": "وارد — جهة حكومية",
   "en": "Inbound — government"
  },
  {
   "ar": "وارد — جهة غير حكومية",
   "en": "Inbound — non-government"
  },
  {
   "ar": "صادر — طلبنا من جهة",
   "en": "Outbound — our request"
  },
  {
   "ar": "داخلي — إدارة في الجهة",
   "en": "Internal — business unit"
  }
 ],
 "cls": [
  {
   "ar": "عام",
   "en": "Public"
  },
  {
   "ar": "مقيد",
   "en": "Restricted"
  },
  {
   "ar": "سري",
   "en": "Confidential"
  },
  {
   "ar": "سري للغاية",
   "en": "Top secret"
  }
 ],
 "cond": [
  {
   "ar": "التصنيف «عام» مؤكد",
   "en": "Public classification confirmed"
  },
  {
   "ar": "خالية من البيانات الشخصية",
   "en": "Free of personal data"
  },
  {
   "ar": "موافقة مالك البيانات",
   "en": "Data owner approval"
  },
  {
   "ar": "فحص الجودة",
   "en": "Quality check"
  },
  {
   "ar": "البيانات الوصفية مكتملة",
   "en": "Metadata complete"
  },
  {
   "ar": "صيغة مقروءة آلياً",
   "en": "Machine-readable format"
  },
  {
   "ar": "الترخيص موضّح",
   "en": "Licence stated"
  }
 ],
 "requests": [
  {
   "id": "DS-001",
   "stage": 0,
   "type": 2,
   "cls": 0,
   "unit": "إدارة الخدمات",
   "data": "عدد المعاملات المنجزة شهرياً",
   "sla": 10,
   "used": 11,
   "onTime": false,
   "personal": "لا",
   "days": 35
  },
  {
   "id": "DS-002",
   "stage": 4,
   "type": 0,
   "cls": 1,
   "unit": "التحول الرقمي",
   "data": "بيانات مرجعية للعناوين",
   "sla": 10,
   "used": 10,
   "onTime": true,
   "personal": "لا",
   "days": 9
  },
  {
   "id": "DS-003",
   "stage": 1,
   "type": 3,
   "cls": 2,
   "unit": "إدارة الخدمات",
   "data": "مؤشرات الأداء الربعية",
   "sla": 5,
   "used": 5,
   "onTime": true,
   "personal": "نعم",
   "days": 22
  },
  {
   "id": "DS-004",
   "stage": 0,
   "type": 0,
   "cls": 3,
   "unit": "إدارة العمليات",
   "data": "بيانات مرجعية للعناوين",
   "sla": 10,
   "used": 8,
   "onTime": true,
   "personal": "نعم",
   "days": 33
  },
  {
   "id": "DS-005",
   "stage": 0,
   "type": 3,
   "cls": 2,
   "unit": "إدارة الخدمات",
   "data": "أعداد المستفيدين الشهرية",
   "sla": 5,
   "used": 4,
   "onTime": true,
   "personal": "لا",
   "days": 33
  },
  {
   "id": "DS-006",
   "stage": 5,
   "type": 2,
   "cls": 0,
   "unit": "الإدارة المالية",
   "data": "بيانات تفصيلية عن المستفيدين",
   "sla": 10,
   "used": 19,
   "onTime": false,
   "personal": "لا",
   "days": 51
  },
  {
   "id": "DS-007",
   "stage": 3,
   "type": 1,
   "cls": 2,
   "unit": "إدارة الخدمات",
   "data": "المؤشرات الإحصائية الربعية",
   "sla": 10,
   "used": 6,
   "onTime": true,
   "personal": "نعم",
   "days": 34
  },
  {
   "id": "DS-008",
   "stage": 2,
   "type": 3,
   "cls": 1,
   "unit": "التحول الرقمي",
   "data": "بيانات تفصيلية عن المستفيدين",
   "sla": 5,
   "used": 2,
   "onTime": true,
   "personal": "لا",
   "days": -27
  },
  {
   "id": "DS-009",
   "stage": 2,
   "type": 3,
   "cls": 2,
   "unit": "الإدارة المالية",
   "data": "أعداد المستفيدين حسب المنطقة",
   "sla": 5,
   "used": 4,
   "onTime": true,
   "personal": "نعم",
   "days": 12
  },
  {
   "id": "DS-010",
   "stage": 5,
   "type": 0,
   "cls": 0,
   "unit": "إدارة العمليات",
   "data": "إحصاءات منشورة للتقرير السنوي",
   "sla": 10,
   "used": 4,
   "onTime": true,
   "personal": "لا",
   "days": -2
  },
  {
   "id": "DS-011",
   "stage": 0,
   "type": 1,
   "cls": 1,
   "unit": "إدارة الخدمات",
   "data": "السجلات السارية حسب النوع",
   "sla": 10,
   "used": 3,
   "onTime": true,
   "personal": "لا",
   "days": -26
  },
  {
   "id": "DS-012",
   "stage": 0,
   "type": 0,
   "cls": 2,
   "unit": "إدارة التخطيط",
   "data": "السجلات السارية حسب النوع",
   "sla": 10,
   "used": 18,
   "onTime": false,
   "personal": "لا",
   "days": 22
  },
  {
   "id": "DS-013",
   "stage": 1,
   "type": 3,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "السجلات السارية حسب النوع",
   "sla": 5,
   "used": 4,
   "onTime": true,
   "personal": "لا",
   "days": 50
  },
  {
   "id": "DS-014",
   "stage": 0,
   "type": 3,
   "cls": 2,
   "unit": "إدارة العمليات",
   "data": "بيانات تفصيلية عن المستفيدين",
   "sla": 5,
   "used": 7,
   "onTime": false,
   "personal": "لا",
   "days": 10
  },
  {
   "id": "DS-015",
   "stage": 1,
   "type": 1,
   "cls": 2,
   "unit": "إدارة التخطيط",
   "data": "أعداد المستفيدين حسب المنطقة",
   "sla": 10,
   "used": 9,
   "onTime": true,
   "personal": "نعم",
   "days": -19
  },
  {
   "id": "DS-016",
   "stage": 6,
   "type": 0,
   "cls": 2,
   "unit": "إدارة العمليات",
   "data": "أعداد الطلبات حسب المدينة",
   "sla": 10,
   "used": 4,
   "onTime": true,
   "personal": "نعم",
   "days": -17
  },
  {
   "id": "DS-017",
   "stage": 6,
   "type": 3,
   "cls": 2,
   "unit": "إدارة الخدمات",
   "data": "عدد المعاملات المنجزة شهرياً",
   "sla": 5,
   "used": 3,
   "onTime": true,
   "personal": "نعم",
   "days": -29
  },
  {
   "id": "DS-018",
   "stage": 0,
   "type": 1,
   "cls": 1,
   "unit": "التحول الرقمي",
   "data": "أعداد المستفيدين الشهرية",
   "sla": 10,
   "used": 12,
   "onTime": false,
   "personal": "لا",
   "days": -27
  },
  {
   "id": "DS-019",
   "stage": 4,
   "type": 0,
   "cls": 0,
   "unit": "إدارة العمليات",
   "data": "إحصاءات الخدمات المقدمة",
   "sla": 10,
   "used": 17,
   "onTime": false,
   "personal": "لا",
   "days": -41
  },
  {
   "id": "DS-020",
   "stage": 0,
   "type": 0,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "بيانات مرجعية للعناوين",
   "sla": 10,
   "used": 10,
   "onTime": true,
   "personal": "لا",
   "days": -28
  },
  {
   "id": "DS-021",
   "stage": 0,
   "type": 0,
   "cls": 1,
   "unit": "إدارة العمليات",
   "data": "أعداد المستفيدين الشهرية",
   "sla": 10,
   "used": 7,
   "onTime": true,
   "personal": "لا",
   "days": 32
  },
  {
   "id": "DS-022",
   "stage": 0,
   "type": 0,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "مجموعات بيانات التراخيص",
   "sla": 10,
   "used": 4,
   "onTime": true,
   "personal": "لا",
   "days": -7
  },
  {
   "id": "DS-023",
   "stage": 6,
   "type": 3,
   "cls": 1,
   "unit": "إدارة التخطيط",
   "data": "إحصاءات الخدمات المقدمة",
   "sla": 5,
   "used": 3,
   "onTime": true,
   "personal": "لا",
   "days": -40
  },
  {
   "id": "DS-024",
   "stage": 6,
   "type": 1,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "أعداد الطلبات حسب المدينة",
   "sla": 10,
   "used": 6,
   "onTime": true,
   "personal": "لا",
   "days": 51
  },
  {
   "id": "DS-025",
   "stage": 4,
   "type": 1,
   "cls": 2,
   "unit": "التحول الرقمي",
   "data": "عدد المعاملات المنجزة شهرياً",
   "sla": 10,
   "used": 17,
   "onTime": false,
   "personal": "لا",
   "days": 37
  },
  {
   "id": "DS-026",
   "stage": 4,
   "type": 1,
   "cls": 2,
   "unit": "التحول الرقمي",
   "data": "مجموعات بيانات التراخيص",
   "sla": 10,
   "used": 4,
   "onTime": true,
   "personal": "لا",
   "days": -22
  },
  {
   "id": "DS-027",
   "stage": 5,
   "type": 0,
   "cls": 0,
   "unit": "إدارة الخدمات",
   "data": "بيانات تفصيلية عن المستفيدين",
   "sla": 10,
   "used": 19,
   "onTime": false,
   "personal": "لا",
   "days": -12
  },
  {
   "id": "DS-028",
   "stage": 1,
   "type": 0,
   "cls": 2,
   "unit": "إدارة الخدمات",
   "data": "أعداد الطلبات حسب المدينة",
   "sla": 10,
   "used": 18,
   "onTime": false,
   "personal": "نعم",
   "days": 18
  },
  {
   "id": "DS-029",
   "stage": 4,
   "type": 0,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "مؤشرات الأداء الربعية",
   "sla": 10,
   "used": 16,
   "onTime": false,
   "personal": "لا",
   "days": -27
  },
  {
   "id": "DS-030",
   "stage": 6,
   "type": 0,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "المؤشرات الإحصائية الربعية",
   "sla": 10,
   "used": 11,
   "onTime": false,
   "personal": "لا",
   "days": -2
  },
  {
   "id": "DS-031",
   "stage": 6,
   "type": 0,
   "cls": 2,
   "unit": "إدارة التخطيط",
   "data": "بيانات مرجعية للعناوين",
   "sla": 10,
   "used": 5,
   "onTime": true,
   "personal": "نعم",
   "days": 34
  },
  {
   "id": "DS-032",
   "stage": 2,
   "type": 2,
   "cls": 3,
   "unit": "إدارة العمليات",
   "data": "مؤشرات الأداء الربعية",
   "sla": 10,
   "used": 8,
   "onTime": true,
   "personal": "نعم",
   "days": -19
  },
  {
   "id": "DS-033",
   "stage": 6,
   "type": 2,
   "cls": 1,
   "unit": "إدارة العمليات",
   "data": "أعداد الطلبات حسب المدينة",
   "sla": 10,
   "used": 11,
   "onTime": false,
   "personal": "لا",
   "days": 22
  },
  {
   "id": "DS-034",
   "stage": 3,
   "type": 1,
   "cls": 3,
   "unit": "إدارة الخدمات",
   "data": "مجموعات بيانات التراخيص",
   "sla": 10,
   "used": 18,
   "onTime": false,
   "personal": "نعم",
   "days": -24
  },
  {
   "id": "DS-035",
   "stage": 0,
   "type": 1,
   "cls": 1,
   "unit": "إدارة الخدمات",
   "data": "مؤشرات الأداء الربعية",
   "sla": 10,
   "used": 21,
   "onTime": false,
   "personal": "لا",
   "days": 32
  },
  {
   "id": "DS-036",
   "stage": 6,
   "type": 1,
   "cls": 1,
   "unit": "الإدارة المالية",
   "data": "أعداد المستفيدين الشهرية",
   "sla": 10,
   "used": 8,
   "onTime": true,
   "personal": "لا",
   "days": 19
  },
  {
   "id": "DS-037",
   "stage": 4,
   "type": 3,
   "cls": 0,
   "unit": "الإدارة المالية",
   "data": "السجلات السارية حسب النوع",
   "sla": 5,
   "used": 8,
   "onTime": false,
   "personal": "لا",
   "days": -5
  },
  {
   "id": "DS-038",
   "stage": 0,
   "type": 3,
   "cls": 1,
   "unit": "التحول الرقمي",
   "data": "بيانات مرجعية للعناوين",
   "sla": 5,
   "used": 2,
   "onTime": true,
   "personal": "لا",
   "days": 20
  },
  {
   "id": "DS-039",
   "stage": 0,
   "type": 0,
   "cls": 0,
   "unit": "إدارة الخدمات",
   "data": "السجلات السارية حسب النوع",
   "sla": 10,
   "used": 8,
   "onTime": true,
   "personal": "لا",
   "days": 30
  },
  {
   "id": "DS-040",
   "stage": 6,
   "type": 0,
   "cls": 1,
   "unit": "إدارة الخدمات",
   "data": "بيانات مرجعية للعناوين",
   "sla": 10,
   "used": 6,
   "onTime": true,
   "personal": "لا",
   "days": 18
  },
  {
   "id": "DS-041",
   "stage": 0,
   "type": 2,
   "cls": 0,
   "unit": "إدارة العمليات",
   "data": "إحصاءات منشورة للتقرير السنوي",
   "sla": 10,
   "used": 19,
   "onTime": false,
   "personal": "لا",
   "days": -14
  },
  {
   "id": "DS-042",
   "stage": 1,
   "type": 3,
   "cls": 0,
   "unit": "إدارة التخطيط",
   "data": "أعداد المستفيدين حسب المنطقة",
   "sla": 5,
   "used": 2,
   "onTime": true,
   "personal": "لا",
   "days": -32
  },
  {
   "id": "DS-043",
   "stage": 5,
   "type": 1,
   "cls": 2,
   "unit": "إدارة العمليات",
   "data": "أعداد الطلبات حسب المدينة",
   "sla": 10,
   "used": 18,
   "onTime": false,
   "personal": "نعم",
   "days": 36
  },
  {
   "id": "DS-044",
   "stage": 1,
   "type": 0,
   "cls": 2,
   "unit": "التحول الرقمي",
   "data": "بيانات مرجعية للعناوين",
   "sla": 10,
   "used": 12,
   "onTime": false,
   "personal": "لا",
   "days": 49
  },
  {
   "id": "DS-045",
   "stage": 6,
   "type": 2,
   "cls": 1,
   "unit": "إدارة العمليات",
   "data": "عدد المعاملات المنجزة شهرياً",
   "sla": 10,
   "used": 9,
   "onTime": true,
   "personal": "لا",
   "days": 14
  },
  {
   "id": "DS-046",
   "stage": 5,
   "type": 3,
   "cls": 2,
   "unit": "إدارة العمليات",
   "data": "عدد المعاملات المنجزة شهرياً",
   "sla": 5,
   "used": 6,
   "onTime": false,
   "personal": "نعم",
   "days": 33
  }
 ],
 "agreements": [
  {
   "id": "AG-001",
   "party": "جهة حكومية",
   "kind": "اتفاقية مشاركة بيانات",
   "cls": 1,
   "controls": "نعم",
   "remaining": 36,
   "renewed": "لا"
  },
  {
   "id": "AG-002",
   "party": "جهة حكومية",
   "kind": "مذكرة تفاهم",
   "cls": 3,
   "controls": "جزئياً",
   "remaining": 7,
   "renewed": "لا"
  },
  {
   "id": "AG-003",
   "party": "شركة استشارات",
   "kind": "نموذج ضوابط المشاركة",
   "cls": 1,
   "controls": "لا",
   "remaining": 213,
   "renewed": "لا"
  },
  {
   "id": "AG-004",
   "party": "جهة إحصائية",
   "kind": "مذكرة تفاهم",
   "cls": 0,
   "controls": "نعم",
   "remaining": 68,
   "renewed": "لا"
  },
  {
   "id": "AG-005",
   "party": "جامعة",
   "kind": "اتفاقية مشاركة بيانات",
   "cls": 1,
   "controls": "جزئياً",
   "remaining": -50,
   "renewed": "نعم"
  },
  {
   "id": "AG-006",
   "party": "مركز أبحاث",
   "kind": "اتفاقية مشاركة بيانات",
   "cls": 1,
   "controls": "جزئياً",
   "remaining": -23,
   "renewed": "لا"
  },
  {
   "id": "AG-007",
   "party": "جهة إحصائية",
   "kind": "مذكرة تفاهم",
   "cls": 1,
   "controls": "جزئياً",
   "remaining": -44,
   "renewed": "نعم"
  },
  {
   "id": "AG-008",
   "party": "شركة خاصة",
   "kind": "اتفاقية مشاركة بيانات",
   "cls": 0,
   "controls": "نعم",
   "remaining": 169,
   "renewed": "لا"
  },
  {
   "id": "AG-009",
   "party": "شركة استشارات",
   "kind": "مذكرة تفاهم",
   "cls": 1,
   "controls": "لا",
   "remaining": -45,
   "renewed": "نعم"
  },
  {
   "id": "AG-010",
   "party": "شركة استشارات",
   "kind": "مذكرة تفاهم",
   "cls": 0,
   "controls": "لا",
   "remaining": 127,
   "renewed": "لا"
  },
  {
   "id": "AG-011",
   "party": "جهة إحصائية",
   "kind": "مذكرة تفاهم",
   "cls": 2,
   "controls": "نعم",
   "remaining": 148,
   "renewed": "لا"
  },
  {
   "id": "AG-012",
   "party": "شركة خاصة",
   "kind": "نموذج ضوابط المشاركة",
   "cls": 1,
   "controls": "نعم",
   "remaining": -33,
   "renewed": "نعم"
  },
  {
   "id": "AG-013",
   "party": "جهة إحصائية",
   "kind": "اتفاقية مشاركة بيانات",
   "cls": 1,
   "controls": "نعم",
   "remaining": 174,
   "renewed": "لا"
  },
  {
   "id": "AG-014",
   "party": "جهة حكومية",
   "kind": "تفويض بمشاركة البيانات",
   "cls": 1,
   "controls": "نعم",
   "remaining": 40,
   "renewed": "لا"
  }
 ],
 "open": [
  {
   "id": "OD-01",
   "name": "المستفيدون حسب المنطقة",
   "q": 1,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    1,
    1
   ],
   "ready": 100
  },
  {
   "id": "OD-02",
   "name": "المستفيدون حسب الفئة العمرية",
   "q": 1,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    1,
    1
   ],
   "ready": 100
  },
  {
   "id": "OD-03",
   "name": "الخدمات الإلكترونية واستخدامها",
   "q": 1,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    1,
    1
   ],
   "ready": 100
  },
  {
   "id": "OD-04",
   "name": "الفروع ومواقعها",
   "q": 1,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    1,
    1
   ],
   "ready": 100
  },
  {
   "id": "OD-05",
   "name": "المعاملات المنجزة سنوياً",
   "q": 2,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    1,
    1
   ],
   "ready": 100
  },
  {
   "id": "OD-06",
   "name": "مؤشرات رضا المستفيدين",
   "q": 2,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    0,
    1,
    1
   ],
   "ready": 86
  },
  {
   "id": "OD-07",
   "name": "التراخيص الصادرة",
   "q": 2,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    0,
    1
   ],
   "ready": 86
  },
  {
   "id": "OD-08",
   "name": "الشراكات والاتفاقيات",
   "q": 2,
   "priority": "عالية",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    0,
    1
   ],
   "ready": 86
  },
  {
   "id": "OD-09",
   "name": "الطلبات حسب قناة التقديم",
   "q": 3,
   "priority": "متوسطة",
   "checks": [
    1,
    1,
    1,
    1,
    1,
    1,
    0
   ],
   "ready": 86
  },
  {
   "id": "OD-10",
   "name": "البرامج والفعاليات المنفذة",
   "q": 3,
   "priority": "متوسطة",
   "checks": [
    0,
    1,
    1,
    1,
    0,
    0,
    0
   ],
   "ready": 43
  },
  {
   "id": "OD-11",
   "name": "مراكز الخدمة وأوقات العمل",
   "q": 3,
   "priority": "متوسطة",
   "checks": [
    0,
    0,
    0,
    1,
    0,
    0,
    1
   ],
   "ready": 29
  },
  {
   "id": "OD-12",
   "name": "المنشآت المسجلة حسب النشاط",
   "q": 3,
   "priority": "متوسطة",
   "checks": [
    0,
    0,
    1,
    0,
    1,
    1,
    0
   ],
   "ready": 43
  },
  {
   "id": "OD-13",
   "name": "الوظائف المعلنة",
   "q": 4,
   "priority": "متوسطة",
   "checks": [
    0,
    0,
    0,
    0,
    0,
    0,
    1
   ],
   "ready": 14
  },
  {
   "id": "OD-14",
   "name": "مؤشرات الأداء المنشورة",
   "q": 4,
   "priority": "متوسطة",
   "checks": [
    0,
    0,
    0,
    0,
    1,
    0,
    0
   ],
   "ready": 14
  },
  {
   "id": "OD-15",
   "name": "البيانات المكانية للمواقع",
   "q": 4,
   "priority": "متوسطة",
   "checks": [
    1,
    0,
    1,
    0,
    0,
    0,
    0
   ],
   "ready": 29
  },
  {
   "id": "OD-16",
   "name": "القرارات التنظيمية المنشورة",
   "q": 4,
   "priority": "متوسطة",
   "checks": [
    0,
    1,
    0,
    0,
    0,
    0,
    0
   ],
   "ready": 14
  }
 ],
 "quarters": [
  {
   "q": "الربع ١",
   "qe": "Q1",
   "target": 15,
   "published": 13
  },
  {
   "q": "الربع ٢",
   "qe": "Q2",
   "target": 15,
   "published": 9
  },
  {
   "q": "الربع ٣",
   "qe": "Q3",
   "target": 15,
   "published": 4
  },
  {
   "q": "الربع ٤",
   "qe": "Q4",
   "target": 15,
   "published": 0
  }
 ]
};
