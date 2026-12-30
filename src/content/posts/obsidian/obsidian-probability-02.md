---
title: "连续随机变量函数分布 —— 定义法（CDF法）"
published: 2025-10-12
updated: 2025-10-12
description: "设随机变量 $X$ 的概率密度为： $$ f X(x)= \\begin{cases} \\frac12, & 1<x<0,\\\\ \\frac14, & 0\\le x<2,\\\\ 0, & \\text{其他}. \\end{cases} $$ 令 $Y = X^2$，求 $Y$ 的概率密度 $f Y(y)$。"
tags: ["概率论", "Obsidian"]
lang: zh
abbrlink: obsidian-probability-02
---

# 连续随机变量函数分布 —— 定义法（CDF法）


---

## 一、例题描述

设随机变量 $X$ 的概率密度为：

$$
f_X(x)=
\begin{cases}
\frac12, & -1<x<0,\\
\frac14, & 0\le x<2,\\
0, & \text{其他}.
\end{cases}
$$

令 $Y = X^2$，求 $Y$ 的概率密度 $f_Y(y)$。

---

## 二、分布函数法（定义法）本质

1. **目标**：求 $F_Y(y)=P\{Y\le y\}$，再对 $y$ 求导得密度 $f_Y(y)=F_Y'(y)$。  
2. **核心思想**：把关于 $Y$ 的事件“拉回”到 $X$ 轴上，用已有的 $f_X(x)$ 做积分：

$$
F_Y(y)
= P\{g(X)\le y\}
= \int_{\{x: g(x)\le y\}} f_X(x)\,dx.
$$

3. **可视化理解**：
   - 在 $y=g(x)$ 曲线上画水平线 $y=y_0$；
   - 看这条线以下的图像映射到 $x$ 轴上的哪些区域；
   - 用 $f_X(x)$ 在这些区间积分。

4. **注意非单调情形**：
   - 若 $g(x)$ 非单调（如 $g(x)=x^2$），则需分段求解；
   - 解 $g(x)=y$ 得到多根，结合 $f_X(x)$ 的支持集筛选有效解。

---

## 三、步骤详解（以 $Y = X^2$ 为例）

1. 写出分布函数：
   $$
   F_Y(y) = P(Y \le y) = P(X^2 \le y)
   $$

2. 解不等式 $X^2 \le y$：
   - 等价于 $-\sqrt y \le X \le \sqrt y$；
   - 结合 $X$ 的支持集 $(-1,0)\cup[0,2)$，对不同 $y$ 分段讨论。

---

### （1）当 $y<0$ 时：

无解，$F_Y(y) = 0$。

---

### （2）当 $0 \le y < 1$ 时：

两个根都在支持集内：

$$
F_Y(y) = P(-\sqrt y \le X \le \sqrt y)
= \int_{-\sqrt y}^0 \frac12\,dx + \int_0^{\sqrt y} \frac14\,dx
= \frac12 \sqrt y + \frac14 \sqrt y
= \frac34 \sqrt y
$$

---

### （3）当 $1 \le y < 4$ 时：

$-\sqrt y < -1$ 不在支持中，只保留正根：

$$
F_Y(y) = P(0 \le X \le \sqrt y)
= \int_0^{\sqrt y} \frac14\,dx
= \frac14 \sqrt y
$$

---

### （4）当 $y \ge 4$ 时：

整个支持区间都被覆盖：

$$
F_Y(y) = 1
$$

---

## 四、汇总 $F_Y(y)$ 表达式

$$
F_Y(y) =
\begin{cases}
0, & y < 0, \\\\
\frac34 \sqrt y, & 0 \le y < 1, \\\\
\frac14 \sqrt y, & 1 \le y < 4, \\\\
1, & y \ge 4.
\end{cases}
$$

---

## 五、求概率密度函数 $f_Y(y)$

$$
f_Y(y) = \frac{d}{dy}F_Y(y)
= \begin{cases}
\frac{3}{8\sqrt y}, & 0 < y < 1, \\\\
\frac{1}{8\sqrt y}, & 1 < y < 4, \\\\
0, & \text{其他}.
\end{cases}
$$

---

## 六、本质小结

本质上是在把原来由 $f_X(x)$ 刻画的“概率微元”

$$
f_X(x)\,dx
$$

通过映射

$$
y = g(x)
$$

“搬运”到 $y$ 轴上，变成

$$
f_Y(y)\,dy
$$

——只是中间要经过两步：

---

### 1. **拉回事件**

$$
F_Y(y)=P\{Y\le y\}
=P\{g(X)\le y\}
=\int_{\{x:g(x)\le y\}} f_X(x)\,dx.
$$

这一步把“在 $y$ 轴上看 $Y\le y$”的事件，转换成“在 $x$ 轴上 $g(x)\le y$”的区间积分。

---

### 2. **求密度**

$$
f_Y(y)
=\frac{d}{dy}F_Y(y),
$$

或者更快捷地用 Jacobian 公式：

$$
f_Y(y)
=\sum_{x_i:g(x_i)=y}\frac{f_X(x_i)}{\bigl|g'(x_i)\bigr|}.
$$

---

所以，你的理解很到位 —— 我们只是把原来的概率密度“按 $g$”搬到新的坐标系里，但为了保证“概率不变”，中间要把事件预像找出来（CDF法），或者算上局部伸缩因子（Jacobian法）。

---

> ✅ 提示：此法适用于所有连续随机变量的函数变换问题，尤其当函数 $g(x)$ 非单调时更应优先使用定义法。
