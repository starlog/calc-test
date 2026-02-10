const { app, BrowserWindow, nativeTheme, ipcMain, Menu } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 600,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

/**
 * 앱 메뉴 생성 (테마 전환 항목 포함)
 */
function createMenu() {
  const template = [
    ...(process.platform === 'darwin' ? [{
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    }] : []),
    {
      label: '보기',
      submenu: [
        {
          label: '테마',
          submenu: [
            {
              label: '시스템 자동',
              type: 'radio',
              checked: true,
              click: () => sendThemeToRenderer('system'),
            },
            {
              label: '라이트',
              type: 'radio',
              click: () => sendThemeToRenderer('light'),
            },
            {
              label: '다크',
              type: 'radio',
              click: () => sendThemeToRenderer('dark'),
            },
            {
              label: '고대비',
              type: 'radio',
              click: () => sendThemeToRenderer('high-contrast'),
            },
          ],
        },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'toggleDevTools' },
      ],
    },
    {
      label: '편집',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

/**
 * 렌더러에 테마 변경 전달
 */
function sendThemeToRenderer(theme) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('theme:from-menu', theme);
  }
}

/**
 * 시스템 네이티브 테마 변경 감지
 */
function watchNativeTheme() {
  nativeTheme.on('updated', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      const systemTheme = nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
      mainWindow.webContents.send('theme:changed', systemTheme);
    }
  });
}

// 렌더러에서 테마 변경 수신
ipcMain.on('theme:set', (_event, theme) => {
  // 필요 시 메인 프로세스 측에서 추가 처리 가능
  // 예: nativeTheme.themeSource 설정
  if (theme === 'system') {
    nativeTheme.themeSource = 'system';
  } else if (theme === 'dark') {
    nativeTheme.themeSource = 'dark';
  } else if (theme === 'light' || theme === 'high-contrast') {
    nativeTheme.themeSource = 'light';
  }
});

app.whenReady().then(() => {
  createWindow();
  createMenu();
  watchNativeTheme();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
