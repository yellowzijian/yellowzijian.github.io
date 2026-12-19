---
title: Notes on the Tweedie distribution
date: 2026-12-10
lang: en
tags: [statistics, research notes]
summary: A few informal notes on the Tweedie compound Poisson-gamma distribution, doubling as a test of math rendering.
---

## Variance function

The Tweedie distribution belongs to the exponential dispersion family. Its variance and mean follow a power law, $\mathrm{Var}(Y) = \phi \mu^p$, and for $1 < p < 2$ it is the compound Poisson-gamma distribution.

$$
Y = \sum_{i=1}^{N} X_i, \quad N \sim \mathrm{Poisson}(\lambda), \quad X_i \sim \mathrm{Gamma}(\alpha, \gamma)
$$

This makes it a natural fit for data such as insurance claims, which have **a point mass at zero and are continuous on the positive side**.

```r
library(tweedie)
y <- rtweedie(1000, mu = 2, phi = 1, power = 1.5)
mean(y == 0)
```
