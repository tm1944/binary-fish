import * as esbuild from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const isDev = process.argv.includes('--dev');
const isPreview = process.argv.includes('--preview');
const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');
const publicDir = path.join(rootDir, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

function copyPublicAssets() {
  if (!fs.existsSync(publicDir)) return;
  fs.mkdirSync(distDir, { recursive: true });
  fs.cpSync(publicDir, distDir, { recursive: true });
}

function writeIndexHtml(entryJsRel, entryCssRel) {
  fs.mkdirSync(distDir, { recursive: true });
  const srcHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const styleLink = entryCssRel
    ? `    <link rel="stylesheet" href="/${entryCssRel}" />\n`
    : '';

  const builtHtml = srcHtml
    .replace('  </head>', `${styleLink}  </head>`)
    .replace(
      '<script type="module" src="/src/main.tsx"></script>',
      `<script type="module" src="/${entryJsRel}"></script>`
    );
  fs.writeFileSync(path.join(distDir, 'index.html'), builtHtml, 'utf8');
}

function syncFromMetafile(metafile) {
  const outputs = Object.entries(metafile.outputs);
  let entryJsRel = '';
  let entryCssRel = '';

  for (const [outPath, info] of outputs) {
    const rel = path.relative(distDir, path.resolve(rootDir, outPath)).replace(/\\/g, '/');
    if (info.entryPoint === 'src/main.tsx' && outPath.endsWith('.js')) {
      entryJsRel = rel;
      if (info.cssBundle) {
        entryCssRel = path
          .relative(distDir, path.resolve(rootDir, info.cssBundle))
          .replace(/\\/g, '/');
      }
    }
  }

  copyPublicAssets();
  writeIndexHtml(entryJsRel, entryCssRel);
}

const buildOptions = {
  entryPoints: [path.join(rootDir, 'src/main.tsx')],
  bundle: true,
  splitting: true,
  format: 'esm',
  jsx: 'automatic',
  target: ['es2020', 'chrome100', 'safari15', 'firefox100'],
  outdir: assetsDir,
  entryNames: isDev ? '[name]' : '[name]-[hash]',
  chunkNames: 'chunk-[name]-[hash]',
  minify: !isDev,
  sourcemap: isDev,
  metafile: true,
  loader: {
    '.svg': 'dataurl',
    '.png': 'dataurl',
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(isDev ? 'development' : 'production'),
  },
  plugins: [
    {
      name: 'sync-html-plugin',
      setup(build) {
        build.onEnd((result) => {
          if (result.errors.length === 0 && result.metafile) {
            syncFromMetafile(result.metafile);
          }
        });
      },
    },
  ],
};

function startServer(port = 5173) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    const decodedPath = decodeURIComponent(reqUrl.pathname);
    let filePath = path.join(
      distDir,
      decodedPath === '/' ? 'index.html' : decodedPath
    );

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }

    const ext = path.extname(filePath);
    const isHashedAsset =
      !isDev &&
      decodedPath.startsWith('/assets/') &&
      /-[A-Z0-9]{8}\.(js|css)$/i.test(filePath);

    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
    };

    if (ext === '.pdf') {
      headers['Content-Disposition'] = 'inline; filename="Tallal_Mohar_Resume.pdf"';
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Portfolio server running at http://127.0.0.1:${port}`);
  });
}

if (isPreview) {
  startServer(4173);
} else if (isDev) {
  fs.rmSync(distDir, { recursive: true, force: true });
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('Watching for changes...');
  startServer(5173);
} else {
  fs.rmSync(distDir, { recursive: true, force: true });
  await esbuild.build(buildOptions);
  console.log('Built production bundle to dist/');
}
