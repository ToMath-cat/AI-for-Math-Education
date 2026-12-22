import os

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "..", "ode_ch5_ch6_lab.html")

def read_file(name):
    with open(os.path.join(BASE, name), "r", encoding="utf-8") as f:
        return f.read()

css = read_file("styles.css")
part0 = read_file("part_intro_ch5a.html")
part1 = read_file("part_ch5b.html")
part2 = read_file("part_ch6a.html")
part3 = read_file("part_ch6b.html")
js = read_file("labs.js")

html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>常微分方程 · 第5–6章学习网站</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <style>
{css}
  </style>
</head>
<body>
  <div class="reading-progress-track" aria-hidden="true">
    <div class="reading-progress-bar" id="reading-progress-bar"></div>
  </div>
  <header class="mobile-header">
    <button class="icon-btn" id="menu-toggle" aria-label="打开学习目录">☰ 目录</button>
    <div class="mobile-header-title">常微分方程 · 第5–6章</div>
    <div style="display:flex;align-items:center;gap:8px;">
      <span id="mobile-progress" style="font-size:0.78rem;color:var(--accent);font-weight:700;">0%</span>
    </div>
  </header>

  <div class="sidebar-overlay" id="sidebar-overlay"></div>

  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <div class="sidebar-eyebrow">ORDINARY DIFFERENTIAL EQUATIONS</div>
        <h2 class="sidebar-title">常微分方程第 5–6 章</h2>
        <p class="sidebar-sub">王高雄第四版 · 本科学习讲义</p>
      </div>
      <div class="progress-box">
        <div class="progress-meta">
          <span>学习进度</span>
          <strong id="progress-text">0 / 10 模块</strong>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" id="progress-fill"></div>
        </div>
      </div>
      <nav class="sidebar-nav" id="sidebar-nav">
        <div class="nav-group-label">课程导览</div>
        <button class="nav-item active" data-target="mod-0">
          <span class="nav-check">✓</span>
          <span>导论与章节结构<span class="nav-sec-ref">高阶方程与方程组</span></span>
        </button>

        <div class="nav-group-label">第五章 · 线性微分方程组</div>
        <button class="nav-item" data-target="mod-1">
          <span class="nav-check">✓</span>
          <span>1. 齐次线性方程组<span class="nav-sec-ref">§5.1.1 · 解空间与刘维尔公式</span></span>
        </button>
        <button class="nav-item" data-target="mod-2">
          <span class="nav-check">✓</span>
          <span>2. 非齐次线性方程组<span class="nav-sec-ref">§5.1.2 · 常数变易公式</span></span>
        </button>
        <button class="nav-item" data-target="mod-3">
          <span class="nav-check">✓</span>
          <span>3. 矩阵指数 exp(At)<span class="nav-sec-ref">§5.2.1 · 定义与基本性质</span></span>
        </button>
        <button class="nav-item" data-target="mod-4">
          <span class="nav-check">✓</span>
          <span>4. 特征值法求基解矩阵<span class="nav-sec-ref">§5.2.2 · 实根、复根与重根</span></span>
        </button>
        <button class="nav-item" data-target="mod-5">
          <span class="nav-check">✓</span>
          <span>5. 拉普拉斯变换法<span class="nav-sec-ref">§5.3.1–5.3.2 · 定义与求解</span></span>
        </button>

        <div class="nav-group-label">第六章 · 非线性微分方程</div>
        <button class="nav-item" data-target="mod-6">
          <span class="nav-check">✓</span>
          <span>6. 稳定性与线性近似<span class="nav-sec-ref">§6.1.1–6.1.2 · 定义与第一方法</span></span>
        </button>
        <button class="nav-item" data-target="mod-7">
          <span class="nav-check">✓</span>
          <span>7. 李雅普诺夫第二方法<span class="nav-sec-ref">§6.1.3 · V 函数与稳定性</span></span>
        </button>
        <button class="nav-item" data-target="mod-8">
          <span class="nav-check">✓</span>
          <span>8. 平面奇点与极限环<span class="nav-sec-ref">§6.2.1–6.2.2 · 存在与不存在判据</span></span>
        </button>
        <button class="nav-item" data-target="mod-8b">
          <span class="nav-check">✓</span>
          <span>9. 平面相图与零斜线<span class="nav-sec-ref">§6.2.3 · 定性作图步骤</span></span>
        </button>

        <div class="nav-group-label">练习</div>
        <button class="nav-item" data-target="mod-quiz">
          <span class="nav-check">✓</span>
          <span>综合自测<span class="nav-sec-ref">6 道概念与判据练习</span></span>
        </button>
      </nav>
      <div class="sidebar-footer">
        <span>进度自动保存</span>
        <div style="display:flex;gap:6px;align-items:center;">
          <button class="btn" id="reset-progress-btn" style="padding:2px 8px;font-size:0.72rem;">重置</button>
        </div>
      </div>
    </aside>

    <main class="main-content">
      <div class="reading-container">
{part0}
{part1}
{part2}
{part3}
      </div>
    </main>
  </div>

  <button class="back-to-top" id="back-to-top" aria-label="回到顶部" title="回到顶部">↑</button>
  <div class="toast" id="toast"></div>

  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
  <script>
{js}
  </script>
</body>
</html>
"""

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)
dist = os.path.join(BASE, "..", "dist", "index.html")
os.makedirs(os.path.dirname(dist), exist_ok=True)
with open(dist, "w", encoding="utf-8") as f:
    f.write(html)
print(f"Assembled {OUT} ({len(html):,} bytes)")
