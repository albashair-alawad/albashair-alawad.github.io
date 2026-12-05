/* synthetic demonstration data for the survey & economic research dashboard */
window.SRV={
 "regions": [
  {
   "ar": "المنطقة أ",
   "en": "Region A",
   "quota": 760,
   "ach": 742,
   "index": 56.6,
   "lo": 52.4,
   "hi": 60.8,
   "se": 2.14
  },
  {
   "ar": "المنطقة ب",
   "en": "Region B",
   "quota": 640,
   "ach": 601,
   "index": 60.3,
   "lo": 55.7,
   "hi": 64.9,
   "se": 2.34
  },
  {
   "ar": "المنطقة ج",
   "en": "Region C",
   "quota": 470,
   "ach": 488,
   "index": 56.9,
   "lo": 51.8,
   "hi": 62.1,
   "se": 2.63
  },
  {
   "ar": "المنطقة د",
   "en": "Region D",
   "quota": 250,
   "ach": 236,
   "index": 58.4,
   "lo": 51.0,
   "hi": 65.8,
   "se": 3.77
  },
  {
   "ar": "المنطقة هـ",
   "en": "Region E",
   "quota": 180,
   "ach": 171,
   "index": 66.5,
   "lo": 58.2,
   "hi": 74.8,
   "se": 4.24
  },
  {
   "ar": "المنطقة و",
   "en": "Region F",
   "quota": 140,
   "ach": 148,
   "index": 56.8,
   "lo": 47.4,
   "hi": 66.2,
   "se": 4.78
  },
  {
   "ar": "بقية المناطق",
   "en": "Other regions",
   "quota": 160,
   "ach": 138,
   "index": 60.3,
   "lo": 50.7,
   "hi": 69.9,
   "se": 4.89
  }
 ],
 "segments": [
  {
   "ar": "منشآت متناهية الصغر",
   "en": "Micro enterprises",
   "n": 385,
   "index": 50.9,
   "lo": 45.0,
   "hi": 56.7,
   "finance": 58.6,
   "digital": 63.9,
   "barriers": 40.4
  },
  {
   "ar": "منشآت صغيرة",
   "en": "Small enterprises",
   "n": 672,
   "index": 69.5,
   "lo": 65.4,
   "hi": 73.6,
   "finance": 45.0,
   "digital": 68.9,
   "barriers": 48.1
  },
  {
   "ar": "منشآت متوسطة",
   "en": "Medium enterprises",
   "n": 445,
   "index": 68.3,
   "lo": 63.2,
   "hi": 73.4,
   "finance": 49.5,
   "digital": 63.4,
   "barriers": 59.7
  },
  {
   "ar": "منشآت كبيرة",
   "en": "Large enterprises",
   "n": 916,
   "index": 67.2,
   "lo": 63.7,
   "hi": 70.8,
   "finance": 48.3,
   "digital": 31.9,
   "barriers": 36.3
  }
 ],
 "scales": [
  {
   "ar": "الثقة في المناخ الاقتصادي",
   "en": "Confidence in the economic climate",
   "items": 6,
   "alpha": 0.871
  },
  {
   "ar": "سهولة الحصول على التمويل",
   "en": "Ease of access to finance",
   "items": 5,
   "alpha": 0.804
  },
  {
   "ar": "جاهزية التحول الرقمي",
   "en": "Digital transformation readiness",
   "items": 7,
   "alpha": 0.912
  },
  {
   "ar": "العوائق التنظيمية",
   "en": "Regulatory barriers",
   "items": 4,
   "alpha": 0.683
  }
 ],
 "field": [
  {
   "ar": "معدل الاستجابة",
   "en": "Response rate",
   "val": 72.4,
   "target": 70
  },
  {
   "ar": "معدل إكمال الاستبانة",
   "en": "Questionnaire completion rate",
   "val": 94.1,
   "target": 90
  },
  {
   "ar": "نسبة المقابلات المُدقَّقة هاتفياً",
   "en": "Back-checked interviews",
   "val": 12.8,
   "target": 10
  },
  {
   "ar": "نسبة المقابلات المرفوضة بالتدقيق",
   "en": "Interviews rejected at back-check",
   "val": 2.1,
   "target": 5
  },
  {
   "ar": "نسبة المقابلات قصيرة المدة (شاذة)",
   "en": "Short-duration (outlier) interviews",
   "val": 3.4,
   "target": 5
  },
  {
   "ar": "نسبة اكتمال البيانات الوصفية للمقابلة",
   "en": "Interview metadata completeness",
   "val": 98.2,
   "target": 95
  }
 ],
 "achieved": 2524,
 "quota": 2600,
 "deff": 1.38,
 "nEff": 1829,
 "moe": 2.29,
 "pmatrix": [
  [
   1.0,
   0.2433,
   0.9295,
   0.678,
   0.0371,
   0.9695,
   0.4882
  ],
  [
   0.2433,
   1.0,
   0.3341,
   0.6685,
   0.2005,
   0.5108,
   1.0
  ],
  [
   0.9295,
   0.3341,
   1.0,
   0.7442,
   0.0543,
   0.9854,
   0.5403
  ],
  [
   0.678,
   0.6685,
   0.7442,
   1.0,
   0.1534,
   0.7927,
   0.7583
  ],
  [
   0.0371,
   0.2005,
   0.0543,
   0.1534,
   1.0,
   0.129,
   0.3381
  ],
  [
   0.9695,
   0.5108,
   0.9854,
   0.7927,
   0.129,
   1.0,
   0.6088
  ],
  [
   0.4882,
   1.0,
   0.5403,
   0.7583,
   0.3381,
   0.6088,
   1.0
  ]
 ]
};
