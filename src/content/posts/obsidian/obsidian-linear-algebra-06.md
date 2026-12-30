---
title: "📐 Strang 教授讲解的矩阵乘法（列运算法）"
published: 2025-10-12
updated: 2025-10-12
description: "——by Aexplorer 矩阵乘法 $AB$ 的第 $j$ 列，是 $A$ 的列向量按 $B$ 第 $j$ 列的系数加权求和。 定义两个矩阵： $$ A = \\begin{bmatrix} 1 & 0 & 2 \\\\ 2 & 1 & 0 \\\\ 0 & 3 & 1 \\end{bmatrix}, \\q"
tags: ["线性代数", "Obsidian"]
lang: zh
abbrlink: obsidian-linear-algebra-06
---

***——by Aexplorer***
# 列视角思路总览

> **矩阵乘法 $AB$ 的第 $j$ 列，是 $A$ 的列向量按 $B$ 第 $j$ 列的系数加权求和。**

---

## ✏️ 示例：两个 $3 \times 3$ 矩阵相乘

定义两个矩阵：

$$
A = \begin{bmatrix}
1 & 0 & 2 \\
2 & 1 & 0 \\
0 & 3 & 1
\end{bmatrix}, \quad
B = \begin{bmatrix}
1 & 2 & 0 \\
0 & -1 & 4 \\
3 & 1 & 5
\end{bmatrix}
$$

我们要计算：

$$
C = AB
$$

 **列运算时：盯住右边矩阵，即B**。

---

## 🧮 第一步：看 $B$ 的第一列

$$
\vec{b}_1 = \begin{bmatrix} 1 \\ 0 \\ 3 \end{bmatrix}
$$

我们用这个向量告诉我们如何线性组合 $A$ 的三列：

$$
C_1 = 1 \cdot A_1 + 0 \cdot A_2 + 3 \cdot A_3
$$

即：

$$
C_1 = 1 \cdot 
\begin{bmatrix} 1 \\ 2 \\ 0 \end{bmatrix}
+ 3 \cdot
\begin{bmatrix} 2 \\ 0 \\ 1 \end{bmatrix}
=
\begin{bmatrix} 1 \\ 2 \\ 0 \end{bmatrix}
+ 
\begin{bmatrix} 6 \\ 0 \\ 3 \end{bmatrix}
=
\begin{bmatrix} 7 \\ 2 \\ 3 \end{bmatrix}
$$

---

## 🧮 第二步：看 $B$ 的第二列

$$
\vec{b}_2 = \begin{bmatrix} 2 \\ -1 \\ 1 \end{bmatrix}
$$

对应线性组合：

$$
C_2 = 2 \cdot A_1 - 1 \cdot A_2 + 1 \cdot A_3
$$

计算：

$$
\begin{aligned}
2 \cdot A_1 &= \begin{bmatrix} 2 \\ 4 \\ 0 \end{bmatrix} \\
-1 \cdot A_2 &= \begin{bmatrix} 0 \\ -1 \\ -3 \end{bmatrix} \\
1 \cdot A_3 &= \begin{bmatrix} 2 \\ 0 \\ 1 \end{bmatrix}
\end{aligned}
$$

相加得：

$$
C_2 = \begin{bmatrix} 4 \\ 3 \\ -2 \end{bmatrix}
$$

---

## 🧮 第三步：看 $B$ 的第三列

$$
\vec{b}_3 = \begin{bmatrix} 0 \\ 4 \\ 5 \end{bmatrix}
$$

对应线性组合：

$$
C_3 = 0 \cdot A_1 + 4 \cdot A_2 + 5 \cdot A_3
$$

计算：

$$
C_3 = 
\begin{bmatrix} 0 \\ 4 \\ 12 \end{bmatrix}
+ 
\begin{bmatrix} 10 \\ 0 \\ 5 \end{bmatrix}
=
\begin{bmatrix} 10 \\ 4 \\ 17 \end{bmatrix}
$$

---

## ✅ 最终结果矩阵

$$
AB = C = 
\begin{bmatrix}
7 & 4 & 10 \\
2 & 3 & 4 \\
3 & -2 & 17
\end{bmatrix}
$$

---

## 📌 总结

- 每一列 $\vec{b}_j$ 告诉你该怎么组合 $A$ 的列；
- 把 $A$ 的列当“材料”，$B$ 的列当“配方”；
- 用 $B$ 的每一列，对 $A$ 的所有列做线性组合，就得到结果矩阵的每一列。


---
---


#  矩阵乘法的“行视角”理解法（Row Picture）

---

## 🎯 核心思想

> **结果矩阵 $C = AB$ 的第 $i$ 行，是 $A$ 的第 $i$ 行 与 $B$ 的每一列做点积所得。**

---

## ✏️ 示例：两个 $3 \times 3$ 矩阵相乘

设：

$$
A = \begin{bmatrix}
1 & 0 & 2 \\
2 & 1 & 0 \\
0 & 3 & 1
\end{bmatrix}, \quad
B = \begin{bmatrix}
1 & 2 & 0 \\
0 & -1 & 4 \\
3 & 1 & 5
\end{bmatrix}
$$

我们要计算：

$$
C = AB
$$
 **行运算时：盯住左边矩阵，即A**。
 
---
### 步骤1：计算 $C$ 的第一行
$A$ 的第一行 $A_{1*} = \begin{bmatrix} 1 & 0 & 2 \end{bmatrix}$  
$C$ 的第一行为 $B$ 的行向量的线性组合：
$$
\begin{aligned}
C_{1*} &= 1 \cdot B_{1*} + 0 \cdot B_{2*} + 2 \cdot B_{3*} \\
&= 1 \cdot \begin{bmatrix} 1 & 2 & 0 \end{bmatrix} + 2 \cdot \begin{bmatrix} 3 & 1 & 5 \end{bmatrix} \\
&= \begin{bmatrix} 1 & 2 & 0 \end{bmatrix} + \begin{bmatrix} 6 & 2 & 10 \end{bmatrix} \\
&= \begin{bmatrix} 7 & 4 & 10 \end{bmatrix}
\end{aligned}
$$

### 步骤2：计算 $C$ 的第二行
$A$ 的第二行 $A_{2*} = \begin{bmatrix} 2 & 1 & 0 \end{bmatrix}$  
$$
\begin{aligned}
C_{2*} &= 2 \cdot B_{1*} + 1 \cdot B_{2*} + 0 \cdot B_{3*} \\
&= 2 \cdot \begin{bmatrix} 1 & 2 & 0 \end{bmatrix} + 1 \cdot \begin{bmatrix} 0 & -1 & 4 \end{bmatrix} \\
&= \begin{bmatrix} 2 & 4 & 0 \end{bmatrix} + \begin{bmatrix} 0 & -1 & 4 \end{bmatrix} \\
&= \begin{bmatrix} 2 & 3 & 4 \end{bmatrix}
\end{aligned}
$$

### 步骤3：计算 $C$ 的第三行
$A$ 的第三行 $A_{3*} = \begin{bmatrix} 0 & 3 & 1 \end{bmatrix}$  
$$
\begin{aligned}
C_{3*} &= 0 \cdot B_{1*} + 3 \cdot B_{2*} + 1 \cdot B_{3*} \\
&= 3 \cdot \begin{bmatrix} 0 & -1 & 4 \end{bmatrix} + 1 \cdot \begin{bmatrix} 3 & 1 & 5 \end{bmatrix} \\
&= \begin{bmatrix} 0 & -3 & 12 \end{bmatrix} + \begin{bmatrix} 3 & 1 & 5 \end{bmatrix} \\
&= \begin{bmatrix} 3 & -2 & 17 \end{bmatrix}
\end{aligned}
$$

---

## 结果验证
$$
C = \begin{bmatrix}
7 & 4 & 10 \\
2 & 3 & 4 \\
3 & -2 & 17
\end{bmatrix}
$$
与列视角计算结果一致。

---


---

## 行视角与列视角的数学对偶性

| 特性       | 列视角                                      | 行视角                                      |
| -------- | ---------------------------------------- | ---------------------------------------- |
| **计算单元** | $B$ 的列向量                                 | $A$ 的行向量                                 |
| **组合方式** | $A$ 的列向量的线性组合                            | $B$ 的行向量的线性组合                            |
| **结果结构** | $C$ 的列是 $\mathbb{R}^m$ 中的向量              | $C$ 的行是 $\mathbb{R}^p$ 中的余向量             |
| **代数操作** | 矩阵右乘向量                                   | 矩阵左乘行向量                                  |
| **空间映射** | $\text{col}(AB) \subseteq \text{col}(A)$ | $\text{row}(AB) \subseteq \text{row}(B)$ |

这种对偶性反映了线性代数中列空间与行空间的对称关系，也是秩等式 $\text{rank}(A) = \text{rank}(A^T)$ 的深层体现。

---
