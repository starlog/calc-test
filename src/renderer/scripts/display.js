/**
 * 디스플레이 컴포넌트 (TES-5)
 *
 * 기능:
 * - 수식 표시줄 업데이트 (입력 중인 수식 실시간 표시)
 * - 결과 표시줄 업데이트 (계산 결과 표시)
 * - 숫자 포맷팅 적용 (formatter.js 연동)
 * - 에러 메시지 표시 기능
 * - 긴 숫자/수식 시 텍스트 크기 자동 조절
 * - 결과 계산 후 수식줄에 이전 수식 유지, 결과줄에 결과 표시
 */

const Display = (function () {
  // DOM 요소 참조
  let expressionEl = null;
  let resultEl = null;
  let errorDisplayEl = null;
  let errorTextEl = null;
  let resultDisplayEl = null;

  // 결과 텍스트 크기 임계값 (글자 수 기준)
  const RESULT_SIZE_THRESHOLDS = {
    large: 8,   // 8자까지 48px
    medium: 12,  // 12자까지 36px
    small: 16,   // 16자까지 28px
    xsmall: 999, // 그 이상 22px
  };

  // 수식 텍스트 크기 임계값
  const EXPRESSION_SIZE_THRESHOLDS = {
    large: 20,   // 20자까지 18px
    medium: 30,  // 30자까지 15px
    small: 999,  // 그 이상 13px
  };

  // 에러 자동 초기화 타이머
  let errorTimeoutId = null;
  const ERROR_DISPLAY_DURATION = 3000; // 3초

  /**
   * 디스플레이 초기화
   */
  function init() {
    expressionEl = document.getElementById('expression-text');
    resultEl = document.getElementById('result-text');
    errorDisplayEl = document.getElementById('error-display');
    errorTextEl = document.getElementById('error-text');
    resultDisplayEl = document.getElementById('result-display');

    if (!expressionEl || !resultEl) {
      console.error('Display: 필수 DOM 요소를 찾을 수 없습니다.');
      return;
    }

    clear();
  }

  /**
   * 수식 표시줄 업데이트
   * @param {string} expression - 표시할 수식 문자열
   * @param {boolean} completed - 계산 완료 상태 여부
   */
  function updateExpression(expression, completed) {
    if (!expressionEl) return;

    const displayText = expression || '';
    expressionEl.textContent = displayText;

    // 완료 상태 스타일 적용
    if (completed) {
      expressionEl.classList.add('completed');
    } else {
      expressionEl.classList.remove('completed');
    }

    // 텍스트 크기 자동 조절
    adjustExpressionSize(displayText);
  }

  /**
   * 결과 표시줄 업데이트
   * @param {string|number} value - 표시할 값
   * @param {boolean} useFormatting - 포맷팅 적용 여부 (기본: true)
   */
  function updateResult(value, useFormatting) {
    if (!resultEl) return;

    // 에러 상태 해제
    hideError();
    resultEl.classList.remove('error');

    let displayText;
    if (useFormatting === false) {
      displayText = String(value);
    } else {
      // formatter.js의 formatNumber 사용
      displayText =
        typeof formatNumber === 'function'
          ? formatNumber(value)
          : String(value);
    }

    resultEl.textContent = displayText;

    // 텍스트 크기 자동 조절
    adjustResultSize(displayText);
  }

  /**
   * 에러 메시지 표시
   * @param {string} message - 에러 메시지
   */
  function showError(message) {
    if (!resultEl) return;

    // 이전 타이머 취소
    if (errorTimeoutId) {
      clearTimeout(errorTimeoutId);
      errorTimeoutId = null;
    }

    // 결과줄에 에러 메시지 표시
    resultEl.textContent = message;
    resultEl.classList.add('error');

    // 에러 표시 영역도 업데이트 (접근성을 위한 aria-live)
    if (errorDisplayEl && errorTextEl) {
      errorTextEl.textContent = message;
      errorDisplayEl.hidden = false;

      // 시각적으로는 에러 디스플레이를 숨기고
      // 결과줄에만 표시 (aria-live로 스크린리더에 전달)
      errorDisplayEl.style.position = 'absolute';
      errorDisplayEl.style.clip = 'rect(0, 0, 0, 0)';
      errorDisplayEl.style.width = '1px';
      errorDisplayEl.style.height = '1px';
      errorDisplayEl.style.overflow = 'hidden';
    }

    // 텍스트 크기 조절
    adjustResultSize(message);
  }

  /**
   * 에러 표시 숨기기
   */
  function hideError() {
    if (errorTimeoutId) {
      clearTimeout(errorTimeoutId);
      errorTimeoutId = null;
    }

    if (errorDisplayEl) {
      errorDisplayEl.hidden = true;
      // 접근성 스타일 초기화
      errorDisplayEl.style.position = '';
      errorDisplayEl.style.clip = '';
      errorDisplayEl.style.width = '';
      errorDisplayEl.style.height = '';
      errorDisplayEl.style.overflow = '';
    }

    if (errorTextEl) {
      errorTextEl.textContent = '';
    }
  }

  /**
   * 디스플레이 전체 초기화
   */
  function clear() {
    updateExpression('');
    updateResult('0', false);
    hideError();
  }

  /**
   * 결과 계산 완료 시 디스플레이 업데이트
   * - 수식줄: 이전 수식 + '=' 표시 (완료 스타일)
   * - 결과줄: 포맷팅된 결과 표시
   * @param {string} expression - 계산 수식
   * @param {number|string} result - 계산 결과
   */
  function showResult(expression, result) {
    updateExpression(expression + ' =', true);
    updateResult(result, true);
  }

  /**
   * 결과 텍스트 크기 자동 조절
   * @param {string} text - 표시되는 텍스트
   */
  function adjustResultSize(text) {
    if (!resultEl) return;

    const len = text.length;

    // 기존 크기 클래스 모두 제거
    resultEl.classList.remove(
      'size-large',
      'size-medium',
      'size-small',
      'size-xsmall'
    );

    if (len <= RESULT_SIZE_THRESHOLDS.large) {
      resultEl.classList.add('size-large');
    } else if (len <= RESULT_SIZE_THRESHOLDS.medium) {
      resultEl.classList.add('size-medium');
    } else if (len <= RESULT_SIZE_THRESHOLDS.small) {
      resultEl.classList.add('size-small');
    } else {
      resultEl.classList.add('size-xsmall');
    }
  }

  /**
   * 수식 텍스트 크기 자동 조절
   * @param {string} text - 표시되는 텍스트
   */
  function adjustExpressionSize(text) {
    if (!expressionEl) return;

    const len = text.length;

    expressionEl.classList.remove('size-large', 'size-medium', 'size-small');

    if (len <= EXPRESSION_SIZE_THRESHOLDS.large) {
      expressionEl.classList.add('size-large');
    } else if (len <= EXPRESSION_SIZE_THRESHOLDS.medium) {
      expressionEl.classList.add('size-medium');
    } else {
      expressionEl.classList.add('size-small');
    }
  }

  /**
   * 현재 결과 텍스트 가져오기
   * @returns {string}
   */
  function getResultText() {
    return resultEl ? resultEl.textContent : '0';
  }

  /**
   * 현재 수식 텍스트 가져오기
   * @returns {string}
   */
  function getExpressionText() {
    return expressionEl ? expressionEl.textContent : '';
  }

  /**
   * 에러 상태인지 확인
   * @returns {boolean}
   */
  function isError() {
    return resultEl ? resultEl.classList.contains('error') : false;
  }

  // 공개 API
  return {
    init: init,
    updateExpression: updateExpression,
    updateResult: updateResult,
    showError: showError,
    hideError: hideError,
    clear: clear,
    showResult: showResult,
    getResultText: getResultText,
    getExpressionText: getExpressionText,
    isError: isError,
  };
})();

// DOM 로드 후 자동 초기화
document.addEventListener('DOMContentLoaded', function () {
  Display.init();
});

// Node.js 환경 (테스트용) 모듈 내보내기
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Display;
}
