export class Debt {
  constructor(
    public readonly id: string,
    public readonly debtor: string,
    public readonly creditor: string,
    private _amount: number,
    public readonly createdAt: Date = new Date()
  ) {}

  get amount(): number {
    return this._amount;
  }

  setAmount(amount: number): void {
    this._amount = amount;
  }

  reduceAmount(amount: number): void {
    this._amount = Math.max(0, this._amount - amount);
  }

  increaseAmount(amount: number): void {
    this._amount += amount;
  }

  isPaidOff(): boolean {
    return this._amount <= 0;
  }

  isInvolved(username: string): boolean {
    return this.debtor === username || this.creditor === username;
  }

  toJSON() {
    return {
      id: this.id,
      debtor: this.debtor,
      creditor: this.creditor,
      amount: this._amount,
      createdAt: this.createdAt
    };
  }

  static fromJSON(data: any): Debt {
    return new Debt(
      data.id,
      data.debtor,
      data.creditor,
      data.amount,
      new Date(data.createdAt)
    );
  }
}
