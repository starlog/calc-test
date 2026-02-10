/**
 * 모드 전환 탭 컨트롤러 (TES-13)
 *
 * 기능:
 * - 기본 | 공학 | 프로그래머 | 변환 탭 바 관리
 * - 탭 클릭 시 해당 모드의 UI로 전환
 * - 부드러운 전환 애니메이션 (슬라이드 + 페이드)
 * - 현재 활성 모드 탭 하이라이트 (슬라이딩 인디케이터)
 * - 모드 전환 시 계산 상태(현재 입력값) 유지
 */

const App = (function () {
  // 사용 가능한 모드 목록 (순서 중요 - 탭 인덱스와 일치)
  const MODES = ['standard', 'scientific', 'programmer', 'converter'];

  // 현재 활성 모드
  let currentMode = 'standard';

  // 전환 중 플래그 (중복 전환 방지)
  let isTransitioning = false;

  // DOM 요소 캐시
  let tabButtons = [];
  let modePanels = {};
  let tabIndicator = null;
  let tabsContainer = null;

  /**
   * 초기화
   */
  function init() {
    tabsContainer = document.getElementById('mode-tabs');
    tabIndicator = document.getElementById('tab-indicator');

    if (!tabsContainer || !tabIndicator) {
      console.error('App: 모드 탭 DOM 요소를 찾을 수 없습니다.');
      return;
    }

    // 탭 버튼 수집
    tabButtons = Array.from(tabsContainer.querySelectorAll('.mode-tab'));

    // 모드 패널 수집
    MODES.forEach(function (mode) {
      modePanels[mode] = document.getElementById('mode-' + mode);
    });

    // 탭 클릭 이벤트 바인딩
    tabButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var mode = button.getAttribute('data-mode');
        if (mode && mode !== currentMode) {
          switchMode(mode);
        }
      });
    });

    // 키보드 탐색 지원 (좌우 화살표)
    tabsContainer.addEventListener('keydown', handleTabKeydown);

    // 초기 인디케이터 위치 설정
    updateIndicator(false);

    // 윈도우 리사이즈 시 인디케이터 재계산
    window.addEventListener('resize', function () {
      updateIndicator(false);
    });
  }

  /**
   * 모드 전환
   * @param {string} newMode - 전환할 모드 이름
   */
  function switchMode(newMode) {
    if (isTransitioning || newMode === currentMode) return;
    if (MODES.indexOf(newMode) === -1) return;

    isTransitioning = true;

    var oldMode = currentMode;
    var oldPanel = modePanels[oldMode];
    var newPanel = modePanels[newMode];

    if (!oldPanel || !newPanel) {
      isTransitioning = false;
      return;
    }

    // 전환 방향 결정 (좌→우 또는 우→좌)
    var oldIndex = MODES.indexOf(oldMode);
    var newIndex = MODES.indexOf(newMode);
    var slideLeft = newIndex > oldIndex;

    // 탭 버튼 상태 업데이트
    updateTabState(newMode);

    // 인디케이터 애니메이션
    currentMode = newMode;
    updateIndicator(true);

    // 패널 전환 애니메이션
    // 1단계: 이전 패널 퇴장
    oldPanel.classList.remove('active');
    oldPanel.classList.add(slideLeft ? 'slide-left' : '');
    oldPanel.style.opacity = '0';
    oldPanel.style.transform = slideLeft ? 'translateX(-20px)' : 'translateX(20px)';

    // 2단계: 새 패널 준비 (진입 방향 반대에서 시작)
    newPanel.hidden = false;
    newPanel.style.opacity = '0';
    newPanel.style.transform = slideLeft ? 'translateX(20px)' : 'translateX(-20px)';

    // 강제 리플로우로 초기 위치 확정
    newPanel.offsetHeight;

    // 3단계: 새 패널 진입 애니메이션
    requestAnimationFrame(function () {
      newPanel.classList.add('active');
      newPanel.style.opacity = '';
      newPanel.style.transform = '';

      // 전환 완료 후 정리
      var onTransitionEnd = function () {
        newPanel.removeEventListener('transitionend', onTransitionEnd);

        // 이전 패널 숨기기
        oldPanel.hidden = true;
        oldPanel.classList.remove('slide-left');
        oldPanel.style.opacity = '';
        oldPanel.style.transform = '';

        isTransitioning = false;
      };

      newPanel.addEventListener('transitionend', onTransitionEnd);

      // 전환 안전장치 (애니메이션이 실행되지 않을 경우 대비)
      setTimeout(function () {
        if (isTransitioning) {
          oldPanel.hidden = true;
          oldPanel.classList.remove('slide-left');
          oldPanel.style.opacity = '';
          oldPanel.style.transform = '';
          isTransitioning = false;
        }
      }, 400);
    });
  }

  /**
   * 탭 버튼 활성 상태 업데이트
   * @param {string} activeMode - 활성화할 모드
   */
  function updateTabState(activeMode) {
    tabButtons.forEach(function (button) {
      var mode = button.getAttribute('data-mode');
      if (mode === activeMode) {
        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');
        button.tabIndex = 0;
      } else {
        button.classList.remove('active');
        button.setAttribute('aria-selected', 'false');
        button.tabIndex = -1;
      }
    });
  }

  /**
   * 탭 인디케이터 위치 및 너비 업데이트
   * @param {boolean} animate - 애니메이션 적용 여부
   */
  function updateIndicator(animate) {
    if (!tabIndicator || !tabsContainer) return;

    var activeTab = tabsContainer.querySelector('.mode-tab.active');
    if (!activeTab) return;

    var containerRect = tabsContainer.getBoundingClientRect();
    var tabRect = activeTab.getBoundingClientRect();

    var left = tabRect.left - containerRect.left;
    var width = tabRect.width;

    if (!animate) {
      tabIndicator.style.transition = 'none';
    }

    tabIndicator.style.width = width + 'px';
    tabIndicator.style.transform = 'translateX(' + left + 'px)';

    if (!animate) {
      // 강제 리플로우 후 트랜지션 복원
      tabIndicator.offsetHeight;
      tabIndicator.style.transition = '';
    }
  }

  /**
   * 키보드 탐색 핸들러 (좌우 화살표)
   * @param {KeyboardEvent} e
   */
  function handleTabKeydown(e) {
    var currentIndex = MODES.indexOf(currentMode);
    var newIndex = -1;

    switch (e.key) {
      case 'ArrowLeft':
        newIndex = currentIndex > 0 ? currentIndex - 1 : MODES.length - 1;
        break;
      case 'ArrowRight':
        newIndex = currentIndex < MODES.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = MODES.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();

    var newMode = MODES[newIndex];
    switchMode(newMode);

    // 포커스 이동
    var newTab = tabsContainer.querySelector('[data-mode="' + newMode + '"]');
    if (newTab) {
      newTab.focus();
    }
  }

  /**
   * 현재 활성 모드 반환
   * @returns {string}
   */
  function getCurrentMode() {
    return currentMode;
  }

  /**
   * 프로그래밍적으로 모드 변경 (외부에서 호출)
   * @param {string} mode - 전환할 모드
   */
  function setMode(mode) {
    if (MODES.indexOf(mode) !== -1) {
      switchMode(mode);
    }
  }

  // 공개 API
  return {
    init: init,
    getCurrentMode: getCurrentMode,
    setMode: setMode,
    MODES: MODES,
  };
})();

// DOM 로드 후 자동 초기화
document.addEventListener('DOMContentLoaded', function () {
  App.init();
});

// Node.js 환경 (테스트용) 모듈 내보내기
if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
}
