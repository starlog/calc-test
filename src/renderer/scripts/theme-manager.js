/**
 * 테마 관리 모듈
 * - 시스템 다크/라이트 모드 자동 감지
 * - 수동 테마 전환 (라이트/다크/고대비/시스템)
 * - localStorage 기반 테마 설정 영속화
 */

const THEME_STORAGE_KEY = 'calculator-theme';
const VALID_THEMES = ['light', 'dark', 'high-contrast', 'system'];

/**
 * 시스템 다크 모드 여부 확인
 */
function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * 저장된 테마 설정 로드
 */
function getSavedTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved && VALID_THEMES.includes(saved)) {
    return saved;
  }
  return null;
}

/**
 * 테마 설정 저장
 */
function saveTheme(theme) {
  if (VALID_THEMES.includes(theme)) {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }
}

/**
 * 실제 적용할 테마 계산 (system인 경우 OS 설정 따름)
 */
function resolveTheme(theme) {
  if (theme === 'system' || !theme) {
    return getSystemTheme();
  }
  return theme;
}

/**
 * HTML 요소에 테마 적용
 */
function applyTheme(theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.setAttribute('data-theme', resolved);
  updateToggleIcon(theme);
}

/**
 * 토글 버튼 아이콘 업데이트
 */
function updateToggleIcon(theme) {
  const iconEl = document.getElementById('theme-icon');
  if (!iconEl) return;

  const icons = {
    light: '☀️',
    dark: '🌙',
    'high-contrast': '👁️',
    system: '💻',
  };
  iconEl.textContent = icons[theme] || icons.system;

  const labelEl = document.getElementById('theme-label');
  if (labelEl) {
    const labels = {
      light: '라이트',
      dark: '다크',
      'high-contrast': '고대비',
      system: '시스템',
    };
    labelEl.textContent = labels[theme] || labels.system;
  }
}

/**
 * 다음 테마로 순환 전환
 */
function cycleTheme() {
  const currentSetting = getSavedTheme() || 'system';
  const cycle = ['system', 'light', 'dark', 'high-contrast'];
  const currentIndex = cycle.indexOf(currentSetting);
  const nextIndex = (currentIndex + 1) % cycle.length;
  const nextTheme = cycle[nextIndex];

  saveTheme(nextTheme);
  applyTheme(nextTheme);

  // Electron IPC로 메인 프로세스에 테마 변경 알림
  if (window.electronAPI && window.electronAPI.setTheme) {
    window.electronAPI.setTheme(nextTheme);
  }
}

/**
 * 특정 테마로 직접 설정
 */
function setTheme(theme) {
  if (!VALID_THEMES.includes(theme)) return;

  saveTheme(theme);
  applyTheme(theme);

  if (window.electronAPI && window.electronAPI.setTheme) {
    window.electronAPI.setTheme(theme);
  }
}

/**
 * 시스템 테마 변경 실시간 감지
 */
function watchSystemTheme() {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', () => {
    const savedTheme = getSavedTheme();
    // 수동 설정이 없거나 'system'인 경우에만 시스템 테마 반영
    if (!savedTheme || savedTheme === 'system') {
      applyTheme('system');
    }
  });
}

/**
 * Electron 메인 프로세스에서 전달된 시스템 테마 변경 수신
 */
function listenForMainProcessTheme() {
  if (window.electronAPI && window.electronAPI.onThemeChange) {
    window.electronAPI.onThemeChange(() => {
      const savedTheme = getSavedTheme();
      // 수동 설정이 없거나 'system'인 경우에만 시스템 테마 반영
      if (!savedTheme || savedTheme === 'system') {
        applyTheme('system');
      }
    });
  }

  // 메뉴에서 테마 선택 수신
  if (window.electronAPI && window.electronAPI.onThemeFromMenu) {
    window.electronAPI.onThemeFromMenu((theme) => {
      if (VALID_THEMES.includes(theme)) {
        saveTheme(theme);
        applyTheme(theme);
      }
    });
  }
}

/**
 * 테마 시스템 초기화
 */
function initTheme() {
  // 1. 저장된 테마 확인
  const savedTheme = getSavedTheme();

  // 2. 테마 적용 (저장된 것이 있으면 사용, 없으면 시스템 설정)
  const themeToApply = savedTheme || 'system';
  applyTheme(themeToApply);

  // 3. 시스템 테마 변경 감지 시작
  watchSystemTheme();

  // 4. 메인 프로세스 테마 변경 수신
  listenForMainProcessTheme();

  // 5. 토글 버튼 이벤트 바인딩
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', cycleTheme);
  }
}

// DOM 로드 완료 시 초기화
document.addEventListener('DOMContentLoaded', initTheme);

// 외부에서 사용할 수 있도록 전역 노출
window.themeManager = {
  setTheme,
  cycleTheme,
  getSavedTheme,
  getSystemTheme,
  resolveTheme,
  VALID_THEMES,
};
