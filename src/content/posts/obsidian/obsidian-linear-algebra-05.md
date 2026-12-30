---
title: "一、 $A\\vec{x} = \\vec{0}$ 的解结构"
published: 2025-06-26
updated: 2025-06-26
description: "求解齐次线性方程组 $$ A\\vec{x} = \\vec{0}, \\quad A = \\begin{bmatrix} 1 & 2 & 3 & 4 \\\\ 2 & 4 & 6 & 8 \\\\ 1 & 1 & 1 & 1 \\end{bmatrix} \\in\\mathbb{R}^{3\\times4}. $$ "
tags: ["线性代数", "Obsidian"]
lang: zh
abbrlink: obsidian-linear-algebra-05
---

# 一、 $A\vec{x} = \vec{0}$ 的解结构

---

### ✅ 问题背景

求解齐次线性方程组

$$
A\vec{x} = \vec{0}, 
\quad
A = 
\begin{bmatrix}
1 & 2 & 3 & 4 \\
2 & 4 & 6 & 8 \\
1 & 1 & 1 & 1
\end{bmatrix}
\in\mathbb{R}^{3\times4}.
$$

目标是找出所有 $\vec{x}\in\mathbb{R}^4$，组成 **零空间** $\mathrm{Null}(A)$。

> 🗣 **Strang 原话**  
> “The solution to $A\vec{x}=0$ lives in the null space. That’s a whole subspace.”  
> **翻译**：$A\vec{x}=0$ 的所有解构成 null space，一个完整的子空间。

---

### 🧮 步骤一 — 化简矩阵（Gaussian elimination）

对 $A$ 逐步行变换，化为行最简阶梯形（RREF）：

1. $R_2\leftarrow R_2 - 2R_1$  
2. $R_3\leftarrow R_3 - R_1$  
3. $R_3\leftarrow -R_3$  
4. $R_1\leftarrow R_1 - 2R_3$

得到

$$
\mathrm{RREF}(A)
=
\begin{bmatrix}
1 & 0 & -1 & -2 \\
0 & 1 &  2 &  3 \\
0 & 0 &  0 &  0
\end{bmatrix}
\;=\; [\,I_2\;\;F\,].
$$

---

### 📌 步骤二 — 识别主元列 & 自由变量

- **主元列**：第 1 列 ($x_1$)、第 2 列 ($x_2$)  
- **自由列**：第 3 列 ($x_3$)、第 4 列 ($x_4$)  
- 秩 $\displaystyle r=2$，自由变量个数 $n-r=4-2=2$  

> 🗣 **Strang 原话**  
> “Each free variable adds a new dimension to the solution space.”  
> **翻译**：每一个自由变量都增加了解空间的一个维度。

---

### 🧠 步骤三 — 回代求基础解系（basic solutions）

由 RREF 得两行方程：

$$
\begin{cases}
x_1 \;-\; x_3 \;-\; 2x_4 = 0,\\
x_2 \;+\; 2x_3 \;+\; 3x_4 = 0.
\end{cases}
$$

令自由变量

$$
x_3 = s,\quad x_4 = t,
$$

则

$$
\begin{aligned}
x_1 &= s + 2t,\\
x_2 &= -2s -3t,
\end{aligned}
\quad
\vec{x} = 
\begin{bmatrix}
x_1\\ x_2\\ x_3\\ x_4
\end{bmatrix}
= s
\begin{bmatrix}
1\\ -2\\ 1\\ 0
\end{bmatrix}
+ t
\begin{bmatrix}
2\\ -3\\ 0\\ 1
\end{bmatrix}.
$$

> 🗣 **Strang 原话**  
> “These basic solutions span the null space.”  
> **翻译**：这些基础解张成了 null space。

故基础解系（null space 基）为

$$
\left\{
\begin{bmatrix}1\\ -2\\ 1\\ 0\end{bmatrix},
\begin{bmatrix}2\\ -3\\ 0\\ 1\end{bmatrix}
\right\}.
$$


> 🗣 “Every solution to $A\vec{x}=0$ is a combination of these special vectors. That’s the beauty of linear algebra.”  
> **翻译**：$A\vec{x}=0$ 的每一个解，都是这些特殊向量的组合。这正是线性代数的美妙之处。
> 

---


# 二、 💻 MATLAB 求解流程（拓展）

#### 🛠 第一步：化简为行最简形式 RREF

我们希望将矩阵 $A$ 化为如下的标准形：

$$
A \xrightarrow{\text{行初等变换}} R = 
\begin{bmatrix}
I_r & F \\
0 & 0
\end{bmatrix},
$$

其中：

- $I_r$ 是 $r \times r$ 的单位矩阵，表示主元变量（pivot variables）所在列；
- $F$ 是 $r \times (n-r)$ 的子矩阵，对应自由变量（free variables）在主元方程中的系数；
- 零行表示该系统为齐次系统，右侧恒等于零。

此操作本质上是对方程组进行**高斯-若尔当消元（Gaussian-Jordan elimination）**，目标是将系统结构简化，以便直接从中读取变量间的关系。

---

#### 🛠 第二步：推导 Null(A) 的基底结构

考虑我们已经得到的矩阵形式：

$$
\begin{bmatrix}
I_r & F
\end{bmatrix}
\cdot
\begin{bmatrix}
\vec{x}_p \\
\vec{x}_f
\end{bmatrix}
=
\vec{0}
$$

- 其中 $\vec{x}_p$ 表示主元变量（对应 $I_r$）
- $\vec{x}_f$ 表示自由变量（对应 $F$）

根据矩阵乘法可得：

$$
I_r \cdot \vec{x}_p + F \cdot \vec{x}_f = 0
\quad \Rightarrow \quad
\vec{x}_p = -F \cdot \vec{x}_f
$$

将其还原为完整变量向量：

$$
\vec{x} = 
\begin{bmatrix}
\vec{x}_p \\
\vec{x}_f
\end{bmatrix}
=
\begin{bmatrix}
- F \\
I_{n-r}
\end{bmatrix}
\cdot \vec{x}_f
$$

因此，**Null(A) 的一组基底**正是矩阵：

$$
N =
\begin{bmatrix}
- F \\
I_{n - r}
\end{bmatrix}
$$

该矩阵的每一列对应一个自由变量取 1，其它取 0 的基础解。

---

> 🗣 **数学解释总结**
> 
> 1. `rref(A)` 本质上是找出主元变量与自由变量的线性关系；
> 2. 将自由变量作为参数变量后，构造出 Null(A) 的显式基；
> 3. 每一个基础解对应于自由变量空间 $\mathbb{R}^{n - r}$ 中的一个单位向量方向；
> 4. 最终解空间为 Null(A) 的**所有线性组合**，即其张成的子空间。

---


# 三、重要基础概念总结

还是以矩阵$A$为例$$A = \begin{bmatrix} 1 & 2 & 3 & 4 \\ 2 & 4 & 6 & 8 \\ 1 & 1 & 1 & 1 \end{bmatrix}$$

其秩为 $\mathrm{rank}(A) = 2$，共 $m=3$ 行、$n=4$ 列。

---

## 🔹 什么是子空间（Subspace）

> **定义回顾**：一个集合 $V\subseteq\mathbb{R}^n$ 是一个子空间，当且仅当它满足：
> 
> 1. 含零向量：$\vec{0} \in V$
>     
> 2. 加法封闭：若 $\vec{u}, \vec{v} \in V$，则 $\vec{u} + \vec{v} \in V$
>     
> 3. 数乘封闭：若 $\vec{u} \in V, ; c \in \mathbb{R}$，则 $c\vec{u} \in V$
>     

你可以把子空间理解为穿过原点的“空间方向集合”，所有向量“指向”的方向可以无限放大缩小。

---

## 🔹 1. 列空间 $\mathrm{Col}(A)$

### ✅ 定义：

列空间就是矩阵 $A$ 的所有列向量所张成的空间：

$$\mathrm{Col}(A) = \mathrm{span}\{\vec{a}_1, \vec{a}_2, \vec{a}_3, \vec{a}_4\} \subseteq \mathbb{R}^3$$

也就是所有可以写成 $A\vec{x}$ 的向量的集合。

### 📐 几何意义：

- 在 $A\vec{x} = \vec{b}$ 中，$A\vec{x}$ 的所有可能结果就是列空间
    
- 所以是否有解完全取决于 $\vec{b} \in \mathrm{Col}(A)$ 是否成立
    

> 🗣 **Strang 教授经典语录**：  
> “The column space tells you which $\vec{b}$ are possible.”  
> **翻译**：列空间告诉你，哪些右端向量 $\vec{b}$ 是方程可以达到的。

### 📊 本例中：

我们知道 $A$ 的秩是 2，说明列空间是 $\mathbb{R}^3$ 中的一个二维平面。它代表了所有可以通过 $A$ 的列线性组合到达的点。

---

## 🔹 2. 零空间 $\mathrm{Null}(A)$

### ✅ 定义：

零空间是所有解齐次方程 $A\vec{x} = 0$ 的向量集合：

$$\mathrm{Null}(A) = \{\vec{x} \in \mathbb{R}^n : A\vec{x} = 0\}$$

也叫**解空间**、**核空间**。

### 📐 几何意义：

- 所有可以“使得 Ax=0 成立”的方向向量
    
- 是穿过原点的向量空间，是一个子空间
    
- 是自由变量的线性组合空间
    

> 🧠 **来自你评论区那位同学的理解（总结非常到位）**：
> 
> > “我们任意选择自由元位置元素的值，再由约束方程组确定的向量，勾画出构成零空间的子空间。”
> 
> 意思就是自由变量决定了维度，主元变量由它们控制。

### 📊 本例中：

- $n=4$，秩 $r=2$，则 $\dim(\mathrm{Null}(A)) = 4 - 2 = 2$
    
- 也就是说，零空间是 $\mathbb{R}^4$ 中的一个二维子空间
    
- 所有解 $\vec{x}$ 都可以写成两个基础解的线性组合：
    $$\vec{x} = s \cdot \begin{bmatrix}1\\-2\\1\\0\end{bmatrix} + t \cdot \begin{bmatrix}2\\-3\\0\\1\end{bmatrix}$$

---

## 🔹 3. 行空间 $\mathrm{Row}(A)$

### ✅ 定义：

行空间是矩阵的所有行向量张成的子空间（看作 $\mathbb{R}^n$ 中的向量）：

$$\mathrm{Row}(A) = \mathrm{span}\{\text{rows of }A\} \subseteq \mathbb{R}^4$$

### 📐 几何意义：

- 与列空间对偶
    
- 实际上在消元中保留下来的非零行，就是行空间的一组基
    
- 描述的是方程中的“限制关系”
    

> 🗣 **Strang 原话**：
> 
> “The pivot rows survive elimination, and they form the row space.”

### 📊 本例中：

- $A$ 有 3 行，但秩为 2 ⇒ 只有 2 行线性无关
    
- 所以行空间是 $\mathbb{R}^4$ 中的一个二维平面
    
- 和零空间一样也在 $\mathbb{R}^4$ 中，但它们是**正交**的（下面会讲）
    

---

## 🔹 4. 左零空间（Left Null Space）

### ✅ 定义：

左零空间是所有使得 $\vec{y}^T A = 0$ 的 $\vec{y} \in \mathbb{R}^m$ 向量构成的集合：

$$\mathrm{LeftNull}(A) = \{\vec{y} \in \mathbb{R}^m : \vec{y}^T A = 0\}$$

也就是 **$A^T \vec{y} = 0$ 的解空间**

### 📐 几何意义：

- 是 $A$ 的转置矩阵的 null space
    
- 所有使 $A$ 的行向量线性组合结果为零的“权重向量”
    
- 和 **列空间正交**
    

> 🧠 你评论区那位同学总结得非常透彻：

>  “它们代表了空间中‘不符合’约束关系的方向”，“它们是与空间中合法约束正交的方向”。

这就是**正交补空间的意义**：找不到合法解的方向，构成的也是一个完整空间。

### 📊 本例中：

- $m = 3$，秩 $r = 2$ ⇒ $\dim(\mathrm{LeftNull}(A)) = m - r = 1$
    
- 所以左零空间是 $\mathbb{R}^3$ 中的一条直线方向
    

---

## 🔁 它们之间的正交关系（Orthogonal Complements）

Strang 教授强调了正交关系是这些空间的核心结构：

- $\mathrm{Null}(A)$ ⊥ $\mathrm{Row}(A)$ （都在 $\mathbb{R}^n$ 中）
    
- $\mathrm{LeftNull}(A)$ ⊥ $\mathrm{Col}(A)$ （都在 $\mathbb{R}^m$ 中）
    

即：

- 任何零空间向量都与行空间中的每个向量正交
    
- 任何左零空间向量都与列空间中的每个向量正交
    

这解释了为什么你在 MATLAB 的 `null` 或 `orth` 输出中，经常看到彼此正交的向量组。

---

## 🔗 秩-零度定理（Rank–Nullity Theorem）

最后总结一下连接这些空间的黄金法则：
$$
\text{rank}(A) + \dim(\text{Null}(A)) = n$$
$$\text{rank}(A^T) + \dim(\text{LeftNull}(A)) = m$$

它们告诉我们，**每一个变量（列）不是主元变量，就是自由变量**；**每一个方向（行）要么用来约束解空间，要么逃脱约束变成左零空间的一部分。**

---

## ✅ 总结

你理解得很好：这些子空间，是线性代数的四根支柱。

- 列空间：你想达到的目标
    
- 零空间：你能自由变化的方向
    
- 行空间：方程所施加的限制
    
- 左零空间：完全无法满足方程的方向
    

> 🎓 Strang 的终极金句：
> 
> “We must find a basis of the space. That’s how we understand the full geometry of the problem.”  
> **我们必须找到空间的基底，这样我们才能完整理解问题的几何结构。**

**这些“空间的基底”就是线性代数之所以美妙的本质。理解它们，等于理解了整个线性系统的结构。**

---
