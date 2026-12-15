![OrgChart](../cover.png)

# orgchartjs [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE) [![npm version](https://img.shields.io/npm/v/@dabeng/orgchartjs)](https://www.npmjs.com/package/@dabeng/orgchartjs)

[简体中文](./README.zh-cn.md) | [繁體中文](./README.zh-tw.md)

orgchartjs is the vanilla JavaScript version of OrgChart 9.0.0, which is written in TypeScript. It uses the same DOM implementation, CSS, options, methods and English demos. Neither TypeScript nor jQuery is required.

**Other versions:** [Vanilla TypeScript](https://github.com/dabeng/OrgChart) · [Web Components](https://github.com/dabeng/webcomponents-orgchart) · [Vue.js](https://github.com/dabeng/vue-orgchart) · [Angular](https://github.com/dabeng/angular-orgchart) · [React](https://github.com/dabeng/react-orgchart)

[Documentation](https://dabeng.github.io/orgchartjs/docs/) · [Markdown](./README.md) · [Demo gallery](https://dabeng.github.io/orgchartjs/)

## 9.0.0

Pass `{ nodes, edges }` for a top-down reporting graph. Each employee has one card, even with multiple managers. `getParents(node)` returns every direct manager; `getEdges(filter)` and `getGraph()` include collapsed relationships. Tree and family data keep their existing layouts.

Use Tab, Enter and Space for keyboard controls. Edit card content with `updateNode(id, patch)`. In trees, use `addSiblings(node, data, "before" | "after")` or enable `sortableSiblings`. Graph mode does not support tree editing or drag sorting. Set `data-oc-theme="blue"` or `"red"` on an ancestor to change the default green palette. TypeScript declarations are bundled.

## Installation
Install with `npm install @dabeng/orgchartjs`. With a bundler:

```js
import OrgChart from '@dabeng/orgchartjs';
import '@dabeng/orgchartjs/dist/css/orgchart.css';

const chart = new OrgChart(document.querySelector('#chart-container'), {
  data: { id: 'team', name: 'Team', children: [{ id: 'design', name: 'Design' }] }
});
```

Without a bundler, link `dist/css/orgchart.css` and either import `./index.mjs` in a browser module or load `dist/js/orgchart.js` as a classic script (`window.OrgChart`). In a CommonJS environment with a DOM, use `require('@dabeng/orgchartjs')`. Load `html2canvas` for PNG/PDF export and `jsPDF` additionally for PDF.

```js
const data = {
  nodes: [{ id: 'ops', name: 'Operations' }, { id: 'pm', name: 'Project' }, { id: 'sam', name: 'Sam' }],
  edges: [{ from: 'ops', to: 'sam' }, { from: 'pm', to: 'sam', kind: 'project' }]
};
const chart = new OrgChart('#chart-container', { data });
console.log(chart.getEdges({ to: 'sam' }));
```

[Matrix reporting](https://dabeng.github.io/orgchartjs/?demo=matrix-reporting) · [Keyboard navigation](https://dabeng.github.io/orgchartjs/?demo=keyboard-navigation) · [Sibling sorting](https://dabeng.github.io/orgchartjs/?demo=sort-siblings)

## Usage

### Instantiation Statement
```js
var oc = new OrgChart({
  chartContainer: '#chartContainerId',
  data: datasource
});
```



### Structure of Datasource
```js
{
  'id': 'rootNode', // It's a optional property which will be used as id attribute of node
  // and data-parent attribute, which contains the id of the parent node
  'collapsed': true, // By default, the children nodes of current node is hidden.
  'className': 'top-level', // It's a optional property
  // which will be used as className attribute of node.
  'name': 'Lao Lao',
  'title': 'Director',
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
  'otherPro': anyValue // feel free to append any useful properties
};
```

#### Multiple managers on different levels

Pass `{ nodes, edges }` when an employee can report to several managers. List each person once. Each `{ from, to }` points **from a manager to a direct report**; none of those managers is primary. Reporting lines use horizontal and vertical segments, including when they span several levels.

```js
const oc = new OrgChart('#chart-container', { data: {
  nodes: [{ id: 'vp', name: 'VP' }, { id: 'lead', name: 'Team lead' }, { id: 'analyst', name: 'Analyst' }],
  edges: [{ from: 'vp', to: 'lead' }, { from: 'vp', to: 'analyst' }, { from: 'lead', to: 'analyst' }]
} });
```

The analyst appears once, below the team lead, with a second line from the VP. Collapsing the lead keeps the analyst visible through the VP. A card disappears only when no expanded path from a root reaches it. Multiple roots and isolated employees are allowed; duplicate IDs or edges, unknown endpoints and reporting cycles are rejected. IDs follow `nodeId` (default `id`); do not mix `children` or `parent_id` into graph records.

Graph mode uses the top-down layout, without compact/vertical tree layouts, drag or sibling sorting. For relationship changes, edit the result of `oc.getGraph()` and reload it with `oc.init({ data: graph })`. PNG and PDF show the current view; JSON includes even the hidden nodes and edges. [Try three managers at different levels and a shared report who also manages staff (Data: nodes and reporting lines; SVG connectors)](../demo/multi-parent.html).

Cross-level lines pass through spaces reserved between cards. A break at a crossing is not a reporting junction. Click or tab to a card to highlight its direct managers and reports; press Escape to clear. Collapsing a branch leaves the other cards in place.

#### Matrix reporting: give a relationship a meaning

The multi-parent graph is the **data model**; the layered layout is how it is drawn. Matrix reporting is one **use case**: Lin reports to Engineering for professional development and to the Project lead for delivery. Store that distinction on the edge, not the employee:

```js
const oc = new OrgChart('#chart', {
  data: { nodes: [{ id: 'eng', name: 'Engineering' }, { id: 'pm', name: 'Project lead' }, { id: 'lin', name: 'Lin' }],
    edges: [{ from: 'eng', to: 'lin', kind: 'functional' }, { from: 'pm', to: 'lin', kind: 'project' }] },
  edgeTypes: { functional: { label: 'Professional development', lineStyle: 'solid' },
    project: { label: 'Project delivery', lineStyle: 'dashed' } }
});
oc.getEdges({ to: 'lin' }); // Both managers and their responsibilities, even when collapsed.
```

`kind` is optional and application-defined. An unknown kind keeps its name and a solid line; a graph without kinds keeps its original appearance with no legend. The legend and line styles are included in PNG/PDF; `getGraph()` preserves `kind` in the data. A dashed line is not a secondary manager: styles never affect ranking or collapse. Two edges with the same `from` and `to` are still rejected, even with different kinds.

#### Flat Arrays with parent_id

Pass database rows directly as a one-dimensional array; no external converter is required:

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

Each nonempty array must have exactly one root, identified by `parent_id: null` or an omitted `parent_id`. IDs use the `nodeId` option (default `id`); numeric and string forms of the same ID match, and zero is valid. Rows may appear in any order; siblings retain their input order. Duplicate IDs, missing parents, missing/invalid IDs and cycles throw an error. An empty array renders no nodes.

OrgChart copies each row and derives `children` from `parent_id`, retaining other fields for `nodeTitle`, `nodeContent` and `createNode`. The original rows are not modified. Internally the datasource becomes a nested tree; editing, option changes and `getHierarchy()` use that tree, not a synchronized flat-table export. Existing two-dimensional family-tree arrays remain supported. See the [complete demo (flat parent_id rows)](../demo/flat-datasource.html).

**Default keyboard controls:** Press **Tab** to focus a node and reveal its available controls. Tab to a control, then press **Enter** or **Space** to expand or collapse that branch. **Shift+Tab** moves back. The focus ring shows where you are, and moving the mouse away does not remove a keyboard-focused control. Mouse hover and touch selection still work. The [keyboard navigation demo](https://dabeng.github.io/orgchartjs/?demo=keyboard-navigation) adds arrow-key movement between cards, **Enter** or **Space** to toggle reports directly, and a single Tab stop for the chart.

The `createNode` callback runs without prebuilt interaction controls; customize icons through `icons` rather than querying initial arrow elements. For on-demand loading, create application-owned request buttons through `createNode` and handle requests with event delegation. Keep their behavior selectors separate from built-in controls, then insert loaded nodes with `addAncestors()`, `addChildren()`, or `addDescendants()`. `getNodeState()` describes loaded relations, not data that may exist on a server. The former relationship field and relation-preprocessing method are no longer supported.

### Data Props
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>parent_id</td>
      <td>string / number / null</td>
      <td>Only for flat array datasources. Identifies the parent record using the field configured by nodeId (default: id). Set it to null or omit it for the root node. See <a href="#flat-arrays-with-parent_id">Flat Arrays with parent_id</a>.</td>
    </tr>
    <tr>
      <td>hybrid</td>
      <td>truthy value</td>
      <td>nodes will be arranged vertically if this property is set to true</td>
    </tr>
    <tr>
      <td>compact</td>
      <td>truthy value</td>
      <td>node will be rendered with compact mode if this property is set to true</td>
    </tr>
  </tbody>
</table>

### Options
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>object / array / HTMLUListElement</td>
      <td>yes</td>
      <td></td>
      <td>Datasource: a JSON tree object, flat parent_id rows, grouped family-tree arrays, a multi-parent <code>{ nodes, edges }</code> graph, or an HTML ul element. Flat rows and UL data are normalized internally so later option changes retain edits.</td>
    </tr>
    <tr>
      <td>dataFormat</td><td>'auto' / 'tree' / 'graph'</td><td>no</td><td>'auto'</td>
      <td>Normally the data shape selects the renderer. Use 'tree' for a legacy employee with custom nodes and edges fields, or 'graph' to require graph input. This setting persists across init calls; use 'auto' to restore detection.</td>
    </tr>
    <tr>
      <td>edgeTypes</td><td>object</td><td>no</td><td></td>
      <td>Graph only. Map kind names to an optional label and lineStyle ('solid' or 'dashed'); shown in the legend for kinds present in the data.</td>
    </tr>
    <tr>
      <td>pan</td>
      <td>boolean</td>
      <td>no</td>
      <td>false</td>
      <td>Users could pan the orgchart by mouse drag&drop if they enable this option.</td>
    </tr>
    <tr>
      <td>zoom</td>
      <td>boolean</td>
      <td>no</td>
      <td>false</td>
      <td>Users could zoomin/zoomout the orgchart by mouse wheel if they enable this option.</td>
    </tr>
    <tr>
      <td>minimap</td>
      <td>boolean</td>
      <td>no</td>
      <td>false</td>
      <td>Displays an overview navigator. Drag its viewport to move the chart, or use the wheel over the minimap to zoom. Minimap wheel zoom remains available when zoom is false.</td>
    </tr>
    <tr>
      <td>zoominLimit</td>
      <td>number</td>
      <td>no</td>
      <td>7</td>
      <td>Inclusive maximum scale. Zoom steps are clamped to this bound. Limits must be finite, positive, and ordered.</td>
    </tr>
    <tr>
      <td>zoomoutLimit</td>
      <td>number</td>
      <td>no</td>
      <td>0.5</td>
      <td>Inclusive minimum scale. It must not exceed zoominLimit. Invalid limits throw a RangeError before the chart is replaced.</td>
    </tr>
    <tr>
      <td>direction</td>
      <td>string</td>
      <td>no</td>
      <td>"t2b"</td>
      <td>The available values are t2b(implies "top to bottom", it's default value), b2t(implies "bottom to top"), l2r(implies "left to right"), r2l(implies "right to left").</td>
    </tr>
    <tr>
      <td>verticalLevel</td>
      <td>integer(>=2)</td>
      <td>no</td>
      <td></td>
      <td>Users can make use of this option to align the nodes vertically from the specified level.</td>
    </tr>
    <tr>
      <td>toggleSiblingsResp</td>
      <td>boolean</td>
      <td>no</td>
      <td>false</td>
      <td>Once enable this option, users can show/hide left/right sibling nodes respectively by clicking left/right arrow.</td>
    </tr>
    <tr>
      <td>visibleLevel</td>
      <td>nonnegative integer or boolean</td>
      <td>no</td>
      <td>999</td>
      <td>It indicates the initially expanded depth. true uses the default depth (999); false shows the first level; 0 hides all initial nodes. Deeper branches can be expanded later.</td>
    </tr>
    <tr>
      <td>nodeTitle</td>
      <td>string</td>
      <td>no</td>
      <td>"name"</td>
      <td>It sets one property of datasource as text content of title section of orgchart node. In fact, users can create a simple orghcart with only nodeTitle option.</td>
    </tr>
    <tr>
      <td>nodeContent</td>
      <td>string</td>
      <td>no</td>
      <td></td>
      <td>It sets one property of datasource as text content of content section of orgchart node.</td>
    </tr>
    <tr>
      <td>nodeId</td>
      <td>string</td>
      <td>no</td>
      <td>"id"</td>
      <td>It sets one property of datasource as unique identifier of every orgchart node.</td>
    </tr>
    <tr>
      <td>nodeTemplate</td>
      <td>function</td>
      <td>no</td>
      <td></td>
      <td>It's a template generation function used to customize any complex internal structure of node. It receives only one parameter: "data" stands for json datasoure which will be used to render one node.</td>
    </tr>
    <tr>
      <td>createNode</td>
      <td>function</td>
      <td>no</td>
      <td></td>
      <td>It's a callback function used to customize every orgchart node. It receives two parameters: "node" stands for the single node element; "data" stands for datasource of single node.</td>
    </tr>
    <tr>
      <td>exportButton</td>
      <td>boolean</td>
      <td>no</td>
      <td>false</td>
      <td>It enable the export button for orgchart.</td>
    </tr>
    <tr>
      <td>exportButtonName</td>
      <td>string</td>
      <td>no</td>
      <td>"Export"</td>
      <td>It's export button name.</td>
    </tr>
    <tr>
      <td>exportFilename</td>
      <td>string</td>
      <td>no</td>
      <td>"OrgChart"</td>
      <td>It's filename when you export current orgchart as a picture.</td>
    </tr>
    <tr>
      <td>exportFileextension</td>
      <td>string</td>
      <td>no</td>
      <td>"png"</td>
      <td>Available values are png and pdf.</td>
    </tr>
    <tr>
      <td>exportScale</td>
      <td>number</td>
      <td>no</td>
      <td>2</td>
      <td>Requested canvas resolution multiplier for PNG and PDF. Nonpositive or nonfinite values fall back to 1. Large charts may use a lower multiplier.</td>
    </tr>
    <tr>
      <td>chartClass</td>
      <td>string</td>
      <td>no</td>
      <td>""</td>
      <td>when you wanna instantiate multiple orgcharts on one page, you should add diffent classname to them in order to distinguish them.</td>
    </tr>
    <tr>
      <td>sortableSiblings</td><td>boolean</td><td>no</td><td>false</td>
      <td>Drag to reorder siblings without changing parents or separating spouses. <code>dropCriteria</code> still applies, and both hierarchy and flat exports follow the new order. <a href="../demo/sort-siblings.html">Sort siblings demo</a>.</td>
    </tr>
    <tr>
      <td>draggable</td>
      <td>boolean</td>
      <td>no</td>
      <td>false</td>
      <td>Users can drag & drop the nodes of orgchart if they enable this option. **Note**: this feature doesn't work on IE due to its poor support for HTML5 drag & drop API.</td>
    </tr>
    <tr>
      <td>dropCriteria</td>
      <td>function</td>
      <td>no</td>
      <td></td>
      <td>Users can construct their own criteria to limit the relationships between dragged node and drop zone. Furtherly, this function accept three arguments(draggedNode, dragZone, dropZone) and just only return boolen values.</td>
    </tr>
    <tr>
      <td>initCompleted</td>
      <td>function</td>
      <td>no</td>
      <td></td>
      <td>It can often be useful to know when your table has fully been initialised, data loaded and rendered. It receives one parameter: "chart" stands for the initialized chart element.</td>
    </tr>
    <tr>
      <td>icons</td>
      <td>json</td>
      <td>no</td>
      <td></td>
      <td>Users can use this option to plug Font Awesome icons back in. Partial icon objects are merged with the defaults by field. Set icons.parentNode to customize the parent-node symbol.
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
      <td>boolean or function</td>
      <td>no</td>
      <td></td>
      <td>true compacts every branch; a callback receiving node data selects additional compact branches. Explicit compact data properties are preserved. Vertical/hybrid layout takes precedence at nodes where it applies.</td>
    </tr>
  </tbody>
</table>

### Methods
Create an instance with `new OrgChart(options)`. Its `chartContainer` and `chart` properties expose the native container and rendered chart elements.

```js
const oc = new OrgChart({ chartContainer: '#chartContainerId', data: datasource });
```

The [API reference](#api-reference) lists the available methods. Node and chart arguments are native `HTMLElement` instances; `updateNode` looks up a node by ID, and `getEdges` filters relationships by endpoint IDs or kind.

#### Data and lifecycle contracts
Initialization and editing copy node records and child arrays before adding internal layout metadata. Original datasource records are not modified; `createNode` receives the instance-owned record. Obtain current edits through `getHierarchy(true)` or `getFlatDatasource()`, rather than inspecting the original input. Default title/content fields render as text; HTML belongs in an explicitly trusted or sanitized `nodeTemplate`.

Since v8, an `<a>` string in a title field is displayed literally. To keep the default node layout and controls, store the label as plain text and build the link in `createNode`:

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

The link navigates normally without a custom click handler. If the URL comes from untrusted data, validate it before assigning `href`.

Compact and family edits update affected branches where possible, preserving selection, keyboard focus, expansion and viewport position. Nodes within a rebuilt branch can be replaced, so reacquire those elements afterward; unrelated branches remain intact during subtree updates. Root replacement and configuration changes still rebuild the chart. Call `destroy()` before removing a chart container to release global listeners, observers, pending transitions, drag previews and generated controls. Removing a tree root invokes the same cleanup.

Roots, branches and leaves all have the same white background at rest. Set `--oc-node-background` on `.orgchart` to change it for all cards, or opt into different root and branch colors with `--oc-root-background` and `--oc-branch-background`. `--oc-line-color` styles tree and graph connectors, `--oc-node-shadow` and `--oc-node-active-shadow` control elevation, and `--oc-control-color` and `--oc-control-hover-color` style the controls.

Every demo opens in **green**. Use **Theme** in the upper-right corner of the demo header to switch to **red** or **blue** without resetting the chart. The four directional arrows and expand/collapse buttons use a light theme color at rest; only the control under the pointer takes on the darker shade. The palettes change colors, not layout, and preserve explicit department colors and custom templates.

Hover and keyboard focus use a light theme tint (`--oc-hover-color`). Pressing or selecting a card uses a stronger tint (`--oc-selected-color`); selection persists when the pointer leaves. Text stays dark, with no added border. Keyboard focus retains a visible outline.

OrgChart reserves **three grid cells (60 CSS pixels) on every side** by default, measured from the cards to the edge of the paper, not the surrounding container. This applies to every tree direction and to graph charts. Browsers supporting `calc-size()` and `round()` round the paper up to whole cells. The [local datasource demo](../demo/local-datasource.html) additionally locks the expanded paper size so that folding branches or resizing the window does not shrink it.

Node cards have square corners by default. The title and content each measure 130 × 20 CSS pixels. The shadow follows this visible card, not the transparent space reserved for controls and connectors. `--oc-node-divider-color` controls the thin line between the rows; set it to `transparent` to hide it.

`--oc-node-width` and `--oc-row-height` control card geometry. `--oc-duration` controls branch transitions; reduced-motion preferences disable them without blocking state cleanup. Navigation and observer-driven minimap refreshes are coalesced per frame; public `updateMinimap()` remains synchronous.

The standalone script groups implementation methods by lifecycle, minimap, viewport, datasource queries, visibility, drag/drop, rendering/editing and export responsibilities. These internal groups are not additional public APIs; loading and publishing still use one script and one stylesheet.

#### API reference
| Call | Parameters | Return value and behavior |
| --- | --- | --- |
| `oc.init(options)` | Partial options object; use `data` to replace the data source. | Rebuilds the chart and returns `oc`. |
| `oc.destroy()` | None. | Releases chart resources and generated controls, restores managed host styles, sets `chart` to `null`, and returns `oc`; safe to call repeatedly. |
| `oc.setOptions(options)`<br>`oc.setOptions(name, value)` | Partial options object, or an option name and value. | Applies navigation/export settings in place; rebuilds for data, layout or node-rendering settings; returns `oc`. |
| `oc.attachMinimap()`<br>`oc.detachMinimap()`<br>`oc.updateMinimap(forceRefresh)` | `forceRefresh` is optional; `true` redraws preview nodes. | Creates, removes, or refreshes the minimap. Prefer `setOptions('minimap', value)` for normal enablement. |
| `oc.addAncestors(data, parentId)` | Ancestor data and the id of the ancestor node that receives the existing root. | Inserts ancestor hierarchy; no return value. |
| `oc.addDescendants(data, parent)` | Array of descendant data and a rendered parent `.node`. | Appends descendant hierarchy; no return value. |
| `oc.addParent(currentRoot, data)` | Rendered root `.node` and its new parent data. | Wraps the current root with a parent; no return value. |
| `oc.setOptions('sortableSiblings', enabled)` | Boolean, default `false`; independent of `draggable`. | Drag a subtree to an insertion line to reorder it under the same parent. With `draggable: true`, dropping on a highlighted center changes its parent instead. [Drag sorting demo](https://dabeng.github.io/orgchartjs/?demo=sort-siblings) |
| `oc.addSiblings(node, data, position?)` | Rendered anchor, sibling data, optional `'before'` or `'after'`. | Inserts the batch in input order without enabling drag sorting. Omit `position` for the original behavior. No return value. [Positioned insertion demo](https://dabeng.github.io/orgchartjs/?demo=insert-siblings) |
| `oc.addChildren(node, data)` | Rendered parent and an array of child data. | Adds child nodes; no return value. |
| `oc.removeNodes(node)` | Rendered `.node` to remove. | Removes the node and its descendants; no return value. |
| `oc.updateNode(id, patch)` | Node ID (string or number) and fields to change. | Updates content in place; returns the existing node, or `null` if not found. |
| `oc.getHierarchy(includeNodeData)` | Optional boolean, default `false`. | Returns a hierarchy object for tree sources or grouped arrays for family sources; returns an error string when the chart or required node ids are unavailable. |
| `oc.getFlatDatasource()` | None. | Returns node data as flat records with current parent_id references, null for roots, and generated family_id values for grouped family sources. Validation errors match getHierarchy(). |
| `oc.getGraph()` | Graph datasource only. | Returns `{ nodes, edges }` in input order, including hidden reports. Graph mode returns an error string from `getHierarchy()` and `getFlatDatasource()` rather than discarding relationships. |
| `oc.getEdges(filter?)` | Graph only. Optional `{ from?, to?, kind? }`; IDs use the same matching rules as graph endpoints. | Returns copies of all matching edge records in input order, including hidden relationships. Filters combine with AND; no filter returns all edges. Throws for tree data. |
| `oc.getParents(node)` | Rendered card. | Returns all direct managers, even when hidden. `getParent(node)` returns `null` when the node has no manager or more than one. |
| `oc.getNodeState(node, relation)` | Rendered `.node`; `relation` is `parent`, `children`, or `siblings`. | Returns `{ exist, visible }`. |
| `oc.getParent(node)` | Rendered `.node`. | Returns its parent `.node`, or `null`. |
| `oc.getChildren(node)`<br>`oc.getSiblings(node)` | Rendered `.node`. | Returns an array of direct child or sibling `.node` elements. |
| `oc.getRelatedNodes(node, relation)` | Rendered `.node`; `relation` is `parent`, `children`, or `siblings`. | Equivalent generalized query; parent returns a node or `null`, other relations return arrays. |
| `oc.hideParent(node)` / `oc.showParent(node)`<br>`oc.hideChildren(node)` / `oc.showChildren(node)` | Rendered `.node`. | Hides or reveals the related branch with the chart transition; no return value. |
| `oc.hideSiblings(node, direction)`<br>`oc.showSiblings(node, direction)` | Rendered `.node`; optional `direction` is `left` or `right`. | Hides or reveals siblings on one side, or all siblings when omitted; no return value. |
| `oc.setChartScale(chart, multiplier, zoomAnchor)` | Usually pass `oc.chart`; positive relative scale multiplier; optional viewport point `{ x, y }`. | Scales within configured zoom limits and keeps `zoomAnchor` fixed when supplied. |
| `oc.export(filename, extension)` | Optional filename and `png` or `pdf` extension. | Returns a Promise resolving to the rendered canvas after download, or `false` when unavailable/busy. Errors reject the Promise and dispatch `export-error.orgchart` with `detail.error`; success and failure both clear the mask. Requires html2canvas, and jsPDF for PDF. |
| `oc.exportPNG(canvas, filename)`<br>`oc.exportPDF(canvas, filename, exportScale)` | Prepared canvas; filename; PDF scale defaults to `1`. | Downloads the supplied canvas directly as PNG or PDF; normally call `export()` instead. |

#### init(newOptions)
It's the useful way when users want to re-initialize or refresh orgchart based on new options or reload new data.

#### setOptions(options) / setOptions(name, value)
Updates `pan`, `zoom`, `minimap`, zoom limits and export scale/filename/extension without rebuilding the chart. Other options rebuild the chart. Pass a partial options object, or an option name and value. Changes are retained by later `init()` calls; icon defaults are merged field by field. Reacquire node elements after a rebuild.

#### attachMinimap() / detachMinimap()
Creates or removes the minimap overlay for the current chart. Usually use `setOptions('minimap', true|false)` so the option state and overlay stay synchronized.

#### updateMinimap(forceRefresh)
Recalculates the minimap viewport after changing the chart transform or layout. Pass `true` to redraw the minimap node preview.

#### addAncestors(data, parentId)
Adds the ancestors for current orgchart.
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>json</td>
      <td>yes</td>
      <td></td>
      <td>datasource for building ancestors</td>
    </tr>
    <tr>
      <td>parentId</td>
      <td>string</td>
      <td>yes</td>
      <td></td>
      <td>append current orgchart to the parent node with parentId</td>
    </tr>
  </tbody>
</table>

#### addDescendants(data, parent)
Adds the descendants for specified parent node.
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>yes</td>
      <td></td>
      <td>datasource for building descendants</td>
    </tr>
    <tr>
      <td>parent</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>append descendants to the parent node</td>
    </tr>
  </tbody>
</table>

#### addParent(currentRoot, data)
Adds parent node(actullay it's always root node) for current orgchart.
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>currentRoot</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>current root node that the new parent node will wrap</td>
    </tr>
    <tr>
      <td>data</td>
      <td>json object</td>
      <td>yes</td>
      <td></td>
      <td>datasource for building root node</td>
    </tr>
  </tbody>
</table>

#### addSiblings(node, data, position?)

`oc.addSiblings(anchor, [x, y], 'after')` inserts `anchor, x, y`; `'before'` inserts `x, y, anchor`. Omit the position to keep the original behavior. Explicit placement needs an existing sibling list (not a single root). In a family chart, insertion is relative to the whole family group.

Both `getHierarchy(true)` and `getFlatDatasource()` reflect the new order. [Try inserting a batch before and after the same node](../demo/insert-siblings.html).
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>we'll add sibling nodes based on this node</td>
    </tr>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>yes</td>
      <td></td>
      <td>datasource for building sibling nodes</td>
    </tr>
    <tr>
      <td>position</td><td><code>'before'</code> or <code>'after'</code></td><td>no</td><td>omitted</td>
      <td>Insert immediately before or after the anchor in data order, regardless of chart orientation.</td>
    </tr>
  </tbody>
</table>

#### addChildren(node, data)
Adds child nodes for designed node.
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>we'll add child nodes based on this node</td>
    </tr>
    <tr>
      <td>data</td>
      <td>array</td>
      <td>yes</td>
      <td></td>
      <td>datasource for building child nodes</td>
    </tr>
  </tbody>
</table>

#### removeNodes(node)
Removes the designated node and its descedant nodes.
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Type</th>
      <th>Required</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>node</td>
      <td>HTMLElement</td>
      <td>yes</td>
      <td></td>
      <td>node to be removed</td>
    </tr>
  </tbody>
</table>

#### updateNode(id, patch)

Pass only the fields you want to change. The patch is shallow: omitted fields stay unchanged. Editing a node keeps it in place, leaves other branches alone, and preserves which branches are expanded.

```js
// With nodeContent: 'title', name and title are visible; note is data only.
oc.updateNode('lead', { name: 'Taylor', title: 'Staff engineer', note: 'Mentor' });
const json = JSON.stringify(oc.getHierarchy(true)); // Save the updated tree
const rows = oc.getFlatDatasource();                // Or save flat records
```

Use the rendered node's ID (normally the configured `nodeId` value). The method returns the same node element, or `null` if the chart has no such node. An invalid ID or patch, or an attempt to change identity, structure or layout (such as `children`, `parent_id` or `collapsed`), throws `TypeError` without applying the patch.

Default fields render as text. With `nodeTemplate`, only the edited node's template markup is regenerated. `createNode` is not called again; to refresh custom UI, listen for the bubbling `update.orgchart` event (`event.detail.node` and `event.detail.data`). For a `contenteditable` field, pass its value to `updateNode` when saving: the chart does not read arbitrary HTML back into the data. [Try the demo](../demo/update-node.html).

#### getHierarchy()
This method is designed to get the hierarchy relationships of orgchart for further processing. For example, after editing the orgchart, you could send the returned value of this method to server-side and save the new state of orghcart.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>includeNodeData</td>
    <td>Boolean</td>
    <td>No</td>
    <td>false</td>
    <td>This optional parameter determines whether include the nodeData items in the generated JSON object in addition to the id and children</td>
  </tr>
</table>

#### getFlatDatasource()
Returns a fresh flat-array snapshot of all loaded nodes, including collapsed or hidden descendants, in depth-first order. It includes the node fields from `getHierarchy(true)`, recalculates `parent_id` using the configured `nodeId`, and omits `children`, `level` and the internal `parentId`. Root records have `parent_id: null`; exporting does not change the chart data. Missing charts, nodes or required IDs return the same error strings as `getHierarchy()`.

```js
const records = oc.getFlatDatasource();
```

For ordinary trees, pass the returned array as `data` to render the structure again. Grouped family sources additionally receive shared `family_id` values such as `family-1`; these describe the current export's groups, replace any previous `family_id` values, and are not persistent household identifiers. Reconstruct a family chart with the converter in the [flat family-tree demo (parent_id + family_id)](../demo/family-tree-with-flat-datasource.html), rather than passing those rows directly as a single-root flat datasource. See the [getFlatDatasource demo (nested HTML list)](../demo/get-flat-datasource.html) for repeated exports after node moves.

#### hideParent(node)
This method allows you to hide programatically the parent node of any specific node(.node element), if it has.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose parent node should be hidden. Its sibling nodes will be hidden at the same time.</td>
  </tr>
</table>

#### showParent(node)
This method allows you to show programatically the parent node of any specific node(.node element), if it has.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose parent node should be shown</td>
  </tr>
</table>

#### hideChildren(node)
This method allows you to hide programatically the children of any specific node(.node element), if it has.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose child nodes should be hidden</td>
  </tr>
</table>

#### showChildren(node)
This method allows you to show programatically the children of any specific node(.node element), if it has.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose child nodes should be shown</td>
  </tr>
</table>

#### hideSiblings(node, direction)
This method allows you to hide programatically the siblings of any specific node(.node element), if it has.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose sibling nodes should be hidden</td>
  </tr>
  <tr>
    <td>direction</td>
    <td>string</td>
    <td>No</td>
    <td></td>
    <td>Possible values:"left","rigth". Specifies if hide the siblings at left or rigth. If not defined hide both of them.</td>
  </tr>
</table>

#### showSiblings(node, direction)
This method allows you to show programatically the siblings of any specific node(.node element), if it has.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose sibling nodes should be shown</td>
  </tr>
  <tr>
    <td>direction</td>
    <td>string</td>
    <td>No</td>
    <td></td>
    <td>Possible values:"left","rigth". Specifies if show the siblings at left or rigth. If not defined show both of them.</td>
  </tr>
</table>

#### getNodeState(node, relation)
This method returns you the display state of related node of the specified node.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose related nodes' display state you want to inspect.</td>
  </tr>
  <tr>
    <td>relation</td>
    <td>String</td>
    <td>Yes</td>
    <td></td>
    <td>Possible values: "parent", "children" and "siblings". Specifies the desired relation to return.</td>
  </tr>
</table>

The returning object will have the following structure:
```js
{
  "exist": true|false, // Indicates if has parent|children|siblings
  "visible":true|false, // Indicates if the relationship nodes are visible
}
```

#### getRelatedNodes(node, relation)
This method returns you the nodes related to the specified node.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose related nodes you want to inspect</td>
  </tr>
  <tr>
    <td>relation</td>
    <td>String</td>
    <td>Yes</td>
    <td></td>
    <td>Possible values: "parent", "children" and "siblings". Specifies the desired relation to return.</td>
  </tr>
</table>

#### getParent(node)
This method returns you the parent node of the specified node.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose parent node you want to inspect</td>
  </tr>
</table>

#### getSiblings(node)
This method returns you the sibling nodes of the specified node.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose sibling nodes you want to inspect</td>
  </tr>
</table>

#### getChildren(node)
This method returns you the child nodes of the specified node.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>node</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the node element whose child nodes you want to inspect</td>
  </tr>
</table>

#### setChartScale(chart, newScale, zoomAnchor)
This method helps you set the specified chart with new scale.

`zoomAnchor` is optional and has the form `{ x, y }` in viewport coordinates. When provided, that point remains fixed while the chart is scaled.
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>chart</td>
    <td>HTMLElement</td>
    <td>Yes</td>
    <td></td>
    <td>It is the chart element in your chart-container</td>
  </tr>
  <tr>
    <td>newScale</td>
    <td>Float</td>
    <td>Yes</td>
    <td></td>
    <td>Positive float value which is used to zoom in/out the chart</td>
  </tr>
</table>

#### export(exportFilename, exportFileextension)
Exports the current chart as one PNG or a single-page PDF. Before rendering, OrgChart reduces the scale if either canvas edge would exceed 16,384 pixels or the image would exceed 16,777,216 pixels. This keeps the whole chart in one image, at the cost of fine detail on very large charts. PDF pages keep the chart's logical size unless it exceeds jsPDF's page limit; then both the page and the image shrink proportionally.

If the browser cannot encode the canvas, no download starts. The export promise rejects and the chart emits `export-error.orgchart` with `event.detail.error`. Try the wide and narrow examples in the [export demo](../demo/export-chart.html).
<table>
  <tr>
    <th>Name</th>
    <th>Type</th>
    <th>Required</th>
    <th>Default</th>
    <th>Description</th>
  </tr>
  <tr>
    <td>exportFilename</td>
    <td>String</td>
    <td>No</td>
    <td>'OrgChart'</td>
    <td>It's the name of exported file</td>
  </tr>
  <tr>
    <td>exportFileextension</td>
    <td>String</td>
    <td>No</td>
    <td>'png'</td>
    <td>It's the extension name of exported file</td>
  </tr>
</table>

#### exportPNG(canvas, exportFilename)
Exports a prepared canvas as a PNG download. This helper is useful when application code supplies its own canvas; most users should call `export()` instead.

#### exportPDF(canvas, exportFilename, exportScale)
Exports a prepared canvas as a PDF download. `exportScale` is the canvas render scale and is used to preserve the PDF's logical dimensions; most users should call `export()` instead.

### Events
OrgChart dispatches bubbling native `CustomEvent` objects. Subscribe with `addEventListener`; event payloads are available on `event.detail`.

```js
oc.chart.addEventListener('nodedrop.orgchart', function (event) {
  const { draggedNode, dragZone, dropZone } = event.detail;
});
```

<table>
  <thead>
    <tr>
    <th>Event Type</th>
    <th>Additional Parameters</th>
    <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>nodedrop.orgchart</td>
      <td><code>event.detail</code>: draggedNode, dragZone, dropZone; <code>position</code> is <code>'before'</code> or <code>'after'</code> only when sorting siblings.</td>
      <td>Fires on the chart before a node is moved. Call <code>event.preventDefault()</code> to cancel the drop.</td>
    </tr>
    <tr>
      <td>otherdropped.orgchart</td>
      <td><code>event.detail</code>: draggedItem, dropZone</td>
      <td>Fires on the chart when a non-OrgChart draggable item is dropped onto a node.</td>
    </tr>
    <tr>
      <td>init.orgchart</td>
      <td>None; <code>event.target</code> is the chart element</td>
      <td>Fires after the chart has been rendered.</td>
    </tr>
    <tr>
      <td>show-[relation].orgchart</td>
      <td></td>
      <td>Fires on the node when related nodes become visible. <code>relation</code> is parent, children, or siblings.</td>
    </tr>
    <tr>
      <td>hide-[relation].orgchart</td>
      <td></td>
      <td>Fires on the node when related nodes are hidden. <code>relation</code> is parent, children, or siblings.</td>
    </tr>
  </tbody>
</table>

### Tips
#### How can I deactivate expand/collapse feature of orgchart?
This use case is inspired by the [issue](https://github.com/dabeng/OrgChart/issues/25). Thanks [der-robert](https://github.com/der-robert) and [ActiveScottShaw](https://github.com/ActiveScottShaw) for their constructive discussions:blush:

Users can enable/disable exapand/collapse feature with className "noncollapsable" as shown below.
```js
oc.chart.classList.add('noncollapsable'); // deactivate

oc.chart.classList.remove('noncollapsable'); // activate
```

#### Why is the root node gone?
When I have a huge orgchart with enabled "pan" option, if I hide all the children of one of the topmost parents then the chart disappear from screen. It seems that we need to add a reset button to keep the chart visible.
For details, please refer to the [issue](https://github.com/dabeng/OrgChart/issues/85) opened by [manuel-84](https://github.com/manuel-84) :blush:

Users can embed any clear up logics into the click handler of the reset buttton as shown below.
```js
oc.chart.style.transform = ''; // remove transform settings
```


## Development and release

Use Node.js 24 and npm. Browser tests require Chrome and the matching Puppeteer/Cypress binaries.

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

`npm run deploy:demo` deploys the site independently. Commit the verified release files before tagging `v9.0.0`; pushing that tag triggers the npm publish workflow. Do not increment the version again.
