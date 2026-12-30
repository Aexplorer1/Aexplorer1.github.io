---
title: "常见概率分布统筹"
published: 2025-12-17
updated: 2025-12-17
description: "定义 ：一次伯努利试验中，事件A发生的次数X的分布。X只取0或1。 符号表示 ： $X \\sim B(1, p)$ 或 $X \\sim Bernoulli(p)$ 分布律 ： $$P\\{X = k\\} = p^k (1 p)^{1 k}, \\quad k = 0, 1$$ 期望 ： $E(X) = "
tags: ["概率论", "Obsidian"]
lang: zh
abbrlink: obsidian-probability-01
---

## 一、离散型随机变量及其分布

### 1. 0-1分布（伯努利分布）
- **定义**：一次伯努利试验中，事件A发生的次数X的分布。X只取0或1。
- **符号表示**： $X \sim B(1, p)$ 或 $X \sim Bernoulli(p)$
- **分布律**： $$P\{X = k\} = p^k (1-p)^{1-k}, \quad k = 0, 1$$
- **期望**： $E(X) = p$
- **方差**： $D(X) = p(1-p)$

### 2. 二项分布
- **定义**：n重伯努利试验中，事件A发生的次数X的分布。
- **符号表示**： $X \sim B(n, p)$
- **分布律**： $$P\{X = k\} = C_n^k p^k (1-p)^{n-k}, \quad k = 0,1,2,...,n$$
- **期望**： $$E(X) = np$$
- **方差**： $$D(X) = np(1-p)$$
- **注**：当 $n=1$ 时，二项分布退化为**0-1分布**。

### 3. 泊松分布
- **定义**：单位时间（或面积、体积）内稀有事件发生次数的分布。
- **符号表示**： $X \sim P(\lambda)$
- **分布律**： $$P\{X = k\} = \frac{\lambda^k}{k!} e^{-\lambda}, \quad k = 0,1,2,...$$
- **期望**： $E(X) = \lambda$
- **方差**： $D(X) = \lambda$
- **泊松定理**：当n很大，p很小，且 $\lambda = np$ 适中时，二项分布可以用泊松分布近似：$$C_n^k p^k (1-p)^{n-k} \approx \frac{\lambda^k}{k!} e^{-\lambda}$$。

### 4. 几何分布
- **符号表示**： $X \sim Geom(p)$
- **分布律**： $$P\{X = k\} = (1-p)^{k-1} p, \quad k = 1,2,3,...$$
- **期望**： $$E(X) = \frac{1}{p}$$
- **方差**： $$D(X) = \frac{1-p}{p^2}$$
- **无记忆性**： $$P\{X > m+n | X > m\} = P\{X > n\}$$

### 5. 超几何分布
- **定义**：从N个产品（其中M个次品）中抽取n个，抽到的次品数X的分布。
- **符号表示**： $X \sim H(N, M, n)$
- **分布律**： $$P\{X = k\} = \frac{C_M^k C_{N-M}^{n-k}}{C_N^n}, \quad k = \max(0, n-N+M), ..., \min(n, M)$$
- **期望**： $$E(X) = n \frac{M}{N}$$
- **方差**： $$D(X) = n \frac{M}{N} (1 - \frac{M}{N}) \frac{N-n}{N-1}$$
- **注**：当 $N \to \infty$ 时，超几何分布趋于**二项分布**。

---

## 二、连续型随机变量及其分布

### 1. 均匀分布
- **定义**：在区间 [a, b] 上，随机变量X落入等长度子区间的概率相等。
- **符号表示**： $X \sim U(a, b)$
- **概率密度函数**：
  $$
  f(x) = \begin{cases}
  \frac{1}{b-a}, & a < x < b \\
  0, & \text{其他}
  \end{cases}
  $$
- **分布函数**：
  $$
  F(x) = \begin{cases}
  0, & x < a \\
  \frac{x-a}{b-a}, & a \le x < b \\
  1, & x \ge b
  \end{cases}
  $$
- **期望**： $$E(X) = \frac{a+b}{2}$$
- **方差**： $$D(X) = \frac{(b-a)^2}{12}$$

### 2. 指数分布
- **定义**：常用于描述寿命、排队等待时间等。
- **符号表示**： $X \sim Exp(\lambda)$
- **概率密度函数**：
  $$
  f(x) = \begin{cases}
  \lambda e^{-\lambda x}, & x > 0 \\
  0, & x \le 0
  \end{cases}
  $$
- **分布函数**：
  $$
  F(x) = \begin{cases}
  1 - e^{-\lambda x}, & x > 0 \\
  0, & x \le 0
  \end{cases}
  $$
- **期望**： $$E(X) = \frac{1}{\lambda}$$
- **方差**： $$D(X) = \frac{1}{\lambda^2}$$
- **无记忆性**： $$P\{X > s+t | X > s\} = P\{X > t\}$$

### 3. 正态分布（高斯分布）
- **定义**：最重要的连续分布，许多随机现象都服从或近似服从正态分布。
- **符号表示**： $X \sim N(\mu, \sigma^2)$
- **概率密度函数**：
  $$
  f(x) = \frac{1}{\sqrt{2\pi}\sigma} e^{-\frac{(x-\mu)^2}{2\sigma^2}}, \quad -\infty < x < +\infty
  $$
- **性质**：
  - 密度函数曲线关于 $x=\mu$ 对称。
  - 在 $x=\mu$ 处取得最大值 $$\frac{1}{\sqrt{2\pi}\sigma}$$。
- **期望**： $E(X) = \mu$
- **方差**： $D(X) = \sigma^2$
- **标准正态分布**：当 $\mu=0, \sigma=1$ 时，记为 $X \sim N(0,1)$，其密度函数为 $\varphi(x) = \frac{1}{\sqrt{2\pi}} e^{-x^2/2}$，分布函数为 $\Phi(x)$。
- **标准化**：若 $$X \sim N(\mu, \sigma^2)，则 Z = \frac{X-\mu}{\sigma} \sim N(0,1)$$
- **“3σ”法则**： $P\{|X-\mu| < \sigma\} \approx 0.6826$, $P\{|X-\mu| < 2\sigma\} \approx 0.9544$, $P\{|X-\mu| < 3\sigma\} \approx 0.9974$。

---

## 三、分布之间的关系

1.  **二项分布与0-1分布**： $X \sim B(n, p)$ 是n个独立同分布的 $B(1, p)$ 随机变量之和。
2.  **二项分布与泊松分布**：当n很大p很小时，$B(n, p) \approx P(\lambda=np)$。
3.  **二项分布与正态分布**：当n很大时（德莫弗-拉普拉斯中心极限定理），$B(n, p)$ 近似于 $N(np, np(1-p))$。
4.  **超几何分布与二项分布**：当N很大时，$H(N, M, n) \approx B(n, \frac{M}{N})$。
5.  **指数分布与泊松分布**：泊松过程下，事件发生的时间间隔服从指数分布。

---

## 四、总结表格

| 分布名称 | 类型 | 参数 | 分布律 / 概率密度 | 期望 | 方差 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **0-1分布** | 离散 | $p$ | $P(X=k)=p^k(1-p)^{1-k}$ | $p$ | $p(1-p)$ |
| **二项分布** | 离散 | $n, p$ | $P(X=k)=C_n^k p^k (1-p)^{n-k}$ | $np$ | $np(1-p)$ |
| **泊松分布** | 离散 | $\lambda$ | $P(X=k)=\frac{\lambda^k}{k!}e^{-\lambda}$ | $\lambda$ | $\lambda$ |
| **几何分布** | 离散 | $p$ | $P(X=k)=(1-p)^{k-1}p$ | $\frac{1}{p}$ | $\frac{1-p}{p^2}$ |
| **超几何分布** | 离散 | $N, M, n$ | $P(X=k)=\frac{C_M^k C_{N-M}^{n-k}}{C_N^n}$ | $n\frac{M}{N}$ | $n\frac{M}{N}(1-\frac{M}{N})\frac{N-n}{N-1}$ |
| **均匀分布** | 连续 | $a, b$ | $f(x)=\frac{1}{b-a}, x\in(a,b)$ | $\frac{a+b}{2}$ | $\frac{(b-a)^2}{12}$ |
| **指数分布** | 连续 | $\lambda$ | $f(x)=\lambda e^{-\lambda x}, x>0$ | $\frac{1}{\lambda}$ | $\frac{1}{\lambda^2}$ |
| **正态分布** | 连续 | $\mu, \sigma^2$ | $f(x)=\frac{1}{\sqrt{2\pi}\sigma}e^{-\frac{(x-\mu)^2}{2\sigma^2}}$ | $\mu$ | $\sigma^2$ |

---
