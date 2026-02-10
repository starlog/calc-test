const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 렌더러 → 메인: 테마 변경 알림
  setTheme: (theme) => ipcRenderer.send('theme:set', theme),

  // 메인 → 렌더러: 시스템 테마 변경 수신
  onThemeChange: (callback) => {
    ipcRenderer.on('theme:changed', (_event, theme) => callback(theme));
  },

  // 메인 → 렌더러: 메뉴에서 테마 선택 수신
  onThemeFromMenu: (callback) => {
    ipcRenderer.on('theme:from-menu', (_event, theme) => callback(theme));
  },
});
