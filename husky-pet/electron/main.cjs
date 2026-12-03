// Husky Pet: Electron main process.
// A transparent, frameless, always-on-top window that holds only the puppy.
const { app, BrowserWindow, ipcMain, Menu, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = process.argv.includes('--dev');
const W = 340; // window size: room for the largest pet + speech bubble + care panel
const H = 600;
const OLD_H = 330; // window height of the first version (for saved positions)

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;
let zooming = false;

// ---------- remember where the pet was left ----------
const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');
// Saved as the window's bottom edge, because the pet sits at the bottom of the window.
function loadPosition() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    if (typeof s.bottom === 'number') return { x: s.x, y: s.bottom - H };
    if (typeof s.y === 'number') return { x: s.x - (W - 300) / 2, y: s.y + OLD_H - H };
  } catch { /* first run */ }
  return null;
}
function savePosition() {
  if (!win || zooming) return;
  const [x, y] = win.getPosition();
  try { fs.writeFileSync(stateFile(), JSON.stringify({ x, bottom: y + H })); } catch { /* ignore */ }
}
function defaultPosition() {
  const wa = screen.getPrimaryDisplay().workArea;
  return { x: wa.x + wa.width - W - 40, y: wa.y + wa.height - H };
}
function isVisibleOnSomeScreen(p) {
  return screen.getAllDisplays().some(({ workArea: a }) =>
    p.x > a.x - W / 2 && p.x < a.x + a.width - W / 2 &&
    p.y + H > a.y + 60 && p.y + H < a.y + a.height + 60);
}

function createWindow() {
  let pos = loadPosition();
  if (!pos || !isVisibleOnSomeScreen(pos)) pos = defaultPosition();

  win = new BrowserWindow({
    x: pos.x, y: pos.y, width: W, height: H,
    transparent: true,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    show: false,
    title: 'Husky',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  win.setAlwaysOnTop(true, 'floating');
  // Clicks on the transparent area fall through to the desktop.
  // The renderer switches this off while the mouse is over the puppy.
  win.setIgnoreMouseEvents(true, { forward: true });

  if (isDev) win.loadURL('http://127.0.0.1:5173');
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  win.once('ready-to-show', () => win.showInactive());

  let saveTimer;
  win.on('moved', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(savePosition, 400);
  });
  win.on('closed', () => { win = null; });
}

// ---------- messages from the pet ----------
ipcMain.on('set-ignore-mouse', (_e, ignore) => {
  win?.setIgnoreMouseEvents(!!ignore, { forward: true });
});

ipcMain.on('move-by', (_e, { dx, dy }) => {
  if (!win || zooming) return;
  const [x, y] = win.getPosition();
  win.setPosition(Math.round(x + dx), Math.round(y + dy));
});

// Zoomies: actually run back and forth across the screen.
ipcMain.on('zoomies', () => {
  if (!win || zooming) return;
  zooming = true;
  const [sx, sy] = win.getPosition();
  const wa = screen.getDisplayMatching(win.getBounds()).workArea;
  const clamp = (x) => Math.max(wa.x - W * 0.25, Math.min(wa.x + wa.width - W * 0.75, x));
  const points = [sx, clamp(sx - 340), clamp(sx + 140), clamp(sx - 220), sx];
  const SEG = 650;
  const t0 = Date.now();
  const timer = setInterval(() => {
    if (!win) { clearInterval(timer); return; }
    const t = (Date.now() - t0) / SEG;
    const i = Math.floor(t);
    if (i >= points.length - 1) {
      clearInterval(timer);
      win.setPosition(sx, sy);
      zooming = false;
      return;
    }
    const f = t - i;
    const ease = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
    win.setPosition(Math.round(points[i] + (points[i + 1] - points[i]) * ease), sy);
  }, 16);
});

// Right-click menu.
ipcMain.on('show-menu', (_e, s) => {
  if (!win) return;
  const send = (action) => win?.webContents.send('menu-action', action);
  const sizes = [['Small', 120], ['Medium', 170], ['Large', 240]];
  const menu = Menu.buildFromTemplate([
    { label: 'Husky', enabled: false },
    { type: 'separator' },
    { label: 'Care for Husky...', click: () => send({ type: 'openPanel' }) },
    {
      label: 'Do a trick',
      submenu: s.tricks.map((t) => ({ label: t.label, click: () => send({ type: 'trick', value: t.key }) })),
    },
    { label: 'Naughty mode', type: 'checkbox', checked: s.naughty, click: () => send({ type: 'naughty' }) },
    {
      label: 'Size',
      submenu: sizes.map(([label, value]) => ({
        label, type: 'radio', checked: s.size === value,
        click: () => send({ type: 'size', value }),
      })),
    },
    { label: 'Test low battery', type: 'checkbox', checked: s.testBattery, click: () => send({ type: 'testBattery' }) },
    { type: 'separator' },
    { label: 'Bring back to corner', click: () => { const p = defaultPosition(); win?.setPosition(p.x, p.y); } },
    { label: 'Quit Husky', click: () => app.quit() },
  ]);
  menu.popup({ window: win });
});

app.on('second-instance', () => win?.showInactive());
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
