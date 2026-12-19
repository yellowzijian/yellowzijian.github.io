---
title: Tweedie 分布笔记
date: 2026-12-10
tags: [统计, 研究笔记]
summary: 关于 Tweedie 复合泊松-伽马分布的一些随手记录，顺便测试数学公式渲染。
---

## 方差函数

Tweedie 分布属于指数离散族，其方差与均值满足幂律关系 $\mathrm{Var}(Y) = \phi \mu^p$，其中 $1 < p < 2$ 时对应复合泊松-伽马分布。

$$
Y = \sum_{i=1}^{N} X_i, \quad N \sim \mathrm{Poisson}(\lambda), \quad X_i \sim \mathrm{Gamma}(\alpha, \gamma)
$$

这让它非常适合保险理赔这类 **在零点有质量、正值连续** 的数据。

```r
library(tweedie)
y <- rtweedie(1000, mu = 2, phi = 1, power = 1.5)
mean(y == 0)
```
