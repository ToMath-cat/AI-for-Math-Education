# AI for Math Education · AI 辅助数学教育

面向数学本科生的交互式学习网站实验：用数学问题驱动概念建立，以可视化和推导连接抽象定义与解题方法。

> **发布准备版（私有）**：当前包含两门课程的教学原型。AI 辅助生成，尚未完成版权与数学内容的逐项独立审核；不是正式教材，也没有经过学习效果实证验证。

## 课程

| 课程 | 范围 | 教学设计 | 在线演示 |
| --- | --- | --- | --- |
| 数学分析 | 第 21–22 章：重积分、曲面积分及向量分析 | 从小块面积、局部线性化和定向出发，逐步引入积分与边界定理 | [演示](https://surface-area-lab-math.bigpetunia32.chatgpt.site/) |
| 常微分方程 | 第 5–6 章非星号核心内容：线性方程组、矩阵指数、拉普拉斯变换、稳定性和平面相图 | 讲义、反例、自检、计算与图形实验结合（最终源码 v8） | [演示](https://ode-ch5-ch6-lab.bigpetunia32.chatgpt.site/) |

## 本地运行

需要 Python 3 和现代浏览器；无需 Node.js 依赖安装。

```sh
python -m http.server 8000
```

打开 [数学分析](http://localhost:8000/courses/analysis/dist/) 或 [常微分方程](http://localhost:8000/courses/ode/dist/)。
ODE 使用 CDN 加载 KaTeX，离线时数学排版可能无法正常渲染。修改 ODE 的分段源文件后运行 `python courses/ode/src/assemble.py`，生成单文件 HTML 和 `dist/index.html`。

## 仓库结构

- `courses/analysis/dist/`：数学分析静态源码及资源。
- `courses/ode/src/`：ODE 模块源码、样式、交互逻辑与构建脚本；`dist/` 为可运行产物。
- [教学方法与人机协作](docs/TEACHING-DESIGN.md)
- [版本与来源](docs/PROVENANCE.md)
- [发布检查清单](docs/RELEASE-CHECKLIST.md)
- [第三方材料与授权](docs/THIRD-PARTY.md)
- `scripts/check.py`：无需额外包的静态完整性检查。

## 贡献与署名

项目方向、学习需求、反馈和版本选择由 ToMath-cat 提出与确认；ChatGPT、Gemini 参与内容与代码生成、改写及迭代。提交建议时请标明具体数学陈述、例题或交互的复现步骤。项目暂未选定开源许可，第三方资料仍受各自许可约束。

---

**English summary:** AI-assisted interactive learning prototypes for undergraduate mathematical analysis and ODEs. The goal is to make definitions and derivations intelligible through mathematical motivation, visualizations, worked examples and self-checks. This is a pre-release educational portfolio, not a validated learning intervention or an officially endorsed textbook.
