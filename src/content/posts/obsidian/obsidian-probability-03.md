---
title: "例题"
published: 2025-10-12
updated: 2025-10-12
description: "题目 ：假设大型设备在任意长度为 $t$ 的时间内发生故障的次数 $N(t)$ 服从参数为 $\\lambda$ 的泊松过程（速率为 $\\lambda$）。 (1) 求相邻两次故障之间时间间隔 $T$ 的分布函数 $F T(t)$。 (2) 若设备已经无故障工作 $8$ 小时，继续无故障运行 $10$"
tags: ["概率论", "Obsidian"]
lang: zh
abbrlink: obsidian-probability-03
---

# 例题

> **题目**：假设大型设备在任意长度为 $t$ 的时间内发生故障的次数 $N(t)$ 服从参数为 $\lambda$ 的泊松过程（速率为 $\lambda$）。  
> (1) 求相邻两次故障之间时间间隔 $T$ 的分布函数 $F_T(t)$。  
> (2) 若设备已经无故障工作 $8$ 小时，继续无故障运行 $10$ 小时的条件概率是多少？

---

## 记号与直观说明

- $N(t)$：时间区间 $(0,t]$ 内故障的个数，已知 $N(t)\sim\operatorname{Poisson}(\lambda t)$。
    
- $T$：相邻两次故障的时间间隔（从某一时刻起到下一次故障的等待时间）。
    

---

## （1）求 $T$ 的分布函数 $F_T(t)$

1. 事件等价：  
    $${T>t}\Longleftrightarrow{\text{在 }(0,t]\ \text{内没有故障}}={N(t)=0}.$$
    
2. 因为 $N(t)\sim\operatorname{Poisson}(\lambda t)$，所以  
    $$P(T>t)=P{N(t)=0}=e^{-\lambda t},\qquad t\ge0.$$
    
3. 因而分布函数为  
    $$F_T(t)=P(T\le t)=\begin{cases}0,&t<0,\\[4pt]1-e^{-\lambda t},&t\ge0,\end{cases}$$  
    即 $T\sim\operatorname{Exp}(\lambda)$（指数分布，参数 $\lambda$）。
    

---

## （2）条件概率（利用指数分布的无记忆性）

指数分布的无记忆性：  
$$P(T>s+t\mid T>s)=P(T>t),\qquad s,t\ge0.$$  
因此当设备已无故障工作 $8$ 小时时，继续无故障 $10$ 小时的条件概率为  
$$  
\begin{aligned}  
P(\text{再无故障 10 小时}\mid\text{已无故障 8 小时})  \\
=P(T>8+10\mid T>8)  
=P(T>10)\\ =1-P(T\leq10) \\
=e^{-\lambda\cdot 10}.  
\end{aligned}  
$$

---

## 备注

计数分布：  
$$P{N(t)=k}=\frac{(\lambda t)^k}{k!}e^{-\lambda t},\qquad k=0,1,2,\dots$$

两种常见推导（可选写入答案加分）：

- **二项→泊松极限法**（直观）  
    将 $[0,t]$ 划分为 $n$ 段，每段长度 $\Delta=t/n$。令每段内发生 1 次故障的概率约为 $p=\lambda\Delta=\lambda t/n$（短段发生多次为高阶小量可忽略）。于是  
    $$N(t)\approx\operatorname{Bin}\big(n,p\big).$$  
    当 $n\to\infty$，$p\to0$ 且 $np=\lambda t$ 固定时，二项分布极限为泊松分布：  
    $$\lim_{n\to\infty}\binom{n}{k}p^k(1-p)^{n-k}=\frac{(\lambda t)^k}{k!}e^{-\lambda t}.$$
    

---

# 泊松分布的本质理解与补充

## 泊松分布 —— 定义与常用公式

**定义（概率质量函数）**  
若随机变量 $X$ 表示单位时间（或单位空间）内发生某类稀疏独立事件的次数，参数 $\lambda>0$ 表示平均发生率，则称 $X$ 服从参数为 $\lambda$ 的泊松分布，记作  
$$X\sim\operatorname{Poisson}(\lambda).$$  
其概率质量函数（PMF）为  
$$  
P(X=k)=\frac{\lambda^k}{k!}e^{-\lambda},\qquad k=0,1,2,\dots  
$$

**累积分布函数（CDF）**  
$$  
F_X(x)=P(X\le x)=\sum_{k=0}^{\lfloor x\rfloor}\frac{\lambda^k}{k!}e^{-\lambda}.  
$$

**数学期望与方差**  
$$\mathbb{E}[X]=\lambda,\qquad \operatorname{Var}(X)=\lambda.$$

**概率生成函数（PGF） / 矩母函数（MGF） / 特征函数**  
$$G_X(s)=\mathbb{E}[s^X]=\exp\big(\lambda(s-1)\big),\quad s\in\mathbb{R}.$$  
$$M_X(t)=\mathbb{E}[e^{tX}]=\exp\big(\lambda(e^{t}-1)\big).$$  
$$\varphi_X(t)=\mathbb{E}[e^{itX}]=\exp\big(\lambda(e^{it}-1)\big).$$

**重要性质（要点）**

- 支持：$k=0,1,2,\dots$。
    
- 加法性：若 $X\sim\operatorname{Poisson}(\lambda_1)$，$Y\sim\operatorname{Poisson}(\lambda_2)$ 且独立，则 $X+Y\sim\operatorname{Poisson}(\lambda_1+\lambda_2)$.
    
- 稀疏极限（常用近似）：当 $n\to\infty,\ p\to0$ 且 $np\to\lambda$ 时，  
    $$\operatorname{Bin}(n,p)\xrightarrow{d}\operatorname{Poisson}(\lambda).$$
    
- 与泊松过程的关系：若事件随时间为速率 $\lambda$ 的泊松过程，则在时长 $t$ 的区间内事件数 $N(t)\sim\operatorname{Poisson}(\lambda t)$；相邻到达间隔服从指数分布 $\operatorname{Exp}(\lambda)$（注意：**无记忆性**是指数分布的性质，而非泊松计数的直接性质）。
    


## 一、两种等价刻画（核心）

- **计数视角（Poisson）**：在任意长度为 $t$ 的时间窗内，事件次数 $N(t)\sim\operatorname{Poisson}(\lambda t)$；不重叠区间独立（Independent increments），且均值、方差均为 $\lambda t$。
    
- **间隔视角（Exponential）**：相邻事件之间的时间间隔独立同分布，服从指数分布 $T\sim\operatorname{Exp}(\lambda)$。  
    两者等价地刻画同一个泊松过程（这是理解题目中 $T$ 与 $N(t)$ 关系的关键）。
    

## 二、二项分布近似泊松

**结论**（常用近似条件）：当试验次数 $n$ 很大、单次成功概率 $p$ 很小、且 $np=\lambda$（有限常数）时，  
$$\operatorname{Bin}(n,p)\approx\operatorname{Poisson}(\lambda),$$  
即  
$$\lim_{n\to\infty}\binom{n}{k}p^k(1-p)^{n-k}=\frac{\lambda^k}{k!}e^{-\lambda}.$$

**证明要点：

- 写出二项项：  
    $$\binom{n}{k}p^k(1-p)^{n-k}  
    =\frac{n!}{k!(n-k)!}\Big(\frac{np}{n}\Big)^k\Big(1-\frac{np}{n}\Big)^{n-k}.$$
    
- 令 $np=\lambda$，并做 $n\to\infty$ 的极限，利用  
    $$\frac{n!}{(n-k)!}\sim n^k\quad (n\to\infty),\qquad \Big(1-\frac{\lambda}{n}\Big)^n\to e^{-\lambda},$$  
    得到右端 $\frac{\lambda^k}{k!}e^{-\lambda}$。  
    （考试写法：强调 $n\to\infty$ 时组合项收敛为 $n^k/k!$，并使用 $(1-\lambda/n)^n\to e^{-\lambda}$。）
    

**与教材图中语句对应**：把单位时间段分为 $n$ 个小单元，每单元发生事件的概率很小且相互独立 → 总发生次数近似二项 → 极限为泊松。此为泊松“稀疏独立事件的极限定律”。

## 三、指数分布的无记忆性

- 指数分布满足：对任意 $s,t\ge0$，  
    $$P(T>s+t\mid T>s)=\frac{P(T>s+t)}{P(T>s)}=e^{-\lambda t}=P(T>t).$$
    
- **唯一性**：只有指数分布具有无记忆性（考研理论题中常提到）。
    
- **应用**：在条件概率题中（例题第（2）问），已过去时间不改变未来的生存概率。
    

## 四、重要性质速记

- **均值 = 方差 = $\lambda t$**（刻画平均速率与波动）。
    
- **独立增量（Independent increments）**：不重叠时间区间内的计数相互独立。
    
- **可加性（Additivity）**：若两个独立泊松过程速率分别为 $\lambda_1,\lambda_2$，其叠加仍为泊松，速率为 $\lambda_1+\lambda_2$。
    
- **稀疏独立来源**：适用于“单位时间内概率很小且相互独立的突发事件”的建模。
    
- **间隔的无记忆性**：指数分布唯一具有无记忆性（在条件概率题中经常被考查）。注意：无记忆性是关于 _间隔_ 的性质，而不是计数的直接性质。

## 五、建模判断准则

当下列条件近似成立时，可选用泊松模型：

1. 事件在短时间内发生概率很小（稀疏）；
    
2. 不重叠时间段内事件数相互独立（或近似独立）；
    
3. 速率在观测窗口内近似恒定（平稳性）或可分段恒定；
    
4. 单位极小区间内同时发生两次以上的概率可以忽略。
    

若满足，计数用 $\operatorname{Poisson}(\lambda\cdot\text{length})$，相邻间隔用 $\operatorname{Exp}(\lambda)$。

---

# 小例子（直观）

- 若 $\lambda=0.1$（每小时平均 0.1 次故障），则 10 小时无故障概率为 $e^{-0.1\times10}=e^{-1}\approx0.3679$。
    
- 若把 10 小时分为 1000 个小段，用二项近似：$n=1000,p=0.0001,np=0.1$，则 $\operatorname{Bin}(1000,0.0001)\approx\operatorname{Poisson}(0.1)$。
    

---
