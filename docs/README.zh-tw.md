![OrgChart](../cover.png)

# orgchartjs [![授權：MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE) [![npm 版本](https://img.shields.io/npm/v/@dabeng/orgchartjs)](https://www.npmjs.com/package/@dabeng/orgchartjs)

[简体中文](README.zh-cn.md) | [English](README.md)

以 OrgChart 9.0.0 為基準，沿用其原生 DOM 實作、樣式、選項、方法與英文範例，不需要 TypeScript 或 jQuery。

**其他版本：** [Vanilla TypeScript](https://github.com/dabeng/OrgChart) · [Web Components](https://github.com/dabeng/webcomponents-orgchart) · [Vue.js](https://github.com/dabeng/vue-orgchart) · [Angular](https://github.com/dabeng/angular-orgchart) · [React](https://github.com/dabeng/react-orgchart)

[使用文件](https://dabeng.github.io/orgchartjs/docs/zh-tw/) · [Markdown](./README.zh-tw.md) · [範例網站](https://dabeng.github.io/orgchartjs/)

## 9.0.0

傳入 `{ nodes, edges }` 可以繪製由上而下的多主管匯報圖。同一員工只顯示一張卡片。`getParents(node)` 傳回所有直屬主管；`getEdges(filter)` 和 `getGraph()` 包含已收合的關係。原有的樹狀、家族布局維持不變。

使用 Tab、Enter 和空白鍵操作展開/收合控制項，用 `updateNode(id, patch)` 原地更新卡片。在樹狀模式可透過 `addSiblings(node, data, "before" | "after")` 或 `sortableSiblings` 調整同層順序。圖模式不支援樹狀結構編輯或拖放排序。在祖先元素上設定 `data-oc-theme="blue"` 或 `"red"` 即可切換預設綠色主題。套件內含 TypeScript 型別宣告。

## 安裝
圖表渲染、編輯和節點拖曳均為內建功能，無需額外的樹處理函式庫。只有匯出圖片或 PDF 時才需要載入 `html2canvas`，匯出 PDF 還需載入 `jsPDF`。

執行 `npm install @dabeng/orgchartjs` 安裝。使用打包工具時，以 `import OrgChart from '@dabeng/orgchartjs'` 載入建構函式，並匯入 `@dabeng/orgchartjs/dist/css/orgchart.css`。

不使用打包工具時，以 `<link>` 載入 `dist/css/orgchart.css`，再由瀏覽器模組匯入 `./index.mjs`，或以一般指令碼載入 `dist/js/orgchart.js` 並使用 `window.OrgChart`。有 DOM 的 CommonJS 環境亦可使用 `require('@dabeng/orgchartjs')`。

```js
const data = {
  nodes: [{ id: 'ops', name: 'Operations' }, { id: 'pm', name: 'Project' }, { id: 'sam', name: 'Sam' }],
  edges: [{ from: 'ops', to: 'sam' }, { from: 'pm', to: 'sam', kind: 'project' }]
};
const chart = new OrgChart('#chart-container', { data });
console.log(chart.getEdges({ to: 'sam' }));
```

[矩陣匯報](https://dabeng.github.io/orgchartjs/?demo=matrix-reporting) · [鍵盤導覽](https://dabeng.github.io/orgchartjs/?demo=keyboard-navigation) · [同層排序](https://dabeng.github.io/orgchartjs/?demo=sort-siblings)

## 使用

### 實例化組織結構圖
```js
var oc = new OrgChart({
  chartContainer: '#chartContainerId',
  data: datasource
});
```



### 數據源示例
```js
{
  'id': 'rootNode', // 可選屬性。將來插件會基于它，創建節點的id，data-parent（當前節點的父節點的id屬性）等特性
  'collapsed': true, // 默認初始化時，當前節點處于折疊狀態，其子節點不顯示
  'className': 'top-level', // 可選屬性。將來組件會把它的值追加到節點的CSS 類中
  'nodeTitle': 'name', // 可選屬性。插件會以該屬性的值爲屬性，
  // 來檢索數據源，然後渲染默認結構樣式的節點的上半部分
  'nodeContent': 'title', // 可選屬性。插件會以該屬性的值爲屬性，
  // 來檢索數據源，然後渲染默認結構樣式的節點的下半部分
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
  'otherPro': anyValue // 數據源中可以追加任意其他字段，只要你覺得
  // 在之後的渲染和操作組織結構圖時派得上用場
};
```

#### 跨層級多主管匯報

員工可以向多位主管匯報時，傳入 `{ nodes, edges }`。每人只列一筆節點記錄，每條 `{ from, to }` 表示**從主管到直屬部屬**的一條匯報線，不分主次。匯報線只用水平和垂直線段，跨層連線也是如此。

```js
const oc = new OrgChart('#chart-container', { data: {
  nodes: [{ id: 'vp', name: '副總' }, { id: 'lead', name: '組長' }, { id: 'analyst', name: '分析師' }],
  edges: [{ from: 'vp', to: 'lead' }, { from: 'vp', to: 'analyst' }, { from: 'lead', to: 'analyst' }]
} });
```

分析師只顯示一次，位於組長下方，同時有一條來自副總的跨層連線。收合組長時，分析師仍透過副總可見。只有從所有根節點出發的展開路徑都收合，該員工才會隱藏。允許多個根節點和沒有匯報關係的員工；拒絕重複 ID、重複連線、找不到端點的連線和循環匯報。ID 欄位由 `nodeId` 指定（預設 `id`）；圖節點不混用 `children` 或 `parent_id`。

多父圖採用由上而下的配置，不支援樹狀模式的緊湊／垂直配置、拖曳更換主管或同層排序。要修改關係，編輯 `oc.getGraph()` 的回傳值，再呼叫 `oc.init({ data: graph })`。PNG/PDF 匯出目前可見的圖，JSON 保留所有節點和關係。[範例：一名助理向三位不同層級的主管匯報，助理的部屬也有兩位主管（資料：節點與匯報關係；連線：SVG）](../demo/multi-parent.html)。

跨層連線從卡片之間預留的空隙穿過；交叉處的斷口表示兩條線不相連。點選卡片或用 Tab 聚焦，可突顯其直屬主管和部屬；按 Esc 恢復全圖。收合分支不會移動其他卡片。

#### 矩陣匯報：為關係標示職責

多父節點是**資料模型**，全圖分層是**配置方式**，矩陣匯報是一種**業務情境**。例如，林工程師的專業發展由工程經理負責，專案交付由專案經理負責。職責屬於兩人之間的關係，而不是員工卡片本身的屬性：

```js
const oc = new OrgChart('#chart', {
  data: { nodes: [{ id: 'eng', name: '工程經理' }, { id: 'pm', name: '專案經理' }, { id: 'lin', name: '林工程師' }],
    edges: [{ from: 'eng', to: 'lin', kind: 'functional' }, { from: 'pm', to: 'lin', kind: 'project' }] },
  edgeTypes: { functional: { label: '專業發展', lineStyle: 'solid' },
    project: { label: '專案交付', lineStyle: 'dashed' } }
});
oc.getEdges({ to: 'lin' }); // 回傳兩位主管的匯報關係及其職責類型，包含已收合的關係。
```

`kind` 可省略，由應用程式自行命名。未設定的類型使用原名與實線；不含 `kind` 的圖維持原貌，不顯示圖例。PNG/PDF 包含圖例與線型，`getGraph()` 保留 `kind`。虛線不代表次要主管，不改變分層或收合。即使職責類型不同，也不能重複傳入同一對 `from`、`to`。

#### 帶 parent_id 的平面陣列

可以直接傳入資料庫查詢得到的一維記錄陣列，無需額外轉換工具：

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

非空陣列必須恰好有一個根節點，其 `parent_id` 為 `null` 或省略。ID 欄位由 `nodeId` 選項指定，預設為 `id`；同一 ID 的數字和字串形式可以匹配，數值 `0` 也是有效 ID。父記錄不必排在子記錄前面，同層節點保留輸入順序。重複 ID、缺失父節點、缺失或無效 ID、循環關係會擲出錯誤；空陣列不渲染節點。

元件會複製每筆記錄，根據 `parent_id` 產生 `children`，其他欄位仍可用於 `nodeTitle`、`nodeContent` 和 `createNode`，不會修改原始記錄。內部資料來源會正規化為巢狀樹；節點編輯、選項更新和 `getHierarchy()` 都使用這棵樹，不會同步回寫為平面表格。原有二維家譜陣列保持相容。參見[完整範例 (parent_id 平面記錄)](../demo/flat-datasource.html)。

**預設鍵盤操作：** 按 **Tab** 聚焦節點即可顯示可用的控制項，再按 **Tab** 移到控制項，用 **Enter** 或**空白鍵**展開、收合對應分支。**Shift+Tab** 可反向移動。焦點外框標示目前位置，移開滑鼠不會移除正以鍵盤操作的控制項。原有的滑鼠懸停與觸控選取仍可使用。[鍵盤導覽範例](https://dabeng.github.io/orgchartjs/?demo=keyboard-navigation)額外支援用方向鍵在卡片間移動，在卡片上直接按 **Enter** 或**空白鍵**展開或收合下屬，並讓整張圖只占一個 Tab 停駐點。

`createNode` 回呼執行時沒有預先建立的互動按鈕，請透過 `icons` 自訂圖示，不要查詢初始化時的箭頭元素。按需載入由 demo 或業務層透過 `createNode` 建立獨立請求按鈕，並使用事件委派處理請求；請求按鈕應使用與內建控制項不同的行為選擇器。載入後呼叫 `addAncestors()`、`addChildren()` 或 `addDescendants()` 加入實際節點，不需要關係中繼資料或新的載入回呼選項。`getNodeState()` 只描述已載入的關係，不推斷伺服器尚未載入的資料。舊的關係屬性和關係預處理方法不再支援。

### 資料屬性
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>說明</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>parent_id</td>
      <td>string / number / null</td>
      <td>僅用於平面陣列資料來源，指向父記錄的 ID，ID 欄位由 nodeId 指定，預設為 id。根節點設為 null 或省略此欄位。參見<a href="#帶-parent_id-的平面陣列">帶 parent_id 的平面陣列</a>。</td>
    </tr>
  </tbody>
</table>

### 選項
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>必填</th>
      <th>默認值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>object / array / HTMLUListElement</td>
      <td>是</td>
      <td></td>
      <td>資料來源可以是 JSON 樹狀物件、帶 parent_id 的平面記錄陣列、家譜分組陣列、多父圖 <code>{ nodes, edges }</code> 或 HTML ul 元素。平面陣列和 UL 資料會在內部正規化，後續修改選項時仍會保留編輯結果。</td>
    </tr>
    <tr>
      <td>dataFormat</td><td>'auto' / 'tree' / 'graph'</td><td>否</td><td>'auto'</td>
      <td>預設依資料結構辨識。舊員工記錄恰好有 nodes 和 edges 自訂欄位時，可指定 'tree'；指定 'graph' 則要求圖資料。此設定在 init 後保留，傳入 'auto' 可恢復自動辨識。</td>
    </tr>
    <tr>
      <td>edgeTypes</td><td>物件</td><td>否</td><td></td>
      <td>僅用於圖資料。以 kind 為鍵設定可選的圖例文字 label 與線型 lineStyle（'solid' 或 'dashed'）；圖例只列出資料中出現的類型。</td>
    </tr>
    <tr>
      <td>pan</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>啓用本選項，用戶可以通過鼠標拖拽組織結構圖。</td>
    </tr>
    <tr>
      <td>zoom</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>啓動本選項，用戶可以通過鼠標滾輪或觸摸板對組織結構圖進行縮放。</td>
    </tr>
    <tr>
      <td>minimap</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>顯示小地圖導覽。拖動視口框可移動圖表，在小地圖上使用滾輪可縮放；即使 zoom 為 false，小地圖自身的滾輪縮放仍然可用。</td>
    </tr>
    <tr>
      <td>zoominLimit</td>
      <td>number</td>
      <td>否</td>
      <td>7</td>
      <td>包含邊界的最大縮放比例。縮放步長會限制到此邊界。上下限必須為有限正數，且下限不能大於上限。</td>
    </tr>
    <tr>
      <td>zoomoutLimit</td>
      <td>number</td>
      <td>否</td>
      <td>0.5</td>
      <td>包含邊界的最小縮放比例，不能大於 zoominLimit。無效的上下限會在替換圖表前拋出 RangeError。</td>
    </tr>
    <tr>
      <td>direction</td>
      <td>string</td>
      <td>否</td>
      <td>"t2b"</td>
      <td>該選項用來設置布局方向。"t2b"代表從上到下，是默認值。"b2t"代表從下到上。"l2r"代表從左到右。"r2l"代表從右到左。</td>
    </tr>
    <tr>
      <td>verticalLevel</td>
      <td>integer(>=2)</td>
      <td>否</td>
      <td></td>
      <td>表示組織結構圖從哪一層開始，從水平布局節點轉變爲垂直布局節點。</td>
    </tr>
    <tr>
      <td>toggleSiblingsResp</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>啓動該選項，用戶點擊了節點的兩側箭頭按鈕時，會展開/折疊一側的兄弟節點；默認的行爲是用戶點擊了節點任何一側的箭頭按鈕，都會折疊起所有的兄弟節點，不區分左右。</td>
    </tr>
    <tr>
      <td>visibleLevel</td>
      <td>非負整數或布林值</td>
      <td>否</td>
      <td>999</td>
      <td>指定初始展開深度。true 使用預設深度（999）；false 只顯示第一層；0 隱藏所有初始節點。更深的分支可以隨後展開。</td>
    </tr>
    <tr>
      <td>nodeTitle</td>
      <td>string</td>
      <td>否</td>
      <td>"name"</td>
      <td>將默認節點結構中的標題部分關聯到數據源中的一個屬性</td>
    </tr>
    <tr>
      <td>nodeContent</td>
      <td>string</td>
      <td>否</td>
      <td></td>
      <td>將默認節點結構中的內容部分關聯到數據源中的一個屬性</td>
    </tr>
    <tr>
      <td>nodeId</td>
      <td>string</td>
      <td>no</td>
      <td>"id"</td>
      <td>選取一個數據源中的字段作爲組織結構圖中的每個節點的唯一標識</td>
    </tr>
    <tr>
      <td>nodeTemplate</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>應該爲該選項提供一個節點結構模版生成函數，該函數只接收一個參數，就是涵蓋子樹渲染的數據源片段。</td>
    </tr>
    <tr>
      <td>createNode</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>爲該選項提供的函數，會在默認節點結構創建完畢後調用。利用傳入的兩個參數--"node"和"data"，可以幫助開發者定制或改動現有的節點結構。</td>
    </tr>
    <tr>
      <td>exportButton</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>啓用該選項，插件會追加“導出”按鈕到組織結構圖的容器DIV裏。</td>
    </tr>
    <tr>
      <td>exportButtonName</td>
      <td>string</td>
      <td>否</td>
      <td>"Export"</td>
      <td>導出按鈕的名字。</td>
    </tr>
    <tr>
      <td>exportFilename</td>
      <td>string</td>
      <td>否</td>
      <td>"OrgChart"</td>
      <td>導出文件的文件名。</td>
    </tr>
    <tr>
      <td>exportFileextension</td>
      <td>string</td>
      <td>否</td>
      <td>"png"</td>
      <td>導出文件的擴展名。</td>
    </tr>
    <tr>
      <td>exportScale</td>
      <td>number</td>
      <td>否</td>
      <td>2</td>
      <td>PNG 和 PDF 的目標解析度倍數。非正數或非有限值視為 1；超大圖表可能使用較低倍率。</td>
    </tr>
    <tr>
      <td>chartClass</td>
      <td>string</td>
      <td>否</td>
      <td>""</td>
      <td>通過指定該選項，來給組織結構圖追加自定義的CSSl類名，尤其是在你的組織結構圖容器中要承載奪冠chart的時候，這個選項就顯得很重要了。</td>
    </tr>
    <tr>
      <td>sortableSiblings</td><td>boolean</td><td>否</td><td>false</td>
      <td>拖曳調整同一父節點下的順序，不變更上級，也不拆散配偶。<code>dropCriteria</code> 仍然有效，樹狀和平面匯出都會採用新順序。請見<a href="../demo/sort-siblings.html">同層排序範例</a>。</td>
    </tr>
    <tr>
      <td>draggable</td>
      <td>boolean</td>
      <td>否</td>
      <td>false</td>
      <td>啓用該選項，用戶就可以拖放節點的方式改變組織結構圖的結構了。**注意：**將當前的某個父節點拖放到其下面的某個子節點裏，這樣的操作是不允許的。因爲如果插件順從了這樣的操作，會産生孤立的子樹；本選項在IE浏覽器上不可用。</td>
    </tr>
    <tr>
      <td>dropCriteria</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>用戶可以通過該選項定制更細致的拖放節點的限制准則。你需要爲該選項提供一個返回boolean值的函數，該函數用來判斷當拖放操作結束時，是否允許將當前拖拽的節點從拖動區域摘出來插入到松放區域裏。該函數接受3個參數--draggedNode, dragZone, dropZone。</td>
    </tr>
    <tr>
      <td>initCompleted</td>
      <td>function</td>
      <td>否</td>
      <td></td>
      <td>組織結構圖初始化完成後，該選項指定的回調函數被觸發。該函數接受一個參數--"chart", 即初始化後的組織結構圖元素。</td>
    </tr>
    <tr>
      <td>icons</td>
      <td>json</td>
      <td>否</td>
      <td></td>
      <td>自訂圖示的 CSS 類別名稱。部分圖示物件會逐欄位與預設值合併，父節點圖示使用 icons.parentNode 設定。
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
      <td>布林值或函式</td>
      <td>否</td>
      <td></td>
      <td>true 會將所有分支設為緊湊版面配置；接收節點資料的回呼可選擇額外的緊湊分支。節點資料中明確設定的 compact 屬性會保留。在適用的節點上，垂直或混合版面配置優先。</td>
    </tr>
  </tbody>
</table>

### 方法
使用 `new OrgChart(options)` 建立實例。`chartContainer` 和 `chart` 屬性分別提供原生容器元素與已渲染的組織結構圖元素。

```js
const oc = new OrgChart({ chartContainer: '#chartContainerId', data: datasource });
```

公開方法見 [API 參考](#api-參考)。節點和圖表參數使用原生 `HTMLElement`；`updateNode` 依 ID 查找節點，`getEdges` 依端點 ID 或關係類型篩選匯報線。

#### 資料與生命週期契約
初始化和編輯先複製節點記錄及子節點陣列，再加入內部版面資訊，不修改原始資料。`createNode` 接收實例擁有的資料記錄。請透過 `getHierarchy(true)` 或 `getFlatDatasource()` 取得目前編輯結果，不要依賴原始輸入物件變化。預設標題和內容按文字渲染；HTML 應放在明確可信或經過淨化的 `nodeTemplate` 中。

從 v8 開始，標題欄位中的 `<a>` 字串會原樣顯示。若要保留預設節點版面和控制項，請將標題文字存為純文字，再用 `createNode` 建立連結：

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

連結可正常跳轉，無需自訂點擊處理函式。如果 URL 來自不受信任的資料，請先驗證再指派給 `href`。

緊湊和家譜編輯盡可能只更新受影響分支，並保留選取、鍵盤焦點、展開和視口位置。重建分支中的節點可能被替換，應重新取得這些元素；子樹更新不會替換無關分支。替換根資料或修改配置仍會重建圖表。移除圖表容器前呼叫 `destroy()`，釋放全域監聽器、Observer、待完成動畫、拖曳預覽和產生的控制項。刪除樹根節點使用相同清理流程。

預設情況下，根節點、其他父節點和葉節點都是白底。可在 `.orgchart` 上設定 `--oc-node-background` 統一調整底色，也可以用 `--oc-root-background` 和 `--oc-branch-background` 單獨指定根節點和分支的底色。`--oc-line-color` 同時控制樹狀圖與關係圖的連線，`--oc-node-shadow` 和 `--oc-node-active-shadow` 控制一般與反白狀態的陰影，`--oc-control-color` 和 `--oc-control-hover-color` 控制按鈕配色。

所有範例預設使用 **green**。在範例標題列右上角的 **Theme** 選單可切換至 **red** 或 **blue**，不必重新載入圖表。四個方向的箭頭和展開／摺疊按鈕預設使用淺主題色，只有游標停留的按鈕會變深。主題只改變配色，不改變版面，也不會覆寫範例明確指定的部門顏色或自訂模板。

滑鼠停留或鍵盤聚焦時，卡片使用淺主題色（`--oc-hover-color`）。按下和選取使用稍濃的主題色（`--oc-selected-color`），選取後移開滑鼠仍會保留。文字維持深色，不加邊框；鍵盤焦點保留獨立輪廓。

OrgChart 預設在**四周各預留三格（60 CSS 像素）**，從卡片量到網格紙邊緣，不含容器外的白邊。四個方向的樹和關係圖均使用此規則。支援 `calc-size()` 和 `round()` 的瀏覽器還會將畫布向上取整為完整方格。[本機資料範例](../demo/local-datasource.html)另外固定了完全展開時的畫布尺寸，摺疊節點或縮小視窗不會讓畫布縮小。

節點卡片預設使用直角，標題與內文各為 130 × 20 CSS 像素。陰影貼著可見卡片，不包含外側為箭頭和連線預留的透明空間。可用 `--oc-node-divider-color` 調整兩列之間的細線；設為 `transparent` 即可隱藏。

`--oc-node-width` 和 `--oc-row-height` 控制卡片尺寸。`--oc-duration` 控制分支過渡；減少動態效果偏好會關閉過渡，且不會阻塞狀態清理。導覽和 Observer 引起的小地圖刷新按影格合併；公開 `updateMinimap()` 仍同步執行。

獨立腳本內部按生命週期、小地圖、視口、資料查詢、可見性、拖曳、渲染編輯和匯出劃分職責模組。這些內部模組不是新增公開 API；載入和發佈仍使用一個腳本和一個樣式表。

#### API 參考
| 呼叫 | 參數 | 回傳值與呼叫行為 |
| --- | --- | --- |
| `oc.init(options)` | 部分選項物件；傳入 `data` 可替換資料來源。 | 重新建立圖表並回傳 `oc`。 |
| `oc.destroy()` | 無。 | 釋放圖表資源和產生的控制項，恢復接管的容器樣式，將 `chart` 設為 `null`，回傳 `oc`；可重複呼叫。 |
| `oc.setOptions(options)`<br>`oc.setOptions(name, value)` | 部分選項物件，或選項名稱及對應值。 | 原地更新導覽與匯出設定；資料、版面配置或節點渲染設定會重建圖表；回傳 `oc`。 |
| `oc.attachMinimap()`<br>`oc.detachMinimap()`<br>`oc.updateMinimap(forceRefresh)` | `forceRefresh` 可選；傳入 `true` 會重繪節點預覽。 | 建立、移除或刷新小地圖。一般啟用應使用 `setOptions('minimap', value)`。 |
| `oc.addAncestors(data, parentId)` | 祖先資料，以及接收原根節點的祖先節點 id。 | 插入祖先層級；無回傳值。 |
| `oc.addDescendants(data, parent)` | 後代資料陣列和已渲染的父 `.node`。 | 附加後代層級；無回傳值。 |
| `oc.addParent(currentRoot, data)` | 已渲染的根 `.node` 和新父節點資料。 | 用新父節點包裹目前根；無回傳值。 |
| `oc.setOptions('sortableSiblings', enabled)` | 布林值，預設為 `false`，獨立於 `draggable`。 | 拖到插入線即可調整同一上級下的順序，子樹隨節點移動。若同時開啟 `draggable`，拖到反白的節點中央則會變更上級。[同層拖曳排序範例](https://dabeng.github.io/orgchartjs/?demo=sort-siblings) |
| `oc.addSiblings(node, data, position?)` | 已渲染的參照節點、同層節點資料，以及可省略的 `'before'` 或 `'after'`。 | 依傳入順序整批插入，不需啟用拖曳。省略 `position` 即維持原有行為，無回傳值。[指定位置插入範例](https://dabeng.github.io/orgchartjs/?demo=insert-siblings) |
| `oc.addChildren(node, data)` | 已渲染的父節點及子節點資料陣列。 | 新增子節點，無回傳值。 |
| `oc.removeNodes(node)` | 要刪除的已渲染 `.node`。 | 刪除該節點及其後代；無回傳值。 |
| `oc.updateNode(id, patch)` | 節點 ID（字串或數字）及要修改的欄位。 | 就地更新內容，回傳原節點元素；找不到時回傳 `null`。 |
| `oc.getHierarchy(includeNodeData)` | 可選布林值，預設 `false`。 | 樹狀資料回傳層級物件，家譜資料回傳分組陣列；圖表或必要節點 id 不可用時回傳錯誤字串。 |
| `oc.getFlatDatasource()` | 無。 | 回傳包含節點資料和目前 parent_id 的平面記錄陣列，根節點為 null；家譜分組額外產生 family_id。錯誤回傳與 getHierarchy() 一致。 |
| `oc.getGraph()` | 僅限圖資料來源。 | 依輸入順序回傳 `{ nodes, edges }`，包括隱藏的員工和匯報線。圖模式下 `getHierarchy()` 和 `getFlatDatasource()` 會回傳錯誤字串，不會捨棄匯報關係。 |
| `oc.getEdges(filter?)` | 僅限圖資料來源。可傳入 `{ from?, to?, kind? }`；ID 依圖端點規則比對。 | 依輸入順序回傳同時符合所有條件的關係記錄副本，包含隱藏的關係。省略篩選即回傳全部；對樹狀資料呼叫會拋出錯誤。 |
| `oc.getParents(node)` | 已繪製的節點。 | 回傳所有直屬主管的節點元素，包括目前隱藏的主管。沒有主管或有多位主管時，`getParent(node)` 回傳 `null`。 |
| `oc.getNodeState(node, relation)` | 已渲染 `.node`；`relation` 為 `parent`、`children` 或 `siblings`。 | 回傳 `{ exist, visible }`。 |
| `oc.getParent(node)` | 已渲染 `.node`。 | 回傳父 `.node`，不存在時回傳 `null`。 |
| `oc.getChildren(node)`<br>`oc.getSiblings(node)` | 已渲染 `.node`。 | 回傳直接子節點或兄弟節點 `.node` 元素陣列。 |
| `oc.getRelatedNodes(node, relation)` | 已渲染 `.node`；`relation` 為 `parent`、`children` 或 `siblings`。 | 通用關聯查詢；parent 回傳節點或 `null`，其他關係回傳陣列。 |
| `oc.hideParent(node)` / `oc.showParent(node)`<br>`oc.hideChildren(node)` / `oc.showChildren(node)` | 已渲染 `.node`。 | 透過圖表過渡隱藏或顯示關聯分支；無回傳值。 |
| `oc.hideSiblings(node, direction)`<br>`oc.showSiblings(node, direction)` | 已渲染 `.node`；可選 `direction` 為 `left` 或 `right`。 | 隱藏或顯示指定一側的兄弟節點；省略方向時處理全部兄弟節點；無回傳值。 |
| `oc.setChartScale(chart, multiplier, zoomAnchor)` | 通常傳入 `oc.chart`；正數的相對縮放倍數；可選視口座標 `{ x, y }`。 | 在配置的縮放範圍內縮放，提供 `zoomAnchor` 時固定該點。 |
| `oc.export(filename, extension)` | 可選檔案名稱和 `png` 或 `pdf` 副檔名。 | 回傳 Promise，下載後完成並提供渲染 canvas；不可用或忙碌時回傳 `false`。錯誤使 Promise 拒絕，並觸發帶 `detail.error` 的 `export-error.orgchart`；成功和失敗都會清理遮罩。需要 html2canvas；PDF 還需要 jsPDF。 |
| `oc.exportPNG(canvas, filename)`<br>`oc.exportPDF(canvas, filename, exportScale)` | 已準備的 canvas、檔案名稱；PDF 縮放預設 `1`。 | 將傳入 canvas 直接下載為 PNG 或 PDF；通常應呼叫 `export()`。 |

#### init(newOptions)
當你想基于新的options或數據源刷新組織結構圖時，這個方法就派上用場了。

#### setOptions(options) / setOptions(name, value)
無需重新建立圖表即可更新 `pan`、`zoom`、`minimap`、縮放上下限，以及匯出的解析度倍數、檔案名稱和副檔名。其他選項會重建圖表。可傳入部分選項物件，或選項名稱及對應值。後續 `init()` 呼叫會保留這些變更，圖示預設值逐欄位合併。重建後應重新取得節點元素。

#### attachMinimap() / detachMinimap()
建立或移除目前圖表的小地圖覆蓋層。通常應使用 `setOptions('minimap', true|false)`，以確保選項狀態和覆蓋層保持同步。

#### updateMinimap(forceRefresh)
在修改圖表變換或版面配置後重新計算小地圖視口。傳入 `true` 會重繪小地圖中的節點預覽。

#### addAncestors(data, parentId)
爲當前的組織結構圖增加祖先節點，可以不止壹個層級。
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>必填</th>
      <th>默認值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>json</td>
      <td>是</td>
      <td></td>
      <td>用于構造祖先節點的數據源</td>
    </tr>
    <tr>
      <td>parentId</td>
      <td>string</td>
      <td>yes</td>
      <td></td>
      <td>將當前的組織結構圖追加到某壹個祖先節點裏，該節點的id</td>
    </tr>
  </tbody>
</table>

#### addDescendants(data, parent)
爲指定的父節點增加後代節點。
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>必填</th>
      <th>默認值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>yes</td>
      <td></td>
      <td>用于構造後代節點的數據源</td>
    </tr>
    <tr>
      <td>parent</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>後代節點要追加到的父節點對象</td>
    </tr>
  </tbody>
</table>

#### addParent(currentRoot, data)
爲當前的組織結構圖增加父節點。
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>必填</th>
      <th>默認值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>currentRoot</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>當前組織結構圖的根節點，新父節點會包裹這個根節點</td>
    </tr>
    <tr>
      <td>data</td>
      <td>json object</td>
      <td>是</td>
      <td></td>
      <td>構造根節點的數據源</td>
    </tr>
  </tbody>
</table>

#### addSiblings(node, data, position?)

`oc.addSiblings(anchor, [x, y], 'after')` 的結果是 `anchor, x, y`；傳入 `'before'` 則是 `x, y, anchor`。前後是指資料順序，不是畫面上的左右。不傳第三個參數即維持原有行為。指定位置時，參照節點須屬於同層節點清單，不得為單根樹的根節點；家譜則插在整個家庭群組之前或之後。

`getHierarchy(true)` 與 `getFlatDatasource()` 都會反映插入後的順序。[試試在同一個節點前後整批插入](../demo/insert-siblings.html)。
<table>
  <thead>
    <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>基于該節點增加其兄弟節點</td>
    </tr>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>是</td>
      <td></td>
      <td>用于構造兄弟節點的數據源</td>
    </tr>
    <tr>
      <td>position</td><td><code>'before'</code> 或 <code>'after'</code></td><td>否</td><td>省略</td>
      <td>緊鄰參照節點之前或之後插入，依資料順序判斷，不受圖表方向影響。</td>
    </tr>
  </tbody>
</table>

#### addChildren(node, data)
爲指定的節點增加孩子節點。
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>必填</th>
      <th>默認值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>基于該節點增加其孩子節點</td>
    </tr>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>是</td>
      <td></td>
      <td>構造孩子節點的數據源</td>
    </tr>
  </tbody>
</table>

#### removeNodes(node)
刪除指定的節點及其後代節點。
<table>
  <thead>
    <tr>
      <th>名稱</th>
      <th>類型</th>
      <th>必填</th>
      <th>默認值</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>是</td>
      <td></td>
      <td>待刪除的節點。</td>
    </tr>
  </tbody>
</table>

#### updateNode(id, patch)

只傳入要變更的欄位。更新以欄位為單位淺層合併，未傳入的欄位維持不變。修改後仍是同一個節點，其他分支不會重建，已展開或收合的分支也保持原狀。

```js
// 設定 nodeContent: 'title' 後，圖中會顯示姓名和職稱，備註只儲存在資料中。
oc.updateNode('lead', { name: '小林', title: '資深工程師', note: '團隊導師' });
const json = JSON.stringify(oc.getHierarchy(true)); // 儲存更新後的樹
const rows = oc.getFlatDatasource();                // 或儲存平面資料
```

ID 是畫面上的節點 ID，通常為 `nodeId` 設定指定的欄位值。成功時回傳原節點元素，找不到時回傳 `null`。ID 或更新物件無效，或嘗試修改識別、結構或版面欄位（如 `children`、`parent_id`、`collapsed`）時，會拋出 `TypeError`，不會套用其他欄位。

預設標題和內容以純文字顯示。使用 `nodeTemplate` 時，只會重新渲染該節點的範本。`createNode` 不會再次執行；若要同步自訂控制項，可監聽向上傳遞的 `update.orgchart` 事件，從 `event.detail.node` 和 `event.detail.data` 取得節點及新資料。使用 `contenteditable` 時，請在儲存時明確呼叫 `updateNode`，圖表不會從自訂 HTML 推測要寫回的欄位。[查看範例](../demo/update-node.html)。

#### getHierarchy()
這個方法被設計用來提供組織結構圖的層次結構關系。舉個例子，當你采取某種手段對當前的組織結構圖的結構進行了改動後，可以調用本方法獲得最新的結構，並將其保存到後台。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>includeNodeData</td>
    <td>Boolean</td>
    <td>否</td>
    <td>false</td>
    <td>如果傳入的該參數爲true，那麽導出的層次結構對象中就加入nodeData數據。</td>
  </tr>
</table>

#### getFlatDatasource()
按深度優先順序回傳全部已載入節點的平面陣列快照，包括已摺疊或隱藏的後代。節點欄位與 `getHierarchy(true)` 相同，根據設定的 `nodeId` 重新計算 `parent_id`，並移除 `children`、`level` 和內部欄位 `parentId`。根記錄的 `parent_id` 為 `null`，匯出不會修改圖表資料。圖表、節點或必要 ID 缺失時，回傳與 `getHierarchy()` 相同的錯誤字串。

```js
const records = oc.getFlatDatasource();
```

普通樹的回傳陣列可以直接作為 `data` 重新渲染。家譜資料會額外產生同組共用的 `family_id`，例如 `family-1`；它們描述本次匯出的分組，會取代原有 `family_id`，不是持久化的家庭識別碼。重建家譜時應使用[平面家譜範例 (parent_id + family_id)](../demo/family-tree-with-flat-datasource.html)中的轉換程式碼，而不是把記錄直接作為單根平面資料來源傳入。參見 [getFlatDatasource 範例 (巢狀 UL)](../demo/get-flat-datasource.html)，查看節點移動後的重複匯出。

#### hideParent(node)
隱藏指定節點的父節點。當然其兄弟節點及祖先節點也一並隱藏了。
<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td>None</td>
    <td>指定節點元素。</td>
  </tr>
</table>

#### showParent(node)
顯示指定節點的父節點。但不包括更上一層的祖先節點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
</table>

#### hideChildren(node)
隱藏指定節點的孩子節點。當然這其中包含了所有的後代節點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
</table>

#### showChildren(node)
顯示指定節點的孩子節點。默認只顯示緊鄰的下一個層級，並不包括所有的後代節點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
</table>

#### hideSiblings(node, direction)
隱藏指定節點的兄弟節點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
  <tr>
    <td>direction</td>
    <td>string</td>
    <td>否</td>
    <td></td>
    <td>可供選擇的值有"left"和"rigth". 如果指定某一側，就只隱藏某一側的兄弟節點。如果不提供該參數，就隱藏所有的兄弟節點</td>
  </tr>
</table>

#### showSiblings(node, direction)
顯示指定節點的兄弟節點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
  <tr>
    <td>direction</td>
    <td>string</td>
    <td>否</td>
    <td></td>
    <td>可供選擇的值有"left"和"rigth". 如果指定某一側，就只顯示某一側的兄弟節點。如果不提供該參數，就顯示所有的兄弟節點</td>
  </tr>
</table>

#### getNodeState(node, relation)
該方法幫你了解指定節點的相關節點的顯示狀況。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
  <tr>
    <td>relation</td>
    <td>String</td>
    <td>是</td>
    <td></td>
    <td>可選的值有--"parent", "children" 和 "siblings"。 指定明確的關系，然後本方法返回給你相關節點的顯示狀態。</td>
  </tr>
</table>

本方法的返回對象的結構如下:
```js
{
  "exist": true|false, // 標識你想了解的父節點，孩子節點，兄弟節點是否存在
  "visible":true|false, // 標識相關節點當前是否可見
}
```
#### getRelatedNodes(node, relation)
獲得指定節點的關聯節點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td></td>
    <td>指定節點元素。</td>
  </tr>
  <tr>
    <td>relation</td>
    <td>String</td>
    <td>是</td>
    <td></td>
    <td>可選的值有--"parent", "children" 和 "siblings"。用來指定具體的關系。</td>
  </tr>
</table>

#### getParent(node)
回傳指定節點的父節點；如果不存在父節點，則回傳 `null`。

#### getChildren(node)
回傳指定節點的直接子節點陣列。回傳值中的每一項都是原生 `HTMLElement`。

#### getSiblings(node)
回傳指定節點的兄弟節點陣列。回傳值中的每一項都是原生 `HTMLElement`。

#### setChartScale(chart, newScale, zoomAnchor)
用這個方法可以幫你爲指定的組織結構圖設置新的scale系數。

`zoomAnchor` 為可選參數，格式為視口座標 `{ x, y }`。提供該參數後，縮放時會固定該座標點。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>chart</td>
    <td>HTMLElement</td>
    <td>是</td>
    <td>None</td>
    <td>組織結構圖容器中的某一個圖。</td>
  </tr>
  <tr>
    <td>newScale</td>
    <td>Float</td>
    <td>是</td>
    <td>None</td>
    <td>用于縮放組織結構圖的縮放系數。</td>
  </tr>
</table>

#### export(exportFilename, exportFileextension)
將當前的組織結構圖導出爲png圖片或pdf文檔。

<table>
  <tr>
    <th>名稱</th>
    <th>類型</th>
    <th>必填</th>
    <th>默認值</th>
    <th>描述</th>
  </tr>
  <tr>
    <td>exportFilename</td>
    <td>String</td>
    <td>否</td>
    <td>'OrgChart'</td>
    <td>導出文件的文件名。</td>
  </tr>
  <tr>
    <td>exportFileextension</td>
    <td>String</td>
    <td>否</td>
    <td>'png'</td>
    <td>導出文件的擴展名</td>
  </tr>
</table>

匯出的結果仍是一張 PNG 或單頁 PDF。若依目標倍率渲染後任一邊超過 16,384 像素，或總面積超過 16,777,216 像素，圖表會在建立畫布前等比例縮小。這能保留完整配置，但超大圖中的小字清晰度會降低。是否縮小取決於尺寸，而非節點數。PDF 通常保留圖表的邏輯尺寸；超過 jsPDF 的頁面上限時，頁面與圖片會一起等比例縮小，避免裁掉末端節點。

如果瀏覽器無法編碼畫布，不會啟動下載；匯出 Promise 會被拒絕，圖表會觸發 `export-error.orgchart`，可從 `event.detail.error` 取得原因。[匯出範例](../demo/export-chart.html)可切換超寬圖與含 721 個節點的窄圖。

#### exportPNG(canvas, exportFilename)
將準備好的 canvas 匯出為 PNG 下載。當應用程式自行提供 canvas 時可直接呼叫；大多數情境應使用 `export()`。

#### exportPDF(canvas, exportFilename, exportScale)
將準備好的 canvas 匯出為 PDF 下載。`exportScale` 是 canvas 的渲染縮放比例，用於保持 PDF 的邏輯尺寸；大多數情境應使用 `export()`。

### 事件

OrgChart 會派發可冒泡的原生 `CustomEvent`。請使用 `addEventListener` 訂閱，事件參數位於 `event.detail`。

```js
oc.chart.addEventListener('nodedrop.orgchart', function (event) {
  const { draggedNode, dragZone, dropZone } = event.detail;
});
```

<table>
  <thead>
    <tr>
    <th>類型</th>
    <th>附帶參數</th>
    <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>nodedrop.orgchart</td>
      <td><code>event.detail</code>：draggedNode、dragZone、dropZone；僅同層排序時含有 <code>position</code>，值為 <code>'before'</code> 或 <code>'after'</code>。</td>
      <td>在節點移動前於圖表元素上觸發。呼叫 <code>event.preventDefault()</code> 可取消本次拖放。</td>
    </tr>
    <tr>
      <td>otherdropped.orgchart</td>
      <td><code>event.detail</code>: draggedItem, dropZone</td>
      <td>非 OrgChart 的可拖放項目被放到節點上時，於圖表元素上觸發。</td>
    </tr>
    <tr>
      <td>init.orgchart</td>
      <td>無；<code>event.target</code> 為圖表元素</td>
      <td>圖表渲染完成後觸發。</td>
    </tr>
    <tr>
      <td>show-[relation].orgchart</td>
      <td></td>
      <td>關聯節點顯示時在該節點上觸發；<code>relation</code> 為 parent、children 或 siblings。</td>
    </tr>
    <tr>
      <td>hide-[relation].orgchart</td>
      <td></td>
      <td>關聯節點隱藏時在該節點上觸發；<code>relation</code> 為 parent、children 或 siblings。</td>
    </tr>
  </tbody>
</table>

### Tips
#### 默認的展開/折疊節點功能雖然很好，但是我想禁掉它，咋辦？
關于這個需求的展開討論可以看這個[問題](https://github.com/dabeng/OrgChart/issues/25)。感謝[der-robert](https://github.com/der-robert)和[ActiveScottShaw](https://github.com/ActiveScottShaw)的非常有建設性的討論:blush:

我們提供了一個CSS類"noncollapsable"，可以方便地完成這件事。
```js
oc.chart.classList.add('noncollapsable'); // 禁掉展開/折疊

oc.chart.classList.remove('noncollapsable'); // 開啓展開/折疊
```

#### 爲啥根節點消失了，看不到了？
比如說我渲染了一個非常龐大的組織結構圖，同時我啓用了“平移”特性，這時如果我隱藏掉某個節點的大量的後代節點，可能會導致上層的一些節點在當前可視區域內消失。
跟多的細節，可以參考這個[問題](https://github.com/dabeng/OrgChart/issues/85)的討論。感謝[manuel-84](https://github.com/manuel-84) 的問題抛出 :blush:


## 開發與發佈

使用 Node.js 24 和 npm。瀏覽器測試需要 Chrome 及對應版本的 Puppeteer/Cypress 瀏覽器程式。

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

`npm run deploy:demo` 可獨立部署範例網站。驗證並提交發佈檔案後再建立 `v9.0.0` 標籤；推送標籤會觸發 npm 發佈流程，不必再次增加版號。
