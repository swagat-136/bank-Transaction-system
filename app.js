// app.js - Frontend Application Logic

// State management
let currentUser = null;
let currentAccount = null;

// API Base URL
const API_URL = window.location.origin + '/api';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});

// Check if user is authenticated
async function checkAuth() {
    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            credentials: 'include'
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data.data;
            currentAccount = data.data.account_number;
            showDashboard();
        } else {
            showAuthScreen();
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        showAuthScreen();
    }
}

// Screen management
function showAuthScreen() {
    document.getElementById('auth-screen').classList.add('active');
    document.getElementById('dashboard-screen').classList.remove('active');
}

function showDashboard() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('dashboard-screen').classList.add('active');

    // Update UI with user data
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('account-number').textContent = currentUser.account_number;
    document.getElementById('account-type').textContent = currentUser.account_type || 'SAVINGS';
    document.getElementById('balance-amount').textContent = `₹${formatCurrency(currentUser.balance)}`;

    // Load transactions
    loadTransactions();
}

// Auth form switching
function switchToRegister(e) {
    e.preventDefault();
    document.getElementById('login-form').classList.remove('active');
    document.getElementById('register-form').classList.add('active');
}

function switchToLogin(e) {
    e.preventDefault();
    document.getElementById('register-form').classList.remove('active');
    document.getElementById('login-form').classList.add('active');
}

// Handle Registration
async function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const phone = document.getElementById('register-phone').value;
    const password = document.getElementById('register-password').value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ name, email, phone, password })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Account created successfully! Welcome to SecureBank.', 'success');
            currentUser = data.data;
            currentAccount = data.data.accountNumber;
            setTimeout(() => {
                showDashboard();
            }, 1000);
        } else {
            showToast(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Network error. Please try again.', 'error');
    }
}

// Handle Login
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            showToast('Login successful!', 'success');
            currentUser = data.data;
            currentAccount = data.data.accountNumber;
            setTimeout(() => {
                checkAuth(); // Refresh user data
            }, 500);
        } else {
            showToast(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Network error. Please try again.', 'error');
    }
}

// Handle Logout
async function handleLogout() {
    try {
        await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });

        currentUser = null;
        currentAccount = null;
        showToast('Logged out successfully', 'info');
        setTimeout(() => {
            showAuthScreen();
        }, 500);
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Logout failed', 'error');
    }
}

// Handle Deposit
async function handleDeposit(e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('deposit-amount').value);
    const description = document.getElementById('deposit-description').value;

    try {
        const response = await fetch(`${API_URL}/transactions/deposit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                accountNumber: currentUser.account_number,
                amount,
                description
            })
        });

        const data = await response.json();

        if (response.ok) {
            showToast(`Deposited ₹${formatCurrency(amount)} successfully!`, 'success');
            closeModal('deposit-modal');
            document.getElementById('deposit-amount').value = '';
            document.getElementById('deposit-description').value = '';

            // Update balance
            document.getElementById('balance-amount').textContent = `₹${formatCurrency(data.data.newBalance)}`;
            currentUser.balance = data.data.newBalance;

            // Reload transactions
            loadTransactions();
        } else {
            showToast(data.message || 'Deposit failed', 'error');
        }
    } catch (error) {
        console.error('Deposit error:', error);
        showToast('Network error. Please try again.', 'error');
    }
}

// Handle Withdrawal
async function handleWithdraw(e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('withdraw-amount').value);
    const description = document.getElementById('withdraw-description').value;

    try {
        const response = await fetch(`${API_URL}/transactions/withdraw`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                accountNumber: currentUser.account_number,
                amount,
                description
            })
        });

        const data = await response.json();

        if (response.ok) {
            showToast(`Withdrew ₹${formatCurrency(amount)} successfully!`, 'success');
            closeModal('withdraw-modal');
            document.getElementById('withdraw-amount').value = '';
            document.getElementById('withdraw-description').value = '';

            // Update balance
            document.getElementById('balance-amount').textContent = `₹${formatCurrency(data.data.newBalance)}`;
            currentUser.balance = data.data.newBalance;

            // Reload transactions
            loadTransactions();
        } else {
            showToast(data.message || 'Withdrawal failed', 'error');
        }
    } catch (error) {
        console.error('Withdrawal error:', error);
        showToast('Network error. Please try again.', 'error');
    }
}

// Handle Transfer
async function handleTransfer(e) {
    e.preventDefault();

    const toAccountNumber = document.getElementById('transfer-to-account').value;
    const amount = parseFloat(document.getElementById('transfer-amount').value);
    const description = document.getElementById('transfer-description').value;

    try {
        const response = await fetch(`${API_URL}/transactions/transfer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                fromAccountNumber: currentUser.account_number,
                toAccountNumber,
                amount,
                description
            })
        });

        const data = await response.json();

        if (response.ok) {
            showToast(`Transferred ₹${formatCurrency(amount)} successfully!`, 'success');
            closeModal('transfer-modal');
            document.getElementById('transfer-to-account').value = '';
            document.getElementById('transfer-amount').value = '';
            document.getElementById('transfer-description').value = '';

            // Update balance
            document.getElementById('balance-amount').textContent = `₹${formatCurrency(data.data.newBalance)}`;
            currentUser.balance = data.data.newBalance;

            // Reload transactions
            loadTransactions();
        } else {
            showToast(data.message || 'Transfer failed', 'error');
        }
    } catch (error) {
        console.error('Transfer error:', error);
        showToast('Network error. Please try again.', 'error');
    }
}

// Load Transactions
async function loadTransactions() {
    try {
        const response = await fetch(`${API_URL}/transactions?limit=10`, {
            credentials: 'include'
        });

        if (response.ok) {
            const data = await response.json();
            displayTransactions(data.data);
        }
    } catch (error) {
        console.error('Load transactions error:', error);
    }
}

// Display Transactions
function displayTransactions(transactions) {
    const container = document.getElementById('transactions-list');

    if (!transactions || transactions.length === 0) {
        container.innerHTML = '<p class="empty-state">No transactions yet</p>';
        return;
    }

    container.innerHTML = transactions.map(tx => {
        const isCredit = tx.to_account === currentUser.account_number || tx.transaction_type === 'DEPOSIT';
        const amountClass = isCredit ? 'credit' : 'debit';
        const amountPrefix = isCredit ? '+' : '-';

        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-type">${tx.transaction_type}</div>
                    <div class="transaction-date">${formatDate(tx.created_at)}</div>
                    ${tx.description ? `<div class="transaction-date">${tx.description}</div>` : ''}
                </div>
                <div class="transaction-amount ${amountClass}">
                    ${amountPrefix}₹${formatCurrency(tx.amount)}
                </div>
            </div>
        `;
    }).join('');
}

// Modal management
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Close modal on outside click
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Toast notifications
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} active`;

    setTimeout(() => {
        toast.classList.remove('active');
    }, 4000);
}

// Utility functions
function formatCurrency(amount) {
    return parseFloat(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
