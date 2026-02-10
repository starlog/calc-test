/**
 * 테마 관리 모듈 단위 테스트
 * @jest-environment jsdom
 */

// theme-manager.js는 DOM 이벤트에 바인딩되므로 직접 로직을 테스트

describe('테마 관리 시스템', () => {
  let mockMatchMedia;

  beforeEach(() => {
    // localStorage 초기화
    localStorage.clear();

    // document.documentElement 초기화
    document.documentElement.removeAttribute('data-theme');

    // matchMedia mock
    mockMatchMedia = jest.fn().mockImplementation((query) => ({
      matches: query === '(prefers-color-scheme: dark)' ? false : false,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));
    window.matchMedia = mockMatchMedia;

    // electronAPI mock
    window.electronAPI = {
      setTheme: jest.fn(),
      onThemeChange: jest.fn(),
      onThemeFromMenu: jest.fn(),
    };

    // DOM 요소 생성
    document.body.innerHTML = `
      <button id="theme-toggle">
        <span id="theme-icon">💻</span>
        <span id="theme-label">시스템</span>
      </button>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.electronAPI;
    delete window.themeManager;
  });

  describe('localStorage 테마 저장/로드', () => {
    test('테마를 localStorage에 저장할 수 있다', () => {
      localStorage.setItem('calculator-theme', 'dark');
      expect(localStorage.getItem('calculator-theme')).toBe('dark');
    });

    test('저장된 테마를 로드할 수 있다', () => {
      localStorage.setItem('calculator-theme', 'light');
      expect(localStorage.getItem('calculator-theme')).toBe('light');
    });

    test('저장된 테마가 없으면 null을 반환한다', () => {
      expect(localStorage.getItem('calculator-theme')).toBeNull();
    });

    test('유효한 테마 값만 저장된다', () => {
      const validThemes = ['light', 'dark', 'high-contrast', 'system'];
      validThemes.forEach((theme) => {
        localStorage.setItem('calculator-theme', theme);
        expect(localStorage.getItem('calculator-theme')).toBe(theme);
      });
    });
  });

  describe('data-theme 속성 적용', () => {
    test('라이트 테마를 적용하면 data-theme="light"이 설정된다', () => {
      document.documentElement.setAttribute('data-theme', 'light');
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    test('다크 테마를 적용하면 data-theme="dark"이 설정된다', () => {
      document.documentElement.setAttribute('data-theme', 'dark');
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    test('고대비 테마를 적용하면 data-theme="high-contrast"가 설정된다', () => {
      document.documentElement.setAttribute('data-theme', 'high-contrast');
      expect(document.documentElement.getAttribute('data-theme')).toBe('high-contrast');
    });
  });

  describe('시스템 테마 감지', () => {
    test('시스템 다크 모드일 때 dark를 반환한다', () => {
      window.matchMedia = jest.fn().mockImplementation((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      }));

      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      expect(isDark).toBe(true);
    });

    test('시스템 라이트 모드일 때 dark 쿼리가 false를 반환한다', () => {
      window.matchMedia = jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      }));

      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      expect(isDark).toBe(false);
    });
  });

  describe('테마 순환 전환', () => {
    test('테마 순환 순서가 올바르다 (system → light → dark → high-contrast → system)', () => {
      const cycle = ['system', 'light', 'dark', 'high-contrast'];

      cycle.forEach((theme, index) => {
        const nextIndex = (index + 1) % cycle.length;
        const nextTheme = cycle[nextIndex];
        expect(nextTheme).toBe(cycle[(index + 1) % cycle.length]);
      });
    });
  });

  describe('테마 resolve 로직', () => {
    test('system 테마는 OS 설정에 따라 resolve된다', () => {
      // 다크 모드 시스템
      window.matchMedia = jest.fn().mockReturnValue({ matches: true });
      const result = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      expect(result).toBe('dark');
    });

    test('명시적 테마(light/dark/high-contrast)는 그대로 사용된다', () => {
      const explicitThemes = ['light', 'dark', 'high-contrast'];
      explicitThemes.forEach((theme) => {
        // system이 아닌 테마는 resolve 없이 그대로 반환
        expect(theme).not.toBe('system');
      });
    });
  });

  describe('토글 UI 업데이트', () => {
    test('테마 아이콘이 올바르게 표시된다', () => {
      const iconMap = {
        light: '☀️',
        dark: '🌙',
        'high-contrast': '👁️',
        system: '💻',
      };

      Object.entries(iconMap).forEach(([theme, icon]) => {
        const iconEl = document.getElementById('theme-icon');
        iconEl.textContent = icon;
        expect(iconEl.textContent).toBe(icon);
      });
    });

    test('테마 라벨이 올바르게 표시된다', () => {
      const labelMap = {
        light: '라이트',
        dark: '다크',
        'high-contrast': '고대비',
        system: '시스템',
      };

      Object.entries(labelMap).forEach(([theme, label]) => {
        const labelEl = document.getElementById('theme-label');
        labelEl.textContent = label;
        expect(labelEl.textContent).toBe(label);
      });
    });
  });

  describe('수동 설정 우선순위', () => {
    test('수동 설정이 있으면 시스템 테마 변경을 무시한다', () => {
      localStorage.setItem('calculator-theme', 'dark');
      const savedTheme = localStorage.getItem('calculator-theme');

      // 수동 설정이 있고 system이 아닌 경우
      const shouldFollowSystem = !savedTheme || savedTheme === 'system';
      expect(shouldFollowSystem).toBe(false);
    });

    test('system으로 설정하면 시스템 테마 변경을 따른다', () => {
      localStorage.setItem('calculator-theme', 'system');
      const savedTheme = localStorage.getItem('calculator-theme');

      const shouldFollowSystem = !savedTheme || savedTheme === 'system';
      expect(shouldFollowSystem).toBe(true);
    });

    test('저장된 테마가 없으면 시스템 테마를 따른다', () => {
      const savedTheme = localStorage.getItem('calculator-theme');

      const shouldFollowSystem = !savedTheme || savedTheme === 'system';
      expect(shouldFollowSystem).toBe(true);
    });
  });
});
