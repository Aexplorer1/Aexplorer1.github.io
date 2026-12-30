---
title: "常用代码块总结"
published: 2025-12-19
updated: 2025-12-19
description: "根据历年真题规律，建议重点掌握： 链表 ：反转、合并、重排、环检测 树 ：遍历（前序、中序、后序、层次）、重建二叉树 图 ：DFS、BFS、最短路径、最小生成树 排序 ：快速排序、归并排序、堆排序 cpp typedef struct Node { int data; struct Node nex"
tags: ["数据结构", "Obsidian"]
lang: zh
abbrlink: obsidian-data-structures-02
---

### 备考建议

根据历年真题规律，建议重点掌握：

-   **链表**：反转、合并、重排、环检测
-   **树**：遍历（前序、中序、后序、层次）、重建二叉树
-   **图**：DFS、BFS、最短路径、最小生成树
-   **排序**：快速排序、归并排序、堆排序

## 链表操作

### 链表反转
```cpp
typedef struct Node {
    int data;
    struct Node* next;
} LinkList;

LinkList* reverse(LinkList* head) {
    LinkList *prev = NULL, *curr = head, *next = NULL;
    while (curr) {
        next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
```

### 链表合并
```cpp
LinkList* mergeTwoLists(LinkList* l1, LinkList* l2) {
    LinkList dummy;
    LinkList* tail = &dummy;
    dummy.next = NULL;
    
    while (l1 && l2) {
        if (l1->data <= l2->data) {
            tail->next = l1;
            l1 = l1->next;
        } else {
            tail->next = l2;
            l2 = l2->next;
        }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;
    return dummy.next;
}
```

### 链表重排
```cpp
void reorderList(LinkList* head) {
    if (!head || !head->next) return;
    
    // 找中间节点
    LinkList *slow = head, *fast = head;
    while (fast->next && fast->next->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    
    // 反转后半部分
    LinkList *mid = slow->next;
    slow->next = NULL;
    LinkList *prev = NULL, *curr = mid, *next = NULL;
    while (curr) {
        next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    
    // 合并两个链表
    LinkList *p1 = head, *p2 = prev;
    while (p2) {
        LinkList *temp1 = p1->next, *temp2 = p2->next;
        p1->next = p2;
        p2->next = temp1;
        p1 = temp1;
        p2 = temp2;
    }
}
```

### 链表环检测
```cpp
bool hasCycle(LinkList* head) {
    if (!head || !head->next) return false;
    
    LinkList *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}

// 找到环的入口
LinkList* detectCycle(LinkList* head) {
    LinkList *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            LinkList *ptr = head;
            while (ptr != slow) {
                ptr = ptr->next;
                slow = slow->next;
            }
            return ptr;
        }
    }
    return NULL;
}
```

## 树的操作

### 树节点定义
```cpp
typedef struct TreeNode {
    int data;
    TreeNode* left;
    TreeNode* right;
} TreeNode;
```

### 前序遍历
```cpp
// 递归版本
void preOrderRecursive(TreeNode* root) {
    if (root) {
        cout << root->data << " ";
        preOrderRecursive(root->left);
        preOrderRecursive(root->right);
    }
}

// 非递归版本
void preOrderIterative(TreeNode* root) {
    if (!root) return;
    
    stack<TreeNode*> stk;
    stk.push(root);
    
    while (!stk.empty()) {
        TreeNode* node = stk.top();
        stk.pop();
        cout << node->data << " ";
        
        if (node->right) stk.push(node->right);
        if (node->left) stk.push(node->left);
    }
}
```

### 中序遍历
```cpp
// 递归版本
void inOrderRecursive(TreeNode* root) {
    if (root) {
        inOrderRecursive(root->left);
        cout << root->data << " ";
        inOrderRecursive(root->right);
    }
}

// 非递归版本
void inOrderIterative(TreeNode* root) {
    stack<TreeNode*> stk;
    TreeNode* curr = root;
    
    while (curr || !stk.empty()) {
        while (curr) {
            stk.push(curr);
            curr = curr->left;
        }
        curr = stk.top();
        stk.pop();
        cout << curr->data << " ";
        curr = curr->right;
    }
}
```

### 后序遍历
```cpp
// 递归版本
void postOrderRecursive(TreeNode* root) {
    if (root) {
        postOrderRecursive(root->left);
        postOrderRecursive(root->right);
        cout << root->data << " ";
    }
}

// 非递归版本
void postOrderIterative(TreeNode* root) {
    if (!root) return;
    
    stack<TreeNode*> stk;
    TreeNode* curr = root;
    TreeNode* lastVisited = NULL;
    
    while (curr || !stk.empty()) {
        while (curr) {
            stk.push(curr);
            curr = curr->left;
        }
        
        TreeNode* topNode = stk.top();
        if (topNode->right && lastVisited != topNode->right) {
            curr = topNode->right;
        } else {
            cout << topNode->data << " ";
            lastVisited = topNode;
            stk.pop();
        }
    }
}
```

### 层次遍历
```cpp
void levelOrder(TreeNode* root) {
    if (!root) return;
    
    queue<TreeNode*> q;
    q.push(root);
    
    while (!q.empty()) {
        TreeNode* node = q.front();
        q.pop();
        cout << node->data << " ";
        
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
}
```

### 重建二叉树
```cpp
TreeNode* buildTree(int preorder[], int preStart, int preEnd,
                   int inorder[], int inStart, int inEnd) {
    if (preStart > preEnd || inStart > inEnd) return NULL;
    
    int rootVal = preorder[preStart];
    TreeNode* root = new TreeNode();
    root->data = rootVal;
    
    // 在中序序列中找到根节点位置
    int rootIndex = inStart;
    while (rootIndex <= inEnd && inorder[rootIndex] != rootVal) {
        rootIndex++;
    }
    
    int leftSize = rootIndex - inStart;
    root->left = buildTree(preorder, preStart + 1, preStart + leftSize,
                          inorder, inStart, rootIndex - 1);
    root->right = buildTree(preorder, preStart + leftSize + 1, preEnd,
                           inorder, rootIndex + 1, inEnd);
    
    return root;
}
```

## 图的操作

### 邻接矩阵DFS
```cpp
void dfsMatrix(int v, bool visited[], int n, int adjMatrix[][100]) {
    visited[v] = true;
    cout << v << " ";
    
    for (int i = 0; i < n; i++) {
        if (adjMatrix[v][i] && !visited[i]) {
            dfsMatrix(i, visited, n, adjMatrix);
        }
    }
}
```

### 邻接矩阵BFS
```cpp
void bfsMatrix(int start, int n, int adjMatrix[][100]) {
    bool visited[100] = {false};
    queue<int> q;
    
    visited[start] = true;
    q.push(start);
    
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        cout << u << " ";
        
        for (int v = 0; v < n; v++) {
            if (adjMatrix[u][v] && !visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
}
```

### Dijkstra最短路径
```cpp
void dijkstra(int graph[][100], int n, int start) {
    int dist[100];
    bool visited[100] = {false};
    
    // 初始化距离数组
    for (int i = 0; i < n; i++) {
        dist[i] = (graph[start][i] > 0) ? graph[start][i] : INT_MAX;
    }
    dist[start] = 0;
    
    for (int count = 0; count < n - 1; count++) {
        // 选择未访问的最小距离顶点
        int minDist = INT_MAX, u = -1;
        for (int i = 0; i < n; i++) {
            if (!visited[i] && dist[i] < minDist) {
                minDist = dist[i];
                u = i;
            }
        }
        
        if (u == -1) break;
        visited[u] = true;
        
        // 更新邻接顶点的距离
        for (int v = 0; v < n; v++) {
            if (!visited[v] && graph[u][v] && dist[u] != INT_MAX &&
                dist[u] + graph[u][v] < dist[v]) {
                dist[v] = dist[u] + graph[u][v];
            }
        }
    }
}
```

### Prim最小生成树
```cpp
void primMST(int graph[][100], int n) {
    int parent[100];    // 存储MST
    int key[100];       // 权值数组
    bool inMST[100] = {false};
    
    for (int i = 0; i < n; i++) {
        key[i] = INT_MAX;
    }
    
    key[0] = 0;
    parent[0] = -1;
    
    for (int count = 0; count < n - 1; count++) {
        // 选择不在MST中的最小key顶点
        int minKey = INT_MAX, u = -1;
        for (int i = 0; i < n; i++) {
            if (!inMST[i] && key[i] < minKey) {
                minKey = key[i];
                u = i;
            }
        }
        
        inMST[u] = true;
        
        // 更新邻接顶点的key值
        for (int v = 0; v < n; v++) {
            if (graph[u][v] && !inMST[v] && graph[u][v] < key[v]) {
                parent[v] = u;
                key[v] = graph[u][v];
            }
        }
    }
}
```

## 排序算法

### 快速排序
```cpp
int partition(int arr[], int low, int high) {
    int pivot = arr[low];
    int i = low, j = high;
    
    while (i < j) {
        while (i < j && arr[j] >= pivot) j--;
        if (i < j) arr[i++] = arr[j];
        
        while (i < j && arr[i] <= pivot) i++;
        if (i < j) arr[j--] = arr[i];
    }
    arr[i] = pivot;
    return i;
}

void quickSort(int arr[], int low, int high) {
    if (low < high) {
        int pos = partition(arr, low, high);
        quickSort(arr, low, pos - 1);
        quickSort(arr, pos + 1, high);
    }
}
```

### 归并排序
```cpp
void merge(int arr[], int left, int mid, int right) {
    int n1 = mid - left + 1;
    int n2 = right - mid;
    
    int* L = new int[n1];
    int* R = new int[n2];
    
    for (int i = 0; i < n1; i++)
        L[i] = arr[left + i];
    for (int j = 0; j < n2; j++)
        R[j] = arr[mid + 1 + j];
    
    int i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            arr[k++] = L[i++];
        } else {
            arr[k++] = R[j++];
        }
    }
    
    while (i < n1) arr[k++] = L[i++];
    while (j < n2) arr[k++] = R[j++];
    
    delete[] L;
    delete[] R;
}

void mergeSort(int arr[], int left, int right) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}
```

### 堆排序
```cpp
void heapify(int arr[], int n, int i) {
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;
    
    if (left < n && arr[left] > arr[largest])
        largest = left;
    
    if (right < n && arr[right] > arr[largest])
        largest = right;
    
    if (largest != i) {
        swap(arr[i], arr[largest]);
        heapify(arr, n, largest);
    }
}

void heapSort(int arr[], int n) {
    // 构建最大堆
    for (int i = n / 2 - 1; i >= 0; i--)
        heapify(arr, n, i);
    
    // 逐个提取元素
    for (int i = n - 1; i > 0; i--) {
        swap(arr[0], arr[i]);
        heapify(arr, i, 0);
    }
}
```

## 算法复杂度总结

| 算法 | 平均时间复杂度 | 空间复杂度 |
|------|----------------|------------|
| 快速排序 | O(n log n) | O(log n) |
| 归并排序 | O(n log n) | O(n) |
| 堆排序 | O(n log n) | O(1) |
| DFS/BFS | O(V+E) | O(V) |
| Dijkstra | O(V²) | O(V) |
| Prim | O(V²) | O(V) |

## 备考要点

1. **重点掌握**：链表操作、树遍历、快速排序、DFS/BFS
2. **常考题型**：链表反转合并、二叉树重建、图遍历、排序算法实现
3. **注意要点**：边界条件处理、指针判空、递归终止条件
4. **复杂度分析**：每个算法都要能分析时间/空间复杂度

---


void DFS_AL_Recursive(ALGraph G, int v, bool visited[]) {
    EdgeNode* p;
    visited[v] = true;           // 标记当前顶点已访问
    cout << v << " ";            // 输出顶点信息
    
    // 遍历顶点v的所有邻接点
    p = G.adjList[v].firstEdge;
    while (p != NULL) {
        int w = p->adjVertex;    // 获取邻接顶点编号
        
        // 如果邻接点未被访问，递归访问
        if (!visited[w]) {
            DFS_AL_Recursive(G, w, visited);
        }
        p = p->next;  // 指向下一个邻接点
    }
}

---

void BFS_AL(ALGraph G, int v, bool visited[]) {
    queue<int> q;           // 队列用于存储待访问顶点
    EdgeNode* p;
    
    visited[v] = true;      // 标记起始顶点已访问
    q.push(v);              // 起始顶点入队
        
    while (!q.empty()) {
        int current = q.front();  // 获取队首顶点
        q.pop();                  // 队首顶点出队
        cout << current << " ";    // 输出顶点
        
        // 遍历顶点current的所有邻接点
        p = G.adjList[current].firstEdge;
        while (p != NULL) {
            int w = p->adjVertex;  // 获取邻接顶点编号
            
            // 如果邻接点未被访问
            if (!visited[w]) {
                visited[w] = true;  // 标记为已访问
                q.push(w);          // 入队
            }
            p = p->next;  // 指向下一个邻接点
        }
    }
    cout << endl;
}
