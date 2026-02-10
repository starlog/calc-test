/**
 * 핵심 계산 엔진
 * math.js 기반 수식 평가 (eval() 사용 금지)
 * 부동소수점 보정 포함
 */

// 렌더러 프로세스에서는 require 대신 전역으로 math.js 로드
// math.js는 index.html에서 script 태그로 로드됨
// Node.js 환경(테스트)에서는 require 사용
const math = typeof window !== 'undefined' && window.math
  ? window.math
  : require('mathjs');

const Calculator = {
  /** 현재 입력 중인 숫자 */
  currentInput: '0',
  /** 전체 수식 */
  expression: '',
  /** 마지막 연산자 */
  lastOperator: null,
  /** 이전 피연산자 */
  previousOperand: null,
  /** 계산 결과 (방금 = 눌렀는지) */
  justCalculated: false,
  /** 에러 상태 */
  hasError: false,

  /**
   * 상태 초기화 (AC)
   */
  clear() {
    this.currentInput = '0';
    this.expression = '';
    this.lastOperator = null;
    this.previousOperand = null;
    this.justCalculated = false;
    this.hasError = false;
  },

  /**
   * 현재 입력만 초기화 (C)
   */
  clearEntry() {
    this.currentInput = '0';
    this.hasError = false;
  },

  /**
   * 수식 평가 (eval() 대신 math.js 사용)
   * @param {string} expr - 평가할 수식
   * @returns {number|string} 계산 결과 또는 에러 메시지
   */
  evaluate(expr) {
    try {
      // 표시용 연산자를 math.js 호환 연산자로 변환
      const sanitized = expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/');

      const result = math.evaluate(sanitized);

      if (!isFinite(result)) {
        if (result === Infinity || result === -Infinity) {
          return '오버플로우';
        }
        return '정의되지 않음';
      }

      // 부동소수점 보정
      return this.correctFloatingPoint(result);
    } catch (e) {
      return '수식 오류';
    }
  },

  /**
   * 부동소수점 오차 보정
   * @param {number} num
   * @returns {number}
   */
  correctFloatingPoint(num) {
    // 소수점 이하 자릿수가 15자리 이내인 경우 보정
    const rounded = parseFloat(num.toPrecision(12));
    return rounded;
  },

  /**
   * 현재 입력값을 숫자로 반환
   * @returns {number}
   */
  getCurrentValue() {
    return parseFloat(this.currentInput);
  },
};

// 모듈 내보내기 (Node.js 환경 호환)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Calculator;
}
