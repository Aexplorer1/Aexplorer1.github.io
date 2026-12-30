---
title: "漫谈线代：Section 3 — 两个核心方程问题"
published: 2025-10-12
updated: 2025-10-12
description: "本节聚焦线性代数中最核心的两个方程： 1. 齐次系统 $A\\vec{x}=0$ —— 零空间 & 基础解系 2. 非齐次系统 $A\\vec{x}=\\vec b$ —— 列空间 & 通解结构 它们不仅是方程求解的基石，更为 特征值/特征向量 等高级主题打下坚实几何与代数基础。 求解 $$ A\\vec{"
tags: ["线性代数", "Obsidian"]
lang: zh
abbrlink: obsidian-linear-algebra-03
---

> 本节聚焦线性代数中最核心的两个方程：  
> 1. 齐次系统 $A\vec{x}=0$ —— 零空间 & 基础解系  
> 2. 非齐次系统 $A\vec{x}=\vec b$ —— 列空间 & 通解结构  
>
> 它们不仅是方程求解的基石，更为 **特征值/特征向量** 等高级主题打下坚实几何与代数基础。

---
## 3.1 齐次系统 $A\vec{x}=0$ —— 零空间与基础解系

### 具体详见：问题一：Ax=0

### 3.1.1 问题背景

求解
$$
A\vec{x} = \vec{0},\qquad A\in\mathbb{R}^{m\times n}.
$$

所有解构成矩阵 $A$ 的 **零空间** $\mathrm{Null}(A)$，它是一个向量 **子空间**。

> 🗣 **Strang**：“The solution to $A\vec{x}=0$ lives in the null space. That’s a whole subspace.”

### 3.1.2 几何视角

- **Null$(A)$** 是通过原点的线/面/超平面（维度 = $n-r$）。  
- 每个自由变量对应一个“方向”：向量组 $\{\vec{v}_1,\dots,\vec{v}_{n-r}\}$ 张成该空间。  
- 若 $r=n$，则 Null$(A)=\{\vec0\}$ ⇒ 唯一解。
---

## 3.2 非齐次系统 $A\vec{x}=\vec b$ —— 列空间与通解结构

## 具体详见：问题二：Ax=b
### 3.2.1 问题背景

求解
$$
A\vec{x} = \vec b,\qquad A\in\mathbb{R}^{m\times n},~\vec b\in\mathbb{R}^m.
$$

解的存在性 & 结构由 **列空间** Col$(A)$ 与 Null$(A)$ 决定。

> 🗣 **Strang**：“The column space tells you which $\vec b$ are possible.”

### 3.2.3 几何视角

- **列空间** Col$(A)$ 是 $A\vec{x}$ 能达到的所有点。  
- 解存在 ⇔ $\vec b\in\mathrm{Col}(A)$。  
- 通解 = **特解**（一个点） + **Null$(A)$**（穿过该点的平移子空间）。

---

## 3.3 为特征值/特征向量做铺垫

### 3.3.1 齐次系统推广

- **特征向量** $v$ 满足
  $$
  A v = \lambda v
  \;\Longleftrightarrow\;
  (A - \lambda I)v = 0.
  $$
- 这恰是齐次系统 $(A-\lambda I)v=0$ 有非零解的条件 ⇒ **$\det(A-\lambda I)=0$**。

### 3.3.2 本质联系

| 主题 | 解空间 | 自由度 |
|------|--------|--------|
| Null$(A)$ | $A x = 0$ | $n - r$ |
| Eigen$(A)$ | $(A-\lambda I)x=0$ | 几何重数 |

- 特征值出现时，$(A-\lambda I)$ 的 Null 空间突然**维度增大**。  
- 理解 Null 空间机制，有助迅速掌握特征向量构造与重数概念。

---

## 🔗 小结链接
**承上启下：**
- 漫谈线代：Section 1—向量  
- 漫谈线代：Section 2—矩阵  
- **本章：Section 3—两个核心方程问题**  
- 漫谈线代：Section 4—特征值与特征向量

---
