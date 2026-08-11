export const getHealth = (request, response) => {
  response.status(200).json({
    success: true,
    message: 'Expense Tracker API is running',
  })
}