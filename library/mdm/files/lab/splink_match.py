"""Same standardized records, matched with a probabilistic model instead of hand-written rules.
Run after 02_standardize.sql:  DATABASE_URL=... python3 splink_match.py"""
import os, subprocess, io, json, pandas as pd, splink
import splink.comparison_library as cl
from splink import DuckDBAPI, Linker, SettingsCreator, block_on
def q(sql):
    out = subprocess.run(["psql", os.environ["DATABASE_URL"], "-qc", f"COPY ({sql}) TO STDOUT CSV HEADER"], capture_output=True, text=True, check=True).stdout
    return pd.read_csv(io.StringIO(out), dtype=str)
df = q("SELECT src||':'||src_key AS unique_id, name_key, unified_no, cr_no, vat_no, city, phone FROM mdm.std ORDER BY 1")
truth = q("SELECT src||':'||src_key AS unique_id, entity_id FROM truth.link").set_index("unique_id").entity_id
settings = SettingsCreator(
    link_type="dedupe_only",
    blocking_rules_to_generate_predictions=[block_on("unified_no"), block_on("cr_no"), block_on("vat_no"), block_on("phone"), block_on("city", "substr(name_key,1,4)")],
    comparisons=[
        cl.JaroWinklerAtThresholds("name_key", [0.97, 0.90]),
        cl.ExactMatch("unified_no"),
        cl.DamerauLevenshteinAtThresholds("cr_no", [1]),
        cl.ExactMatch("vat_no"), cl.ExactMatch("phone"), cl.ExactMatch("city")],
    retain_intermediate_calculation_columns=True)
k = Linker(DuckDBAPI().register(df), settings)
k.training.estimate_probability_two_random_records_match([block_on("unified_no"), block_on("cr_no", "name_key")], recall=0.8)
k.training.estimate_u_using_random_sampling(max_pairs=1e6, seed=1)
for rule in (block_on("cr_no"), block_on("name_key"), block_on("vat_no", "city")):
    k.training.estimate_parameters_using_expectation_maximisation(rule)
pred = k.inference.predict(threshold_match_probability=0.001)
P = pred.as_pandas_dataframe(); P["ok"] = P.unique_id_l.map(truth).values == P.unique_id_r.map(truth).values
t = truth[df.unique_id]; total = int((t.value_counts() * (t.value_counts() - 1) // 2).sum())
print("splink", splink.__version__, "records", len(df), "true pairs", total)
def score(th, veto):
    s = P[P.match_probability >= th]
    if veto:  # different unified numbers or different CR numbers: never the same establishment
        both = lambda c: s[c + "_l"].notna() & s[c + "_r"].notna() & (s[c + "_l"] != s[c + "_r"])
        s = s[~(both("unified_no") | both("cr_no"))]
    parent = {u: u for u in df.unique_id}
    def find(u):
        while parent[u] != u: u = parent[u]
        return u
    for a, b in zip(s.unique_id_l, s.unique_id_r): parent[find(a)] = find(b)
    c = pd.DataFrame({"u": list(parent), "g": [find(u) for u in parent]})
    m = c.merge(c, on="g"); m = m[m.u_x < m.u_y]; ok = int((m.u_x.map(truth).values == m.u_y.map(truth).values).sum())
    return [veto, th, len(m), ok, len(m) - ok, total - ok, c.g.nunique()]
R = pd.DataFrame([score(t, v) for v in (False, True) for t in (0.5, 0.9, 0.99, 0.999)], columns="veto threshold linked_pairs correct wrong missed clusters".split())
print(R.to_string(index=False)); R.to_csv("results/splink_thresholds.csv", index=False)
W = k.misc.save_model_to_json("results/splink_model.json", overwrite=True)
for c in W["comparisons"]:
    for l in c["comparison_levels"]:
        if not l.get("is_null_level"): print(c["output_column_name"], "|", l["label_for_charts"], "| m", round(l.get("m_probability", float("nan")), 4), "| u", round(l.get("u_probability", float("nan")), 6))
bad = P[(P.match_probability > .9) & ~P.ok][["unique_id_l", "unique_id_r", "name_key_l", "name_key_r", "unified_no_l","unified_no_r","match_probability"]]
print(bad.to_string())
