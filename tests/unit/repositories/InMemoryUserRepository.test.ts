import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { User } from '../../../src/domain/models/User';

describe('InMemoryUserRepository', () => {
  let repository: InMemoryUserRepository;

  beforeEach(() => {
    repository = new InMemoryUserRepository();
  });

  describe('save', () => {
    it('should save a new user', () => {
      const user = new User('Alice', 100);
      const result = repository.save(user);
      
      expect(result.isSuccess()).toBe(true);
      
      const findResult = repository.findByName('Alice');
      expect(findResult.isSuccess()).toBe(true);
      expect(findResult.getValue()).toEqual(user);
    });

    it('should update an existing user', () => {
      const user = new User('Alice', 100);
      repository.save(user);
      
      user.setBalance(150);
      const result = repository.save(user);
      
      expect(result.isSuccess()).toBe(true);
      
      const findResult = repository.findByName('Alice');
      expect(findResult.isSuccess()).toBe(true);
      expect(findResult.getValue()!.balance).toBe(150);
    });
  });

  describe('findByName', () => {
    it('should find existing user', () => {
      const user = new User('Alice', 100);
      repository.save(user);
      
      const result = repository.findByName('Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toEqual(user);
    });

    it('should return null for non-existing user', () => {
      const result = repository.findByName('NonExistent');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all users', () => {
      const alice = new User('Alice', 100);
      const bob = new User('Bob', 50);
      repository.save(alice);
      repository.save(bob);
      
      const result = repository.findAll();
      
      expect(result.isSuccess()).toBe(true);
      const users = result.getValue();
      expect(users).toHaveLength(2);
      expect(users).toContainEqual(alice);
      expect(users).toContainEqual(bob);
    });

    it('should return empty array when no users', () => {
      const result = repository.findAll();
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toHaveLength(0);
    });
  });

  describe('exists', () => {
    it('should return true for existing user', () => {
      const user = new User('Alice', 100);
      repository.save(user);
      
      const result = repository.exists('Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(true);
    });

    it('should return false for non-existing user', () => {
      const result = repository.exists('NonExistent');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(false);
    });
  });

  describe('delete', () => {
    it('should delete existing user', () => {
      const user = new User('Alice', 100);
      repository.save(user);
      
      const result = repository.delete('Alice');
      
      expect(result.isSuccess()).toBe(true);
      
      const findResult = repository.findByName('Alice');
      expect(findResult.isSuccess()).toBe(true);
      expect(findResult.getValue()).toBeNull();
    });

    it('should handle deleting non-existing user', () => {
      const result = repository.delete('NonExistent');
      
      expect(result.isSuccess()).toBe(true);
    });
  });

  describe('clear', () => {
    it('should clear all users', () => {
      const alice = new User('Alice', 100);
      const bob = new User('Bob', 50);
      repository.save(alice);
      repository.save(bob);
      
      repository.clear();
      
      const findAllResult = repository.findAll();
      expect(findAllResult.isSuccess()).toBe(true);
      expect(findAllResult.getValue()).toHaveLength(0);
    });
  });
});
