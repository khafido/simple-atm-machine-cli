import { Debt } from '../../../src/domain/models/Debt';

describe('Debt', () => {
  describe('constructor', () => {
    it('should create a debt with specified properties', () => {
      const date = new Date('2023-01-01');
      const debt = new Debt('debt1', 'Alice', 'Bob', 100, date);
      
      expect(debt.id).toBe('debt1');
      expect(debt.debtor).toBe('Alice');
      expect(debt.creditor).toBe('Bob');
      expect(debt.amount).toBe(100);
      expect(debt.createdAt).toBe(date);
    });

    it('should create a debt with default creation date', () => {
      const before = new Date();
      const debt = new Debt('debt1', 'Alice', 'Bob', 100);
      const after = new Date();
      
      expect(debt.createdAt).toBeInstanceOf(Date);
      expect(debt.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(debt.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });
  });

  describe('amount operations', () => {
    let debt: Debt;

    beforeEach(() => {
      debt = new Debt('debt1', 'Alice', 'Bob', 100);
    });

    it('should set amount', () => {
      debt.setAmount(150);
      expect(debt.amount).toBe(150);
    });

    it('should reduce amount', () => {
      debt.reduceAmount(30);
      expect(debt.amount).toBe(70);
    });

    it('should not reduce amount below zero', () => {
      debt.reduceAmount(150);
      expect(debt.amount).toBe(0);
    });

    it('should increase amount', () => {
      debt.increaseAmount(50);
      expect(debt.amount).toBe(150);
    });
  });

  describe('isPaidOff', () => {
    it('should return false for positive amount', () => {
      const debt = new Debt('debt1', 'Alice', 'Bob', 100);
      expect(debt.isPaidOff()).toBe(false);
    });

    it('should return true for zero amount', () => {
      const debt = new Debt('debt1', 'Alice', 'Bob', 0);
      expect(debt.isPaidOff()).toBe(true);
    });
  });

  describe('isInvolved', () => {
    it('should return true for debtor', () => {
      const debt = new Debt('debt1', 'Alice', 'Bob', 100);
      expect(debt.isInvolved('Alice')).toBe(true);
    });

    it('should return true for creditor', () => {
      const debt = new Debt('debt1', 'Alice', 'Bob', 100);
      expect(debt.isInvolved('Bob')).toBe(true);
    });

    it('should return false for unrelated user', () => {
      const debt = new Debt('debt1', 'Alice', 'Bob', 100);
      expect(debt.isInvolved('Charlie')).toBe(false);
    });
  });

  describe('serialization', () => {
    it('should serialize to JSON', () => {
      const date = new Date('2023-01-01');
      const debt = new Debt('debt1', 'Alice', 'Bob', 100, date);
      const json = debt.toJSON();
      
      expect(json).toEqual({
        id: 'debt1',
        debtor: 'Alice',
        creditor: 'Bob',
        amount: 100,
        createdAt: date
      });
    });

    it('should deserialize from JSON', () => {
      const date = new Date('2023-01-01');
      const data = {
        id: 'debt1',
        debtor: 'Alice',
        creditor: 'Bob',
        amount: 100,
        createdAt: date
      };
      
      const debt = Debt.fromJSON(data);
      expect(debt.id).toBe('debt1');
      expect(debt.debtor).toBe('Alice');
      expect(debt.creditor).toBe('Bob');
      expect(debt.amount).toBe(100);
      expect(debt.createdAt).toEqual(date);
    });
  });
});
