---
title: "DFS经典例题"
published: 2025-11-17
updated: 2025-11-17
description: "6. 修改递归方式实现的图的深度优先搜索（DFS）算法，将输出（访问）顶点信息的语句移到退出递归前（即执行输出语句后立刻退出递归）。采用修改后的算法遍历有向无环图 \\( G \\)，若输出结果中包含 \\( G \\) 中的全部顶点，则输出的顶点序列是 \\( G \\) 的（ ）。 A. 拓扑有序序列 B."
tags: ["数据结构", "Obsidian"]
lang: zh
abbrlink: obsidian-data-structures-03
---

## 真题题目
6. 修改递归方式实现的图的深度优先搜索（DFS）算法，将输出（访问）顶点信息的语句移到退出递归前（即执行输出语句后立刻退出递归）。采用修改后的算法遍历有向无环图 \( G \)，若输出结果中包含 \( G \) 中的全部顶点，则输出的顶点序列是 \( G \) 的（ ）。

A. 拓扑有序序列  
B. 逆拓扑有序序列  
C. 广度优先搜索序列  
D. 深度优先搜索序列  

**答案：B**

## 算法代码对比

### 标准DFS实现（先访问后递归）
```cpp
void DFS(Graph &G, int v, bool visited[]) {
    visited[v] = true;
    visit(v);  // 在这里输出顶点 v
    for (int w = G.FirstNeighbor(v); w >= 0; w = G.NextNeighbor(v, w)) {
        if (!visited[w]) {
            DFS(G, w, visited);
        }
    }
}
```

### 修改后的DFS实现（先递归后访问）
```cpp
void DFS_mod(Graph &G, int v, bool visited[]) {
    visited[v] = true;
    for (int w = G.FirstNeighbor(v); w >= 0; w = G.NextNeighbor(v, w)) {
        if (!visited[w]) {
            DFS_mod(G, w, visited);
        }
    }
    visit(v);  // 在递归返回前输出顶点 v
}
```

## 关键分析

### 执行顺序差异
- **标准DFS**：进入顶点立即访问 → 递归处理邻接点
- **修改后DFS**：先递归处理所有邻接点 → 返回前访问当前顶点

### 对有向无环图(DAG)的影响
对于边 `v → w`：
- 修改后的DFS会先递归处理 `w` 及其后继
- 输出顺序：`w` 先于 `v` 被输出

### 与拓扑排序的关系
- **拓扑排序**：如果 `v → w`，则 `v` 在 `w` 之前
- **逆拓扑排序**：如果 `v → w`，则 `w` 在 `v` 之前

修改后的DFS输出顺序正好满足**逆拓扑排序**的条件。

## 核心结论
> 在DAG中，将DFS的输出语句移到递归返回前，得到的顶点序列是原图的**逆拓扑有序序列**。
