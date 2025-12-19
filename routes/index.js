const express = require('express')
const router = express.Router()
const { Expense } = require('../models')
const { Op } = require('sequelize')

/* = HOME */
router.get('/', (req, res) => {
  res.render('home')
})

/* DASHBOARD*/
router.get('/dashboard', async (req, res) => {
  const data = await Expense.findAll()

  const income = data
    .filter(d => d.type === 'income')
    .reduce((a, b) => a + b.amount, 0)

  const expenseData = data.filter(d => d.type === 'expense')
  const expense = expenseData.reduce((a, b) => a + b.amount, 0)

  const balance = income - expense

  let insight = '✅ Keuangan kamu sehat'
  if (expense > income) insight = '⚠️ Pengeluaran lebih besar dari pendapatan'
  else if (expense > income * 0.7) insight = '⚠️ Pengeluaran cukup tinggi'

  // total per kategori
  const categoryMap = {}
  expenseData.forEach(e => {
    categoryMap[e.category] =
      (categoryMap[e.category] || 0) + e.amount
  })

  res.render('dashboard', {
    income,
    expense,
    balance,
    insight,
    categoryLabels: Object.keys(categoryMap),
    categoryValues: Object.values(categoryMap)
  })
})

/* ADD DATA */
router.get('/add', (req, res) => {
  res.render('add')
})

router.post('/add', async (req, res) => {
  await Expense.create(req.body)
  res.redirect('/dashboard')
})

/* SUMMARY DAILY (PER TANGGAL)*/
router.get('/summary/daily', async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10)

  const expenseData = await Expense.findAll({
    where: { date, type: 'expense' }
  })

  const incomeData = await Expense.findAll({
    where: { date, type: 'income' }
  })

  const income = incomeData.reduce((a, b) => a + b.amount, 0)
  const expense = expenseData.reduce((a, b) => a + b.amount, 0)

  const categoryMap = {}
  expenseData.forEach(e => {
    categoryMap[e.category] =
      (categoryMap[e.category] || 0) + e.amount
  })

  res.render('summary_daily', {
    date,
    income,
    expense,
    labels: Object.keys(categoryMap),
    values: Object.values(categoryMap)
  })
})


router.get('/summary/weekly', async (req, res) => {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(endDate.getDate() - 6)

  const expenses = await Expense.findAll({
    where: {
      type: 'expense',
      date: {
        [Op.between]: [
          startDate.toISOString().slice(0, 10),
          endDate.toISOString().slice(0, 10)
        ]
      }
    },
    order: [['date', 'ASC']]
  })

  const map = {}
  let totalExpense = 0

  expenses.forEach(e => {
    totalExpense += e.amount
    map[e.date] = (map[e.date] || 0) + e.amount
  })

  const labels = Object.keys(map).map(d => {
    const dateObj = new Date(d)
    const day = dateObj.toLocaleDateString('id-ID', { weekday: 'long' })
    const fullDate = dateObj.toLocaleDateString('id-ID')
    return `${day} (${fullDate})`
  })

  res.render('summary_weekly', {
    start: startDate.toLocaleDateString('id-ID'),
    end: endDate.toLocaleDateString('id-ID'),
    expense: totalExpense,
    labels,
    values: Object.values(map)
  })
})


router.get('/summary/monthly', async (req, res) => {
  const now = new Date()
  const month = now.getMonth()
  const year = now.getFullYear()

  const expenses = await Expense.findAll({
    where: { type: 'expense' }
  })

  const weekMap = {
    'Week 1 (1–7)': 0,
    'Week 2 (8–14)': 0,
    'Week 3 (15–21)': 0,
    'Week 4 (22–31)': 0
  }

  expenses.forEach(e => {
    const d = new Date(e.date)
    if (d.getMonth() === month && d.getFullYear() === year) {
      const day = d.getDate()
      if (day <= 7) weekMap['Week 1 (1–7)'] += e.amount
      else if (day <= 14) weekMap['Week 2 (8–14)'] += e.amount
      else if (day <= 21) weekMap['Week 3 (15–21)'] += e.amount
      else weekMap['Week 4 (22–31)'] += e.amount
    }
  })

  res.render('summary_monthly', {
    month: month + 1,
    year,
    expense: Object.values(weekMap).reduce((a, b) => a + b, 0),
    labels: Object.keys(weekMap),
    values: Object.values(weekMap)
  })
})

module.exports = router
