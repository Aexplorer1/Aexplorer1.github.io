---
title: "各种子式归纳"
published: 2025-07-08
updated: 2025-07-08
description: "我们以一个 $3 \\times 3$ 实矩阵为例，依次说明以下五个概念： ✅ 子式（Minor） ✅ 余子式（Minor of an element） ✅ 代数余子式（Cofactor） ✅ $k$ 阶主子式（Principal Minor） ✅ 顺序主子式（Leading Principal Mi"
tags: ["线性代数", "Obsidian"]
lang: zh
abbrlink: obsidian-linear-algebra-02
---

我们以一个 $3 \times 3$ 实矩阵为例，依次说明以下五个概念：

- ✅ 子式（Minor）
- ✅ 余子式（Minor of an element）
- ✅ 代数余子式（Cofactor）
- ✅ $k$ 阶主子式（Principal Minor）
- ✅ 顺序主子式（Leading Principal Minor）

---

## 🔢 示例矩阵

令矩阵 $A$ 为：

$$
A =
\begin{bmatrix}
1 & 2 & 3 \\
4 & 5 & 6 \\
7 & 8 & 9
\end{bmatrix}
$$

---

## 1️⃣ 子式（Minor）

> 从 $A$ 中任意选取 $k$ 行 $k$ 列组成的 $k \times k$ 子矩阵的行列式，称为 $k$ 阶子式。

🔹 示例：取第 1、3 行和第 1、3 列：

$$
\begin{vmatrix}
1 & 3 \\
7 & 9
\end{vmatrix}
= 1 \cdot 9 - 3 \cdot 7 = 9 - 21 = -12
$$

---

## 2️⃣ 余子式（Minor of an element）

> 元素 $a_{ij}$ 的余子式是指将其所在的第 $i$ 行和第 $j$ 列删去后，余下 $(n-1)\times(n-1)$ 子矩阵的行列式。记作 $M_{ij}$。

🔹 示例：$a_{23} = 6$，位于第 2 行第 3 列

删去第 2 行、第 3 列后得到：

$$
\begin{vmatrix}
1 & 2 \\
7 & 8
\end{vmatrix}
= 1 \cdot 8 - 2 \cdot 7 = 8 - 14 = -6
$$

即：$M_{23} = -6$

---

## 3️⃣ 代数余子式（Cofactor）

> 元素 $a_{ij}$ 的代数余子式定义为 $A_{ij} = (-1)^{i+j} M_{ij}$

🔹 示例：继续上例 $a_{23} = 6$，其代数余子式为：

$$
A_{23} = (-1)^{2+3} \cdot (-6) = -1 \cdot (-6) = 6
$$

---

## 4️⃣ $k$ 阶主子式（Principal Minor）

> 任取相同行列编号的 $k$ 行和 $k$ 列所构成的 $k \times k$ 子矩阵的行列式，称为 **$k$ 阶主子式**。
### 🔹 $k = 1$ 的主子式（1 阶）

从 ${1,2,3}$ 中任选一个行号 $i$，再选列号 $i$，即可构成一个 $1 \times 1$ 主子式（主对角线上的元素）：

- 取行列号 $1$：$\begin{vmatrix} a_{11} \end{vmatrix} = \begin{vmatrix} 1 \end{vmatrix} = 1$
    
- 取行列号 $2$：$\begin{vmatrix} a_{22} \end{vmatrix} = \begin{vmatrix} 5 \end{vmatrix} = 5$
    
- 取行列号 $3$：$\begin{vmatrix} a_{33} \end{vmatrix} = \begin{vmatrix} 9 \end{vmatrix} = 9$
    

✅ 所有 1 阶主子式：

- $1$, $5$, $9$
    
---
### 🔹 $k = 2$ 的主子式（2 阶）

从 $\{1,2,3\}$ 中任取两个**相同编号**的行列号，例如 $\{1,2\}$、$\{1,3\}$、$\{2,3\}$，构成对应的 $2 \times 2$ 子矩阵并求其行列式。

---

1. 选 $\{1,2\}$ 行和列：

$$
\begin{vmatrix}
1 & 2 \\
4 & 5
\end{vmatrix}
= 1 \cdot 5 - 2 \cdot 4 = 5 - 8 = \boxed{-3}
$$

---

2. 选 $\{1,3\}$ 行和列：

$$
\begin{vmatrix}
1 & 3 \\
7 & 9
\end{vmatrix}
= 1 \cdot 9 - 3 \cdot 7 = 9 - 21 = \boxed{-12}
$$

---

3. 选 $\{2,3\}$ 行和列：

$$
\begin{vmatrix}
5 & 6 \\
8 & 9
\end{vmatrix}
= 5 \cdot 9 - 6 \cdot 8 = 45 - 48 = \boxed{-3}
$$

✅ 所有 2 阶主子式为：

- $-3$, $-12$, $-3$

---

### 🔹 $k = 3$ 的主子式（3 阶）

即整个矩阵的行列式（取 $\{1,2,3\}$ 行和 $\{1,2,3\}$ 列）：

$$
\begin{vmatrix}
1 & 2 & 3 \\
4 & 5 & 6 \\
7 & 8 & 9
\end{vmatrix}
$$

---

## 5️⃣ 顺序主子式（Leading Principal Minor）

> 特指：取矩阵的前 $k$ 行和前 $k$ 列组成的主子式。

🔹 示例：

- $1$ 阶顺序主子式：$\begin{vmatrix} 1 \end{vmatrix} = 1$
- $2$ 阶顺序主子式：$\begin{vmatrix} 1 & 2 \\ 4 & 5 \end{vmatrix} = -3$
- $3$ 阶顺序主子式：$\begin{vmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{vmatrix} = 0$

---

## 🧾 总结对比表

| 概念               | 含义描述                                                 | 示例计算（对 $A$）                       |
|--------------------|----------------------------------------------------------|------------------------------------------|
| 子式               | 任意选 $k$ 行 $k$ 列的子矩阵行列式                       | $\begin{vmatrix}1 & 3 \\ 7 & 9\end{vmatrix} = -12$ |
| 余子式 $M_{ij}$    | 删第 $i$ 行第 $j$ 列，余下子矩阵的行列式                 | $M_{23} = -6$                             |
| 代数余子式 $A_{ij}$| $A_{ij} = (-1)^{i+j} M_{ij}$                             | $A_{23} = 6$                              |
| $k$ 阶主子式       | 行号 = 列号的 $k \times k$ 子式                         | $\begin{vmatrix}1 & 2 \\ 4 & 5\end{vmatrix} = -3$ |
| 顺序主子式         | 前 $k$ 行与前 $k$ 列组成的主子式                         | $3$ 阶顺序主子式 = $0$                    |

---
