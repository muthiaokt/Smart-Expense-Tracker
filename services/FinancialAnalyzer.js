class FinancialAnalyzer {
calculateSummary(expenses) {
let income = 0, expense = 0
expenses.forEach(e => {
e.type === 'income' ? income += e.amount : expense += e.amount
})
return { income, expense, balance: income - expense }
}


getInsight(balance) {
if (balance < 0) return '⚠️ Pengeluaran lebih besar dari pendapatan!'
if (balance < 500000) return '💡 Kurangi pengeluaran non-prioritas'
return '✅ Keuangan kamu sehat'
}
}


module.exports = FinancialAnalyzer