# Super Agent · Visual Foundation v1.0

温暖、克制、理性、年轻、清晰、精致。Human-centered Minimalism / Contemporary Editorial。

本规范依据用户提供的 Visual Foundation v1.0；数值是 Super Agent 的规范，不是参考官网的实测 Token。基础规范不固定章节构图模板，也不授权增加装饰或编造产品事实。

## 唯一基础入口

`visual-foundation.css` 在章节样式之后加载。新增样式使用 `--vf-*`；旧组件通过文件内的兼容变量使用同一组值。不要为新章节另造一套近似色、字号或间距。产品内部布局和交互逻辑仍由组件维护。

## 色彩

|角色|值|
|---|---|
|Canvas|#FAF9F6|
|Subtle Canvas|#F1F0EB|
|Surface|#FFFFFF|
|Soft Sage|#E9EDE5|
|Brand|#7C8B62|
|Brand Dark|#4F5E3C|
|Ink|#282D27|
|Body|#3F4740|
|Muted|#62685F|
|Hairline|#E2DFD8|
|Terracotta|#C58F79|
|Mist Blue|#9BAFB0|
|Warm Wheat|#D9C79F|

中性色组成主要画面。Brand 用于识别和状态，Brand Dark 用于绿色正文和主操作。辅助色必须有语义或画面用途，不轮流分配给卡片。

## 文字

中文优先 PingFang SC，回退 Microsoft YaHei、Segoe UI、Arial、sans-serif。标题字重 600；组件标题 500–600；正文 400。

|层级|桌面字号|行高|
|---|---|---|
|Hero|52–64|1.2|
|Chapter|36–44|1.25|
|Section|26–30|1.35|
|Component|20–22|1.4|
|Portfolio body|18|1.75|
|Product UI body|15|1.6|
|Caption / metadata|13–14|1.6|

正文阅读宽度上限 640px。不要把正文规则级联到产品界面。产品局部若需要缩放，应整体处理，不能为了塞进画面任意缩小文字。移动端 Hero 36–48、Chapter 28–36、正文 17；按内容重排。

## 空间和材质

间距：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96。
内容上限 1280px；常规章节间距 112px，移动端 64px。内容组 48–64px，标题与正文 24px。
组件圆角 12px、舞台 20px，必要边界 1px Hairline。阴影仅用于层级区分：0 4px 16px rgb(40 45 39 / .05)。
只保留画布、必要舞台、真实组件三个层级。不为说明段落加底板，不加顶部彩线、厚阴影、玻璃效果、装饰纸片和随机倾斜。真实 UI 已能解释内容时，不补装饰插图。

## 控件和动效

主操作用 Ink 或 Brand Dark；次操作用浅表面和轻边界；低优先级操作用文本。状态标签必须有业务意义。保持清晰的键盘焦点。

反馈 200ms，状态切换 280ms，局部转场 450ms；自然缓动。浏览器原生滚动优先。演示控制独立于产品导航，支持暂停及 prefers-reduced-motion；静态画面先成立。不得为纯文本增加悬浮动画。

## 验收

- 每屏是否有清楚的核心重点，正文是否易读？
- 同一层级的字体、间距、圆角和状态是否一致？
- 每个业务对象是否仍保有真实语义和下一步操作？
- 删除无用的边框、底色与标签后，内容是否成立？
- 能否看见设计判断，而不只读到解释？
- 桌面、窄屏、键盘焦点及减少动态效果是否可用？

规范配色的对比度：Body/Canvas 9.12:1，Muted/Canvas 5.44:1，Muted/Subtle Canvas 5.02:1，白字/Brand Dark 7.00:1。以上是色值计算，不代表所有既有章节组件已逐项达到该值。

本轮不重新定义章节构图、不新增插图、不更改产品业务流程。后续逐章重做视觉表达时继续遵循此基础。
