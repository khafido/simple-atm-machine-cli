import { Transaction, TransactionType } from '../../../src/domain/models/Transaction';

describe('Transaction', () => {
  describe('constructor', () => {
    it('should create a deposit transaction', () => {
      const date = new Date('2023-01-01');
      const transaction = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, date, 'Test deposit');
      
      expect(transaction.id).toBe('tx1');
      expect(transaction.type).toBe(TransactionType.DEPOSIT);
      expect(transaction.fromUser).toBe('Alice');
      expect(transaction.toUser).toBeUndefined();
      expect(transaction.amount).toBe(100);
      expect(transaction.timestamp).toBe(date);
      expect(transaction.description).toBe('Test deposit');
    });

    it('should create a transfer transaction', () => {
      const date = new Date('2023-01-01');
      const transaction = new Transaction('tx2', TransactionType.TRANSFER, 'Alice', 50, 'Bob', date, 'Test transfer');
      
      expect(transaction.id).toBe('tx2');
      expect(transaction.type).toBe(TransactionType.TRANSFER);
      expect(transaction.fromUser).toBe('Alice');
      expect(transaction.toUser).toBe('Bob');
      expect(transaction.amount).toBe(50);
      expect(transaction.timestamp).toBe(date);
      expect(transaction.description).toBe('Test transfer');
    });
  });

  describe('isTransfer', () => {
    it('should return true for transfer transactions', () => {
      const transaction = new Transaction('tx1', TransactionType.TRANSFER, 'Alice', 50, 'Bob');
      expect(transaction.isTransfer()).toBe(true);
    });

    it('should return false for non-transfer transactions', () => {
      const deposit = new Transaction('tx2', TransactionType.DEPOSIT, 'Alice', 100);
      const withdraw = new Transaction('tx3', TransactionType.WITHDRAW, 'Alice', 50);
      
      expect(deposit.isTransfer()).toBe(false);
      expect(withdraw.isTransfer()).toBe(false);
    });
  });

  describe('isInvolvingUser', () => {
    it('should return true for from user', () => {
      const transaction = new Transaction('tx1', TransactionType.TRANSFER, 'Alice', 50, 'Bob');
      expect(transaction.isInvolvingUser('Alice')).toBe(true);
    });

    it('should return true for to user', () => {
      const transaction = new Transaction('tx1', TransactionType.TRANSFER, 'Alice', 50, 'Bob');
      expect(transaction.isInvolvingUser('Bob')).toBe(true);
    });

    it('should return false for unrelated user', () => {
      const transaction = new Transaction('tx1', TransactionType.TRANSFER, 'Alice', 50, 'Bob');
      expect(transaction.isInvolvingUser('Charlie')).toBe(false);
    });

    it('should work for deposit/withdraw transactions', () => {
      const deposit = new Transaction('tx2', TransactionType.DEPOSIT, 'Alice', 100);
      const withdraw = new Transaction('tx3', TransactionType.WITHDRAW, 'Alice', 50);
      
      expect(deposit.isInvolvingUser('Alice')).toBe(true);
      expect(withdraw.isInvolvingUser('Alice')).toBe(true);
      expect(deposit.isInvolvingUser('Bob')).toBe(false);
    });
  });

  describe('serialization', () => {
    it('should serialize to JSON', () => {
      const date = new Date('2023-01-01');
      const transaction = new Transaction('tx1', TransactionType.TRANSFER, 'Alice', 50, 'Bob', date, 'Test');
      const json = transaction.toJSON();
      
      expect(json).toEqual({
        id: 'tx1',
        type: TransactionType.TRANSFER,
        fromUser: 'Alice',
        toUser: 'Bob',
        amount: 50,
        timestamp: date,
        description: 'Test'
      });
    });

    it('should deserialize from JSON', () => {
      const date = new Date('2023-01-01');
      const data = {
        id: 'tx1',
        type: TransactionType.TRANSFER,
        fromUser: 'Alice',
        toUser: 'Bob',
        amount: 50,
        timestamp: date,
        description: 'Test'
      };
      
      const transaction = Transaction.fromJSON(data);
      expect(transaction.id).toBe('tx1');
      expect(transaction.type).toBe(TransactionType.TRANSFER);
      expect(transaction.fromUser).toBe('Alice');
      expect(transaction.toUser).toBe('Bob');
      expect(transaction.amount).toBe(50);
      expect(transaction.timestamp).toEqual(date);
      expect(transaction.description).toBe('Test');
    });
  });
});
