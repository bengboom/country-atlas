# 国别图谱 · Country Atlas

[打开中文网页](https://bengboom.github.io/country-atlas/#lang=zh) · [English README](README.md) · [English UI](https://bengboom.github.io/country-atlas/#lang=en)

**用 48 项指标探索 175 个国家。** 从一个国家的人口、贸易和气候读起，最多可以同时比较六个国家十余年的变化，也可以用散点图检验两个指标在不同国家之间的关系。界面支持中英文切换，无需注册、密钥或单独配置服务器。

![中文界面展示加拿大的人口趋势、国家档案和各国色块](preview-zh.png)

## 试着回答三个问题

- [收入越高，预期寿命就越长吗？](https://bengboom.github.io/country-atlas/#lang=zh&view=scatter&k=pc&y=life&year=2024&log=1) 2024 年有 170 个国家同时具备这两项数据。人均 GDP 的对数与出生时预期寿命的相关系数约为 0.869。关掉对数开关，或只看一个大洲，观察结果怎么变。
- [五个国家的货物贸易走势有多大差别？](https://bengboom.github.io/country-atlas/#lang=zh&view=compare&k=trade&list=USA,CAN,AUS,THA,BRA&year=2024) 从美国、加拿大、澳大利亚、泰国和巴西开始比较。点击图例中的国名可以打开该国档案。
- [哪些国家比各自的常年气温高得更多？](https://bengboom.github.io/country-atlas/#lang=zh&k=anomaly&year=2024&mode=rank) 观察各国年平均气温相对于本国 1991–2020 年平均值的偏离程度。

按 `/` 搜索中英文国名或三字码。点击「全部 48 项」查看带统计期和单位的完整档案。复制地址栏链接可以分享当前图表。导出的 CSV 保留原始数值、来源与署名。

## 离线使用

下载[项目压缩包](https://github.com/bengboom/country-atlas/archive/refs/heads/main.zip)并解压，保留目录结构，用新版浏览器打开 `index.html`。统计分析在浏览器内完成，查看数据出处或指南原文时才需要连接外部网站。

## 数据与方法

样本来自[商务部国别指南目录](https://hzf.mofcom.gov.cn/channel/gbdqzn.shtml)中选取的 175 个国家，不含区域和专题指南。公开版以三字码字母顺序排列等大色块。仓库不含地图边界、指南全文、PDF、实时天气或中国本地参照数据。

- **年度范围**为 2014–2024 年。初始版本收录 81,776 个非空观测值，固定气候基准每国仅计一次。未补齐缺失值。上游机构可能修订历史数据。
- **统计年份**随覆盖率变化。每项指标默认使用有效国家数达到历年峰值 55% 的最晚年份。国家档案取该年份和当前所选年份中的较早者。多国对比与相关性计算仅使用标出的统计期。
- **色块和排名**使用当前年份和范围内的有效观测。按分位数分成七档，同值同色，灰色代表缺失。按原值从高到低排列，同值按三字码排序，橙色条代表负值。
- **相关性**采用同一批完整观测计算皮尔逊相关系数与最小二乘拟合线，每国权重相同。横轴取对数时使用以 10 为底的对数并排除非正数。跨国相关性无法单独证明因果。

## 来源与使用条件

软件代码采用 [MIT 许可](LICENSE)。统计数据与第三方作品分别遵循各自的使用条件。复用数据请保留下列来源和原始提供机构的署名。

- **世界银行《世界发展指标》**提供 43 项原始指标。[来源清单](data/sources.js)保留数据机构和更新日期，另见[指标代码](catalog.js)、[世界银行数据使用条款](https://data.worldbank.org/summary-terms-of-use)及 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。数据按国家和年份筛选。货物贸易总额为出口加进口，差额为出口减进口，均以现价美元计。
- **气温数据**来自 [Our World in Data](https://ourworldindata.org/grapher/average-annual-surface-temperature) 处理的 [Copernicus ERA5 月度再分析数据](https://doi.org/10.24381/cds.f17050d7)。以 1991–2020 年完整 30 个年值的算术平均数为基准，年平均气温减去基准即为气温距平。空间分辨率可能影响小面积国家的估计。Contains modified Copernicus Climate Change Service information (2026), processed by Our World in Data.
- **国别指南**链接至商务部原站。[商务部版权说明](https://hzf.mofcom.gov.cn/channel/gbdqzn.shtml)禁止以营利为目的使用指南。本项目由社区独立开发，与上述机构无隶属关系。

## 维护与贡献

网页使用原生 JavaScript、CSS 和 SVG。`catalog.js` 管理国家、指标、单位与翻译，`data/` 保存静态数据。安装 Node.js 18 或更新版本后，运行 `node test.cjs` 可以离线检查数据完整性。

如需重建数据，使用 Python 3.10 或更新版本联网运行 `python refresh.py`。脚本使用标准库，检查世界银行指标许可，更新八组数据和来源清单。发布前请复查来源条款、统计数值、翻译、气温署名年份及观测数量，再做完整性检查并试用两种语言。

欢迎补充翻译或报告问题。发现数据疑点时，请附上指标、国家、年份与原始来源链接。
