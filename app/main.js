const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');

const NAME = 'HTML to APK';
const REG = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\HTMLtoAPK';
const ICON = fs.existsSync(path.join(process.resourcesPath || '', 'icon.ico')) ? path.join(process.resourcesPath, 'icon.ico') : path.join(__dirname, '..', 'assets', 'icon.ico');

/* ---------- удаление: HTMLtoAPK.exe --uninstall ---------- */
async function uninstall() {
  const dir = path.dirname(process.execPath);
  const r = await dialog.showMessageBox({
    type: 'question', title: NAME, icon: ICON,
    message: 'Удалить ' + NAME + ' с этого компьютера?',
    detail: 'Папка программы и ярлыки будут удалены. Ваши HTML-файлы и собранные приложения не затрагиваются.',
    buttons: ['Удалить', 'Отмена'], defaultId: 1, cancelId: 1, noLink: true
  });
  if (r.response !== 0) return app.quit();
  const desk = path.join(app.getPath('desktop'), NAME + '.lnk');
  const menu = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', NAME + '.lnk');
  const bat = path.join(os.tmpdir(), 'htmltoapk-uninstall.bat');
  fs.writeFileSync(bat, [
    '@echo off', 'timeout /t 2 /nobreak >nul',
    'rmdir /s /q "' + dir + '"',
    'del /f /q "' + desk + '" "' + menu + '"',
    'reg delete "' + REG + '" /f >nul 2>&1',
    'del /f /q "%~f0"'
  ].join('\r\n'));
  cp.spawn('cmd.exe', ['/c', bat], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  app.quit();
}

/* ---------- обычный запуск ---------- */
function createWindow() {
  const win = new BrowserWindow({
    width: 640, height: 920, minWidth: 420, minHeight: 600,
    backgroundColor: '#000000', icon: ICON, title: NAME, autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'index.html'));
  const ext = u => { if (/^https:\/\//i.test(u)) shell.openExternal(u); };
  win.webContents.setWindowOpenHandler(({ url }) => { ext(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!/^file:/i.test(url)) { e.preventDefault(); ext(url); } });
}

if (process.argv.includes('--uninstall')) {
  app.whenReady().then(uninstall);
} else if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => { Menu.setApplicationMenu(null); createWindow(); });
  app.on('window-all-closed', () => app.quit());
}
