/**
 * 기본 계산기 - 숫자 입력 및 소수점 처리 (TES-6)
 *
 * 기능:
 * - 숫자 버튼(0-9) 클릭 이벤트 바인딩 및 입력 처리
 * - 소수점(.) 입력 처리 (중복 소수점 방지)
 * - 선행 0 처리 (00 → 0, 01 → 1 등)
 * - 디스플레이 컴포넌트와 연동하여 입력값 실시간 표시
 * - 최대 입력 자릿수 제한 (15자리)
 */

const MAX_INPUT_DIGITS = 15;

const Standard = {
  /**
   * 초기화 - 버튼 이벤트 바인딩
   */
  init() {
    this.bindNumberButtons();
    this.bindDecimalButton();
    this.bindOperatorButtons();
    this.bindFunctionButtons();
  },

  /**
   * 숫자 버튼(0-9) 이벤트 바인딩
   */
  bindNumberButtons() {
    const buttons = document.querySelectorAll('[data-type="number"]');
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        this.inputNumber(button.dataset.value);
      });
    });
  },

  /**
   * 소수점 버튼 이벤트 바인딩
   */
  bindDecimalButton() {
    const button = document.querySelector('[data-type="decimal"]');
    if (button) {
      button.addEventListener('click', () => {
        this.inputDecimal();
      });
    }
  },

  /**
   * 연산자 버튼 이벤트 바인딩 (추후 TES-7에서 완성)
   */
  bindOperatorButtons() {
    const buttons = document.querySelectorAll('[data-type="operator"]');
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        this.inputOperator(button.dataset.value);
      });
    });
  },

  /**
   * 기능 버튼 이벤트 바인딩 (AC, C, ⌫, =, +/-, %)
   */
  bindFunctionButtons() {
    // AC 버튼
    const acButton = document.querySelector('[data-action="all-clear"]');
    if (acButton) {
      acButton.addEventListener('click', () => this.allClear());
    }

    // C 버튼
    const cButton = document.querySelector('[data-action="clear"]');
    if (cButton) {
      cButton.addEventListener('click', () => this.clearEntry());
    }

    // ⌫ 버튼
    const backButton = document.querySelector('[data-action="backspace"]');
    if (backButton) {
      backButton.addEventListener('click', () => this.backspace());
    }

    // = 버튼
    const equalsButton = document.querySelector('[data-action="equals"]');
    if (equalsButton) {
      equalsButton.addEventListener('click', () => this.calculate());
    }

    // +/- 버튼
    const negateButton = document.querySelector('[data-action="negate"]');
    if (negateButton) {
      negateButton.addEventListener('click', () => this.negate());
    }

    // % 버튼
    const percentButton = document.querySelector('[data-action="percent"]');
    if (percentButton) {
      percentButton.addEventListener('click', () => this.percent());
    }
  },

  /**
   * 숫자 입력 처리
   * - 선행 0 처리: '0' 상태에서 숫자 입력 시 대체
   * - 최대 15자리 제한
   * - 계산 직후 새 입력 시작
   * @param {string} digit - 입력된 숫자 ('0'-'9')
   */
  inputNumber(digit) {
    // 에러 상태에서 숫자 입력 시 자동 초기화
    if (Calculator.hasError) {
      Calculator.clear();
      Display.clear();
      Display.clearError();
    }

    // 계산 직후 새 입력 시작
    if (Calculator.justCalculated) {
      Calculator.currentInput = '0';
      Calculator.expression = '';
      Calculator.justCalculated = false;
    }

    const current = Calculator.currentInput;

    // 자릿수 제한 체크 (소수점 제외)
    const digitCount = current.replace(/[^0-9]/g, '').length;
    if (digitCount >= MAX_INPUT_DIGITS) {
      return; // 15자리 초과 시 무시
    }

    // 선행 0 처리
    if (current === '0') {
      // '0' 상태에서 '0' 입력 → '0' 유지 (00 → 0)
      if (digit === '0') {
        return;
      }
      // '0' 상태에서 다른 숫자 입력 → 대체 (01 → 1)
      Calculator.currentInput = digit;
    } else {
      // 일반적인 숫자 추가
      Calculator.currentInput = current + digit;
    }

    this.updateDisplay();
  },

  /**
   * 소수점 입력 처리
   * - 중복 소수점 방지
   * - 빈 상태에서 소수점 입력 시 '0.' 추가
   */
  inputDecimal() {
    // 에러 상태에서 입력 시 자동 초기화
    if (Calculator.hasError) {
      Calculator.clear();
      Display.clear();
      Display.clearError();
    }

    // 계산 직후 소수점 입력 시 '0.'으로 새 입력 시작
    if (Calculator.justCalculated) {
      Calculator.currentInput = '0';
      Calculator.expression = '';
      Calculator.justCalculated = false;
    }

    const current = Calculator.currentInput;

    // 중복 소수점 방지
    if (current.includes('.')) {
      return;
    }

    Calculator.currentInput = current + '.';
    this.updateDisplay();
  },

  /**
   * 연산자 입력 처리 (기본 뼈대 - TES-7에서 완성)
   * @param {string} operator - 연산자 (+, -, ×, ÷)
   */
  inputOperator(operator) {
    if (Calculator.hasError) return;

    const currentValue = Calculator.currentInput;

    if (Calculator.justCalculated) {
      // 결과값으로 새 수식 시작
      Calculator.expression = currentValue + ' ' + operator + ' ';
      Calculator.justCalculated = false;
    } else if (Calculator.lastOperator && Calculator.currentInput === '0') {
      // 연산자 교체: 마지막 연산자를 새 연산자로 교체
      Calculator.expression = Calculator.expression.trim().slice(0, -1) + operator + ' ';
    } else {
      // 수식에 현재 값과 연산자 추가
      Calculator.expression += currentValue + ' ' + operator + ' ';
    }

    Calculator.lastOperator = operator;
    Calculator.previousOperand = currentValue;
    Calculator.currentInput = '0';

    Display.updateExpression(Calculator.expression);
    Display.updateResult(Calculator.currentInput);
  },

  /**
   * 등호(=) 계산 실행 (기본 뼈대 - TES-7에서 완성)
   */
  calculate() {
    if (Calculator.hasError) return;
    if (!Calculator.expression && !Calculator.lastOperator) return;

    const fullExpression = Calculator.expression + Calculator.currentInput;
    const result = Calculator.evaluate(fullExpression);

    if (typeof result === 'string') {
      // 에러 발생
      Display.showError(result);
      Calculator.hasError = true;
      return;
    }

    const resultStr = String(result);
    Display.updateExpression(fullExpression + ' =');
    Display.updateResult(resultStr);

    Calculator.currentInput = resultStr;
    Calculator.expression = '';
    Calculator.lastOperator = null;
    Calculator.previousOperand = null;
    Calculator.justCalculated = true;
  },

  /**
   * AC: 전체 초기화
   */
  allClear() {
    Calculator.clear();
    Display.clear();
    Display.clearError();
  },

  /**
   * C: 현재 숫자만 삭제
   */
  clearEntry() {
    Calculator.clearEntry();
    Display.updateResult('0');
    Display.clearError();
  },

  /**
   * ⌫: 마지막 문자 삭제
   */
  backspace() {
    if (Calculator.hasError) return;
    if (Calculator.justCalculated) return;

    const current = Calculator.currentInput;
    if (current.length <= 1 || (current.length === 2 && current.startsWith('-'))) {
      Calculator.currentInput = '0';
    } else {
      Calculator.currentInput = current.slice(0, -1);
    }

    this.updateDisplay();
  },

  /**
   * +/-: 부호 전환 (기본 뼈대 - TES-9에서 완성)
   */
  negate() {
    if (Calculator.hasError) return;

    const current = Calculator.currentInput;
    if (current === '0') return;

    if (current.startsWith('-')) {
      Calculator.currentInput = current.slice(1);
    } else {
      Calculator.currentInput = '-' + current;
    }

    this.updateDisplay();
  },

  /**
   * %: 퍼센트 (기본 뼈대 - TES-9에서 완성)
   */
  percent() {
    if (Calculator.hasError) return;

    const current = parseFloat(Calculator.currentInput);
    if (isNaN(current)) return;

    if (Calculator.previousOperand && Calculator.lastOperator) {
      // 연산 중 퍼센트: 200 + 10% = 200 + (200 * 0.1) = 220
      const base = parseFloat(Calculator.previousOperand);
      Calculator.currentInput = String(base * current / 100);
    } else {
      // 단독 퍼센트: 값 / 100
      Calculator.currentInput = String(current / 100);
    }

    this.updateDisplay();
  },

  /**
   * 디스플레이 업데이트
   */
  updateDisplay() {
    Display.updateResult(Calculator.currentInput);
  },
};
