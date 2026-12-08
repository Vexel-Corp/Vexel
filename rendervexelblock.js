function renderVexelBlock(vxlMarkup, containerId = 'app') {
  const container = typeof document !== 'undefined' 
    ? document.getElementById(containerId) 
    : null;

  const html = vxlMarkup
    .replace(/view\s*\{([\s\S]*?)\}/g, '<div class="vxl-view">$1</div>')
    .replace(/text\("([^"]+)"\);/g, '<p class="vxl-text">$1</p>')
    .replace(/btn\("([^"]+)"\);/g, '<button class="vxl-btn">$1</button>');

  if (container) container.innerHTML = html;
  return html.trim();
}

const uiScript = `view { text("Welcome to Vexel Web"); btn("Launch"); }`;
console.log(renderVexelBlock(uiScript));
