import { TransferCommand } from '../../../src/commands/TransferCommand';
import { AuthService } from '../../../src/services/AuthService';
import { TransactionService } from '../../../src/services/TransactionService';
import { DebtService } from '../../../src/services/DebtService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../../../src/infrastructure/repositories/InMemoryTransactionRepository';
import { InMemoryDebtRepository } from '../../../src/infrastructure/repositories/InMemoryDebtRepository';
import { ValidationError } from '../../../src/errors/ValidationError';

describe('TransferCommand', () => {
  let transferCommand: TransferCommand;
  let authService: AuthService;
  let transactionService: TransactionService;
  let debtService: DebtService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    const transactionRepository = new InMemoryTransactionRepository();
    const debtRepository = new InMemoryDebtRepository();
    
    authService = new AuthService(userRepository);
    debtService = new DebtService(debtRepository);
    transactionService = new TransactionService(userRepository, transactionRepository, debtService);
    transferCommand = new TransferCommand(authService, transactionService);
    
    // Setup test users
    userRepository.save(new User('Alice', 100));
    userRepository.save(new User('Bob', 50));
  });

  describe('execute', () => {
    beforeEach(() => {
      authService.login('Alice');
    });

    it('should transfer valid amount', () => {
      const result = transferCommand.execute(['Bob', '50']);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Transferred $50 to Bob');
      expect(messages).toContain('your balance is $50');
    });

    it('should handle overdraft', () => {
      const result = transferCommand.execute(['Bob', '150']);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Transferred $100 to Bob');
      expect(messages).toContain('your balance is $0');
      expect(messages).toContain('Owed $50 to Bob');
    });

    it('should create new receiver if not exists', () => {
      const result = transferCommand.execute(['Charlie', '50']);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toContain('Transferred $50 to Charlie');
      
      const charlieResult = userRepository.findByName('Charlie');
      expect(charlieResult.isSuccess()).toBe(true);
      expect(charlieResult.getValue()!.balance).toBe(50);
    });

    it('should fail with no arguments', () => {
      const result = transferCommand.execute([]);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: transfer [target] [amount]');
    });

    it('should fail with one argument', () => {
      const result = transferCommand.execute(['Bob']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: transfer [target] [amount]');
    });

    it('should fail with too many arguments', () => {
      const result = transferCommand.execute(['Bob', '50', 'extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: transfer [target] [amount]');
    });

    it('should fail with empty target', () => {
      const result = transferCommand.execute(['', '50']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Target username cannot be empty');
    });

    it('should fail with empty amount', () => {
      const result = transferCommand.execute(['Bob', '']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Amount cannot be empty');
    });

    it('should fail with non-numeric amount', () => {
      const result = transferCommand.execute(['Bob', 'abc']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Amount must be a valid number');
    });

    it('should fail with negative amount', () => {
      const result = transferCommand.execute(['Bob', '-50']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Transfer amount must be positive');
    });

    it('should fail with zero amount', () => {
      const result = transferCommand.execute(['Bob', '0']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Transfer amount must be positive');
    });

    it('should fail for self-transfer', () => {
      const result = transferCommand.execute(['Alice', '50']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Cannot transfer to yourself');
    });

    it('should fail if not logged in', () => {
      authService.logout();
      
      const result = transferCommand.execute(['Bob', '50']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('No user is currently logged in');
    });
  });
});
