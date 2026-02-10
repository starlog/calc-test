/**
 * 테마 전환 컨트롤러
 * TES-15 태스크 12: 크로스 테마 시각적 검증
 *
 * 다크/라이트/고대비 3개 테마 전환을 관리한다.
 * themes.css의 [data-theme] 셀렉터와 연동하여 CSS 변수를 교체한다.
 */
(function () {
  'use strict';

  var themeSelector = document.querySelector('.theme-selector');
  if (!themeSelector) return;

  var themeBtns = themeSelector.querySelectorAll('.theme-btn');

  themeSelector.addEventListener('click', function (e) {
    var clicked = e.target.closest('.theme-btn');
    if (!clicked || clicked.classList.contains('active')) return;

    var theme = clicked.dataset.theme;
    document.documentElement.setAttribute('data-theme', theme);

    themeBtns.forEach(function (btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-checked', 'false');
    });

    clicked.classList.add('active');
    clicked.setAttribute('aria-checked', 'true');
  });
})();
