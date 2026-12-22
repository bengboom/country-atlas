"""Rebuild static data from the public WDI and OWID sources, using Python 3.10+."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import csv
import io
import json
import statistics
import urllib.request

HERE = Path(__file__).resolve().parent
CAT = json.loads((HERE / "catalog.js").read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
YEARS = list(range(2014, 2025))
SCOPE = list(CAT["countries"])
META = CAT["metrics"]
API = "https://api.worldbank.org/v2/"
TEMP = "https://ourworldindata.org/grapher/average-annual-surface-temperature.csv"


def download(url):
    req = urllib.request.Request(url, headers={"User-Agent": "CountryAtlas/1.0"})
    with urllib.request.urlopen(req, timeout=75) as response:
        return response.read()


def series(key, cache):
    code = META[key]["source"]
    if cache:
        raw = (cache / (code + ".json")).read_bytes()
        meta = (cache / "licenses" / (code + ".json")).read_bytes()
    else:
        raw = download(API + f"country/all/indicator/{code}?format=json&date=2014:2024&per_page=5000")
        meta = download(API + f"sources/2/series/{code}/metadata?format=json")
    items = json.loads(meta)["source"][0]["concept"][0]["variable"][0]["metatype"]
    desc = {m["id"]: m["value"] for m in items}
    if desc["License_Type"] != "CC BY-4.0":
        raise ValueError(f"Review the data license before publishing {code}")
    header, rows = json.loads(raw)
    if header["pages"] != 1:
        raise ValueError(f"Unexpected pagination for {code}")
    values = {c: [None] * len(YEARS) for c in SCOPE}
    for row in rows:
        country = row["countryiso3code"]
        if country in values:
            values[country][YEARS.index(int(row["date"]))] = row["value"]
    return key, values, [desc["IndicatorName"], desc["Source"], header["lastupdated"]]


def climate(values, cache):
    raw = (cache / "temperature.csv").read_bytes() if cache else download(TEMP)
    by_country = {c: {} for c in SCOPE}
    for row in list(csv.reader(io.StringIO(raw.decode("utf-8-sig"))))[1:]:
        _, code, year, temp = row
        if code in by_country and temp:
            by_country[code][int(year)] = float(temp)
    for key in ("temp", "normal", "anomaly"):
        values[key] = {}
    for code, annual in by_country.items():
        normal = [annual.get(year) for year in range(1991, 2021)]
        base = statistics.mean(normal) if None not in normal else None
        values["temp"][code] = [annual.get(y) for y in YEARS]
        values["normal"][code] = [base]
        values["anomaly"][code] = [
            annual[y] - base if y in annual and base is not None else None for y in YEARS
        ]


def build(cache=None):
    if len(SCOPE) != 175 or set(SCOPE) & {"CHN", "HKG", "MAC", "TWN"}:
        raise ValueError("Unexpected country scope")
    keys = [k for k in META if "." in META[k]["source"]]
    values, attribution = {}, {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for key, data, source in pool.map(lambda k: series(k, cache), keys):
            values[key], attribution[key] = data, source
    climate(values, cache)
    for key, sign in [("trade", 1), ("balance", -1)]:
        values[key] = {}
        for c in SCOPE:
            pairs = zip(values["exports"][c], values["imports"][c])
            values[key][c] = [a + sign * b if None not in (a, b) else None for a, b in pairs]
    destination = HERE / "data"
    destination.mkdir(exist_ok=True)
    for idx in range(len(CAT["groups"])):
        block = {k: values[k] for k in META if META[k]["group"] == idx}
        body = json.dumps(block, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        (destination / f"group-{idx}.js").write_text(
            f"Object.assign(series, {body});\n", encoding="utf-8", newline="\n"
        )
    (destination / "sources.js").write_text(
        "const providers = " + json.dumps(attribution, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8", newline="\n"
    )
    print(len(SCOPE), "countries,", len(values), "indicators,",
          sum(x is not None for g in values.values() for arr in g.values() for x in arr), "values")


if __name__ == "__main__":
    build()
