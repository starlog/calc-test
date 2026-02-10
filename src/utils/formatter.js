/**
 * 숫자 포맷팅 유틸리티
 * - 천단위 콤마
 * - 15자리 제한
 * - 지수 표기법
 * - 불필요한 0 제거
 */

const MAX_DIGITS = 15;

/**
 * 숫자를 디스플레이용 문자열로 포맷팅
 * @param {string|number} value - 포맷팅할 값
 * @returns {string} 포맷팅된 문자열
 */
function formatDisplay(value) {
  if (typeof value === 'string' && isNaN(Number(value))) {
    return value; // 에러 메시지 등은 그대로 반환
  }

  const num = typeof value === 'string' ? Number(value) : value;

  if (!isFinite(num)) {
    if (num === Infinity) return 'Infinity';
    if (num === -Infinity) return '-Infinity';
    return 'NaN';
  }

  // 지수 표기법이 필요한 경우
  const absNum = Math.abs(num);
  if (absNum !== 0 && (absNum >= 1e15 || absNum < 1e-15)) {
    return num.toExponential(10).replace(/\.?0+e/, 'e');
  }

  // 일반 숫자 포맷팅
  const str = toPrecisionString(num, MAX_DIGITS);
  return addThousandsSeparator(str);
}

/**
 * 정밀도를 유지하면서 문자열로 변환
 * @param {number} num
 * @param {number} maxDigits
 * @returns {string}
 */
function toPrecisionString(num, maxDigits) {
  if (num === 0) return '0';

  const str = num.toPrecision(maxDigits);
  // 불필요한 후행 0 제거
  if (str.includes('.')) {
    return str.replace(/\.?0+$/, '');
  }
  return str;
}

/**
 * 천단위 콤마 추가
 * @param {string} numStr - 숫자 문자열
 * @returns {string} 콤마가 추가된 문자열
 */
function addThousandsSeparator(numStr) {
  const parts = numStr.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

/**
 * 디스플레이 문자열에서 콤마 제거
 * @param {string} str
 * @returns {string}
 */
function removeThousandsSeparator(str) {
  return str.replace(/,/g, '');
}

module.exports = {
  MAX_DIGITS,
  formatDisplay,
  toPrecisionString,
  addThousandsSeparator,
  removeThousandsSeparator,
};
