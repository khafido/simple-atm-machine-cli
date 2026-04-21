import { TransactionService } from '../../../src/services/TransactionService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../../../src/infrastructure/repositories/InMemoryTransactionRepository';
import { InMemoryDebtRepository } from '../../../src/infrastructure/repositories/InMemoryDebtRepository';
import { DebtService } from '../../../src/services/DebtService';
import { ValidationError } from '../../../src/errors/ValidationError';

describe('TransactionService', () => {
  let transactionService: TransactionService;
  let userRepository: InMemoryUserRepository;
  let transactionRepository: InMemoryTransactionRepository;
  let debtRepository: InMemoryDebtRepository;
  let debtService: DebtService;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    transactionRepository = new InMemoryTransactionRepository();
    debtRepository = new InMemoryDebtRepository();
    debtService = new DebtService(debtRepository);
    transactionService = new TransactionService(userRepository, transactionRepository, debtService);
  });

  describe('transfer', () => {
    beforeEach(() => {
      const alice = new User('Alice', 100);
      const bob = new User('Bob', 50);
      userRepository.save(alice);
      userRepository.save(bob);
    });

    it('should transfer amount with sufficient balance', () => {
      const result = transactionService.transfer('Alice', 'Bob', 50);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Transferred $50 to Bob');
      expect(messages).toContain('your balance is $50');
      
      const aliceResult = userRepository.findByName('Alice');
      const bobResult = userRepository.findByName('Bob');
      expect(aliceResult.getValue()!.balance).toBe(50);
      expect(bobResult.getValue()!.balance).toBe(100);
    });

    it('should create transaction record', () => {
      transactionService.transfer('Alice', 'Bob', 50);
      
      const transactions = transactionRepository.findByUser('Alice').getValue();
      expect(transactions).toHaveLength(1);
      expect(transactions[0].amount).toBe(50);
      expect(transactions[0].type).toBe('transfer');
    });

    it('should handle overdraft and create debt', () => {
      const result = transactionService.transfer('Alice', 'Bob', 150);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Transferred $100 to Bob');
      expect(messages).toContain('your balance is $0');
      expect(messages).toContain('Owed $50 to Bob');
      
      const aliceResult = userRepository.findByName('Alice');
      const bobResult = userRepository.findByName('Bob');
      expect(aliceResult.getValue()!.balance).toBe(0);
      expect(bobResult.getValue()!.balance).toBe(150);
      
      const debtResult = debtRepository.findByUsers('Alice', 'Bob');
      expect(debtResult.getValue()!.amount).toBe(50);
    });

    it('should create receiver if not exists', () => {
      const result = transactionService.transfer('Alice', 'Charlie', 50);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toContain('Transferred $50 to Charlie');
      
      const charlieResult = userRepository.findByName('Charlie');
      expect(charlieResult.isSuccess()).toBe(true);
      expect(charlieResult.getValue()!.balance).toBe(50);
    });

    it('should handle debt cancellation scenario', () => {
      // Create debt from Bob to Alice first
      debtService.createDebt('Bob', 'Alice', 30);
      
      const result = transactionService.transfer('Alice', 'Bob', 50);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Your balance is $50'); // Alice's balance unchanged
      
      // Check debt was reduced
      const debtResult = debtRepository.findByUsers('Bob', 'Alice');
      expect(debtResult.getValue()).toBeNull(); // Debt should be fully paid
      
      // Check remaining amount was transferred
      const aliceResult = userRepository.findByName('Alice');
      const bobResult = userRepository.findByName('Bob');
      expect(aliceResult.getValue()!.balance).toBe(50);
      expect(bobResult.getValue()!.balance).toBe(100); // 50 + 20 remaining transfer
    });

    it('should handle partial debt cancellation', () => {
      // Create debt from Bob to Alice
      debtService.createDebt('Bob', 'Alice', 30);
      
      const result = transactionService.transfer('Alice', 'Bob', 10);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Your balance is $100'); // Alice's balance unchanged
      
      // Check debt was reduced
      const debtResult = debtRepository.findByUsers('Bob', 'Alice');
      expect(debtResult.getValue()!.amount).toBe(20); // 30 - 10 = 20
      
      // No actual transfer occurred
      const aliceResult = userRepository.findByName('Alice');
      const bobResult = userRepository.findByName('Bob');
      expect(aliceResult.getValue()!.balance).toBe(100);
      expect(bobResult.getValue()!.balance).toBe(50);
    });

    it('should fail with negative amount', () => {
      const result = transactionService.transfer('Alice', 'Bob', -10);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Transfer amount must be positive');
    });

    it('should fail with zero amount', () => {
      const result = transactionService.transfer('Alice', 'Bob', 0);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Transfer amount must be positive');
    });

    it('should fail for self-transfer', () => {
      const result = transactionService.transfer('Alice', 'Alice', 50);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Cannot transfer to yourself');
    });

    it('should fail if sender not found', () => {
      const result = transactionService.transfer('NonExistent', 'Bob', 50);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Sender not found');
    });
  });

  describe('getTransactionHistory', () => {
    beforeEach(() => {
      const alice = new User('Alice', 100);
      userRepository.save(alice);
    });

    it('should return user transaction history', () => {
      transactionService.transfer('Alice', 'Bob', 50);
      transactionService.transfer('Charlie', 'Alice', 30);
      
      const result = transactionService.getTransactionHistory('Alice');
      
      expect(result.isSuccess()).toBe(true);
      const transactions = result.getValue();
      expect(transactions).toHaveLength(2);
      expect(transactions[0].fromUser).toBe('Alice');
      expect(transactions[1].toUser).toBe('Alice');
    });

    it('should return empty for user with no transactions', () => {
      const result = transactionService.getTransactionHistory('Bob');
      
      expect(result.isSuccess()).toBe(true);
      const transactions = result.getValue();
      expect(transactions).toHaveLength(0);
    });
  });
});
