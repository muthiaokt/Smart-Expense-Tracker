const { Sequelize } = require('sequelize')

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite'
})

const Expense = require('./Expense')(sequelize)

module.exports = { sequelize, Expense }
