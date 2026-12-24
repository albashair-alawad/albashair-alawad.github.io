-- 09: التراجع عن دمج خاطئ: يُغيَّر القرار ولا يُعدَّل السجل الذهبي باليد، ثم يُعاد التشغيل
UPDATE hub.decision SET verdict='split', steward='steward2', reason='سجلان تجاريان مختلفان: أغذية ونقليات'
WHERE (sa,ka,sb,kb) = ('CRM','C0028','PRT','P0026');
