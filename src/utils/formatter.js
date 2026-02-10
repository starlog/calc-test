'use strict';

// 최대 표시 자릿수
const MAX_DISPLAY_DIGITS = 15;

// 지수 표기법 전환 임계값
const EXPONENT_UPPER_THRESHOLD = 1e15;
const EXPONENT_LOWER_THRESHOLD = 1e-15;

/**
 * 숫자를 표시용 문자열로 포맷한다.
 * - 천 단위 콤마 구분
 * - 15자리 초과 시 지수 표기법 전환
 * - 소수점 이하 불필요한 0 제거
 *
 * @param {number|string} value - 포맷할 숫자
 * @returns {string} 포맷된 문자열
 */
function formatNumber(value) {
  if (value === null || value === undefined || value === '') {
    return '0';
  }

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (typeof num !== 'number' || isNaN(num)) {
    return '0';
  }

  if (!isFinite(num)) {
    return num > 0 ? '∞' : '-∞';
  }

  if (num === 0) {
    return '0';
  }

  // 지수 표기법이 필요한 경우
  if (needsExponentialNotation(num)) {
    return formatExponential(num);
  }

  // 일반 포맷팅
  return formatStandard(num);
}

/**
 * 지수 표기법이 필요한지 확인한다.
 *
 * @param {number} num - 확인할 숫자
 * @returns {boolean} 지수 표기법 필요 여부
 */
function needsExponentialNotation(num) {
  const abs = Math.abs(num);
  if (abs >= EXPONENT_UPPER_THRESHOLD) {
    return true;
  }
  if (abs > 0 && abs < EXPONENT_LOWER_THRESHOLD) {
    return true;
  }
  // 정수부+소수부 합계가 15자리를 초과하는 경우
  const str = removeTrailingZeros(num.toPrecision(MAX_DISPLAY_DIGITS));
  const digits = str.replace(/[-.,]/g, '');
  if (digits.length > MAX_DISPLAY_DIGITS) {
    return true;
  }
  return false;
}

/**
 * 지수 표기법으로 포맷한다.
 *
 * @param {number} num - 포맷할 숫자
 * @returns {string} 지수 표기법 문자열
 */
function formatExponential(num) {
  // toPrecision으로 유효숫자 제한 후 지수 표기법 적용
  const expStr = num.toExponential(MAX_DISPLAY_DIGITS - 1);
  // 불필요한 0 제거
  return cleanExponential(expStr);
}

/**
 * 지수 표기법 문자열에서 불필요한 0을 제거한다.
 *
 * @param {string} expStr - 지수 표기법 문자열 (예: "1.23000e+5")
 * @returns {string} 정리된 문자열 (예: "1.23e+5")
 */
function cleanExponential(expStr) {
  const [mantissa, exponent] = expStr.split('e');
  const cleanMantissa = removeTrailingZeros(mantissa);
  return `${cleanMantissa}e${exponent}`;
}

/**
 * 일반 숫자를 천 단위 콤마 포함하여 포맷한다.
 *
 * @param {number} num - 포맷할 숫자
 * @returns {string} 콤마 포함 포맷 문자열
 */
function formatStandard(num) {
  // 유효숫자를 MAX_DISPLAY_DIGITS로 제한하고 불필요한 0 제거
  let str = removeTrailingZeros(num.toPrecision(MAX_DISPLAY_DIGITS));

  // 정수부와 소수부 분리
  const isNegative = str.startsWith('-');
  if (isNegative) {
    str = str.slice(1);
  }

  const parts = str.split('.');
  const intPart = parts[0];
  const decPart = parts[1];

  // 천 단위 콤마 추가
  const formattedInt = addThousandSeparators(intPart);

  let result = decPart ? `${formattedInt}.${decPart}` : formattedInt;
  if (isNegative) {
    result = `-${result}`;
  }
  return result;
}

/**
 * 정수 문자열에 천 단위 콤마를 추가한다.
 *
 * @param {string} intStr - 정수 문자열
 * @returns {string} 콤마가 추가된 문자열
 */
function addThousandSeparators(intStr) {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 소수점 이하 불필요한 0을 제거한다.
 *
 * @param {string} numStr - 숫자 문자열
 * @returns {string} 정리된 문자열
 */
function removeTrailingZeros(numStr) {
  if (!numStr.includes('.')) {
    return numStr;
  }
  // 소수점 뒤 불필요한 0 제거
  let result = numStr.replace(/0+$/, '');
  // 소수점만 남은 경우 제거
  if (result.endsWith('.')) {
    result = result.slice(0, -1);
  }
  return result;
}

module.exports = {
  formatNumber,
  formatExponential,
  formatStandard,
  addThousandSeparators,
  removeTrailingZeros,
  needsExponentialNotation,
  MAX_DISPLAY_DIGITS
};
