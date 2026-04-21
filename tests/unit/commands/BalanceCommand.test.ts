import { BalanceCommand } from '../../../src/commands/BalanceCommand';
import { AuthService } from '../../../src/services/AuthService';
import { AccountService } from '../../../src/services/AccountService';
import { DebtService } from '../../../src/services/DebtService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../../../src/infrastructure/repositories/InMemoryTransactionRepository';
import { InMemoryDebtRepository } from '../../../src/infrastructure/repositories/InMemoryDebtRepository';

describe('BalanceCommand', () => {
  let balanceCommand: BalanceCommand;
  let authService: AuthService;
  let accountService: AccountService;
  let debtService: DebtService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    const transactionRepository = new InMemoryTransactionRepository();
    const debtRepository = new InMemoryDebtRepository();
    
    authService = new AuthService(userRepository);
    accountService = new AccountService(userRepository, transactionRepository);
    debtService = new DebtService(debtRepository);
    balanceCommand = new BalanceCommand(authService, accountService, debtService);
    
    // Setup test user
    userRepository.save(new User('Alice', 100));
  });

  describe('execute', () => {
    beforeEach(() => {
      authService.login('Alice');
    });

    it('should show balance only when no debts', () => {
      const result = balanceCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(1);
      expect(messages[0]).toBe('Your balance is $100');
    });

    it('should show balance and debts owed by user', () => {
      debtService.createDebt('Alice', 'Bob', 50);
      
      const result = balanceCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(2);
      expect(messages[0]).toBe('Your balance is $100');
      expect(messages[1]).toBe('Owed $50 to Bob');
    });

    it('should show balance and debts owed to user', () => {
      debtService.createDebt('Bob', 'Alice', 30);
      
      const result = balanceCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(2);
      expect(messages[0]).toBe('Your balance is $100');
      expect(messages[1]).toBe('Owed $30 from Bob');
    });

    it('should show balance and both types of debts', () => {
      debtService.createDebt('Alice', 'Bob', 50);
      debtService.createDebt('Charlie', 'Alice', 30);
      
      const result = balanceCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(3);
      expect(messages[0]).toBe('Your balance is $100');
      expect(messages[1]).toBe('Owed $50 to Bob');
      expect(messages[2]).toBe('Owed $30 from Charlie');
    });

    it('should show multiple debts of same type', () => {
      debtService.createDebt('Alice', 'Bob', 50);
      debtService.createDebt('Alice', 'Charlie', 25);
      
      const result = balanceCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(3);
      expect(messages[0]).toBe('Your balance is $100');
      expect(messages[1]).toBe('Owed $50 to Bob');
      expect(messages[2]).toBe('Owed $25 to Charlie');
    });

    it('should fail with arguments', () => {
      const result = balanceCommand.execute(['extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: balance');
    });

    it('should fail if not logged in', () => {
      authService.logout();
      
      const result = balanceCommand.execute([]);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('No user is currently logged in');
    });
  });
});
