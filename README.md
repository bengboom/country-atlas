# Country Atlas · 国别图谱

[Open the dashboard](https://bengboom.github.io/country-atlas/#lang=en) · [中文说明](README.zh-CN.md) · [中文界面](https://bengboom.github.io/country-atlas/#lang=zh)

**Explore 175 countries across 48 indicators.** Pick a country to see its profile, compare up to six national trends or test a relationship across the full sample. Country Atlas runs in English and Simplified Chinese. It needs no account, API key or server.

![English view with country tiles and a US profile](preview.png)

## Three questions to try

- [How does life expectancy vary with income?](https://bengboom.github.io/country-atlas/#lang=en&view=scatter&k=pc&y=life&year=2024&log=1) Across 170 matched countries in 2024, the correlation between log GDP per capita and life expectancy was 0.869. Switch off the logarithm or restrict the sample to a continent and see what changes.
- [How did trade change across five economies?](https://bengboom.github.io/country-atlas/#lang=en&view=compare&k=trade&list=USA,CAN,AUS,THA,BRA&year=2024) Compare the US, Canada, Australia, Thailand and Brazil. Select a country name to inspect its profile.
- [Which countries had the largest temperature anomalies?](https://bengboom.github.io/country-atlas/#lang=en&k=anomaly&year=2024&mode=rank) Compare annual mean temperature with each country's own 1991–2020 baseline.

Press `/` to search by name or three-letter code. Choose **All 48** for the full profile with dates and units. Copy the address bar to share the current view. Use the download controls for CSV files with unrounded values, sources and credits.

## Run locally

Download the [source ZIP](https://github.com/bengboom/country-atlas/archive/refs/heads/main.zip), extract it and open `index.html` in a recent browser. Keep the files together. All numerical analysis runs locally. Source links and the original Chinese-language guides open external sites.

## Data and method

The sample follows the 175 countries selected from the [MOFCOM country guide catalog](https://hzf.mofcom.gov.cn/channel/gbdqzn.shtml). Regional and thematic publications are outside the sample. The public edition uses alphabetically ordered tiles with one country per tile. It includes no boundary geometry, guide text, PDF files, live weather or separate domestic reference series.

- **Annual data** span 2014–2024. The initial snapshot contains 81,776 populated observations, counting the fixed climate baseline once per country. Missing values stay empty. Years and values may be revised upstream.
- **Coverage** varies by indicator. The default year is the latest with at least 55% of that series’ peak country count. Profiles show the earlier of this year and the chosen year. Compare and Relationships use the displayed periods only.
- **Tiles** use seven quantile bands within the current year and selection. Equal values have the same color. Gray means missing. Ranks use descending unrounded values with country code as a tiebreaker. Orange bars represent negative values.
- **Relationships** use an unweighted Pearson correlation and least-squares fit on complete pairs. Log mode uses base-10 logarithms and removes nonpositive X values. A cross-country association alone cannot establish causation.

### Sources and reuse

The [MIT license](LICENSE) applies to the software. Data and third-party works retain their own terms. Please keep these acknowledgments and the underlying provider credits with reused data.

- **The World Bank · World Development Indicators** supplies 43 series. The [provider list](data/sources.js) records each original institution and update date. See the [indicator catalog](catalog.js), [World Bank terms](https://data.worldbank.org/summary-terms-of-use) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Data are filtered by country and year. We compute merchandise trade as exports plus imports and the balance as exports minus imports, both in current US dollars.
- **Temperature** contains modified Copernicus Climate Change Service information (2026), processed by [Our World in Data](https://ourworldindata.org/grapher/average-annual-surface-temperature). See [Hersbach et al., ERA5 monthly averaged data](https://doi.org/10.24381/cds.f17050d7). The baseline is the arithmetic mean of all 30 annual values for 1991–2020. Anomaly equals annual temperature minus this baseline. Small land areas may be poorly resolved.
- **Guide links** open MOFCOM's original publications. Their [copyright notice](https://hzf.mofcom.gov.cn/channel/gbdqzn.shtml) prohibits for-profit use. Neither MOFCOM nor any data provider endorses this independent project.

## Development

The app uses plain JavaScript, CSS and SVG. `catalog.js` defines the country sample, languages, measures and units. `data/` contains the static series. To validate them offline, run `node test.cjs` with Node.js 18 or later.

To replace the data snapshot, run `python refresh.py` with Python 3.10+ and internet access. The script uses the standard library, checks the WDI license metadata and writes eight data groups plus provider credits. Review source terms, values, translations, temperature attribution year and counts before publishing changes. Run the integrity check again and spot-check both languages.

Contributions are welcome. When reporting a data issue, please include the indicator, country, year and a link to the original series.
