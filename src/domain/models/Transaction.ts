export enum TransactionType {
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  TRANSFER = 'transfer'
}

export class Transaction {
  constructor(
    public readonly id: string,
    public readonly type: TransactionType,
    public readonly fromUser: string,
    public readonly amount: number,
    public readonly toUser?: string,
    public readonly timestamp: Date = new Date(),
    public readonly description?: string
  ) {}

  isTransfer(): boolean {
    return this.type === TransactionType.TRANSFER;
  }

  isInvolvingUser(username: string): boolean {
    return this.fromUser === username || this.toUser === username;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      fromUser: this.fromUser,
      toUser: this.toUser,
      amount: this.amount,
      timestamp: this.timestamp,
      description: this.description
    };
  }

  static fromJSON(data: any): Transaction {
    return new Transaction(
      data.id,
      data.type,
      data.fromUser,
      data.toUser,
      data.amount,
      new Date(data.timestamp),
      data.description
    );
  }
}
