/**
 * Deg/Rad 토글 전환 컨트롤러
 * SCI-017: 도/라디안 모드 전환 토글
 */
(function () {
  'use strict';

  var toggle = document.getElementById('deg-rad-toggle');
  if (!toggle) return;

  var options = toggle.querySelectorAll('.toggle-option');

  toggle.addEventListener('click', function (e) {
    var clicked = e.target.closest('.toggle-option');
    if (!clicked || clicked.classList.contains('active')) return;

    options.forEach(function (opt) {
      opt.classList.remove('active');
      opt.setAttribute('aria-checked', 'false');
    });

    clicked.classList.add('active');
    clicked.setAttribute('aria-checked', 'true');

    // 슬라이딩 인디케이터 위치 전환
    if (clicked.dataset.action === 'rad') {
      toggle.classList.add('rad-active');
    } else {
      toggle.classList.remove('rad-active');
    }

    // 커스텀 이벤트 발행 (향후 scientific.js에서 사용)
    toggle.dispatchEvent(new CustomEvent('angleUnitChange', {
      detail: { unit: clicked.dataset.action },
      bubbles: true
    }));
  });

  // 키보드 좌/우 화살표로 전환 지원
  toggle.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    var target;
    if (e.key === 'ArrowLeft') {
      target = toggle.querySelector('[data-action="deg"]');
    } else {
      target = toggle.querySelector('[data-action="rad"]');
    }

    if (target && !target.classList.contains('active')) {
      target.click();
      target.focus();
    }
  });
})();
