// --- Elements
const display = document.getElementById('display');
const keys = document.getElementById('keys');

// --- Calculator state
let first = null;             // first operand
let operator = null;          // '+', '-', '*', '/'
let waitingForSecond = false; // if true, next digit starts a new entry

// Helpers
const getDisplayNumber = () => parseFloat(display.textContent.replace(/\s/g, ''));
const setDisplay = (val) => { display.textContent = String(val); };

function inputDigit(d) {
    // Start fresh if waiting for the second operand or if display is 0
    if (waitingForSecond || display.textContent === '0') {
        setDisplay(d);
        waitingForSecond = false;
    } else {
        setDisplay(display.textContent + d);
    }
}

function setOperator(op) {
    const current = getDisplayNumber();

    if (operator && waitingForSecond) {
        // user changed operator before entering the second number (e.g., + then -)
        operator = op;
        return;
    }

    if (first === null) {
        first = current;
    } else if (operator) {
        // chain operations: compute running result then continue
        first = compute(first, current, operator);
        setDisplay(Number.isFinite(first) ? first : 'Error');
    }

    operator = op;
    waitingForSecond = true;
}

function equals() {
    if (!operator) return;
    const second = getDisplayNumber();
    const result = compute(first, second, operator);

    setDisplay(Number.isFinite(result) ? result : 'Error');
    // prepare for possible chaining: result becomes first operand
    first = result;
    operator = null;
    waitingForSecond = true;
}

function clearAll() {
    first = null;
    operator = null;
    waitingForSecond = false;
    setDisplay(0);
}

function compute(a, b, op) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b === 0 ? NaN : a / b;
        default: return b;
    }
}

// --- Click handling (event delegation)
keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const action = btn.dataset.action;
    if (action === 'digit') {
        inputDigit(btn.textContent.trim());
    } else if (action === 'operator') {
        setOperator(btn.dataset.op); // uses +, -, *, /
    } else if (action === 'equals') {
        equals();
    } else if (action === 'clear') {
        clearAll();
    }
});