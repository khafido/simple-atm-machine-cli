export class User {
  constructor(
    public readonly name: string,
    private _balance: number = 0,
    public readonly createdAt: Date = new Date()
  ) {}

  get balance(): number {
    return this._balance;
  }

  setBalance(amount: number): void {
    this._balance = amount;
  }

  addToBalance(amount: number): void {
    this._balance += amount;
  }

  subtractFromBalance(amount: number): void {
    this._balance -= amount;
  }

  canWithdraw(amount: number): boolean {
    return this._balance >= amount;
  }

  toJSON() {
    return {
      name: this.name,
      balance: this._balance,
      createdAt: this.createdAt
    };
  }

  static fromJSON(data: any): User {
    const user = new User(data.name, data.balance, new Date(data.createdAt));
    return user;
  }
}
