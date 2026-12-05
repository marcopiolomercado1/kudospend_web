export function friendlyDbError(error: { code?: string; message: string }) {
  // 23514 = check violation, which here means a goal would drop below ₱0
  if (error.code === "23514") {
    return "That would leave a goal with less than ₱0 saved. Withdraw less, or remove the later withdrawals first."
  }
  return error.message
}
