import { DepositCommand } from '../../../src/commands/DepositCommand';
import { AuthService } from '../../../src/services/AuthService';
import { AccountService } from '../../../src/services/AccountService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../../../src/infrastructure/repositories/InMemoryTransactionRepository';
import { ValidationError } from '../../../src/errors/ValidationError';

describe('DepositCommand', () => {
  let depositCommand: DepositCommand;
  let authService: AuthService;
  let accountService: AccountService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    const transactionRepository = new InMemoryTransactionRepository();
    authService = new AuthService(userRepository);
    accountService = new AccountService(userRepository, transactionRepository);
    depositCommand = new DepositCommand(authService, accountService);
  });

  describe('execute', () => {
    beforeEach(() => {
      authService.login('Alice');
    });

    it('should deposit valid amount', () => {
      const result = depositCommand.execute(['100']);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe('Your balance is $100');
    });

    it('should deposit decimal amount', () => {
      const result = depositCommand.execute(['50.5']);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe('Your balance is $50.5');
    });

    it('should fail with no arguments', () => {
      const result = depositCommand.execute([]);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: deposit [amount]');
    });

    it('should fail with too many arguments', () => {
      const result = depositCommand.execute(['100', 'extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: deposit [amount]');
    });

    it('should fail with empty amount', () => {
      const result = depositCommand.execute(['']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Amount cannot be empty');
    });

    it('should fail with non-numeric amount', () => {
      const result = depositCommand.execute(['abc']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(ValidationError);
      expect(result.getError().message).toBe('Amount must be a valid number');
    });

    it('should fail with negative amount', () => {
      const result = depositCommand.execute(['-50']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Deposit amount must be positive');
    });

    it('should fail with zero amount', () => {
      const result = depositCommand.execute(['0']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Deposit amount must be positive');
    });

    it('should fail if not logged in', () => {
      authService.logout();
      
      const result = depositCommand.execute(['100']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('No user is currently logged in');
    });
  });
});
