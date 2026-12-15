![OrgChart](../cover.png)

# orgchartjs [![许可证：MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE) [![npm 版本](https://img.shields.io/npm/v/@dabeng/orgchartjs)](https://www.npmjs.com/package/@dabeng/orgchartjs)

[繁體中文](README.zh-tw.md) | [English](README.md)

以 OrgChart 9.0.0 为基准，复用其原生 DOM 实现、样式、选项、方法及英文示例，不需要 TypeScript 或 jQuery。

**其他版本：** [Vanilla TypeScript](https://github.com/dabeng/OrgChart) · [Web Components](https://github.com/dabeng/webcomponents-orgchart) · [Vue.js](https://github.com/dabeng/vue-orgchart) · [Angular](https://github.com/dabeng/angular-orgchart) · [React](https://github.com/dabeng/react-orgchart)

[使用文档](https://dabeng.github.io/orgchartjs/docs/zh-cn/) · [Markdown](./README.zh-cn.md) · [示例站点](https://dabeng.github.io/orgchartjs/)

## 9.0.0

传入 `{ nodes, edges }` 可以绘制自上而下的多上级汇报图。同一员工只显示一张卡片。`getParents(node)` 返回全部直接上级；`getEdges(filter)` 和 `getGraph()` 包含已折叠的关系。原有的树形、家谱布局保持不变。

使用 Tab、Enter 和空格操作展开/折叠控件，用 `updateNode(id, patch)` 原地更新卡片。在树模式下可以通过 `addSiblings(node, data, "before" | "after")` 或 `sortableSiblings` 调整同级顺序。图模式不支持树结构编辑或拖放排序。在祖先元素上设置 `data-oc-theme="blue"` 或 `"red"` 即可切换默认绿色主题。包内附带 TypeScript 类型声明。

## 安装
图表渲染、编辑和节点拖拽均为内置功能，无需额外的树处理库。只有导出图片或 PDF 时才需要加载 `html2canvas`，导出 PDF 还需加载 `jsPDF`。

运行 `npm install @dabeng/orgchartjs` 安装。使用打包工具时：

```js
import OrgChart from '@dabeng/orgchartjs';
import '@dabeng/orgchartjs/dist/css/orgchart.css';

const chart = new OrgChart(document.querySelector('#chart-container'), {
  data: { id: 'team', name: 'Team', children: [{ id: 'design', name: 'Design' }] }
});
```

不使用打包工具时，用 `<link>` 加载 `dist/css/orgchart.css`，再用浏览器模块导入 `./index.mjs`，或用普通脚本加载 `dist/js/orgchart.js` 并访问 `window.OrgChart`。有 DOM 的 CommonJS 环境可以使用 `require('@dabeng/orgchartjs')`。

```js
const data = {
  nodes: [{ id: 'ops', name: 'Operations' }, { id: 'pm', name: 'Project' }, { id: 'sam', name: 'Sam' }],
  edges: [{ from: 'ops', to: 'sam' }, { from: 'pm', to: 'sam', kind: 'project' }]
};
const chart = new OrgChart('#chart-container', { data });
console.log(chart.getEdges({ to: 'sam' }));
```

[矩阵汇报](https://dabeng.github.io/orgchartjs/?demo=matrix-reporting) · [键盘导航](https://dabeng.github.io/orgchartjs/?demo=keyboard-navigation) · [同级排序](https://dabeng.github.io/orgchartjs/?demo=sort-siblings)

## 使用

### 实例化组织结构图
```js
var oc = new OrgChart({
  chartContainer: '#chartContainerId',
  data: datasource
});
```



### 数据源示例
```js
{
  'id': 'rootNode', // 可选属性。将来插件会基于它，创建节点的id，data-parent（当前节点的父节点的id属性）等特性
  'collapsed': true, // 默认初始化时，当前节点处于折叠状态，其子节点不显示
  'className': 'top-level', // 可选属性。将来组件会把它的值追加到节点的CSS 类中
  'nodeTitle': 'name', // 可选属性。插件会以该属性的值为属性，
  // 来检索数据源，然后渲染默认结构样式的节点的上半部分
  'nodeContent': 'title', // 可选属性。插件会以该属性的值为属性，
  // 来检索数据源，然后渲染默认结构样式的节点的下半部分
  'children': [ // The property stands for nested nodes.
    { 'name': 'Bo Miao', 'title': 'department manager' },
    { 'name': 'Su Miao', 'title': 'department manager',
      'children': [
        { 'name': 'Tie Hua', 'title': 'senior engineer' },
        { 'name': 'Hei Hei', 'title': 'senior engineer' }
      ]
    },
    { 'name': 'Yu Jie', 'title': 'department manager' }
  ],
  'otherPro': anyValue // 数据源中可以追加任意其他字段，只要你觉得
  // 在之后的渲染和操作组织结构图时派得上用场
};
```

#### 跨层级多上级汇报

员工可以向多位上级汇报时，传入 `{ nodes, edges }`。每人只写一条节点记录，每条 `{ from, to }` 表示**从上级到直属下属**的一条汇报线，不区分主次。汇报线只用水平和垂直线段，跨层连线也是如此。

```js
const oc = new OrgChart('#chart-container', { data: {
  nodes: [{ id: 'vp', name: '副总' }, { id: 'lead', name: '组长' }, { id: 'analyst', name: '分析师' }],
  edges: [{ from: 'vp', to: 'lead' }, { from: 'vp', to: 'analyst' }, { from: 'lead', to: 'analyst' }]
} });
```

分析师只显示一次，位于组长下方，同时有一条来自副总的跨层连线。收起组长时，分析师仍通过副总可见。只有从所有根节点出发的展开路径都被收起，该员工才隐藏。允许多个根节点和没有汇报关系的员工；拒绝重复 ID、重复连线、找不到端点的连线和循环汇报。ID 字段由 `nodeId` 指定（默认 `id`）；图节点不混用 `children` 或 `parent_id`。

多父图采用自上而下布局，不支持树模式的紧凑/垂直布局、拖拽换上级或同级排序。要修改关系，编辑 `oc.getGraph()` 的返回值，再调用 `oc.init({ data: graph })`。PNG/PDF 导出当前可见图，JSON 保留所有节点和关系。[示例：一名助理向三位不同层级的上级汇报，助理的下属也有两位上级（数据：节点与汇报关系；连线：SVG）](../demo/multi-parent.html)。

跨层连线从卡片之间预留的空隙穿过；交叉处的断口表示两条线不相连。点击卡片或用 Tab 聚焦，可突出它的直属上级和下属；按 Esc 恢复全图。收起分支不会挪动其他卡片。

#### 矩阵汇报：为关系标注职责

多父节点是**数据模型**，全图分层是**布局方式**，矩阵汇报是一个**业务场景**。例如，林工的专业发展由工程经理负责，项目交付由项目经理负责。职责属于两人之间的关系，并不是员工卡片本身的属性：

```js
const oc = new OrgChart('#chart', {
  data: { nodes: [{ id: 'eng', name: '工程经理' }, { id: 'pm', name: '项目经理' }, { id: 'lin', name: '林工' }],
    edges: [{ from: 'eng', to: 'lin', kind: 'functional' }, { from: 'pm', to: 'lin', kind: 'project' }] },
  edgeTypes: { functional: { label: '专业发展', lineStyle: 'solid' },
    project: { label: '项目交付', lineStyle: 'dashed' } }
});
oc.getEdges({ to: 'lin' }); // 返回两位主管的汇报关系及其职责类型，包括已折叠的关系。
```

`kind` 可省略，由业务自行命名。未配置的类型使用原名和实线；不含 `kind` 的图保持原样，不显示图例。PNG/PDF 包含图例和线型，`getGraph()` 保存 `kind`。虚线不代表次要上级，不改变排层或折叠。即使职责类型不同，也不能重复传入同一对 `from`、`to`。

#### 带 parent_id 的平面数组

可以直接传入数据库查询得到的一维记录数组，无需额外转换工具：

```js
const oc = new OrgChart({
  chartContainer: '#chart-container',
  data: [
    { id: 1, name: 'ELECTRONICS', parent_id: null },
    { id: 2, name: 'TELEVISIONS', parent_id: 1 },
    { id: 3, name: 'LCD', parent_id: 2 }
  ]
});
```

非空数组必须恰好有一个根节点，其 `parent_id` 为 `null` 或省略。ID 字段由 `nodeId` 选项指定，默认为 `id`；同一 ID 的数字和字符串形式可以匹配，数值 `0` 也是有效 ID。父记录不必排在子记录前面，同级节点保留输入顺序。重复 ID、缺失父节点、缺失或无效 ID、循环关系会抛出错误；空数组不渲染节点。

组件会复制每条记录，根据 `parent_id` 生成 `children`，其他字段仍可用于 `nodeTitle`、`nodeContent` 和 `createNode`，不会修改原始记录。内部数据源会归一化为嵌套树；节点编辑、选项更新和 `getHierarchy()` 都使用这棵树，不会同步回写为平面表格。原有二维家谱数组保持兼容。参见[完整示例 (parent_id 平面记录)](../demo/flat-datasource.html)。

**默认键盘操作：** 按 **Tab** 聚焦节点即可显示它的可用控件，再按 **Tab** 移到控件，用 **Enter** 或**空格**展开、收起对应分支。**Shift+Tab** 可反向移动。焦点轮廓标明当前位置，鼠标移出不会移除正由键盘操作的控件。原有的鼠标悬停和触屏选中仍可使用。[键盘导航示例](https://dabeng.github.io/orgchartjs/?demo=keyboard-navigation)额外支持用方向键在卡片间移动，在卡片上直接按 **Enter** 或**空格**展开或收起下属，并让整张图只占一个 Tab 停靠点。

`createNode` 回调执行时没有预建的交互按钮，请通过 `icons` 定制图标，不要查询初始化时的箭头元素。按需加载由 demo 或业务层通过 `createNode` 创建独立请求按钮，并使用事件委托处理请求；请求按钮应使用与内置控件不同的行为选择器。加载后调用 `addAncestors()`、`addChildren()` 或 `addDescendants()` 加入真实节点，不需要关系元数据或新的加载回调选项。`getNodeState()` 只描述已加载的关系，不推断服务端尚未加载的数据。旧的关系属性和关系预处理方法不再支持。

### 数据属性
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>parent_id</td>
      <td>string / number / null</td>
      <td>仅用于平面数组数据源，指向父记录的 ID，ID 字段由 nodeId 指定，默认为 id。根节点设为 null 或省略此字段。参见<a href="#带-parent_id-的平面数组">带 parent_id 的平面数组</a>。</td>
    </tr>
  </tbody>
</table>

### 选项
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>必填</th>
      <th>默认值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>object / array / HTMLUListElement</td>
      <td>是</td>
      <td></td>
      <td>数据源可以是 JSON 树对象、带 parent_id 的平面记录数组、家谱分组数组、多父图 <code>{ nodes, edges }</code> 或 HTML ul 元素。平面数组和 UL 数据会在内部规范化，后续修改选项时仍会保留编辑结果。</td>
    </tr>
    <tr>
      <td>dataFormat</td><td>'auto' / 'tree' / 'graph'</td><td>否</td><td>'auto'</td>
      <td>默认按数据结构识别。旧员工记录碰巧有 nodes 和 edges 自定义字段时可指定 'tree'；指定 'graph' 则要求图数据。该设置在 init 后保留，传 'auto' 恢复自动识别。</td>
    </tr>
    <tr>
      <td>edgeTypes</td><td>对象</td><td>否</td><td></td>
      <td>仅用于图数据。以 kind 为键配置可选的图例文字 label 和线型 lineStyle（'solid' 或 'dashed'）；图例只列出数据中出现的类型。</td>
    </tr>
    <tr>
      <td>pan</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>启用本选项，用户可以通过鼠标拖拽组织结构图。</td>
    </tr>
    <tr>
      <td>zoom</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>启动本选项，用户可以通过鼠标滚轮或触摸板对组织结构图进行缩放。</td>
    </tr>
    <tr>
      <td>minimap</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>显示小地图导航。拖动视口框可移动图表，在小地图上使用滚轮可缩放；即使 zoom 为 false，小地图自身的滚轮缩放仍然可用。</td>
    </tr>
    <tr>
      <td>zoominLimit</td>
      <td>number</td>
      <td>否</td>
      <td>7</td>
      <td>包含边界的最大缩放比例。缩放步长会限制到此边界。上下限必须为有限正数，且下限不能大于上限。</td>
    </tr>
    <tr>
      <td>zoomoutLimit</td>
      <td>number</td>
      <td>否</td>
      <td>0.5</td>
      <td>包含边界的最小缩放比例，不能大于 zoominLimit。无效的上下限会在替换图表前抛出 RangeError。</td>
    </tr>
    <tr>
      <td>direction</td>
      <td>string</td>
      <td>否</td>
      <td>"t2b"</td>
      <td>该选项用来设置布局方向。"t2b"代表从上到下，是默认值。"b2t"代表从下到上。"l2r"代表从左到右。"r2l"代表从右到左。</td>
    </tr>
    <tr>
      <td>verticalLevel</td>
      <td>integer(>=2)</td>
      <td>否</td>
      <td></td>
      <td>表示组织结构图从哪一层开始，从水平布局节点转变为垂直布局节点。</td>
    </tr>
    <tr>
      <td>toggleSiblingsResp</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>启动该选项，用户点击了节点的两侧箭头按钮时，会展开/折叠一侧的兄弟节点；默认的行为是用户点击了节点任何一侧的箭头按钮，都会折叠起所有的兄弟节点，不区分左右。</td>
    </tr>
    <tr>
      <td>visibleLevel</td>
      <td>非负整数或布尔值</td>
      <td>否</td>
      <td>999</td>
      <td>指定初始展开深度。true 使用默认深度（999）；false 只显示第一层；0 隐藏所有初始节点。更深的分支可以随后展开。</td>
    </tr>
    <tr>
      <td>nodeTitle</td>
      <td>string</td>
      <td>否</td>
      <td>"name"</td>
      <td>将默认节点结构中的标题部分关联到数据源中的一个属性</td>
    </tr>
    <tr>
      <td>nodeContent</td>
      <td>string</td>
      <td>否</td>
      <td></td>
      <td>将默认节点结构中的内容部分关联到数据源中的一个属性</td>
    </tr>
    <tr>
      <td>nodeId</td>
      <td>string</td>
      <td>no</td>
      <td>"id"</td>
      <td>选取一个数据源中的字段作为组织结构图中的每个节点的唯一标识</td>
    </tr>
    <tr>
      <td>nodeTemplate</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>应该为该选项提供一个节点结构模版生成函数，该函数只接收一个参数，就是涵盖子树渲染的数据源片段。</td>
    </tr>
    <tr>
      <td>createNode</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>为该选项提供的函数，会在默认节点结构创建完毕后调用。利用传入的两个参数--"node"和"data"，可以帮助开发者定制或改动现有的节点结构。</td>
    </tr>
    <tr>
      <td>exportButton</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>启用该选项，插件会追加“导出”按钮到组织结构图的容器DIV里。</td>
    </tr>
    <tr>
      <td>exportButtonName</td>
      <td>string</td>
      <td>否</td>
      <td>"Export"</td>
      <td>导出按钮的名字。</td>
    </tr>
    <tr>
      <td>exportFilename</td>
      <td>string</td>
      <td>否</td>
      <td>"OrgChart"</td>
      <td>导出文件的文件名。</td>
    </tr>
    <tr>
      <td>exportFileextension</td>
      <td>string</td>
      <td>否</td>
      <td>"png"</td>
      <td>导出文件的扩展名。</td>
    </tr>
    <tr>
      <td>exportScale</td>
      <td>number</td>
      <td>否</td>
      <td>2</td>
      <td>PNG 和 PDF 的目标分辨率倍数。非正数或非有限值按 1 处理；超大图表可能使用较低倍率。</td>
    </tr>
    <tr>
      <td>chartClass</td>
      <td>string</td>
      <td>否</td>
      <td>""</td>
      <td>通过指定该选项，来给组织结构图追加自定义的CSSl类名，尤其是在你的组织结构图容器中要承载夺冠chart的时候，这个选项就显得很重要了。</td>
    </tr>
    <tr>
      <td>sortableSiblings</td><td>boolean</td><td>否</td><td>false</td>
      <td>拖动调整同一父节点下的顺序，不换上级，也不拆开配偶。<code>dropCriteria</code> 仍然生效，树形和平面导出都遵循新顺序。参见<a href="../demo/sort-siblings.html">同级排序示例</a>。</td>
    </tr>
    <tr>
      <td>draggable</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>启用该选项，用户就可以拖放节点的方式改变组织结构图的结构了。**注意：**将当前的某个父节点拖放到其下面的某个子节点里，这样的操作是不允许的。因为如果插件顺从了这样的操作，会产生孤立的子树；本选项在IE浏览器上不可用。</td>
    </tr>
    <tr>
      <td>dropCriteria</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>用户可以通过该选项定制更细致的拖放节点的限制准则。你需要为该选项提供一个返回boolean值的函数，该函数用来判断当拖放操作结束时，是否允许将当前拖拽的节点从拖动区域摘出来插入到松放区域里。该函数接受3个参数--draggedNode, dragZone, dropZone。</td>
    </tr>
    <tr>
      <td>initCompleted</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>组织结构图初始化完成后，该选项指定的回调函数被触发。该函数接受一个参数--"chart", 即初始化后的组织结构图元素。</td>
    </tr>
    <tr>
      <td>icons</td>
      <td>json</td>
      <td>否</td>
      <td></td>
      <td>自定义图标的 CSS 类名。部分图标对象会逐字段与默认值合并，父节点图标使用 icons.parentNode 设置。
        <pre>
          <code>
'icons': {
  'theme': 'fa-solid fa-sm',
  'parentNode': 'fa-user-tie',
  'expandToUp': 'fa-angles-up',
  'collapseToDown': 'fa-angles-down',
  'collapseToLeft': 'fa-angles-left',
  'expandToRight': 'fa-angles-right',
  'collapsed': 'fa-circle-plus',
  'expanded': 'fa-circle-minus'
}
          </code>
        </pre>
      </td>
    </tr>
    <tr>
      <td>compact</td>
      <td>布尔值或函数</td>
      <td>否</td>
      <td></td>
      <td>true 会将所有分支设为紧凑布局；接收节点数据的回调可选择额外的紧凑分支。节点数据中显式设置的 compact 属性会保留。在适用的节点上，垂直或混合布局优先。</td>
    </tr>
  </tbody>
</table>

### 方法
使用 `new OrgChart(options)` 创建实例。`chartContainer` 和 `chart` 属性分别提供原生容器元素与已渲染的组织结构图元素。

```js
const oc = new OrgChart({ chartContainer: '#chartContainerId', data: datasource });
```

公开方法见 [API 参考](#api-参考)。节点和图表参数使用原生 `HTMLElement`；`updateNode` 按 ID 查找节点，`getEdges` 按端点 ID 或关系类型筛选汇报线。

#### 数据与生命周期契约
初始化和编辑先复制节点记录及子节点数组，再添加内部布局信息，不修改原始数据。`createNode` 接收实例拥有的数据记录。请通过 `getHierarchy(true)` 或 `getFlatDatasource()` 获取当前编辑结果，不要依赖原始输入对象变化。默认标题和内容按文本渲染；HTML 应放在明确可信或经过净化的 `nodeTemplate` 中。

从 v8 开始，标题字段中的 `<a>` 字符串会原样显示。要保留默认节点布局和控件，请将标题文字存为纯文本，再用 `createNode` 创建链接：

```js
new OrgChart({
  chartContainer: '#chart-container',
  data: { id: 'root', name: 'some text' },
  createNode: function (node, data) {
    if (data.id !== 'root') return;
    const title = node.querySelector(':scope > .title');
    const link = node.ownerDocument.createElement('a');
    link.href = 'something.html';
    link.textContent = data.name;
    title.replaceChild(link, title.lastChild);
  }
});
```

链接可以正常跳转，无需自定义点击处理函数。如果 URL 来自不可信的数据，请先验证再赋给 `href`。

紧凑和家谱编辑尽可能只更新受影响分支，并保留选中、键盘焦点、展开和视口位置。重建分支中的节点可能被替换，应重新查询这些元素；子树更新不会替换无关分支。替换根数据或修改配置仍会重建图表。移除图表容器前调用 `destroy()`，释放全局监听器、Observer、待完成动画、拖拽预览和生成的控件。删除树根节点使用相同清理流程。

默认情况下，根节点、其他父节点和叶节点都是白底。可在 `.orgchart` 上设置 `--oc-node-background` 统一调整底色，也可以用 `--oc-root-background` 和 `--oc-branch-background` 单独指定根节点和分支的底色。`--oc-line-color` 同时控制树和图的连线，`--oc-node-shadow` 和 `--oc-node-active-shadow` 控制常态与高亮阴影，`--oc-control-color` 和 `--oc-control-hover-color` 控制交互按钮的配色。

所有示例默认使用 **green**。在示例标题栏右上角的 **Theme** 菜单中可切换到 **red** 或 **blue**，不用重新加载图表。四个方向的箭头和展开／折叠按钮默认使用浅主题色，只有指针停留的按钮会变深。主题只改变配色，不改变布局，也不覆盖示例显式指定的部门颜色或自定义模板。

悬停或键盘聚焦时，卡片使用浅主题色（`--oc-hover-color`）。按下和选中使用稍浓的主题色（`--oc-selected-color`），选中后移开鼠标仍保持。文字保持深色，不加边框；键盘焦点保留独立轮廓。

OrgChart 默认在**四周各预留三格（60 CSS 像素）**，从卡片量到网格纸边缘，不含容器外的白边。四个方向的树和关系图均使用此规则。支持 `calc-size()` 和 `round()` 的浏览器还会把画布向上取整到完整方格。[本地数据示例](../demo/local-datasource.html)另外固定了全部展开时的画布尺寸，折叠节点或缩小窗口不会让画布缩小。

节点卡片默认使用直角，标题和正文各为 130 × 20 CSS 像素。阴影贴着可见卡片，不包含外侧为箭头和连线预留的透明空间。可用 `--oc-node-divider-color` 调整两行之间的细线；设为 `transparent` 即可隐藏。

`--oc-node-width` 和 `--oc-row-height` 控制卡片尺寸。`--oc-duration` 控制分支过渡；减少动态效果偏好会关闭过渡，且不会阻塞状态清理。导航和 Observer 引起的小地图刷新按帧合并；公开 `updateMinimap()` 仍同步执行。

独立脚本内部按生命周期、小地图、视口、数据查询、可见性、拖拽、渲染编辑和导出划分职责模块。这些内部模块不是新增公开 API；加载和发布仍使用一个脚本和一个样式表。

#### API 参考
| 调用 | 参数 | 返回值与调用行为 |
| --- | --- | --- |
| `oc.init(options)` | 部分选项对象；传入 `data` 可替换数据源。 | 重新构建图表并返回 `oc`。 |
| `oc.destroy()` | 无。 | 释放图表资源和生成控件，恢复接管的容器样式，将 `chart` 设为 `null`，返回 `oc`；可重复调用。 |
| `oc.setOptions(options)`<br>`oc.setOptions(name, value)` | 部分选项对象，或选项名称及对应值。 | 原地更新导航与导出设置；数据、布局或节点渲染设置会重建图表；返回 `oc`。 |
| `oc.attachMinimap()`<br>`oc.detachMinimap()`<br>`oc.updateMinimap(forceRefresh)` | `forceRefresh` 可选；传入 `true` 会重绘节点预览。 | 创建、移除或刷新小地图。常规启用应使用 `setOptions('minimap', value)`。 |
| `oc.addAncestors(data, parentId)` | 祖先数据，以及接收原根节点的祖先节点 id。 | 插入祖先层级；无返回值。 |
| `oc.addDescendants(data, parent)` | 后代数据数组和已渲染的父 `.node`。 | 追加后代层级；无返回值。 |
| `oc.addParent(currentRoot, data)` | 已渲染的根 `.node` 和新父节点数据。 | 用新父节点包裹当前根；无返回值。 |
| `oc.setOptions('sortableSiblings', enabled)` | 布尔值，默认 `false`，独立于 `draggable`。 | 拖到插入线可调整同一上级下的顺序，子树随节点移动。若同时开启 `draggable`，拖到高亮的节点中央则是换上级。[同级拖拽排序示例](https://dabeng.github.io/orgchartjs/?demo=sort-siblings) |
| `oc.addSiblings(node, data, position?)` | 已渲染的参照节点、同级节点数据、可选的 `'before'` 或 `'after'`。 | 按传入顺序整批插入，无需启用拖拽。省略 `position` 保持原行为，无返回值。[指定位置插入示例](https://dabeng.github.io/orgchartjs/?demo=insert-siblings) |
| `oc.addChildren(node, data)` | 已渲染的父节点和子节点数据数组。 | 新增子节点，无返回值。 |
| `oc.removeNodes(node)` | 要删除的已渲染 `.node`。 | 删除该节点及其后代；无返回值。 |
| `oc.updateNode(id, patch)` | 节点 ID（字符串或数字）及要修改的字段。 | 原地更新内容，返回原节点元素；找不到时返回 `null`。 |
| `oc.getHierarchy(includeNodeData)` | 可选布尔值，默认 `false`。 | 树数据返回层级对象，家谱数据返回分组数组；图表或必要节点 id 不可用时返回错误字符串。 |
| `oc.getFlatDatasource()` | 无。 | 返回包含节点数据和当前 parent_id 的平面记录数组，根节点为 null；家谱分组额外生成 family_id。错误返回与 getHierarchy() 一致。 |
| `oc.getGraph()` | 仅限图数据源。 | 按输入顺序返回 `{ nodes, edges }`，包括隐藏的员工和汇报线。图模式下 `getHierarchy()` 和 `getFlatDatasource()` 返回错误字符串，不会静默丢弃关系。 |
| `oc.getEdges(filter?)` | 仅限图数据源。可传 `{ from?, to?, kind? }`；ID 按图端点规则匹配。 | 按输入顺序返回同时满足所有条件的关系记录副本，包含已隐藏的关系。省略筛选返回全部；对树数据调用会抛错。 |
| `oc.getParents(node)` | 已渲染的节点。 | 返回全部直属上级的节点元素，包括当前隐藏的上级。没有上级或有多位上级时，`getParent(node)` 返回 `null`。 |
| `oc.getNodeState(node, relation)` | 已渲染 `.node`；`relation` 为 `parent`、`children` 或 `siblings`。 | 返回 `{ exist, visible }`。 |
| `oc.getParent(node)` | 已渲染 `.node`。 | 返回父 `.node`，不存在时返回 `null`。 |
| `oc.getChildren(node)`<br>`oc.getSiblings(node)` | 已渲染 `.node`。 | 返回直接子节点或兄弟节点 `.node` 元素数组。 |
| `oc.getRelatedNodes(node, relation)` | 已渲染 `.node`；`relation` 为 `parent`、`children` 或 `siblings`。 | 通用关联查询；parent 返回节点或 `null`，其他关系返回数组。 |
| `oc.hideParent(node)` / `oc.showParent(node)`<br>`oc.hideChildren(node)` / `oc.showChildren(node)` | 已渲染 `.node`。 | 通过图表过渡隐藏或显示关联分支；无返回值。 |
| `oc.hideSiblings(node, direction)`<br>`oc.showSiblings(node, direction)` | 已渲染 `.node`；可选 `direction` 为 `left` 或 `right`。 | 隐藏或显示指定一侧的兄弟节点；省略方向时处理全部兄弟节点；无返回值。 |
| `oc.setChartScale(chart, multiplier, zoomAnchor)` | 通常传入 `oc.chart`；正数的相对缩放倍数；可选视口坐标 `{ x, y }`。 | 在配置的缩放范围内缩放，提供 `zoomAnchor` 时固定该点。 |
| `oc.export(filename, extension)` | 可选文件名和 `png` 或 `pdf` 扩展名。 | 返回 Promise，下载后完成并提供渲染 canvas；不可用或忙碌时返回 `false`。错误使 Promise 拒绝，并触发带 `detail.error` 的 `export-error.orgchart`；成功和失败都会清理遮罩。需要 html2canvas；PDF 还需要 jsPDF。 |
| `oc.exportPNG(canvas, filename)`<br>`oc.exportPDF(canvas, filename, exportScale)` | 已准备的 canvas、文件名；PDF 缩放默认 `1`。 | 将传入 canvas 直接下载为 PNG 或 PDF；通常应调用 `export()`。 |

#### init(newOptions)
当你想基于新的options或数据源刷新组织结构图时，这个方法就派上用场了。

#### setOptions(options) / setOptions(name, value)
无需重新构建图表即可更新 `pan`、`zoom`、`minimap`、缩放上下限，以及导出的分辨率倍数、文件名和扩展名。其他选项会重建图表。可传入部分选项对象，或选项名称及对应值。后续 `init()` 调用会保留这些变更，图标默认值逐字段合并。重建后应重新查询节点元素。

#### attachMinimap() / detachMinimap()
创建或移除当前图表的小地图覆盖层。通常应使用 `setOptions('minimap', true|false)`，以保证选项状态和覆盖层保持同步。

#### updateMinimap(forceRefresh)
在修改图表变换或布局后重新计算小地图视口。传入 `true` 会重绘小地图中的节点预览。

#### addAncestors(data, parentId)
为当前的组织结构图增加祖先节点，可以不止一个层级。
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>必填</th>
      <th>默认值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>json</td>
      <td>是</td>
      <td></td>
      <td>用于构造祖先节点的数据源</td>
    </tr>
    <tr>
      <td>parentId</td>
      <td>string</td>
      <td>yes</td>
      <td></td>
      <td>将当前的组织结构图追加到某一个祖先节点里，该节点的id</td>
    </tr>
  </tbody>
</table>

#### addDescendants(data, parent)
为指定的父节点增加后代节点。
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>必填</th>
      <th>默认值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>yes</td>
      <td></td>
      <td>用于构造后代节点的数据源</td>
    </tr>
    <tr>
      <td>parent</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>后代节点要追加到的父节点对象</td>
    </tr>
  </tbody>
</table>

#### addParent(currentRoot, data)
为当前的组织结构图增加父节点。
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>必填</th>
      <th>默认值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>currentRoot</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>当前组织结构图的根节点，新父节点会包裹这个根节点</td>
    </tr>
    <tr>
      <td>data</td>
      <td>json object</td>
      <td>是</td>
      <td></td>
      <td>构造根节点的数据源</td>
    </tr>
  </tbody>
</table>

#### addSiblings(node, data, position?)

`oc.addSiblings(anchor, [x, y], 'after')` 的结果是 `anchor, x, y`；传 `'before'` 则是 `x, y, anchor`。这里的前后指数据顺序，不是屏幕左右。不传第三个参数就保持原行为。指定位置时，参照节点必须属于一个同级列表，不能是单根树的根节点；家谱按整个家庭分组前插或后插。

`getHierarchy(true)` 和 `getFlatDatasource()` 都会反映插入后的顺序。[试试在同一个节点前后批量插入](../demo/insert-siblings.html)。
<table>
  <thead>
    <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>基于该节点增加其兄弟节点</td>
    </tr>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>是</td>
      <td></td>
      <td>用于构造兄弟节点的数据源</td>
    </tr>
    <tr>
      <td>position</td><td><code>'before'</code> 或 <code>'after'</code></td><td>否</td><td>省略</td>
      <td>紧挨参照节点之前或之后插入，按数据顺序判断，不受图表方向影响。</td>
    </tr>
  </tbody>
</table>

#### addChildren(node, data)
为指定的节点增加孩子节点。
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>必填</th>
      <th>默认值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>基于该节点增加其孩子节点</td>
    </tr>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>是</td>
      <td></td>
      <td>构造孩子节点的数据源</td>
    </tr>
  </tbody>
</table>

#### removeNodes(node)
删除指定的节点及其后代节点。
<table>
  <thead>
    <tr>
      <th>名称</th>
      <th>类型</th>
      <th>必填</th>
      <th>默认值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>待删除的节点。</td>
    </tr>
  </tbody>
</table>

#### updateNode(id, patch)

只传要修改的字段。更新按字段浅合并，未传的字段保持不变。修改后仍是同一个节点，其他分支不会重建，已展开或折叠的分支也保持原状。

```js
// 设置 nodeContent: 'title' 后，图中显示姓名和职务，备注只保存在数据中。
oc.updateNode('lead', { name: '小林', title: '高级工程师', note: '团队导师' });
const json = JSON.stringify(oc.getHierarchy(true)); // 保存更新后的树
const rows = oc.getFlatDatasource();                // 或保存平面记录
```

ID 取渲染后的节点 ID，通常是 `nodeId` 配置指定的字段值。成功时返回原节点元素，找不到时返回 `null`。ID 或补丁无效，或补丁包含标识、结构或布局字段（如 `children`、`parent_id`、`collapsed`）时，会抛出 `TypeError`，不会应用其他字段。

默认标题和内容按纯文本显示。使用 `nodeTemplate` 时，只重新渲染该节点的模板。`createNode` 不会重复执行；如需同步自定义控件，可监听冒泡的 `update.orgchart` 事件，从 `event.detail.node` 和 `event.detail.data` 取得节点及新数据。使用 `contenteditable` 时，请在保存时显式调用 `updateNode`，图表不会从自定义 HTML 猜测要写回的字段。[查看示例](../demo/update-node.html)。

#### getHierarchy()
这个方法被设计用来提供组织结构图的层次结构关系。举个例子，当你采取某种手段对当前的组织结构图的结构进行了改动后，可以调用本方法获得最新的结构，并将其保存到后台。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>includeNodeData</td>
    <td>Boolean</td>
    <td>否</td>
    <td>false</td>
    <td>如果传入的该参数为true，那么导出的层次结构对象中就加入nodeData数据。</td>
  </tr>
</table>

#### getFlatDatasource()
按深度优先顺序返回全部已加载节点的平面数组快照，包括已折叠或隐藏的后代。节点字段与 `getHierarchy(true)` 相同，根据配置的 `nodeId` 重新计算 `parent_id`，并移除 `children`、`level` 和内部字段 `parentId`。根记录的 `parent_id` 为 `null`，导出不会修改图表数据。图表、节点或必要 ID 缺失时，返回与 `getHierarchy()` 相同的错误字符串。

```js
const records = oc.getFlatDatasource();
```

普通树的返回数组可以直接作为 `data` 重新渲染。家谱数据会额外生成同组共享的 `family_id`，例如 `family-1`；它们描述本次导出的分组，会替换原有 `family_id`，不是持久化的家庭标识。重建家谱时应使用[平面家谱示例 (parent_id + family_id)](../demo/family-tree-with-flat-datasource.html)中的转换代码，而不是把记录直接作为单根平面数据源传入。参见 [getFlatDatasource 示例 (嵌套 UL)](../demo/get-flat-datasource.html)，查看节点移动后的重复导出。

#### hideParent(node)
隐藏指定节点的父节点。当然其兄弟节点及祖先节点也一并隐藏了。
<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td>None</td>
    <td>指定节点元素。</td>
  </tr>
</table>

#### showParent(node)
显示指定节点的父节点。但不包括更上一层的祖先节点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
</table>

#### hideChildren(node)
隐藏指定节点的孩子节点。当然这其中包含了所有的后代节点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
</table>

#### showChildren(node)
显示指定节点的孩子节点。默认只显示紧邻的下一个层级，并不包括所有的后代节点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
</table>

#### hideSiblings(node, direction)
隐藏指定节点的兄弟节点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
  <tr>
    <td>direction</td>
    <td>string</td>
    <td>否</td>
    <td></td>
    <td>可供选择的值有"left"和"rigth". 如果指定某一侧，就只隐藏某一侧的兄弟节点。如果不提供该参数，就隐藏所有的兄弟节点</td>
  </tr>
</table>

#### showSiblings(node, direction)
显示指定节点的兄弟节点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
  <tr>
    <td>direction</td>
    <td>string</td>
    <td>否</td>
    <td></td>
    <td>可供选择的值有"left"和"rigth". 如果指定某一侧，就只显示某一侧的兄弟节点。如果不提供该参数，就显示所有的兄弟节点</td>
  </tr>
</table>

#### getNodeState(node, relation)
该方法帮你了解指定节点的相关节点的显示状况。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
  <tr>
    <td>relation</td>
    <td>String</td>
    <td>是</td>
    <td></td>
    <td>可选的值有--"parent", "children" 和 "siblings"。 指定明确的关系，然后本方法返回给你相关节点的显示状态。</td>
  </tr>
</table>

本方法的返回对象的结构如下:
```js
{
  "exist": true|false, // 标识你想了解的父节点，孩子节点，兄弟节点是否存在
  "visible":true|false, // 标识相关节点当前是否可见
}
```
#### getRelatedNodes(node, relation)
获得指定节点的关联节点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定节点元素。</td>
  </tr>
  <tr>
    <td>relation</td>
    <td>String</td>
    <td>是</td>
    <td></td>
    <td>可选的值有--"parent", "children" 和 "siblings"。用来指定具体的关系。</td>
  </tr>
</table>

#### getParent(node)
返回指定节点的父节点；如果不存在父节点，则返回 `null`。

#### getChildren(node)
返回指定节点的直接子节点数组。返回值中的每一项都是原生 `HTMLElement`。

#### getSiblings(node)
返回指定节点的兄弟节点数组。返回值中的每一项都是原生 `HTMLElement`。

#### setChartScale(chart, newScale, zoomAnchor)
用这个方法可以帮你为指定的组织结构图设置新的scale系数。

`zoomAnchor` 为可选参数，格式为视口坐标 `{ x, y }`。提供该参数后，缩放时会固定该坐标点。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>chart</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td>None</td>
    <td>组织结构图容器中的某一个图。</td>
  </tr>
  <tr>
    <td>newScale</td>
    <td>Float</td>
    <td>是</td>
    <td>None</td>
    <td>用于缩放组织结构图的缩放系数。</td>
  </tr>
</table>

#### export(exportFilename, exportFileextension)
将当前的组织结构图导出为png图片或pdf文档。

<table>
  <tr>
    <th>名称</th>
    <th>类型</th>
    <th>必填</th>
    <th>默认值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>exportFilename</td>
    <td>String</td>
    <td>否</td>
    <td>'OrgChart'</td>
    <td>导出文件的文件名。</td>
  </tr>
  <tr>
    <td>exportFileextension</td>
    <td>String</td>
    <td>否</td>
    <td>'png'</td>
    <td>导出文件的扩展名</td>
  </tr>
</table>

导出仍是一张 PNG 或单页 PDF。若按目标倍率渲染后任一边超过 16,384 像素，或总面积超过 16,777,216 像素，图表会在创建画布前等比缩小。这样能保留完整布局，但超大图中的小字清晰度会降低。是否缩小取决于尺寸，而不是节点数。PDF 通常保留图表的逻辑尺寸；超过 jsPDF 的页面上限时，页面和图片会一起等比缩小，避免裁掉末端节点。

如果浏览器无法编码画布，不会触发下载；导出 Promise 会被拒绝，图表会触发 `export-error.orgchart`，可从 `event.detail.error` 读取原因。[导出示例](../demo/export-chart.html)可切换超宽图和 721 节点的窄图。

#### exportPNG(canvas, exportFilename)
将准备好的 canvas 导出为 PNG 下载。当应用自行提供 canvas 时可直接调用；大多数场景应使用 `export()`。

#### exportPDF(canvas, exportFilename, exportScale)
将准备好的 canvas 导出为 PDF 下载。`exportScale` 是 canvas 的渲染缩放比例，用于保持 PDF 的逻辑尺寸；大多数场景应使用 `export()`。

### 事件

OrgChart 会派发可冒泡的原生 `CustomEvent`。请使用 `addEventListener` 订阅，事件参数位于 `event.detail`。

```js
oc.chart.addEventListener('nodedrop.orgchart', function (event) {
  const { draggedNode, dragZone, dropZone } = event.detail;
});
```

<table>
  <thead>
    <tr>
    <th>类型</th>
    <th>附带参数</th>
    <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>nodedrop.orgchart</td>
      <td><code>event.detail</code>：draggedNode、dragZone、dropZone；仅同级排序时包含 <code>position</code>，值为 <code>'before'</code> 或 <code>'after'</code>。</td>
      <td>在节点移动前于图表元素上触发。调用 <code>event.preventDefault()</code> 可取消本次拖放。</td>
    </tr>
    <tr>
      <td>otherdropped.orgchart</td>
      <td><code>event.detail</code>: draggedItem, dropZone</td>
      <td>非 OrgChart 的可拖放项被放到节点上时，于图表元素上触发。</td>
    </tr>
    <tr>
      <td>init.orgchart</td>
      <td>无；<code>event.target</code> 为图表元素</td>
      <td>图表渲染完成后触发。</td>
    </tr>
    <tr>
      <td>show-[relation].orgchart</td>
      <td></td>
      <td>关联节点显示时在该节点上触发；<code>relation</code> 为 parent、children 或 siblings。</td>
    </tr>
    <tr>
      <td>hide-[relation].orgchart</td>
      <td></td>
      <td>关联节点隐藏时在该节点上触发；<code>relation</code> 为 parent、children 或 siblings。</td>
    </tr>
  </tbody>
</table>

### Tips
#### 默认的展开/折叠节点功能虽然很好，但是我想禁掉它，咋办？
关于这个需求的展开讨论可以看这个[问题](https://github.com/dabeng/OrgChart/issues/25)。感谢[der-robert](https://github.com/der-robert)和[ActiveScottShaw](https://github.com/ActiveScottShaw)的非常有建设性的讨论:blush:

我们提供了一个CSS类"noncollapsable"，可以方便地完成这件事。
```js
oc.chart.classList.add('noncollapsable'); // 禁掉展开/折叠

oc.chart.classList.remove('noncollapsable'); // 开启展开/折叠
```

#### 为啥根节点消失了，看不到了？
比如说我渲染了一个非常庞大的组织结构图，同时我启用了“平移”特性，这时如果我隐藏掉某个节点的大量的后代节点，可能会导致上层的一些节点在当前可视区域内消失。
跟多的细节，可以参考这个[问题](https://github.com/dabeng/OrgChart/issues/85)的讨论。感谢[manuel-84](https://github.com/manuel-84) 的问题抛出 :blush:


## 开发与发布

使用 Node.js 24 和 npm。浏览器测试需要 Chrome 及对应版本的 Puppeteer/Cypress 浏览器程序。

```sh
npm ci
npm start
```

```sh
npm run build
npm run build:demo
npm test
npm pack --dry-run
```

`npm run deploy:demo` 独立部署示例站。验证并提交发布文件后再打 `v9.0.0` 标签；推送标签会触发 npm 发布流程，无需再次递增版本。
