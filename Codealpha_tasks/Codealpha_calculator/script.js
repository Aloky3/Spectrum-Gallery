// DOM Elements
const display = document.getElementById('display');
const preview = document.getElementById('preview');
const historyList = document.getElementById('historyList');
const historyPanel = document.getElementById('historyPanel');

// State
let currentInput = '';
let previousInput = '';
let operator = null;
let shouldResetScreen = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    updateDisplay();
});

// Number input
function appendNumber(num) {
    if (shouldResetScreen) {
        currentInput = '';
        shouldResetScreen = false;
    }
    
    // Prevent multiple zeros at start
    if (num === '0' && currentInput === '0') return;
    // Prevent multiple decimal points
    if (num === '.' && currentInput.includes('.')) return;
    
    currentInput += num;
    updateDisplay();
}

// Decimal input
function appendDecimal(dec) {
    if (shouldResetScreen) {
        currentInput = '';
        shouldResetScreen = false;
    }
    
    if (currentInput === '') {
        currentInput = '0';
    }
    
    if (!currentInput.includes(dec)) {
        currentInput += dec;
    }
    updateDisplay();
}

// Operator input
function appendOperator(op) {
    if (currentInput === '' && op !== '-') return;
    
    if (previousInput !== '') {
        calculate();
    }
    
    operator = op;
    previousInput = currentInput;
    currentInput = '';
    shouldResetScreen = true;
    
    updatePreview();
}

// Calculate result
function calculate() {
    if (operator === null || currentInput === '' || previousInput === '') return;
    
    let result;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    
    switch (operator) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            if (current === 0) {
                showError('Cannot divide by zero');
                return;
            }
            result = prev / current;
            break;
        case '%':
            result = prev % current;
            break;
        default:
            return;
    }
    
    // Round to avoid floating point errors
    result = Math.round(result * 100000000) / 100000000;
    
    const expression = `${previousInput} ${operator} ${currentInput}`;
    
    // Add to history
    addToHistory(expression, result.toString());
    
    currentInput = result.toString();
    operator = null;
    previousInput = '';
    shouldResetScreen = true;
    
    updateDisplay();
    preview.textContent = '';
}

// Clear display
function clearDisplay() {
    currentInput = '';
    previousInput = '';
    operator = null;
    shouldResetScreen = false;
    preview.textContent = '';
    updateDisplay();
}

// Delete last character
function deleteLast() {
    if (shouldResetScreen) {
        clearDisplay();
        return;
    }
    currentInput = currentInput.toString().slice(0, -1);
    if (currentInput === '') {
        currentInput = '0';
    }
    updateDisplay();
}

// Update display value
function updateDisplay() {
    display.value = currentInput === '' ? '0' : formatNumber(currentInput);
}

// Update preview (shows operation before hitting equals)
function updatePreview() {
    if (previousInput && operator) {
        preview.textContent = `${formatNumber(previousInput)} ${operator}`;
    }
}

// Format numbers with commas
function formatNumber(num) {
    const parts = num.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
}

// Show error
function showError(message) {
    display.value = message;
    currentInput = '';
    setTimeout(() => {
        clearDisplay();
    }, 1500);
}

// ==================== HISTORY FUNCTIONS ====================

// Add item to history
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date().getTime()
    };
    
    // Get existing history
    let history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
    
    // Add new item at beginning
    history.unshift(historyItem);
    
    // Keep only last 50 items
    if (history.length > 50) {
        history = history.slice(0, 50);
    }
    
    // Save to localStorage
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
    
    // Render
    renderHistoryItem(historyItem);
}

// Load history from localStorage
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
    historyList.innerHTML = '';
    
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">No calculations yet</p>';
        return;
    }
    
    history.forEach(item => renderHistoryItem(item));
}

// Render single history item
function renderHistoryItem(item) {
    // Remove "no history" message if exists
    const noHistory = historyList.querySelector('.no-history');
    if (noHistory) {
        noHistory.remove();
    }
    
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
        <div class="history-expression">${item.expression} =</div>
        <div class="history-result">${formatNumber(item.result)}</div>
    `;
    
    // Click to load result
    div.addEventListener('click', () => {
        currentInput = item.result;
        previousInput = '';
        operator = null;
        preview.textContent = '';
        updateDisplay();
    });
    
    // Add to top of list
    historyList.insertBefore(div, historyList.firstChild);
}

// Clear all history
function clearHistory() {
    localStorage.removeItem('calculatorHistory');
    historyList.innerHTML = '<p class="no-history">No calculations yet</p>';
}

// Toggle history panel
function toggleHistory() {
    historyPanel.classList.toggle('collapsed');
    const icon = historyPanel.querySelector('.toggle-btn i');
    icon.classList.toggle('fa-chevron-right');
    icon.classList.toggle('fa-chevron-left');
}

// ==================== KEYBOARD SUPPORT ====================

document.addEventListener('keydown', (e) => {
    const key = e.key;
    
    // Numbers
    if (key >= '0' && key <= '9') {
        appendNumber(key);
    }
    
    // Operators
    if (key === '+' || key === '-') {
        appendOperator(key);
    }
    if (key === '*') {
        appendOperator('*');
    }
    if (key === '/') {
        e.preventDefault(); // Prevent quick find
        appendOperator('/');
    }
    
    // Decimal
    if (key === '.') {
        appendDecimal('.');
    }
    
    // Enter or = for calculate
    if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    }
    
    // Backspace for delete
    if (key === 'Backspace') {
        deleteLast();
    }
    
    // Escape for clear
    if (key === 'Escape') {
        clearDisplay();
    }
    
    // % for modulo
    if (key === '%') {
        appendOperator('%');
    }
});