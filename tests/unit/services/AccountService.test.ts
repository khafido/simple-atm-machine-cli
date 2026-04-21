import { AccountService } from '../../../src/services/AccountService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../../../src/infrastructure/repositories/InMemoryTransactionRepository';
import { ValidationError } from '../../../src/errors/ValidationError';

describe('AccountService', () => {
  let accountService: AccountService;
  let userRepository: InMemoryUserRepository;
  let transactionRepository: InMemoryTransactionRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    transactionRepository = new InMemoryTransactionRepository();
    accountService = new AccountService(userRepository, transactionRepository);
  });

  describe('deposit', () => {
    let user: User;

    beforeEach(() => {
      user = new User('Alice', 100);
      userRepository.save(user);
    });

    it('should deposit positive amount', () => {
      const result = accountService.deposit('Alice', 50);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe('Your balance is $150');
      
      const updatedUserResult = userRepository.findByName('Alice');
      expect(updatedUserResult.isSuccess()).toBe(true);
      expect(updatedUserResult.getValue()!.balance).toBe(150);
    });

    it('should create transaction record', () => {
      accountService.deposit('Alice', 50);
      
      const transactions = transactionRepository.findByUser('Alice').getValue();
      expect(transactions).toHaveLength(1);
      expect(transactions[0].amount).toBe(50);
      expect(transactions[0].type).toBe('deposit');
    });

    it('should fail with negative amount', () => {
      const result = accountService.deposit('Alice', -10);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Deposit amount must be positive');
    });

    it('should fail with zero amount', () => {
      const result = accountService.deposit('Alice', 0);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Deposit amount must be positive');
    });

    it('should fail if user not found', () => {
      const result = accountService.deposit('NonExistent', 50);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('User not found');
    });
  });

  describe('withdraw', () => {
    let user: User;

    beforeEach(() => {
      user = new User('Alice', 100);
      userRepository.save(user);
    });

    it('should withdraw positive amount with sufficient balance', () => {
      const result = accountService.withdraw('Alice', 50);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe('Your balance is $50');
      
      const updatedUserResult = userRepository.findByName('Alice');
      expect(updatedUserResult.isSuccess()).toBe(true);
      expect(updatedUserResult.getValue()!.balance).toBe(50);
    });

    it('should create transaction record', () => {
      accountService.withdraw('Alice', 50);
      
      const transactions = transactionRepository.findByUser('Alice').getValue();
      expect(transactions).toHaveLength(1);
      expect(transactions[0].amount).toBe(50);
      expect(transactions[0].type).toBe('withdraw');
    });

    it('should fail with negative amount', () => {
      const result = accountService.withdraw('Alice', -10);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Withdrawal amount must be positive');
    });

    it('should fail with zero amount', () => {
      const result = accountService.withdraw('Alice', 0);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Withdrawal amount must be positive');
    });

    it('should fail with insufficient balance', () => {
      const result = accountService.withdraw('Alice', 150);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Insufficient balance');
    });

    it('should fail if user not found', () => {
      const result = accountService.withdraw('NonExistent', 50);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('User not found');
    });
  });

  describe('getBalance', () => {
    it('should return user balance', () => {
      const user = new User('Alice', 100);
      userRepository.save(user);
      
      const result = accountService.getBalance('Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe('Your balance is $100');
    });

    it('should fail if user not found', () => {
      const result = accountService.getBalance('NonExistent');
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('User not found');
    });
  });
});
