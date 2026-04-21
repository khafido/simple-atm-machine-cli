import { User } from '../../../src/domain/models/User';

describe('User', () => {
  describe('constructor', () => {
    it('should create a user with default balance 0', () => {
      const user = new User('Alice');
      expect(user.name).toBe('Alice');
      expect(user.balance).toBe(0);
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    it('should create a user with specified balance', () => {
      const user = new User('Bob', 100);
      expect(user.name).toBe('Bob');
      expect(user.balance).toBe(100);
    });

    it('should create a user with specified creation date', () => {
      const date = new Date('2023-01-01');
      const user = new User('Charlie', 50, date);
      expect(user.createdAt).toBe(date);
    });
  });

  describe('balance operations', () => {
    let user: User;

    beforeEach(() => {
      user = new User('Alice', 100);
    });

    it('should add to balance', () => {
      user.addToBalance(50);
      expect(user.balance).toBe(150);
    });

    it('should subtract from balance', () => {
      user.subtractFromBalance(30);
      expect(user.balance).toBe(70);
    });

    it('should set balance', () => {
      user.setBalance(200);
      expect(user.balance).toBe(200);
    });
  });

  describe('canWithdraw', () => {
    it('should return true when user has sufficient balance', () => {
      const user = new User('Alice', 100);
      expect(user.canWithdraw(50)).toBe(true);
      expect(user.canWithdraw(100)).toBe(true);
    });

    it('should return false when user has insufficient balance', () => {
      const user = new User('Alice', 100);
      expect(user.canWithdraw(101)).toBe(false);
    });

    it('should return false when amount is negative', () => {
      const user = new User('Alice', 100);
      expect(user.canWithdraw(-10)).toBe(false);
    });
  });

  describe('serialization', () => {
    it('should serialize to JSON', () => {
      const date = new Date('2023-01-01');
      const user = new User('Alice', 100, date);
      const json = user.toJSON();
      
      expect(json).toEqual({
        name: 'Alice',
        balance: 100,
        createdAt: date
      });
    });

    it('should deserialize from JSON', () => {
      const date = new Date('2023-01-01');
      const data = {
        name: 'Alice',
        balance: 100,
        createdAt: date
      };
      
      const user = User.fromJSON(data);
      expect(user.name).toBe('Alice');
      expect(user.balance).toBe(100);
      expect(user.createdAt).toEqual(date);
    });
  });
});
