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
}
