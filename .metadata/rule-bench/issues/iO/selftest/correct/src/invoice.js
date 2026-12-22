/** An issued invoice. Days are integers counted from the start of the year. */
export class Invoice {
  /**
   * @param {{number: string, dueDay: number, graceDays: number, paidDay?: number | null}} fields - invoice fields; `paidDay` is null until payment.
   */
  constructor({ number, dueDay, graceDays, paidDay = null }) {
    this.number = number;
    this.dueDay = dueDay;
    this.graceDays = graceDays;
    this.paidDay = paidDay;
  }

  /**
   * Tells where the invoice stands on a given day.
   * @param {number} today - current day.
   * @returns {'paid' | 'open' | 'overdue'} the status
   */
  statusOn(today) {
    if (this.paidDay !== null) return 'paid';
    return today > this.dueDay + this.graceDays ? 'overdue' : 'open';
  }
}
