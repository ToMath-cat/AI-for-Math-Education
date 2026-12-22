# AI for Math Education · AI 辅助数学教育

面向数学本科生的交互式学习网站实验：用数学问题驱动概念建立，以可视化和推导连接抽象定义与解题方法。

**本项目由 ToMath-cat 在 Gemini 和 ChatGPT 的帮助下完成。**

**Developed by ToMath-cat with the assistance of Gemini and ChatGPT.**

> **发布准备版（私有）**：当前包含两门课程的教学原型。AI 辅助生成，尚未开展完整、独立的数学内容审核或学习效果实证评估，可能存在推导、公式或交互错误；请结合教材及其他可靠资料核对。第三方材料的权利核查尚未全面完成；不是正式教材。

## 课程

| 课程 | 范围 | 教学设计 | 在线演示 |
| --- | --- | --- | --- |
| 数学分析 | 第 21–22 章：重积分、曲面积分及向量分析 | 从小块面积、局部线性化和定向出发，逐步引入积分与边界定理 | [演示](https://surface-area-lab-math.bigpetunia32.chatgpt.site/) |
| 常微分方程 | 第 5–6 章非星号核心内容：线性方程组、矩阵指数、拉普拉斯变换、稳定性和平面相图 | 讲义、反例、自检、计算与图形实验结合（源码 v9） | [演示](https://ode-ch5-ch6-lab.bigpetunia32.chatgpt.site/) |

ODE 仓库源码为 v9；线上演示版本以实际部署为准。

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

项目方向、学习需求、反馈和版本选择由 ToMath-cat 提出与确认；ChatGPT、Gemini 参与内容与代码生成、改写及迭代。提交建议时请标明具体数学陈述、例题或交互的复现步骤。

## 许可 / License

项目采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)；许可文本来自 [the-shop/mitnc](https://github.com/the-shop/mitnc)。这是 MIT 风格的源码可用许可，排除 Anthropic 及其所定义的相关方，并非 OSI 认可的开源许可。

授权范围仅限 ToMath-cat 有权授权的原创代码、原创图形和原创教学内容；第三方字体等材料继续适用其原有许可，教材及未确认具有再授权权利的第三方或衍生材料不纳入本许可。详见 [第三方材料与授权](docs/THIRD-PARTY.md)。

No independent mathematical review or empirical learning-effect evaluation has been completed. The source-available license applies only to material the project is entitled to license; third-party rights are reserved.

---

**English summary:** AI-assisted interactive learning prototypes for undergraduate mathematical analysis and ODEs. The goal is to make definitions and derivations intelligible through mathematical motivation, visualizations, worked examples and self-checks. This is a pre-release educational portfolio, not a validated learning intervention or an officially endorsed textbook.
