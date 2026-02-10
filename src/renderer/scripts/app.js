/**
 * 계산기 모드 전환 컨트롤러
 * TES-15 태스크 10: 모드 전환 시 공학 모드 표시/숨김 연동
 *
 * 기본 모드 <-> 공학 모드 탭 전환을 관리하고,
 * 각 모드 패널의 표시/숨김 및 전환 애니메이션을 적용한다.
 */
(function () {
  'use strict';

  var ACTIVE_CLASS = 'active';
  var HIDING_CLASS = 'hiding';

  var tabs = document.querySelectorAll('.mode-tab');
  var panels = document.querySelectorAll('.mode-panel');

  if (!tabs.length || !panels.length) return;

  var currentMode = 'basic';
  var isTransitioning = false;

  /**
   * 모드 전환 실행
   * @param {string} targetMode - 전환할 모드 ('basic' | 'scientific')
   */
  function switchMode(targetMode) {
    if (targetMode === currentMode || isTransitioning) return;

    isTransitioning = true;

    var currentPanel = document.getElementById(currentMode + '-mode');
    var targetPanel = document.getElementById(targetMode + '-mode');

    if (!currentPanel || !targetPanel) {
      isTransitioning = false;
      return;
    }

    // 탭 활성 상태 업데이트
    tabs.forEach(function (tab) {
      var isTarget = tab.dataset.mode === targetMode;
      tab.classList.toggle(ACTIVE_CLASS, isTarget);
      tab.setAttribute('aria-selected', String(isTarget));
    });

    // 현재 패널에 숨김 애니메이션 적용
    currentPanel.classList.add(HIDING_CLASS);

    function onHideEnd(e) {
      // animationend가 자식 요소에서 버블링 될 수 있으므로 target 확인
      if (e.target !== currentPanel) return;

      currentPanel.removeEventListener('animationend', onHideEnd);
      currentPanel.classList.remove(ACTIVE_CLASS, HIDING_CLASS);

      // 대상 패널 활성화 (fade-in 애니메이션은 CSS에서 .active 클래스로 트리거)
      targetPanel.classList.add(ACTIVE_CLASS);

      currentMode = targetMode;
      isTransitioning = false;

      // 모드 전환 커스텀 이벤트 발행
      document.dispatchEvent(new CustomEvent('modeChange', {
        detail: { mode: targetMode }
      }));
    }

    // 모션 감소 설정 시 애니메이션 없이 즉시 전환
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      currentPanel.classList.remove(ACTIVE_CLASS, HIDING_CLASS);
      targetPanel.classList.add(ACTIVE_CLASS);
      currentMode = targetMode;
      isTransitioning = false;

      document.dispatchEvent(new CustomEvent('modeChange', {
        detail: { mode: targetMode }
      }));
    } else {
      currentPanel.addEventListener('animationend', onHideEnd);

      // animationend가 발생하지 않는 경우를 위한 폴백 타이머
      setTimeout(function () {
        if (isTransitioning) {
          currentPanel.removeEventListener('animationend', onHideEnd);
          currentPanel.classList.remove(ACTIVE_CLASS, HIDING_CLASS);
          targetPanel.classList.add(ACTIVE_CLASS);
          currentMode = targetMode;
          isTransitioning = false;
        }
      }, 300);
    }
  }

  // 탭 클릭 이벤트
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      switchMode(tab.dataset.mode);
    });
  });

  // 키보드 탐색 (좌/우 화살표)
  document.querySelector('.mode-tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    var tabArray = Array.prototype.slice.call(tabs);
    var currentIndex = tabArray.findIndex(function (t) {
      return t.classList.contains(ACTIVE_CLASS);
    });

    var nextIndex;
    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabArray.length;
    } else {
      nextIndex = (currentIndex - 1 + tabArray.length) % tabArray.length;
    }

    tabArray[nextIndex].focus();
    switchMode(tabArray[nextIndex].dataset.mode);
  });
})();
