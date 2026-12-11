// Fabrique la DÉMO itch.io de Street ASCII à partir du jeu complet (public/index.html).
//   node build-demo.js            -> demo/index.html
//   node build-demo.js --zip      -> demo/index.html + street-ascii-demo.zip (à envoyer sur itch.io)
// Réglages : DEMO_MIN (minutes de jeu, 30 par défaut), DEMO_URL (page de la version complète).
// Le jeu complet n'est pas modifié : tout ce qui est propre à la démo s'active avec window.SA_DEMO.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const MIN = +(process.env.DEMO_MIN || 30);
const URL_FULL = process.env.DEMO_URL || 'https://ltvtuber.itch.io/street-ascii';
const src = path.join(__dirname, 'public', 'index.html');
const outDir = path.join(__dirname, 'demo');
let html = fs.readFileSync(src, 'utf8');

// 1. le drapeau démo, avant tous les scripts du jeu
const flag = '<script>window.SA_DEMO=' + JSON.stringify({ min: MIN, url: URL_FULL }) + ';</script>\n';
if (!html.includes('<head>')) throw new Error('<head> introuvable');
html = html.replace('<head>', '<head>\n' + flag);

// 2. sur itch.io il n'y a pas de serveur : on retire les fichiers servis par Render (icône, manifeste)
html = html.replace(/<link rel="icon" type="image\/png" href="\/favicon\.png">\n?/, '')
           .replace(/<link rel="manifest" href="\/manifest\.webmanifest">\n?/, '')
           .replace(/<link rel="apple-touch-icon" href="\/apple-touch-icon\.png">\n?/, '');

// 3. titre de l'onglet
html = html.replace('<title>Street ASCII</title>', '<title>Street ASCII — Demo</title>');

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log('demo/index.html écrit (' + Math.round(html.length / 1024) + ' Ko, ' + MIN + ' min de jeu)');

if (process.argv.includes('--zip')) {
  const zip = path.join(__dirname, 'street-ascii-demo.zip');
  try { fs.unlinkSync(zip); } catch (e) {}
  execSync('zip -j -q ' + JSON.stringify(zip) + ' ' + JSON.stringify(path.join(outDir, 'index.html')));
  console.log('street-ascii-demo.zip prêt pour itch.io');
}
