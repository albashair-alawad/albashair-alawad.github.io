#!/usr/bin/env python3
"""Build the English copy of the site under /en/ from the Arabic pages.

Every visible text on the Arabic pages carries data-ar / data-en attributes.
This script copies each page listed in PAGES to en/<same path>, swaps every
data-en text in, sets lang="en" dir="ltr", makes asset links root-absolute,
and writes English title/description, canonical and hreflang tags.

Run after any change to an Arabic page:   python3 tools/build_en.py
Requires: beautifulsoup4
"""
import pathlib, re, sys
from urllib.parse import urljoin
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
D = "https://albashairalawad.com"

# Arabic page path (site path) -> English title, English description
PAGES = {
 "/": ("Albashair Alawad | Data Quality, Data Governance & Business Intelligence Consultant",
       "Albashair Alawad Mohammed Ahmed, data and analytics consultant in Riyadh: data quality and governance (NDMO, National Data Index), business intelligence and Power BI, and data project management."),
 "/about/": ("About and credentials | Albashair Alawad",
       "Who I am, which layer I work on, my quantitative background, certifications and academic qualifications."),
 "/projects/": ("Professional experience | Albashair Alawad",
       "The professional path since 2015: roles, organisations, periods and the impact at each stage."),
 "/work/": ("Interactive work samples | Albashair Alawad",
       "Four interactive samples showing how measurement turns into decisions: compliance and maturity, data quality, performance indicators, and statistical analysis."),
 "/services/": ("Services | Albashair Alawad",
       "Consulting in four successive layers: diagnosis, establishment, activation and capability transfer, with a defined deliverable for each layer."),
 "/services/data-governance-quality/": ("Data governance and quality under NDMO and the National Data Index (NDI) | Albashair Alawad",
       "I review the current state against the national data management controls and specifications (NDMO) and the personal data protection requirements (PDPL), and prepare the evidence file and maturity path."),
 "/services/business-intelligence/": ("Business intelligence, KPIs and Power BI dashboards | Albashair Alawad",
       "Designing KPI frameworks, building Power BI dashboards that support monitoring and decisions, and automating periodic reporting."),
 "/services/powerbi-training/": ("Professional Power BI training (10, 15 or 30-hour programmes) | Albashair Alawad",
       "A programme taking participants from raw data to an executive dashboard, in 10, 15 or 30-hour options, in Arabic, with hands-on exercises and a capstone project."),
 "/services/surveys-measurement/": ("Survey analysis and statistical measurement | Albashair Alawad",
       "Sampling design and weighting, significance testing, composite index construction, and exam and item-bank quality analysis."),
 "/services/business-analysis-studies/": ("Studies and business analysis | Albashair Alawad",
       "Preparing sector and strategic studies, analysing the current state, and documenting business requirements for data and transformation projects."),
 "/services/project-management/": ("Managing data and study projects | Albashair Alawad",
       "Leading the engagement from planning to delivery: defining scope and deliverables, building the schedule and resource plan, managing teams of researchers and consultants, tracking risks and progress, and managing stakeholders through to closure. (PMP \u00b7 PMI-PMOCP)."),
 "/contact/": ("Contact | Albashair Alawad",
       "Share the objective, the context and the expected timing, and I will come back with an initial view of scope, deliverables and the first step."),
 "/privacy/": ("Privacy policy | Albashair Alawad",
       "What data this site collects and why, what stays in your browser only, the third-party services used, and your rights under the Saudi Personal Data Protection Law."),
}
EN_PATHS = set(PAGES)

# English breadcrumb trail per page (site path -> list of (name, path)); the home page gets Person + WebSite instead
EN_NAMES = {"/": "Home", "/about/": "About", "/projects/": "Professional experience", "/work/": "Work samples",
            "/services/": "Services", "/services/data-governance-quality/": "Data governance and quality",
            "/services/business-intelligence/": "Business intelligence and KPIs",
            "/services/surveys-measurement/": "Survey analysis and measurement",
            "/services/business-analysis-studies/": "Studies and business analysis",
            "/services/project-management/": "Managing data and study projects",
            "/services/powerbi-training/": "Power BI training", "/contact/": "Contact", "/privacy/": "Privacy policy",
            "/library/": "Knowledge Library"}


def en_jsonld(path):
    import json
    if path == "/":
        g = {"@context": "https://schema.org", "@graph": [
            {"@type": "Person", "@id": D + "/#person", "name": "Albashair Alawad Mohammed Ahmed",
             "alternateName": ["Albashair Alawad", "البشير العوض"], "url": D + "/en/", "image": D + "/assets/profile.jpg",
             "jobTitle": "Data Management, Governance, Quality & Analytics Consultant",
             "address": {"@type": "PostalAddress", "addressLocality": "Riyadh", "addressCountry": "SA"},
             "sameAs": ["https://www.linkedin.com/in/albashair-alawad-269454121/"],
             "knowsAbout": ["Data governance", "Data quality", "NDMO", "National Data Index", "Power BI", "Business intelligence", "DAMA-DMBOK"],
             "hasCredential": [{"@type": "EducationalOccupationalCredential", "name": n} for n in
                               ("PMP", "PMI-PMOCP", "CDMP", "Microsoft Certified: Power BI Data Analyst Associate (PL-300)")]},
            {"@type": "WebSite", "@id": D + "/#website", "url": D + "/en/", "name": "Albashair Alawad", "inLanguage": "en",
             "publisher": {"@id": D + "/#person"}}]}
    else:
        parts, acc = ["/"], "/"
        for seg in [x for x in path.strip("/").split("/") if x]:
            acc += seg + "/"
            parts.append(acc)
        items = [{"@type": "ListItem", "position": i + 1, "name": EN_NAMES.get(q, q), "item": D + "/en" + q if q in EN_PATHS else D + q}
                 for i, q in enumerate(parts)]
        g = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}
    return '<script type="application/ld+json">' + json.dumps(g, ensure_ascii=False) + '</script>'


# Arabic texts on the home page (and numerals) that have no data-en attribute
PLAIN = {
 "البشير العوض": "Albashair Alawad",
 "استشاري إدارة وحوكمة وجودة وتحليل البيانات": "Data Management, Governance, Quality & Analytics Consultant",
 "الرئيسية": "Home", "نبذة": "About", "نماذج الأعمال": "Work samples",
 "قرارات مؤسسية أكثر ثقة": "More confident institutional decisions",
 "تبدأ من بيانات موثوقة": "start from trustworthy data",
 "تصفّح الموقع": "Browse the site", "استعرض": "Browse", "اطّلع": "View",
 "افتح المكتبة": "Open the library", "راسلني": "Email me",
 "ما الرقم الذي لا تثق به اليوم؟": "Which number do you not trust today?",
 "١": "1", "٢": "2", "٣": "3", "٤": "4",
}
SKIP_SCHEMES = ("http:", "https:", "mailto:", "tel:", "data:", "#", "javascript:", "//")


def file_of(path):
    return ROOT / (path.lstrip("/") + "index.html")


def to_site_path(src_path, url):
    """Resolve a relative URL found on Arabic page `src_path` to a root-absolute site URL,
    pointing at the English copy when one exists."""
    if not url or url.startswith(SKIP_SCHEMES) or url.startswith("?") or url.startswith("${"):
        return url
    absu = urljoin(D + src_path, url)[len(D):]
    path, sep, rest = absu.partition("#")
    p2, q, qs = path.partition("?")
    if p2.endswith("index.html"):
        p2 = p2[: -len("index.html")]
    if p2 in EN_PATHS:
        p2 = "/en" + p2
    elif p2.startswith("/dashboards/") and p2.endswith(".html") and "/powerbi/" not in p2 and not q:
        q, qs = "?", "lang=en"   # interactive dashboards switch language in place
    return p2 + (q + qs if q else "") + (sep + rest if sep else "")


def head_tags(path, lang):
    ar, en = D + path, D + "/en" + path
    return [f'<link rel="alternate" hreflang="ar" href="{ar}">',
            f'<link rel="alternate" hreflang="en" href="{en}">',
            f'<link rel="alternate" hreflang="x-default" href="{ar}">']


def build(path, title, desc):
    src = file_of(path).read_text(encoding="utf-8")
    soup = BeautifulSoup(src, "html.parser")
    html = soup.html
    html["lang"], html["dir"] = "en", "ltr"

    for el in soup.select("[data-en]"):
        v = el["data-en"]
        el.clear()
        if re.search(r"<[a-z]", v, re.I):
            el.append(BeautifulSoup(v, "html.parser"))
        else:
            el.string = v
    for el in soup.select("[data-alt-en]"):
        el["alt"] = el["data-alt-en"]
    for el in soup.select("[data-ph-en]"):
        el["placeholder"] = el["data-ph-en"]
    for t in soup.find_all(string=True):
        if t.parent.name in ("script", "style"):
            continue
        s = t.strip()
        if s in PLAIN:
            t.replace_with(t.replace(s, PLAIN[s]))

    for tag, attr in (("a", "href"), ("link", "href"), ("img", "src"), ("script", "src"), ("form", "action")):
        for el in soup.find_all(tag):
            if el.has_attr(attr) and not (tag == "link" and el.get("rel") in (["canonical"], ["alternate"])):
                el[attr] = to_site_path(path, el[attr])
    for el in soup.find_all("use"):
        pass  # sprite references are fragment-only

    for sc in soup.find_all("script"):
        if sc.string:
            s = sc.string
            s = re.sub(r'Site\.init\(\{ base: "[^"]*"', 'Site.init({ base: "/en/"', s)
            s = s.replace('"../dashboards/', '"/dashboards/').replace('"../../dashboards/', '"/dashboards/')
            s = s.replace("../assets/", "/assets/").replace("../../assets/", "/assets/")
            s = s.replace('"../dashboards/${', '"/dashboards/${')
            sc.string.replace_with(s)
        if sc.get("type") == "application/ld+json":
            sc.decompose()

    soup.head.append(BeautifulSoup(en_jsonld(path), "html.parser"))
    # head: title, description, canonical, og
    soup.title.string = title
    url = D + "/en" + path
    for m in soup.find_all("meta"):
        k = m.get("name") or m.get("property")
        if k in ("description", "og:description", "twitter:description"):
            m["content"] = desc
        elif k in ("og:title", "twitter:title"):
            m["content"] = title
        elif k == "og:url":
            m["content"] = url
        elif k == "og:locale":
            m["content"] = "en_US"
        elif k == "og:site_name":
            m["content"] = "Albashair Alawad"
    for l in soup.find_all("link", rel="canonical"):
        l["href"] = url
    for l in soup.find_all("link", rel="alternate"):
        l.decompose()
    can = soup.find("link", rel="canonical")
    for t in reversed(head_tags(path, "en")):
        can.insert_after(BeautifulSoup(t, "html.parser"))
    # static language switch (home page nav)
    for sw in soup.select("a.langsw"):
        sw["href"], sw["hreflang"], sw["lang"] = path, "ar", "ar"
        sw.string = "العربية"
    # contact form: thank-you page in English
    nx = soup.find(id="fNext")
    if nx:
        nx["value"] = D + "/en/contact/?sent=1#form"

    out = ROOT / "en" / (path.lstrip("/") + "index.html")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(str(soup), encoding="utf-8")
    return out


def add_hreflang_to_arabic(path):
    f = file_of(path)
    s = f.read_text(encoding="utf-8")
    s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n', "", s)
    m = re.search(r'<link rel="canonical" href="[^"]*">\n', s)
    s = s[: m.end()] + "\n".join(head_tags(path, "ar")) + "\n" + s[m.end():]
    f.write_text(s, encoding="utf-8")


if __name__ == "__main__":
    for p, (t, d) in PAGES.items():
        add_hreflang_to_arabic(p)
        print("built", build(p, t, d).relative_to(ROOT))
