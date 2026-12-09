// Interactive entity diagram of the Products: V3 overview (products-v3.mdx), drawn with React Flow.
// Mintlify runs every .js file of this repo on every page and has no way to import an npm package
// on our plan, so this file does nothing until a page holds <div data-products-v3-flow>; only then
// are React and React Flow fetched from the CDN, at the versions pinned below.
(function () {
  var CDN = 'https://esm.sh/';
  var REACT = '19.3.1';
  var FLOW = '@xyflow/react@13.0.3';
  // bundle: React Flow and its own dependencies arrive as one file
  var DEPS = '?bundle&deps=react@' + REACT + ',react-dom@' + REACT;

  // id, colour group, name, page, linking fields, position
  var ENTITIES = [
    ['PS', 'plugin', 'Products plugin', '/plugins/products', ['Product category group'], 0, 120],
    ['PP', 'plugin', 'Product plugin', '/plugins/products/product', ['Product category'], 0, 270],
    ['CA', 'plugin', 'Cart Abandon Overlay plugin', '/plugins/cart-abandon-overlay', ['Product category for cart abandon'], 0, 380],
    ['CG', 'category', 'Product category group', '/products-v3/product-category-group', ['Product categories'], 300, 150],
    ['PD', 'copy', 'Product detail', '/products-v3/product-detail', ['Copy tag', 'Product features', 'Single product view'], 545, 0],
    ['PC', 'category', 'Product categories', '#product-categories', ['Copy tag', 'Price expression', 'Followup price expression', 'Price code', 'Price code via Offer API', 'Price code via Charge Group'], 545, 300],
    ['FG', 'copy', 'Product feature group', '/products-v3/product-feature-group', ['Features'], 815, -110],
    ['FL', 'copy', 'Feature link', '/products-v3/feature-link', ['Product detail', 'Product feature'], 815, 0],
    ['OV', 'copy', 'Single product view content', '/products-v3/product-detail#single-product-view', [], 815, 130],
    ['CT', 'copy', 'Copy tag', '/products-v3/copy-tag', [], 815, 220],
    ['PE', 'price', 'Price expression', '/products-v3/price-expression', [], 815, 300],
    ['FE', 'price', 'Followup price expression', '/products-v3/followup-price-expression', [], 815, 360],
    ['LP', 'price', 'Print and digital price entries', '/products-v3/product-category#price-sources', [], 815, 420],
    ['CHG', 'price', 'Charge group', '/products-v3/charge-group', ['Charges 1 to 10'], 815, 540],
    ['PF', 'copy', 'Product feature', '/products-v3/product-feature', [], 1090, 0],
    ['OA', 'price', 'Offer API prices', '', [], 1090, 470],
  ];

  // entity, its field that makes the link, linked entity, the linked entity's field the line ends at ('' = its name)
  var LINKS = [
    ['PS', 'Product category group', 'CG', ''],
    ['PP', 'Product category', 'PC', ''],
    ['CA', 'Product category for cart abandon', 'PC', ''],
    ['CG', 'Product categories', 'PC', ''],
    ['PC', 'Copy tag', 'CT', ''],
    ['PC', 'Price expression', 'PE', ''],
    ['PC', 'Followup price expression', 'FE', ''],
    ['PC', 'Price code', 'LP', ''],
    ['PC', 'Price code via Offer API', 'OA', ''],
    ['PC', 'Price code via Charge Group', 'CHG', ''],
    ['CHG', 'Charges 1 to 10', 'OA', ''],
    ['PD', 'Copy tag', 'CT', ''],
    ['PD', 'Product features', 'FL', 'Product detail'],
    ['FL', 'Product feature', 'PF', ''],
    ['FG', 'Features', 'PF', ''],
    ['PD', 'Single product view', 'OV', ''],
  ];

  // colour group, what it means
  var LEGEND = [
    ['plugin', 'CMS plugin on the page'],
    ['price', 'Prices'],
    ['copy', 'Copy'],
    ['category', 'Product categories and their groups'],
  ];

  var EDGE_COLOUR = '#6b7280';
  var libs;
  var mounted;

  function load() {
    if (!libs) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = CDN + FLOW + '/dist/style.css';
      document.head.appendChild(css);
      libs = Promise.all([
        import(CDN + 'react@' + REACT),
        import(CDN + 'react-dom@' + REACT + '/client'),
        import(CDN + FLOW + DEPS),
      ]);
    }
    return libs;
  }

  function build(React, flow) {
    var h = React.createElement;
    var linked = {};
    LINKS.forEach(function (l) {
      linked[l[0] + '>' + l[1]] = true;
      linked[l[2] + '<' + l[3]] = true;
    });

    function handle(type, id) {
      return h(flow.Handle, {
        type: type,
        id: id,
        position: type === 'source' ? flow.Position.Right : flow.Position.Left,
        isConnectable: false,
      });
    }

    function EntityNode(props) {
      var d = props.data;
      return h(
        'div',
        { className: 'pv3-flow__node pv3-flow__node--' + d.group },
        h(
          'div',
          { className: 'pv3-flow__name' },
          linked[props.id + '<'] && handle('target', 'in'),
          d.href ? h('a', { href: d.href, draggable: false }, d.name) : d.name
        ),
        d.fields.map(function (field) {
          return h(
            'div',
            { key: field, className: 'pv3-flow__field' },
            linked[props.id + '<' + field] && handle('target', 'in:' + field),
            field,
            linked[props.id + '>' + field] && handle('source', 'out:' + field)
          );
        })
      );
    }

    var nodeTypes = { entity: EntityNode };
    var nodes = ENTITIES.map(function (e) {
      return {
        id: e[0],
        type: 'entity',
        position: { x: e[5], y: e[6] },
        data: { group: e[1], name: e[2], href: e[3], fields: e[4] },
      };
    });
    var edges = LINKS.map(function (l) {
      return {
        id: l[0] + '>' + l[1],
        source: l[0],
        sourceHandle: 'out:' + l[1],
        target: l[2],
        targetHandle: l[3] ? 'in:' + l[3] : 'in',
        // the arrowhead sits at the field's end of the line
        markerStart: { type: flow.MarkerType.ArrowClosed, color: EDGE_COLOUR, width: 18, height: 18 },
        style: { stroke: EDGE_COLOUR, strokeWidth: 1.5 },
      };
    });

    return function Diagram() {
      // the diagram follows the site's light and dark switch
      var dark = React.useState(document.documentElement.classList.contains('dark'));
      React.useEffect(function () {
        var observer = new MutationObserver(function () {
          dark[1](document.documentElement.classList.contains('dark'));
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return function () {
          observer.disconnect();
        };
      }, []);
      return h(
        flow.ReactFlow,
        {
          defaultNodes: nodes,
          defaultEdges: edges,
          nodeTypes: nodeTypes,
          colorMode: dark[0] ? 'dark' : 'light',
          fitView: true,
          fitViewOptions: { padding: '16px' },
          minZoom: 0.3,
          nodesConnectable: false,
          elementsSelectable: false,
          // the wheel scrolls the page, not the diagram: zoom with the buttons or a pinch
          zoomOnScroll: false,
          preventScrolling: false,
          proOptions: { hideAttribution: true },
        },
        h(flow.Background),
        h(
          flow.Panel,
          { position: 'top-left', className: 'pv3-flow__legend' },
          LEGEND.map(function (l) {
            return h('div', { key: l[0] }, h('span', { className: 'pv3-flow__key pv3-flow__key--' + l[0] }), l[1]);
          })
        ),
        h(flow.Controls, { showInteractive: false })
      );
    };
  }

  function mount() {
    if (mounted && !mounted.el.isConnected) {
      mounted.root.unmount();
      mounted = null;
    }
    var el = document.querySelector('[data-products-v3-flow]');
    if (!el || el.dataset.jsDone) return;
    el.dataset.jsDone = '1';
    load().then(
      function (m) {
        if (!el.isConnected) return;
        var root = m[1].createRoot(el);
        root.render(m[0].createElement(build(m[0], m[2])));
        mounted = { el: el, root: root };
      },
      function () {
        el.textContent = 'The diagram could not be loaded. Reload the page to try again.';
      }
    );
  }

  mount();
  window.addEventListener('mintlify:navigate', mount);
})();
