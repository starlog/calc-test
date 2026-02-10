/**
 * 디스플레이 컴포넌트
 * - 수식 실시간 표시
 * - 결과 포맷팅 (formatter.js 연동)
 * - 에러 메시지 표시
 * - 텍스트 크기 자동 조절
 */

const Display = {
  /** DOM 엘리먼트 참조 */
  expressionEl: null,
  resultEl: null,

  /**
   * 디스플레이 초기화
   */
  init() {
    this.expressionEl = document.getElementById('expression');
    this.resultEl = document.getElementById('result');
  },

  /**
   * 수식 표시줄 업데이트
   * @param {string} text - 표시할 수식
   */
  updateExpression(text) {
    if (this.expressionEl) {
      this.expressionEl.textContent = text || '';
    }
  },

  /**
   * 결과 표시줄 업데이트
   * @param {string} text - 표시할 결과
   */
  updateResult(text) {
    if (this.resultEl) {
      this.resultEl.textContent = text;
      this.autoFitText();
    }
  },

  /**
   * 에러 메시지 표시
   * @param {string} message - 에러 메시지
   */
  showError(message) {
    if (this.resultEl) {
      this.resultEl.textContent = message;
      this.resultEl.classList.add('error');
    }
  },

  /**
   * 에러 상태 해제
   */
  clearError() {
    if (this.resultEl) {
      this.resultEl.classList.remove('error');
    }
  },

  /**
   * 텍스트 크기 자동 조절
   * 긴 숫자가 디스플레이를 넘지 않도록 폰트 크기 조정
   */
  autoFitText() {
    if (!this.resultEl) return;

    const text = this.resultEl.textContent;
    const len = text.length;

    // 길이에 따라 폰트 크기 조절
    if (len <= 10) {
      this.resultEl.style.fontSize = '2.5rem';
    } else if (len <= 15) {
      this.resultEl.style.fontSize = '2rem';
    } else if (len <= 20) {
      this.resultEl.style.fontSize = '1.5rem';
    } else {
      this.resultEl.style.fontSize = '1.2rem';
    }
  },

  /**
   * 디스플레이 전체 초기화
   */
  clear() {
    this.updateExpression('');
    this.updateResult('0');
    this.clearError();
  },
};
