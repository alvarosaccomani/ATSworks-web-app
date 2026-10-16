/**
 * @file scripts/build-docs.js
 * @description Script automatizador para generar documentación multi-idioma (ES, EN, PT) con Compodoc,
 * inyectar un selector de idioma interactivo y persistente (<select>) en la barra de navegación de cada página,
 * mapear automáticamente las URLs relativas (incluyendo adicionales en additional-documentation/),
 * generar el archivo redirector raíz documentation/index.html y opcionalmente servir la documentación en http://localhost:8080.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_OUTPUT_DIR = path.join(ROOT_DIR, 'documentation');

const LANGUAGES = [
  { code: 'es', compodocLang: 'es-ES', label: '🇪🇸 Español', includesDir: 'docs/es' },
  { code: 'en', compodocLang: 'en-US', label: '🇺🇸 English', includesDir: 'docs/en' },
  { code: 'pt', compodocLang: 'pt-BR', label: '🇧🇷 Português', includesDir: 'docs/pt' }
];

/**
 * Ejecuta el comando de compilación de Compodoc para un idioma específico.
 * @param {object} langConfig 
 */
function runCompodocForLang(langConfig) {
  const outputDir = path.join(DOCS_OUTPUT_DIR, langConfig.code);
  console.log(`\n======================================================`);
  console.log(`[Compodoc] Generando documentación para: ${langConfig.label} (${langConfig.code})...`);
  console.log(`======================================================`);

  const cmd = `npx @compodoc/compodoc -p tsconfig.app.json -d "${outputDir}" --includes "${langConfig.includesDir}" --language "${langConfig.compodocLang}"`;
  execSync(cmd, { cwd: ROOT_DIR, stdio: 'inherit' });
}

/**
 * Escanea recursivamente un directorio y devuelve todas las rutas de archivos HTML.
 * @param {string} dir 
 * @returns {string[]}
 */
function getHtmlFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getHtmlFiles(fullPath));
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Construye el mapa bidireccional de equivalencias entre archivos de additional-documentation/
 * leyendo los summary.json en docs/es, docs/en y docs/pt.
 */
function buildAdditionalDocsMap() {
  const map = {}; // { [filename]: { es: filename, en: filename, pt: filename } }
  
  // Leemos las carpetas de additional-documentation de cada idioma
  const filesByLang = {};
  for (const lang of LANGUAGES) {
    const addDir = path.join(DOCS_OUTPUT_DIR, lang.code, 'additional-documentation');
    if (fs.existsSync(addDir)) {
      filesByLang[lang.code] = fs.readdirSync(addDir).filter(f => f.endsWith('.html')).sort();
    } else {
      filesByLang[lang.code] = [];
    }
  }

  // Como los manuales están ordenados 01, 02, ..., 08 de forma idéntica en los 3 idiomas:
  const count = Math.max(
    filesByLang.es ? filesByLang.es.length : 0,
    filesByLang.en ? filesByLang.en.length : 0,
    filesByLang.pt ? filesByLang.pt.length : 0
  );

  for (let i = 0; i < count; i++) {
    const esFile = filesByLang.es ? filesByLang.es[i] : null;
    const enFile = filesByLang.en ? filesByLang.en[i] : null;
    const ptFile = filesByLang.pt ? filesByLang.pt[i] : null;

    const entry = { es: esFile, en: enFile, pt: ptFile };
    if (esFile) map[esFile] = entry;
    if (enFile) map[enFile] = entry;
    if (ptFile) map[ptFile] = entry;
  }

  return map;
}

/**
 * Genera los estilos CSS y el markup del selector inyectado en cada página.
 */
function getSelectorSnippet(currentLang, additionalMap) {
  const optionsHtml = LANGUAGES.map(l => 
    `<option value="${l.code}" ${l.code === currentLang ? 'selected' : ''}>${l.label}</option>`
  ).join('');

  const serializedMap = JSON.stringify(additionalMap);

  const style = `
<!-- ATSworks Compodoc Language Switcher Styles -->
<style id="compodoc-lang-select-styles">
  .compodoc-lang-container {
    position: fixed;
    top: 12px;
    right: 65px;
    z-index: 10001;
    display: inline-flex;
    align-items: center;
  }
  #compodoc-lang-select {
    background: #ffffff;
    color: #1e293b;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 13px;
    font-weight: 500;
    font-family: inherit;
    cursor: pointer;
    outline: none;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    transition: background 0.2s, color 0.2s, border-color 0.2s;
  }
  #compodoc-lang-select:hover {
    border-color: #94a3b8;
  }
  body.dark #compodoc-lang-select {
    background: #1e293b;
    color: #f8fafc;
    border: 1px solid #475569;
    box-shadow: 0 1px 3px rgba(0,0,0,0.4);
  }
  body.dark #compodoc-lang-select:hover {
    border-color: #64748b;
  }
  @media (max-width: 768px) {
    .compodoc-lang-container {
      top: 9px;
      right: 48px;
    }
    #compodoc-lang-select {
      font-size: 11px;
      padding: 2px 6px;
    }
  }
</style>
`;

  const script = `
<!-- ATSworks Compodoc Language Switcher Script -->
<script id="compodoc-lang-select-script">
(function() {
  var currentLang = ${JSON.stringify(currentLang)};
  var additionalMap = ${serializedMap};

  function initLangSwitcher() {
    var select = document.getElementById('compodoc-lang-select');
    if (!select) return;

    select.value = currentLang;
    select.addEventListener('change', function() {
      var targetLang = this.value;
      if (targetLang === currentLang) return;

      try {
        localStorage.setItem('compodoc_preferred_lang', targetLang);
      } catch(e) {}

      var depth = (typeof COMPODOC_CURRENT_PAGE_DEPTH !== 'undefined') ? COMPODOC_CURRENT_PAGE_DEPTH : 0;
      var pathToRoot = '';
      for (var i = 0; i < depth; i++) {
        pathToRoot += '../';
      }

      var currentUrl = (typeof COMPODOC_CURRENT_PAGE_URL !== 'undefined') ? COMPODOC_CURRENT_PAGE_URL : 'index.html';
      var targetUrl = currentUrl;

      if (currentUrl.indexOf('additional-documentation/') === 0) {
        var currentFilename = currentUrl.replace('additional-documentation/', '');
        if (additionalMap && additionalMap[currentFilename] && additionalMap[currentFilename][targetLang]) {
          targetUrl = 'additional-documentation/' + additionalMap[currentFilename][targetLang];
        }
      }

      var newLocation = pathToRoot + '../' + targetLang + '/' + targetUrl;
      window.location.href = newLocation;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangSwitcher);
  } else {
    initLangSwitcher();
  }
})();
</script>
`;

  const containerHtml = `
<div class="compodoc-lang-container">
  <select id="compodoc-lang-select" aria-label="Seleccionar idioma / Select language / Selecionar idioma">
    ${optionsHtml}
  </select>
</div>
`;

  return { style, script, containerHtml };
}

/**
 * Inyecta el selector, estilos y scripts en todos los archivos HTML generados.
 */
function injectSwitcherAcrossDocumentation() {
  console.log('\n[Post-Processing] Inyectando selector interactivo de idioma en páginas generadas...');
  const additionalMap = buildAdditionalDocsMap();

  let totalModified = 0;

  for (const lang of LANGUAGES) {
    const langDir = path.join(DOCS_OUTPUT_DIR, lang.code);
    const htmlFiles = getHtmlFiles(langDir);
    const { style, script, containerHtml } = getSelectorSnippet(lang.code, additionalMap);

    for (const filePath of htmlFiles) {
      let content = fs.readFileSync(filePath, 'utf8');

      // Evitamos inyecciones duplicadas
      if (content.includes('id="compodoc-lang-select"')) {
        continue;
      }

      // Inyectar CSS en <head>
      if (content.includes('</head>')) {
        content = content.replace('</head>', `${style}\n</head>`);
      }

      // Inyectar contenedor en <body> (justo antes del label dark-mode-switch o antes de </body>)
      if (content.includes('<label class="dark-mode-switch">')) {
        content = content.replace('<label class="dark-mode-switch">', `${containerHtml}\n<label class="dark-mode-switch">`);
      } else if (content.includes('</body>')) {
        content = content.replace('</body>', `${containerHtml}\n</body>`);
      }

      // Inyectar Script al final antes de </body>
      if (content.includes('</body>')) {
        content = content.replace('</body>', `${script}\n</body>`);
      }

      fs.writeFileSync(filePath, content, 'utf8');
      totalModified++;
    }
  }

  console.log(`[Post-Processing] Selector inyectado exitosamente en ${totalModified} archivos HTML.`);
}

/**
 * Genera el archivo raíz documentation/index.html para redirección inteligente.
 */
function generateRootIndexHtml() {
  const rootIndex = path.join(DOCS_OUTPUT_DIR, 'index.html');
  console.log('\n[Post-Processing] Generando documentation/index.html raíz con detección de idioma...');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>ATSworks Documentation</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>
    (function() {
      var savedLang = null;
      try {
        savedLang = localStorage.getItem('compodoc_preferred_lang');
      } catch(e) {}

      var navLang = (navigator.language || navigator.userLanguage || 'es').toLowerCase();
      var target = 'es';

      if (savedLang === 'en' || savedLang === 'pt' || savedLang === 'es') {
        target = savedLang;
      } else if (navLang.startsWith('en')) {
        target = 'en';
      } else if (navLang.startsWith('pt')) {
        target = 'pt';
      }

      window.location.replace('./' + target + '/index.html');
    })();
  </script>
  <style>
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #f8fafc;
      color: #1e293b;
    }
    .card {
      background: #ffffff;
      padding: 30px 40px;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1);
      text-align: center;
    }
    h1 { margin-top: 0; font-size: 20px; }
    .links a {
      display: inline-block;
      margin: 10px;
      padding: 8px 16px;
      background: #2563eb;
      color: #ffffff;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 500;
    }
    .links a:hover {
      background: #1d4ed8;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Redirigiendo a la documentación...</h1>
    <p>Si la redirección no ocurre automáticamente, elegí tu idioma:</p>
    <div class="links">
      <a href="./es/index.html">🇪🇸 Español</a>
      <a href="./en/index.html">🇺🇸 English</a>
      <a href="./pt/index.html">🇧🇷 Português</a>
    </div>
  </div>
</body>
</html>
`;

  fs.writeFileSync(rootIndex, html, 'utf8');
  console.log('[Post-Processing] documentation/index.html generado exitosamente.');
}

/**
 * Servidor HTTP estático nativo en el puerto 8080 para --serve.
 */
function startStaticServer(port = 8080) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
  };

  const server = http.createServer((req, res) => {
    let reqUrl = req.url.split('?')[0];
    if (reqUrl.endsWith('/')) {
      reqUrl += 'index.html';
    }

    let filePath = path.join(DOCS_OUTPUT_DIR, reqUrl);

    // Evitar escape de directorio
    if (!filePath.startsWith(DOCS_OUTPUT_DIR)) {
      res.statusCode = 403;
      res.end('403 Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<h1>404 Not Found</h1><p><a href="/">Volver al inicio</a></p>');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = mimeTypes[ext] || 'application/octet-stream';

      res.writeHead(200, { 'Content-Type': contentType });
      fs.createReadStream(filePath).pipe(res);
    });
  });

  server.listen(port, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Servidor de Documentación iniciado en:`);
    console.log(`👉 http://localhost:${port}/`);
    console.log(`Presioná Ctrl+C para detener el servidor.`);
    console.log(`======================================================\n`);
  });
}

/**
 * Función principal.
 */
function main() {
  const isServe = process.argv.includes('--serve');

  try {
    for (const lang of LANGUAGES) {
      runCompodocForLang(lang);
    }

    injectSwitcherAcrossDocumentation();
    generateRootIndexHtml();

    console.log('\n✨ ¡Proceso de compilación de documentación multi-idioma completado con éxito!');

    if (isServe) {
      startStaticServer(8080);
    }
  } catch (error) {
    console.error('\n❌ Error durante la generación de documentación:', error);
    process.exit(1);
  }
}

main();
