# Poreline

[Try the interactive section](https://samuelnnorto-crypto.github.io/poreline-soil/) · [中文演示](https://samuelnnorto-crypto.github.io/poreline-soil/?lang=zh) · [Read the illustrated field note](https://samuelnnorto-crypto.github.io/poreline-soil/docs/field-note.html)

How can a column of sand get heavier while its grains carry less load? Compare three cases at the same depth. Move the probe, change the water table and inspect the balance between the soil skeleton and pore water.

![Poreline showing a soil section, pressure controls and the probe reading](docs/section.png)

## Follow one probe

The column represents uniform sand below level ground. Assume a drained surface load, hydrostatic initial pressure, no suction and compression positive. The three links share a 6 m probe depth and no surcharge. Stresses are in kPa.

| Example | Water table depth | Total | Hydrostatic | Extra pore pressure | Remaining effective |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Lower water table](https://samuelnnorto-crypto.github.io/poreline-soil/?case=0) | 4 m | 108 | 19.62 | 0 | 88.38 |
| [Higher water table](https://samuelnnorto-crypto.github.io/poreline-soil/?case=1) | 1 m | 117 | 49.05 | 0 | 67.95 |
| [Imposed excess pressure](https://samuelnnorto-crypto.github.io/poreline-soil/?case=2) | 1 m | 117 | 49.05 | 50.9625 | 16.9875 |

At depth z, let h = max(z − water table depth, 0). Unit weights are 17 kN/m³ above the water table, 20 below and 9.81 for water.

- Total vertical stress σᵥ = q + 17(z − h) + 20h, where q is the pre-existing uniform surcharge.
- Hydrostatic pressure u₀ = 9.81h. Initial vertical effective stress σ′ᵥ₀ = σᵥ − u₀.
- At the submerged probe, a chosen ratio rᵤ gives Δu = rᵤσ′ᵥ₀. At and above the water table, Δu is zero.
- Remaining effective stress σ′ᵥ = σᵥ − u₀ − Δu. Calculations use the underlying values before display rounding.

The ratio is an input at one point. The depth plot shows three **baseline** curves plus the current point. Contact marks indicate the remaining fraction at the probe and have no physical length scale. The [CSV](samples/profile.csv) contains 101 depths spaced by 0.1 m. Point-only fields stay blank elsewhere. A [standalone SVG](samples/section.svg) preserves the section and stress balance.

**Teaching scope.** These are synthetic examples. The application illustrates one mechanism relevant to initial liquefaction. It does not model earthquake loading, drainage rates, strain, site susceptibility, or safety. It must not be used for engineering design or hazard assessment.

## Reproduce the calculation

```sh
node tests/check.mjs
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/ in a current browser. No build step is needed. The Node.js check runs 6,300 combinations, hand-calculated anchors and a profile export check. To refresh the sample CSV run `node tests/check.mjs --sample`. [model.mjs](model.mjs) holds the equations and [section.mjs](section.mjs) generates the original diagrams. Fonts and their licenses live in [fonts](fonts/).

For the stress principle and hydrostatic relation see [UWE, Vertical stress in the ground](https://environment.uwe.ac.uk/geocal/soilmech/stresses/stresses.htm). For the physical mechanism see [USGS, What are the effects of earthquakes?](https://www.usgs.gov/programs/earthquake-hazards/what-are-effects-earthquakes). Numerical examples and interface choices are illustrative.

---

## 中文说明

[打开双语交互演示](https://samuelnnorto-crypto.github.io/poreline-soil/?lang=zh) · [英文科普短文](https://samuelnnorto-crypto.github.io/poreline-soil/docs/field-note.html) · [数据示例](samples/profile.csv) · [剖面图](samples/section.svg)

Poreline 用一根假想砂土柱展示总应力、孔隙水压力与竖向有效应力之间的关系。点击剖面选定测点，调节水位埋深、超孔压比和均布地面荷载。点击复制链接即可分享当前参数，或下载矢量剖面图和 CSV。

### 三个情景

在 6 米深处，水位埋深从 4 米减少到 1 米，总应力由 108 增至 117 千帕，静水压力由 19.62 增至 49.05 千帕。土骨架承担的初始有效应力从 88.38 降至 67.95 千帕。此时若在测点指定 75% 的超孔压比，剩余有效应力为 16.9875 千帕。

假设地面水平、砂层均匀，均布荷载已排水固结，初始为静水条件，忽略吸力。水位上、下的土重度分别为 17、20 kN/m³，水重度为 9.81 kN/m³。按上面的公式逐步计算。水位线及其上方不施加超孔压。

三条剖面曲线均为初始状态。橙色点为测点当前有效应力。接触线粗细只表示剩余有效应力比例。CSV 每隔 0.1 米取值一次，非测点处的超孔压字段留空。

本作品仅用于教学。超孔压比由用户指定，未模拟地震动、变形和排水过程，无法据此判断真实场地的液化可能性或设计安全性。原理参考上方 UWE 教学资料及 USGS 的液化说明。

按英文部分的两条命令即可复核与启动。自动检查覆盖 6,300 种状态、手算基准和导出字段。
