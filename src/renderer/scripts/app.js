/**
 * 앱 초기화
 * 모든 컴포넌트를 순서대로 초기화
 */

document.addEventListener('DOMContentLoaded', () => {
  // 디스플레이 초기화
  Display.init();

  // 기본 계산기 초기화 (숫자/소수점/연산자/기능 버튼 바인딩)
  Standard.init();
});
