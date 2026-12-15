(() => {
  const catalog = document.querySelector('#demo-list');
  const toggle = document.querySelector('#catalog-toggle');
  const viewer = document.querySelector('#viewer');
  const title = document.querySelector('#demo-title');
  const standalone = document.querySelector('#open-demo');
  const tabs = [...viewer.querySelectorAll('[role="tab"]')];
  const [demoTab, sourceTab] = tabs;
  const demoPanel = document.querySelector('#demo-panel');
  const sourcePanel = document.querySelector('#source-panel');
  const sourceStatus = document.querySelector('#source-status');
  const sourceCode = document.querySelector('#source-code');
  const sourceBlock = sourceCode.parentElement;
  const narrow = matchMedia('(max-width: 48rem)');
  const links = [...catalog.querySelectorAll('li > a')];
  const demos = new Map(links.map(link => [link.getAttribute('href').slice(0, -5), link]));
  const copy = document.querySelector('#copy-source');
  const search = document.querySelector('#demo-search');
  search.hidden = false;
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    for (const section of catalog.querySelectorAll('details')) {
      for (const link of section.querySelectorAll('li > a')) {
        link.parentElement.hidden = !`${link.textContent} ${link.getAttribute('href')}`.toLowerCase().includes(query);
      }
      section.hidden = !section.querySelector('li:not([hidden])');
      if (query && !section.hidden) section.open = true;
    }
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(sourceCode.textContent);
      sourceStatus.textContent = 'Source copied.';
    } catch (error) {
      sourceStatus.textContent = `Could not copy the source: ${error.message}`;
    }
  });
  let current;
  let sourceRequest;

  async function loadSource() {
    if (sourceRequest || !sourceBlock.hidden) return;
    const request = new AbortController();
    sourceRequest = request;
    sourceStatus.textContent = 'Loading source…';
    try {
      const response = await fetch(current.href, { signal: request.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const source = await response.text();
      if (request.signal.aborted) return;
      sourceCode.textContent = source;
      sourceBlock.hidden = false;
      copy.disabled = false;
      sourceStatus.textContent = '';
    } catch (error) {
      if (!request.signal.aborted) {
        sourceStatus.textContent = `Could not load the source: ${error.message}. Switch tabs to try again.`;
      }
    } finally {
      if (sourceRequest === request) sourceRequest = undefined;
    }
  }

  function selectTab(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    demoPanel.hidden = selected !== demoTab;
    sourcePanel.hidden = selected !== sourceTab;
    if (selected === sourceTab) loadSource();
  }

  function showDemo(link) {
    if (link === current) return;
    current?.removeAttribute('aria-current');
    current = link;
    link.setAttribute('aria-current', 'page');
    link.closest('details').open = true;
    title.textContent = link.textContent;
    standalone.href = link.href;
    sourceRequest?.abort();
    sourceRequest = undefined;
    sourceCode.textContent = '';
    copy.disabled = true;
    sourceStatus.textContent = '';
    sourceBlock.hidden = true;
    sourceBlock.scrollTop = sourceBlock.scrollLeft = 0;
    const frame = document.createElement('iframe');
    frame.title = `${title.textContent} demo`;
    frame.src = link.href;
    demoPanel.replaceChildren(frame);
    selectTab(demoTab);
  }

  function showFromUrl() {
    const demo = new URL(location.href).searchParams.get('demo') || location.hash.slice(1).replace(/^\//, '');
    showDemo(demos.get(demo) || links[0]);
  }

  for (const [slug, link] of demos) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link !== current) {
        const url = new URL(location.href);
        url.hash = '';
        url.searchParams.set('demo', slug);
        history.pushState(null, '', url);
        showDemo(link);
      }
      if (narrow.matches) {
        toggle.setAttribute('aria-expanded', 'false');
        viewer.querySelector('[aria-selected="true"]').focus();
      }
    });
  }

  const resetCatalog = () => toggle.setAttribute('aria-expanded', String(!narrow.matches));
  resetCatalog();
  narrow.addEventListener('change', resetCatalog);
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') === 'false'));
  });

  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowLeft: tabs.find(item => item !== tab),
        ArrowRight: tabs.find(item => item !== tab),
        Home: demoTab,
        End: sourceTab
      }[event.key];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });
  }

  window.addEventListener('popstate', showFromUrl);
  window.addEventListener('hashchange', showFromUrl);
  viewer.hidden = false;
  toggle.hidden = false;
  showFromUrl();
})();
