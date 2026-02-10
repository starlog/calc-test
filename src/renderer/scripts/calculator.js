'use strict';

const { create, all } = require('mathjs');

// math.js 인스턴스 생성 (기본 정밀도 설정)
const math = create(all, {
  number: 'number',
  precision: 14
});

// 부동소수점 오차 보정을 위한 정밀도 상수
const PRECISION = 14;

/**
 * 수식 문자열을 평가하여 결과를 반환한다.
 * eval()/new Function() 사용 금지 — math.js의 evaluate()를 사용한다.
 *
 * @param {string} expression - 수식 문자열 (예: "1 + 2", "3 * (4 + 5)")
 * @returns {number} 계산 결과
 * @throws {Error} 잘못된 수식이나 계산 오류 시
 */
function evaluate(expression) {
  if (typeof expression !== 'string' || expression.trim() === '') {
    throw new Error('수식 오류');
  }

  try {
    const result = math.evaluate(expression);

    // 결과가 숫자가 아닌 경우 처리
    if (typeof result !== 'number' && typeof result !== 'object') {
      throw new Error('수식 오류');
    }

    // math.js 결과가 number 타입인 경우
    if (typeof result === 'number') {
      if (!isFinite(result)) {
        if (isNaN(result)) {
          throw new Error('정의되지 않음');
        }
        // Infinity/-Infinity는 0 나누기에 의해 발생
        if (hasDivisionByZero(expression)) {
          throw new Error('0으로 나눌 수 없습니다');
        }
        throw new Error('오버플로우');
      }
      return correctFloatingPoint(result);
    }

    // BigNumber 등 객체 타입인 경우 number로 변환
    const numResult = Number(result);
    if (!isFinite(numResult)) {
      if (isNaN(numResult)) {
        throw new Error('정의되지 않음');
      }
      if (hasDivisionByZero(expression)) {
        throw new Error('0으로 나눌 수 없습니다');
      }
      throw new Error('오버플로우');
    }
    return correctFloatingPoint(numResult);
  } catch (error) {
    // math.js 에러를 사용자 친화적 메시지로 변환
    if (error.message === '수식 오류' ||
        error.message === '정의되지 않음' ||
        error.message === '오버플로우' ||
        error.message === '0으로 나눌 수 없습니다') {
      throw error;
    }

    // 0 나누기 감지
    if (error.message && error.message.includes('Division by zero')) {
      throw new Error('0으로 나눌 수 없습니다');
    }

    throw new Error('수식 오류');
  }
}

/**
 * 수식에 0 나누기가 포함되어 있는지 간단히 감지한다.
 *
 * @param {string} expression - 수식 문자열
 * @returns {boolean} 0 나누기 포함 여부
 */
function hasDivisionByZero(expression) {
  // "/0"이 뒤에 숫자 없이 나오는 패턴 탐지 (예: /0, / 0)
  return /\/\s*0(?!\d|\.)/.test(expression);
}

/**
 * 부동소수점 오차를 보정한다.
 * 예: 0.30000000000000004 → 0.3
 *
 * @param {number} value - 보정할 숫자
 * @returns {number} 보정된 숫자
 */
function correctFloatingPoint(value) {
  if (!isFinite(value) || value === 0) {
    return value;
  }
  // parseFloat + toPrecision 조합으로 부동소수점 오차 제거
  return parseFloat(value.toPrecision(PRECISION));
}

/**
 * 수식 문자열을 전처리한다.
 * 사용자 입력의 곱셈(×)/나눗셈(÷) 기호를 math.js가 인식하는 기호로 변환한다.
 *
 * @param {string} expression - 원본 수식 문자열
 * @returns {string} 전처리된 수식 문자열
 */
function preprocessExpression(expression) {
  return expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');
}

/**
 * 사용자 입력 수식을 전처리 후 평가한다.
 * UI에서 사용하는 메인 인터페이스 함수.
 *
 * @param {string} expression - 사용자 입력 수식
 * @returns {number} 계산 결과
 * @throws {Error} 잘못된 수식이나 계산 오류 시
 */
function calculate(expression) {
  const processed = preprocessExpression(expression);
  return evaluate(processed);
}

module.exports = {
  evaluate,
  calculate,
  correctFloatingPoint,
  preprocessExpression
};
