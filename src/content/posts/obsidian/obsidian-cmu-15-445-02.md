---
title: "一、全局思路（写在最前面）"
published: 2025-06-26
updated: 2025-06-26
description: "​ p1要求我们完成一个buffer pool （缓冲池），其作用听完课（到 lecture 6 )的同学应该都很了解，这里再简单说一下，尤其通过P1之后，对老师课上讲的“ 为什么DBMS要用缓冲池，而不是依赖OS的缓存机制 ”有了很深刻的认识，尤其postgres去年出的那个数据丢失的丑闻，根源就"
tags: ["数据库系统", "Obsidian"]
lang: zh
abbrlink: obsidian-cmu-15-445-02
---

​

#  一、全局思路（写在最前面）

## 1为什么要用buffer pool？

p1要求我们完成一个buffer pool （缓冲池），其作用听完课（到 lecture_6 )的同学应该都很了解，这里再简单说一下，尤其通过P1之后，对老师课上讲的“**为什么DBMS要用缓冲池，而不是依赖OS的缓存机制**”有了很深刻的认识，尤其postgres去年出的那个数据丢失的丑闻，根源就在于依赖OS的缓存机制，导致数据卡死在 page_cache里面，最终无法被flush。

数据库管理系统（DBMS）需要缓冲池（Buffer Pool）的原因主要与性能优化和高效的数据访问有关。缓冲池在内存中缓存频繁使用的数据页，以减少对磁盘的直接访问，因为磁盘I/O（输入/输出）操作相对较慢。以下是缓冲池在DBMS中的具体作用和原因：

1. **减少磁盘I/O**

- **磁盘I/O开销大**：磁盘存储速度远远慢于内存，频繁的磁盘读写操作会显著影响数据库的性能。缓冲池通过在内存中缓存数据页，减少了数据库直接访问磁盘的次数。
- **缓存常用数据**：通过将常用的或最近访问的数据页保存在缓冲池中，当数据库需要再次访问这些数据时，可以直接从内存中读取，而不是从磁盘读取，从而显著加快查询速度。

2. **提高查询性能**

- **内存速度更快**：相比于磁盘，内存的访问速度快得多。缓冲池将频繁访问的数据页存储在内存中，能极大地提高查询的响应时间，尤其是在处理复杂的查询时，减少了等待数据从磁盘加载的时间。
- **批量操作优化**：缓冲池可以将多个小的读写请求合并，减少频繁的小规模磁盘I/O操作的次数，提升系统的整体性能。

3. **支持并发访问**

- 在一个并发的数据库环境中，多个用户或线程可能会同时访问相同的数据页。缓冲池通过在内存中存储数据页，并对其进行锁定和同步管理，确保并发访问的高效性和正确性，减少了冲突和等待。

4. **数据一致性和恢复**

- **事务管理**：DBMS使用缓冲池来暂时保存事务操作的中间结果。事务在缓冲池中修改数据页，只有在事务提交时才将修改的数据写入磁盘。这样可以确保数据库的原子性和一致性（ACID特性）。
- **延迟写回策略**：在数据页修改后，缓冲池不立即将其写回磁盘，而是通过延迟写回（delayed write）优化磁盘写操作。只有当缓冲池需要腾出空间时，才将修改后的数据页写回磁盘。这种机制称为“异步写回”，它通过批量写操作减少了写磁盘的次数，提升了性能。

## 2.整个P1要实现的宏观结构：

缓冲池的运行原理和整体结构如下图：

![](https://i-blog.csdnimg.cn/direct/94a4f71e83994a2fbe571854b24bc9e8.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

这里很清晰的可以看出buffer pool的功能和作用，其存在的核心原因还是直接从磁盘进行I/O（输入/输出）操作太慢了。

而落地到我们具体要实现的结构则如下图：

![](https://i-blog.csdnimg.cn/direct/bae378cfaf8e42b6a36e058a32966ab5.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

**1.我们借助Page_table来跟踪Buffer pool，对buffer pool或者说是page_table内部具体操作实现和策略也就构成了我们要完成的 Task #1 - LRU-K Replacement Policy** 

**2.在disk和buffer pool之间读写的过程就是我们在 Task #2 - Disk Scheduler 中要简单实现的，其中最重要的是在各种操作中遇到dirty_page时的操作，涉及到异步多线程的知识。**

**3.Task 1是缓冲池内部对frame的微操，那么宏观上调用控制各个部分，利用page_table对缓冲池进行操作的内容就构成了我们的 Task #3 - Buffer Pool Manager** 

有了上述三条宏观结构以后，我们继续自顶向下，进入 Task 1

# 二、**Task #1 - LRU-K Replacement Policy** 

## 1.lru策略和lru_k策略对比：

### 1.1 lru演示及其不足：

![](https://i-blog.csdnimg.cn/direct/cbf0b1e7f41041fbbc2908f1e9b53573.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

当我们已经有如上访问记录，现在想插入e，那么lru算法会找出最久不用的页面a将其删除

此时缓存结果变成这样：

![](https://i-blog.csdnimg.cn/direct/bab16517c9184127abb78a5880b2de28.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

对比两张图我们会发现有一个很严重的问题：**确实是删除了最久不用的内容，但是也删掉了最常用的内容——**也就是说明明a的使用频率是最高的，在以后再次被调用的概率也最大，结果却因为我们算法的缺陷被删除了，这无疑是我们不想要的结果，那么就要引入 LRU_K 算法进行优化，算法具体内容大家自行了解，老师在课上也提及了。我直接进入TASK 1的具体实现思路了，看下图：

![](https://i-blog.csdnimg.cn/direct/b13373643482433ca1db175ff1818981.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​编辑

**即设置一个阈值K（即LRU_K中的"K"），维护两个队列，分别记录访问次数达到K的内容和未达到K的内容**

**具体要用到的数据结构如下图（真的不是故意要放代码内容的...）:**

```cpp
// 基础数据结构
  std::unordered_map<frame_id_t, LRUKNode> node_store_;
  size_t current_timestamp_{0};
  size_t curr_size_{0};
  size_t replacer_size_;
  size_t k_;
  std::mutex latch_;
  size_t max_size_;

  // 记录区
  using k_time = std::pair<frame_id_t, size_t>;          // 帧 ID 和其对应的时间戳
  using timestamp = std::list<size_t>;                   // 记录单帧时间戳
  std::unordered_map<frame_id_t, timestamp> hist_;       // 所有帧时间戳，哈希表的键是帧的ID，值是该帧的访问时间列表（最近 K 次）。
  std::unordered_map<frame_id_t, size_t> recorded_cnt_;  // 计数器，记录访问次数
  std::unordered_map<frame_id_t, bool> evictable_;       // 是否可以驱逐


  // 存储区
  std::list<frame_id_t> new_frame_;  // 不满k的帧队列
  std::unordered_map<frame_id_t, std::list<frame_id_t>::iterator> new_locate_; // 配套辅助结构，利用哈希表快查找的特性帮我们快速找到目标帧的位置。

  std::list<k_time> cache_frame_;  // 满k的帧队列
  std::unordered_map<frame_id_t, std::list<k_time>::iterator> cache_locate_;

  static auto CmpTimestamp(const k_time &f1, const k_time &f2) -> bool; // 根据帧的时间戳来比较两个帧，用来确定帧在 cache_frame_ 中的排序
```

![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")

Task 1一共需要我们完成如下五个函数，也就是上面提到的缓冲池内部对frame的具体操作：

- **`Evict(frame_id_t* frame_id)` ：**
    
- **`Size()` :** 
    
- **`RecordAccess(frame_id_t frame_id)` :** 
    
- **`Remove(frame_id_t frame_id)` :**
    
- **`SetEvictable(frame_id_t frame_id, bool set_evictable)` :** 
    

**建议跟着我的顺序完成五个函数：**

## **`2 Size()` :** 

     直接返回当前的curr_size即可

## 3 **`RecordAccess` :** 

`RecordAccess` 方法的主要功能是记录缓存帧的访问，依据 LRU-K 算法更新帧的访问历史和状态。该方法通过判断帧的访问次数，决定该帧是留在未满 K 次访问的队列，还是移入满 K 次访问的队列。

具体实现思路为：

**1.**更新访问时间戳current_timestamp_和访问次数recorded_cnt_[frame_id]

**2.**对访问次数进行判断，若是**第一次访问**：先更新相关记录标志，如 evictable，curr_size等等，**然后将其加入new_frame，即未满K次队列**

**3.**若**访问次数达到K次**：首先从 `new_frame_` 中删除该帧及其位置信息，取出该帧在 `hist_` 中的第一个时间戳（即第 K 次访问时的时间），将帧插入 `cache_frame_。`

**`这里要注意：cache_frame_` 是一个按时间戳有序的队列，要保证插入后仍然有序。**

**4.访问次数超过 K**：如果该帧的访问次数超过 K，则需要更新 `cache_frame_` 中该帧的时间戳。

**这里同样要注意：我们只保留最近 K 次的访问记录，所以首先删除该帧在 `hist_` 中最早的访问时间戳；其次，还要按照新的时间将该帧戳重新插入到 `cache_frame_` 中，并更新该帧在 `cache_frame_` 中的位置信息，保证`cache_frame_` 按时间戳有序。**

## **4 `Evict`：**

完成并理解RecordAccess之后，Evict 就很容易了：

1.**先在****未满 K 次队列进行驱逐：**这里注意，new_frame队列用的数据结构是list，所以我们可以采取LRU策略，从后往前遍历，找到可驱逐帧，然后将相关标志量处理以完成驱逐操作，这里也有 evictable_[frame]进行辅助判断，很简单。当然，new_frame队列中的驱逐策略很多选，大家选择合适的喜欢的即可。

2.**在满k队列中进行驱逐：** 得益于之前我们悉心维护cache_frame队列的“按时间戳有序”特性，这里的驱逐只需从前往后遍历，按上一步的操作进行具体驱逐即可。

## 5SetEvictable(frame_id_t frame_id, bool set_evictable) **:** 

这个简单，按传进来的bool参数，把可驱逐的设置成不可驱逐，把不可驱逐的设置成可驱逐即可。

只是别恰巧搞混了（别问我为什么要这么说）

## 6 **`Remove` :**

这里先补充一下Remove 和 Evict 的区别：看着好像都是“去除，删除”的意思。但主要区别在于使用场景不同：

一般当缓冲池的空间不足，需要加载新的页面（frame）时，会调用Evict函数来腾出空间，而`Remove` 函数用于**显式地移除指定的页面**，前提是该页面可以被驱逐（即是可驱逐的，并且存在于缓存中）。（如果这里的字面解释你还看不太懂，可以跳到后面Task 3 的部分，找两个函数的具体应用场景，就很容易理解了）

那么具体的实现思路如下：

1.首先检查输入合法性，frame_id的范围等等，最重要的，要主动Remove的帧必须首先是可驱逐的。然后判断该帧访问次数cnt。

2.若cnt < k，则在new_frame队列中删除，若cnt >= k，则在cache_frame队列中删除。

**到这里，task1就完成了，主要难度还是在理解整体架构，维护数据结构上，有了顶层概念以后，具体实现就都是按部就班，没什么额外难度。**

# **三、Task #2 - Disk Scheduler**

## **1.task2主要目的：**

先说一下整个任务2是要干什么：

![](https://i-blog.csdnimg.cn/direct/0d6780cb39ac4914bf276436d02860e1.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

上图很清楚的说明了，我们的TASK 3 BUFFER_POOL_MANAGER要宏观调控各个部分，其中数据在disk上的来往读写，就是通过task 2 中的Diskscheduler类完成的：

Diskscheduler类的构造函数中启动了一个线程，用于接收BufferPoolManager发来的读写磁盘请求，并将其放入一个请求队列（request_queue_）中；然后启动一个新线程(background_thread_)，不断从请求队列中获取请求，根据请求类型调用对应DiskManager的读写函数进行磁盘读写。

Schedule(DiskRequest r)：接收请求并放入请求队列  
StartWorkerThread()：线程函数，从请求队列中获取新请求，并根据请求类型调用磁盘读写函数

  
这部分内容很复杂，所以大部分工作项目本身已经完成了，我们只需要完成上述两个函数，简单维护一下disk_request，调用一下读写即可。读写的内容也在channel.h文件里，不需要我们自己去实现。

## 2.异步线程相关知识补课：

这里涉及到后台异步线程等相关知识，我是第一次接触，狠狠补课！

### 1.后台异步线程

后台线程用于异步执行某些操作而不阻塞主线程。通过启动一个后台线程异步处理磁盘请求，实现了生产者-消费者模型：

- `Schedule` 方法相当于生产者，将磁盘请求放入队列。
- `StartWorkerThread` 方法相当于消费者，从队列中取出请求并执行实际的磁盘读写操作。
- 通过 `std::optional` 来管理请求队列，使用 `std::nullopt` 作为特殊信号来停止后台线程。

异步线程通常用于需要执行耗时任务的场景（比如磁盘读写操作），而主线程可以继续执行其他任务。这种方式通过并行处理提高了程序的性能。

### 2.std::optional

`std::optional` 是 C++17 引入的一个标准库类型，它用于表示一个值可能存在或不存在的情况。可以把它看作是一个可以为空的值的包装器，类似于指针，但是更安全和简洁。

- 如果 `std::optional` 包含值，可以通过 `has_value()` 来检查是否有值，或者使用 `operator bool()` 检查。
    
- 如果值不存在，可以用 `std::nullopt` 来表示。
    

### 3.`emplace`

`emplace` 是一种避免临时对象构造的方法，能够在容器中“原地构造”对象，避免不必要的拷贝操作，提高性能。具体到此处：emplace方法直接在std::thread对象内部构造线程，而不需要先创建一个线程对象然后再赋值给std::thread。它接受与构造函数相同的参数，并直接用于初始化线程对象。

### **`4.lambda` 表达式和 `[&]`**

`lambda` 表达式是 C++11 引入的用于定义匿名函数的特性，它使得我们可以在函数内部定义和传递小型的、临时的函数。

- `lambda` 表达式的基本形式为：
    

`[ capture ]( parameters ) -> return_type { body }`

- `capture` 是捕获列表，用于指定 lambda 可以访问哪些外部变量：
    
    - `[&]`：按引用捕获所有外部变量，可以在 lambda 中修改这些变量。
        
    - `[=]`：按值捕获所有外部变量，仅能在 lambda 内读取这些变量。
        
    - `[x]`：按值捕获变量 `x`。
        
    - `[&x]`：按引用捕获变量 `x`。
        
- capture 捕获完成后，body中应用这些捕获到的变量进行具体操作。
    

## 3.函数实现：

### 1.`Schedule` 方法：

`Schedule` 方法用于向 `request_queue_` 中添加一个磁盘请求 `DiskRequest`，实现请求的调度，直接put就行。

### 2.`StartWorkerThread` 方法：

`StartWorkerThread` 是一个在后台线程中运行的函数，负责从队列中获取磁盘请求并执行读写操作。判断队列中的每一个请求类型，然后调用channel.h中的读写函数完成操作即可。

task2要写的代码内容较少，对我来说主要在于理解吸收新知识。

# 三、**Task #3 - Buffer Pool Manager** 

![](https://i-blog.csdnimg.cn/direct/d0aa71aa78194b20b188a21c5979daf3.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

前面已经多次提到，**Task 3是宏观上调用控制各个部分，利用page_table对缓冲池进行操作，利用disk_scheduler后台异步线程处理磁盘读写。**

那么只要脑子里有上图这个宏观架构，我们就只需要按照注释一步步实现Task 3中的6个函数即可：

## 1.相关知识补课：

### 1.`std::scoped_lock`：

这里半途了解到**`std::scoped_lock，就和之前用的std::lock_guard区别一下：`**

- **`std::scoped_lock`**：
    
    - 可以同时锁定多个互斥锁。
        
    - 它通过可变参数模板的方式，可以同时锁住多个互斥锁，避免手动嵌套锁定多个互斥锁时可能引发的死锁问题。
        
    - 它内部会自动使用 `std::lock()`，保证多个锁按正确的顺序同时加锁，防止死锁。
        
- **`std::lock_guard<std::mutex>`**：
    
    - 只能锁定单个互斥锁。
        
    - 如果需要锁定多个互斥锁，需要手动嵌套多个 `lock_guard`，这会引入死锁风险，尤其是如果锁的顺序不一致的情况下。
        

### 2.std::future和std::promise

由于task2中采用了后台异步多线程的操作，那么我们在调用的时候，也要采用异步线程操作。

具体学习看这篇：

[c++11多线程编程同步——使用future和promise_c++ future同步超时-CSDN博客](https://blog.csdn.net/guotianqing/article/details/103770992 "c++11多线程编程同步——使用future和promise_c++ future同步超时-CSDN博客")

## 2.Flush page

`FlushPage` 函数的主要功能是：

- 将指定 `page_id` 对应的页面从缓冲池写回磁盘。
    
- 如果该页面没有发生过修改（即不是脏页），则不执行写回操作。
    
- 在写回操作后，页面的脏标志位被重置为 `false`。
    

这里重点解析一下**异步写入调度**：

- 创建一个 `promise` 对象，用于通知主线程磁盘写入操作的结果。`promise` 与 `future` 相互关联，主线程可以通过 `future.get()` 来等待异步操作的结果。
    
- 调用 `disk_scheduler_->Schedule()` 方法，将页面的写入任务提交给后台异步线程处理。`Schedule()` 方法会构造一个磁盘请求对象 `DiskRequest`，表示将该页面的数据写入磁盘，并将其调度到 `DiskScheduler` 的后台线程执行。
    
- `future.get()` 会阻塞主线程，直到后台线程完成写入任务，确保页面写入磁盘操作已经完成。
    

这部分真是狠狠学到！！！

## 3.FlushAllPages

将所有有效的缓存页写回磁盘，无视`is_dirty_`标志

具体实现和Flush page一样。

## 4.UnpinPage

用于减少页在缓冲池中的 `pin_count_`（引用计数），并标记该页是否脏页（即是否需要在未来写回磁盘）。如果 `pin_count_` 变为零，表示该页不再被使用，此时可以将该页标记为可逐出的页，从而允许其被替换。

其中关键的概念如下：

- **`pin_count_`**: 用于跟踪某个页的被引用次数。每个进程调用 `FetchPage` 时，`pin_count_` 增加；调用 `UnpinPage` 时，`pin_count_` 减少。当 `pin_count_` 为 0 时，表示该页不再被使用，可以被逐出。
    
- **脏页标记**: 如果数据页发生修改，它会被标记为脏页。脏页必须在替换时写回磁盘以防止数据丢失。`is_dirty` 参数用于指定页面是否已经修改过。
    

## 5.NewPage

用于为缓冲池分配一个新的页。当需要创建一个新的页时，这个函数负责在缓冲池中找到一个空闲的页框，初始化该页并返回新创建的页

主要实现流程（其实就是按照.h文件里的注释来）：

- 尝试从空闲页列表 `free_list_` 中获取页框。
- 如果 `free_list_` 为空，尝试通过页替换器逐出一个页框。如果需要，先将脏页写回磁盘。
- 为新页分配一个新的 `page_id`。
- 初始化新页的内存，更新页表并设置引用计数。
- 返回新页指针。

## 6.FetchPage

负责从磁盘或其他存储介质中加载特定页面到内存的缓冲池中。该操作通常与页面缓冲管理和数据库查询紧密相关。

实现流程：

- 检查page_table，查看请求的页面是否已在缓冲池中：
    
    - 如果找到，增加 `pin_count_`，返回页面指针
        
- 如果未找到，检查free_list：
    
    - 如果有空闲页框frame_id，使用之；
        
    - 如果没有，尝试通过页替换器replacer_逐出一个页框。
        
- 从磁盘加载新页面，初始化状态，并更新页表page_table。
    
- 返回新加载页面的指针。
    

总结下来有两种情况：  
(1)先在缓冲池里找这个页面，如果有直接返回就行。  
(2)如果没有，和上面的newpage一样，申请一个新帧。区别在于，newpage放进去的内容是AllocatePage()给的，这个是从磁盘读取的。

## 7.Delete page

用于从内存中的缓冲池和相关数据结构中删除一个特定的页面，涉及到减少或更新与该页面相关的信息，如页表、引脚计数等。

实现流程：

- 查找page_table，确认要删除的页面是否存在：
    
    - 如果未找到，返回 `false`。
        
- 获取对应的帧 ID 和页面指针。
    
- 检查并处理脏页，必要时将其写回磁盘。
    
- 从页表中移除该页面（这里可以直接调用Remove函数），并更新相关状态（如 `pin_count_`）。
    
- 将帧 ID 添加到空闲列表中，以备后续使用。
    
- 返回 `true`，表示删除成功。
    

# **四、意外情况及最终提交：**

## 意外情况一：

在本地运行内存泄漏检查代码后：

cmake -DCMAKE_BUILD_TYPE=Debug -DBUSTUB_SANITIZER= .. 

再进行编译，cmake会莫名其妙突然抽疯：

 error: missing argument to ‘-fsanitize=’

当时翻遍国内外论坛都没有解决办法，最后删掉build文件夹重新创建 然后cmake .. 才好。可能当时代码本身就有内存泄漏，到现在不知道原因。

## 意外情况二：

千辛万苦把三个本地测试都过了后，本来还神采奕奕的去Gradescope提交，结果一大堆内存泄漏，只得了44分，最后一步步慢慢细心检查，到66分，再到100分。

**这里最烦人的是网上测试的文件本地没有，没法调试观察堆栈情况，而且项目本身给的本地测试还全通过，不报错，我暂时还不会自己编写google test。只能肉眼看，靠心诚则灵来猜。**

提供一点经验，内存泄露可能是某处函数调用出问题了，比如我就把一个int类型和一个int_32类型搞混了，最后大概猜到是哪里有问题，再一步步“转到定义”去熟悉底层数据结构，慢慢排查。

# 最终提交：

最后通过的时候真是柳暗花明又一村，还放了一首《We Are The Champions》，哈哈：

![](https://i-blog.csdnimg.cn/direct/ef99593fffef4be8911b23990ad40ad4.png)![](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw== "点击并拖拽以移动")​

  

​
