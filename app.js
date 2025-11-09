
function showSection(sectionId) {
    const sections = document.querySelectorAll('.calculator-section');
    const buttons = document.querySelectorAll('.nav-btn');

    sections.forEach(section => section.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));

    document.getElementById(sectionId).classList.add('active');
    event.target.closest('.nav-btn').classList.add('active');

    // Scroll to top of content
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateInput(value, fieldName, minValue = 0) {
    if (value === '' || value === null) {
        return `${fieldName} is required`;
    }
    const num = parseFloat(value);
    if (isNaN(num)) {
        return `${fieldName} must be a valid number`;
    }
    if (num <= minValue) {
        return `${fieldName} must be greater than ${minValue}`;
    }
    return null;
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    errorEl.textContent = message;
    errorEl.classList.add('show');
}

function clearError(elementId) {
    const errorEl = document.getElementById(elementId);
    errorEl.textContent = '';
    errorEl.classList.remove('show');
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function calculateWithholding() {
    const amount = parseFloat(document.getElementById('withholdingAmount').value);
    const taxType = document.querySelector('input[name="taxType"]:checked').value;

    clearError('withholdingError');

    const error = validateInput(amount, 'Amount');
    if (error) {
        showError('withholdingError', error);
        return;
    }

    let tax = 0;
    let rate = 0;
    let taxName = '';
    let message = '';
    let icon = '';

    if (taxType === 'rent') {
        taxName = 'Rent Tax';
        icon = '🏠';
        if (amount > 100000) {
            rate = 10;
            tax = amount * 0.10;
            message = 'Tax applied (10% for amounts above Rs. 100,000)';
        } else {
            message = 'No tax applicable (amount is Rs. 100,000 or below)';
        }
    } else if (taxType === 'bank') {
        taxName = 'Bank Interest Tax';
        icon = '🏧';
        rate = 5;
        tax = amount * 0.05;
        message = 'Tax applied (5% on all amounts)';
    } else if (taxType === 'dividend') {
        taxName = 'Dividend Tax';
        icon = '📈';
        if (amount > 100000) {
            rate = 14;
            tax = amount * 0.14;
            message = 'Tax applied (14% for amounts above Rs. 100,000)';
        } else {
            message = 'No tax applicable (amount is Rs. 100,000 or below)';
        }
    }

    const netAmount = amount - tax;

    const resultHTML = `
        <h3>${icon} ${taxName} Calculation</h3>
        <div class="result-item">
            <span class="result-label">Original Amount:</span>
            <span class="result-value">Rs. ${formatCurrency(amount)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Tax Rate:</span>
            <span class="result-value">${rate}%</span>
        </div>
        <div class="result-item">
            <span class="result-label">Tax Amount:</span>
            <span class="result-value">Rs. ${formatCurrency(tax)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Message:</span>
            <span class="result-value">${message}</span>
        </div>
        <div class="result-item">
            <span class="result-label">💰 Net Amount After Tax:</span>
            <span class="result-value">Rs. ${formatCurrency(netAmount)}</span>
        </div>
    `;

    const resultCard = document.getElementById('withholdingResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    // Scroll to results
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearWithholding() {
    document.getElementById('withholdingAmount').value = '';
    clearError('withholdingError');
    document.getElementById('withholdingResult').classList.remove('show');
}

function calculatePayable() {
    const salary = parseFloat(document.getElementById('monthlySalary').value);

    clearError('payableError');

    const error = validateInput(salary, 'Monthly Salary');
    if (error) {
        showError('payableError', error);
        return;
    }

    const brackets = [
        { min: 0, max: 100000, rate: 0 },
        { min: 100001, max: 141667, rate: 6 },
        { min: 141668, max: 183333, rate: 12 },
        { min: 183334, max: 225000, rate: 18 },
        { min: 225001, max: 266667, rate: 24 },
        { min: 266668, max: 308333, rate: 30 },
        { min: 308334, max: Infinity, rate: 36 }
    ];

    let totalTax = 0;
    let breakdownHTML = '';
    let activeRates = [];

    for (let i = 0; i < brackets.length; i++) {
        const bracket = brackets[i];
        if (salary > bracket.min) {
            const taxableInBracket = Math.min(salary, bracket.max) - bracket.min + 1;
            const taxForBracket = taxableInBracket * (bracket.rate / 100);

            if (taxForBracket > 0) {
                totalTax += taxForBracket;
                activeRates.push(bracket.rate);
                const maxDisplay = bracket.max === Infinity ? 'Above' : 'Rs. ' + formatCurrency(bracket.max);
                breakdownHTML += `
                    <div class="result-item">
                        <span class="result-label">Rs. ${formatCurrency(bracket.min)} - ${maxDisplay} @ ${bracket.rate}%:</span>
                        <span class="result-value">Rs. ${formatCurrency(taxForBracket)}</span>
                    </div>
                `;
            }
        }
    }

    const netSalary = salary - totalTax;
    const effectiveRate = ((totalTax / salary) * 100).toFixed(2);

    const resultHTML = `
        <h3>💰 Monthly Payable Tax Calculation</h3>
        <div class="result-item">
            <span class="result-label">Gross Monthly Salary:</span>
            <span class="result-value">Rs. ${formatCurrency(salary)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Effective Tax Rate:</span>
            <span class="result-value">${effectiveRate}%</span>
        </div>
        <div class="breakdown-section">
            <h4>📊 Tax Breakdown by Brackets:</h4>
            ${breakdownHTML}
        </div>
        <div class="result-item">
            <span class="result-label">Total Tax Amount:</span>
            <span class="result-value">Rs. ${formatCurrency(totalTax)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">💵 Net Salary After Tax:</span>
            <span class="result-value">Rs. ${formatCurrency(netSalary)}</span>
        </div>
    `;

    const resultCard = document.getElementById('payableResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearPayable() {
    document.getElementById('monthlySalary').value = '';
    clearError('payableError');
    document.getElementById('payableResult').classList.remove('show');
}

function calculateIncome() {
    const income = parseFloat(document.getElementById('annualIncome').value);

    clearError('incomeError');

    const error = validateInput(income, 'Annual Income');
    if (error) {
        showError('incomeError', error);
        return;
    }

    const brackets = [
        { min: 0, max: 1200000, rate: 0 },
        { min: 1200001, max: 1700000, rate: 6 },
        { min: 1700001, max: 2200000, rate: 12 },
        { min: 2200001, max: 2700000, rate: 18 },
        { min: 2700001, max: 3200000, rate: 24 },
        { min: 3200001, max: 3700000, rate: 30 },
        { min: 3700001, max: Infinity, rate: 36 }
    ];

    let totalTax = 0;
    let breakdownHTML = '';

    for (let i = 0; i < brackets.length; i++) {
        const bracket = brackets[i];
        if (income > bracket.min) {
            const taxableInBracket = Math.min(income, bracket.max) - bracket.min + 1;
            const taxForBracket = taxableInBracket * (bracket.rate / 100);

            if (taxForBracket > 0) {
                totalTax += taxForBracket;
                const maxDisplay = bracket.max === Infinity ? 'Above' : 'Rs. ' + formatCurrency(bracket.max);
                breakdownHTML += `
                    <div class="result-item">
                        <span class="result-label">Rs. ${formatCurrency(bracket.min)} - ${maxDisplay} @ ${bracket.rate}%:</span>
                        <span class="result-value">Rs. ${formatCurrency(taxForBracket)}</span>
                    </div>
                `;
            }
        }
    }

    const netIncome = income - totalTax;
    const effectiveRate = ((totalTax / income) * 100).toFixed(2);
    const monthlyNet = netIncome / 12;

    const resultHTML = `
        <h3>📊 Annual Income Tax Calculation</h3>
        <div class="result-item">
            <span class="result-label">Gross Annual Income:</span>
            <span class="result-value">Rs. ${formatCurrency(income)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Effective Tax Rate:</span>
            <span class="result-value">${effectiveRate}%</span>
        </div>
        <div class="breakdown-section">
            <h4>📊 Tax Breakdown by Slabs:</h4>
            ${breakdownHTML}
        </div>
        <div class="result-item">
            <span class="result-label">Total Annual Tax:</span>
            <span class="result-value">Rs. ${formatCurrency(totalTax)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Net Annual Income:</span>
            <span class="result-value">Rs. ${formatCurrency(netIncome)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">💵 Average Monthly Net Income:</span>
            <span class="result-value">Rs. ${formatCurrency(monthlyNet)}</span>
        </div>
    `;

    const resultCard = document.getElementById('incomeResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearIncome() {
    document.getElementById('annualIncome').value = '';
    clearError('incomeError');
    document.getElementById('incomeResult').classList.remove('show');
}

function calculateSSCL() {
    const value = parseFloat(document.getElementById('ssclValue').value);

    clearError('ssclError');

    const error = validateInput(value, 'Value');
    if (error) {
        showError('ssclError', error);
        return;
    }

    const saleTax = value * 0.025;
    const afterSaleTax = value + saleTax;
    const vat = afterSaleTax * 0.15;
    const sscl = saleTax + vat;
    const finalAmount = value + sscl;

    const resultHTML = `
        <h3>🧾 SSCL Tax Calculation</h3>
        <div class="result-item">
            <span class="result-label">Original Value:</span>
            <span class="result-value">Rs. ${formatCurrency(value)}</span>
        </div>
        <div class="breakdown-section">
            <h4>📊 Step-by-Step Calculation:</h4>
            <div class="result-item">
                <span class="result-label">Step 1: Sale Tax (2.5%):</span>
                <span class="result-value">Rs. ${formatCurrency(saleTax)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Step 2: After Sale Tax Amount:</span>
                <span class="result-value">Rs. ${formatCurrency(afterSaleTax)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Step 3: VAT on After-Sale (15%):</span>
                <span class="result-value">Rs. ${formatCurrency(vat)}</span>
            </div>
        </div>
        <div class="result-item">
            <span class="result-label">Total SSCL (Sale Tax + VAT):</span>
            <span class="result-value">Rs. ${formatCurrency(sscl)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">SSCL Percentage:</span>
            <span class="result-value">${((sscl / value) * 100).toFixed(2)}%</span>
        </div>
        <div class="result-item">
            <span class="result-label">💰 Final Amount (Original + SSCL):</span>
            <span class="result-value">Rs. ${formatCurrency(finalAmount)}</span>
        </div>
    `;

    const resultCard = document.getElementById('ssclResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearSSCL() {
    document.getElementById('ssclValue').value = '';
    clearError('ssclError');
    document.getElementById('ssclResult').classList.remove('show');
}

function toggleLeasingInputs() {
    const type = document.getElementById('leasingType').value;
    document.getElementById('emiInputs').style.display = type === 'emi' ? 'block' : 'none';
    document.getElementById('reverseInputs').style.display = type === 'reverse' ? 'block' : 'none';
    document.getElementById('compareInputs').style.display = type === 'compare' ? 'block' : 'none';
    clearError('leasingError');
    document.getElementById('leasingResult').classList.remove('show');
}

function calculateEMI(principal, annualRate, years) {
    const monthlyRate = annualRate / 100 / 12;
    const numPayments = years * 12;

    if (monthlyRate === 0) {
        return principal / numPayments;
    }

    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
        (Math.pow(1 + monthlyRate, numPayments) - 1);
    return emi;
}

function calculateLeasing() {
    const type = document.getElementById('leasingType').value;
    clearError('leasingError');

    if (type === 'emi') {
        calculateEMILeasing();
    } else if (type === 'reverse') {
        calculateReverseLeasing();
    } else if (type === 'compare') {
        calculateCompareLeasing();
    }
}

function calculateEMILeasing() {
    const amount = parseFloat(document.getElementById('loanAmount').value);
    const rate = parseFloat(document.getElementById('interestRate').value);
    const years = parseFloat(document.getElementById('loanYears').value);

    let error = validateInput(amount, 'Loan Amount');
    if (error) {
        showError('leasingError', error);
        return;
    }

    error = validateInput(rate, 'Interest Rate');
    if (error) {
        showError('leasingError', error);
        return;
    }

    error = validateInput(years, 'Loan Period');
    if (error) {
        showError('leasingError', error);
        return;
    }

    if (years > 5) {
        showError('leasingError', 'Loan period cannot exceed 5 years');
        return;
    }

    const monthlyInstallment = calculateEMI(amount, rate, years);
    const totalPayment = monthlyInstallment * years * 12;
    const totalInterest = totalPayment - amount;
    const monthlyInterest = totalInterest / (years * 12);

    const resultHTML = `
        <h3>🏦 Monthly Installment Calculation</h3>
        <div class="result-item">
            <span class="result-label">Loan Amount:</span>
            <span class="result-value">Rs. ${formatCurrency(amount)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Annual Interest Rate:</span>
            <span class="result-value">${rate}% (${(rate / 12).toFixed(3)}% monthly)</span>
        </div>
        <div class="result-item">
            <span class="result-label">Loan Period:</span>
            <span class="result-value">${years} years (${years * 12} months)</span>
        </div>
        <div class="breakdown-section">
            <h4>📊 Payment Summary:</h4>
            <div class="result-item">
                <span class="result-label">Monthly EMI:</span>
                <span class="result-value">Rs. ${formatCurrency(monthlyInstallment)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Average Monthly Interest:</span>
                <span class="result-value">Rs. ${formatCurrency(monthlyInterest)}</span>
            </div>
        </div>
        <div class="result-item">
            <span class="result-label">Total Payment:</span>
            <span class="result-value">Rs. ${formatCurrency(totalPayment)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Total Interest Paid:</span>
            <span class="result-value">Rs. ${formatCurrency(totalInterest)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">💰 Monthly Installment (EMI):</span>
            <span class="result-value">Rs. ${formatCurrency(monthlyInstallment)}</span>
        </div>
    `;

    const resultCard = document.getElementById('leasingResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function calculateReverseLeasing() {
    const payment = parseFloat(document.getElementById('monthlyPayment').value);
    const rate = parseFloat(document.getElementById('reverseInterestRate').value);
    const years = parseFloat(document.getElementById('reverseYears').value);

    let error = validateInput(payment, 'Monthly Payment');
    if (error) {
        showError('leasingError', error);
        return;
    }

    error = validateInput(rate, 'Interest Rate');
    if (error) {
        showError('leasingError', error);
        return;
    }

    error = validateInput(years, 'Loan Period');
    if (error) {
        showError('leasingError', error);
        return;
    }

    if (years > 5) {
        showError('leasingError', 'Loan period cannot exceed 5 years');
        return;
    }

    const monthlyRate = rate / 100 / 12;
    const numPayments = years * 12;

    let maxLoan;
    if (monthlyRate === 0) {
        maxLoan = payment * numPayments;
    } else {
        maxLoan = payment * (Math.pow(1 + monthlyRate, numPayments) - 1) /
            (monthlyRate * Math.pow(1 + monthlyRate, numPayments));
    }

    const totalPayment = payment * numPayments;
    const totalInterest = totalPayment - maxLoan;

    const resultHTML = `
        <h3>🏦 Maximum Loan Calculation (Reverse)</h3>
        <div class="result-item">
            <span class="result-label">Monthly Payment Capacity:</span>
            <span class="result-value">Rs. ${formatCurrency(payment)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Annual Interest Rate:</span>
            <span class="result-value">${rate}%</span>
        </div>
        <div class="result-item">
            <span class="result-label">Loan Period:</span>
            <span class="result-value">${years} years (${numPayments} months)</span>
        </div>
        <div class="breakdown-section">
            <h4>📊 Loan Details:</h4>
            <div class="result-item">
                <span class="result-label">Maximum Loan Amount:</span>
                <span class="result-value">Rs. ${formatCurrency(maxLoan)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Total Payment:</span>
                <span class="result-value">Rs. ${formatCurrency(totalPayment)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Total Interest:</span>
                <span class="result-value">Rs. ${formatCurrency(totalInterest)}</span>
            </div>
        </div>
        <div class="result-item">
            <span class="result-label">💰 You Can Borrow Up To:</span>
            <span class="result-value">Rs. ${formatCurrency(maxLoan)}</span>
        </div>
    `;

    const resultCard = document.getElementById('leasingResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function calculateCompareLeasing() {
    const amount = parseFloat(document.getElementById('compareLoanAmount').value);
    const rate = parseFloat(document.getElementById('compareInterestRate').value);

    let error = validateInput(amount, 'Loan Amount');
    if (error) {
        showError('leasingError', error);
        return;
    }

    error = validateInput(rate, 'Interest Rate');
    if (error) {
        showError('leasingError', error);
        return;
    }

    const plans = [
        { years: 3, emi: 0, total: 0, interest: 0 },
        { years: 4, emi: 0, total: 0, interest: 0 },
        { years: 5, emi: 0, total: 0, interest: 0 }
    ];

    plans.forEach(plan => {
        plan.emi = calculateEMI(amount, rate, plan.years);
        plan.total = plan.emi * plan.years * 12;
        plan.interest = plan.total - amount;
    });

    const resultHTML = `
        <h3>🏦 Leasing Plan Comparison</h3>
        <div class="result-item">
            <span class="result-label">Loan Amount:</span>
            <span class="result-value">Rs. ${formatCurrency(amount)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">Annual Interest Rate:</span>
            <span class="result-value">${rate}%</span>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Period</th>
                    <th>Monthly EMI</th>
                    <th>Total Payment</th>
                    <th>Total Interest</th>
                    <th>Interest %</th>
                </tr>
            </thead>
            <tbody>
                ${plans.map(plan => `
                    <tr>
                        <td><strong>${plan.years} Years</strong><br><small>(${plan.years * 12} months)</small></td>
                        <td><strong>Rs. ${formatCurrency(plan.emi)}</strong></td>
                        <td>Rs. ${formatCurrency(plan.total)}</td>
                        <td>Rs. ${formatCurrency(plan.interest)}</td>
                        <td>${((plan.interest / amount) * 100).toFixed(1)}%</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div class="breakdown-section" style="margin-top: 20px;">
            <h4>💡 Recommendation:</h4>
            <p style="color: #374151; line-height: 1.6;">
                <strong>3-Year Plan:</strong> Highest monthly payment but lowest total interest<br>
                <strong>4-Year Plan:</strong> Balanced option between payment and interest<br>
                <strong>5-Year Plan:</strong> Lowest monthly payment but highest total interest
            </p>
        </div>
    `;

    const resultCard = document.getElementById('leasingResult');
    resultCard.innerHTML = resultHTML;
    resultCard.classList.add('show');

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearLeasing() {
    document.getElementById('loanAmount').value = '';
    document.getElementById('interestRate').value = '';
    document.getElementById('loanYears').value = '';
    document.getElementById('monthlyPayment').value = '';
    document.getElementById('reverseInterestRate').value = '';
    document.getElementById('reverseYears').value = '';
    document.getElementById('compareLoanAmount').value = '';
    document.getElementById('compareInterestRate').value = '';
    clearError('leasingError');
    document.getElementById('leasingResult').classList.remove('show');
}
document.addEventListener('DOMContentLoaded', function () {
    console.log('Tax Calculator Pro loaded successfully!');

    const numberInputs = document.querySelectorAll('input[type="number"]');
    numberInputs.forEach(input => {
        input.addEventListener('focus', function () {
            this.parentElement.style.borderColor = 'var(--primary-color)';
        });

        input.addEventListener('blur', function () {
            this.parentElement.style.borderColor = '';
        });
    });
});

