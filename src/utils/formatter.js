/**
 * 숫자 포맷팅 유틸리티
 * - 천단위 콤마
 * - 지수 표기법
 * - 15자리 제한
 * - 소수점 이하 불필요한 0 제거
 */

const MAX_DIGITS = 15;
const MAX_DISPLAY_LENGTH = 20;

/**
 * 숫자를 디스플레이용 문자열로 포맷팅
 * @param {number|string} value - 포맷팅할 값
 * @returns {string} 포맷팅된 문자열
 */
function formatNumber(value) {
  if (value === null || value === undefined || value === '') {
    return '0';
  }

  const str = String(value);

  // 에러 메시지는 그대로 반환
  if (isErrorMessage(str)) {
    return str;
  }

  // Infinity 처리
  if (str === 'Infinity' || str === '-Infinity') {
    return '오버플로우';
  }

  // NaN 처리
  if (str === 'NaN') {
    return '수식 오류';
  }

  const num = typeof value === 'number' ? value : parseFloat(value);

  if (isNaN(num)) {
    return '수식 오류';
  }

  if (!isFinite(num)) {
    return '오버플로우';
  }

  // 지수 표기법이 필요한 경우 (매우 크거나 매우 작은 수)
  if (needsScientificNotation(num)) {
    return formatScientific(num);
  }

  // 일반 숫자 포맷팅
  return formatStandard(num);
}

/**
 * 지수 표기법이 필요한지 판단
 */
function needsScientificNotation(num) {
  if (num === 0) return false;
  const abs = Math.abs(num);
  // 정수부가 MAX_DIGITS자리를 초과하거나 매우 작은 소수
  return abs >= 1e15 || (abs < 1e-10 && abs > 0);
}

/**
 * 지수 표기법으로 포맷팅
 */
function formatScientific(num) {
  // 유효숫자 10자리로 지수 표기
  const formatted = num.toExponential(10);
  // 불필요한 0 제거
  return formatted.replace(/\.?0+e/, 'e');
}

/**
 * 일반 숫자 포맷팅 (천단위 콤마 포함)
 */
function formatStandard(num) {
  // 부동소수점 보정
  const corrected = correctFloatingPoint(num);
  const str = String(corrected);

  const parts = str.split('.');
  const intPart = parts[0];
  const decPart = parts[1];

  // 자릿수 제한 적용
  let formattedInt = intPart;
  let formattedDec = decPart;

  // 전체 유효 숫자가 MAX_DIGITS를 초과하면 반올림
  const totalDigits = countSignificantDigits(corrected);
  if (totalDigits > MAX_DIGITS) {
    const rounded = parseFloat(corrected.toPrecision(MAX_DIGITS));
    const roundedParts = String(rounded).split('.');
    formattedInt = roundedParts[0];
    formattedDec = roundedParts[1];
  }

  // 정수부 천단위 콤마
  formattedInt = addThousandsSeparator(formattedInt);

  if (formattedDec) {
    return `${formattedInt}.${formattedDec}`;
  }
  return formattedInt;
}

/**
 * 부동소수점 오차 보정
 * 예: 0.1 + 0.2 = 0.30000000000000004 → 0.3
 */
function correctFloatingPoint(num) {
  if (Number.isInteger(num)) return num;
  // 12자리 정밀도로 반올림하여 부동소수점 오차 제거
  const corrected = parseFloat(num.toPrecision(12));
  return corrected;
}

/**
 * 유효숫자 개수 카운트
 */
function countSignificantDigits(num) {
  if (num === 0) return 1;
  const str = Math.abs(num).toString().replace('.', '').replace(/^0+/, '');
  return str.length;
}

/**
 * 천단위 구분자 추가
 */
function addThousandsSeparator(intStr) {
  const isNegative = intStr.startsWith('-');
  const digits = isNegative ? intStr.slice(1) : intStr;
  const separated = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return isNegative ? `-${separated}` : separated;
}

/**
 * 포맷팅된 문자열에서 순수 숫자 추출 (콤마 제거)
 */
function unformatNumber(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/,/g, '');
}

/**
 * 에러 메시지인지 확인
 */
function isErrorMessage(str) {
  const errorMessages = [
    '0으로 나눌 수 없습니다',
    '오버플로우',
    '수식 오류',
    'Error',
  ];
  return errorMessages.some((msg) => str.includes(msg));
}

// 모듈 내보내기 (브라우저/Node.js 겸용)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    formatNumber,
    unformatNumber,
    isErrorMessage,
    addThousandsSeparator,
    correctFloatingPoint,
    MAX_DIGITS,
    MAX_DISPLAY_LENGTH,
  };
}
