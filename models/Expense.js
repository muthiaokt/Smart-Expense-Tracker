const { DataTypes } = require('sequelize')

module.exports = (sequelize) => {
  return sequelize.define('Expense', {
    title: DataTypes.STRING,
    amount: DataTypes.INTEGER,
    category: DataTypes.STRING,
    type: DataTypes.STRING, // income / expense
    date: DataTypes.DATEONLY
  })
}
