import { DebtCommand } from '../../../src/commands/DebtCommand';
import { AuthService } from '../../../src/services/AuthService';
import { DebtService } from '../../../src/services/DebtService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryDebtRepository } from '../../../src/infrastructure/repositories/InMemoryDebtRepository';

describe('DebtCommand', () => {
  let debtCommand: DebtCommand;
  let authService: AuthService;
  let debtService: DebtService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    const debtRepository = new InMemoryDebtRepository();
    
    authService = new AuthService(userRepository);
    debtService = new DebtService(debtRepository);
    debtCommand = new DebtCommand(authService, debtService);
    
    // Setup test user
    userRepository.save(new User('Alice', 100));
  });

  describe('execute', () => {
    beforeEach(() => {
      authService.login('Alice');
    });

    it('should show no debts message when user has no debts', () => {
      const result = debtCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(1);
      expect(messages[0]).toBe('You have no debts.');
    });

    it('should show debts owed by user', () => {
      debtService.createDebt('Alice', 'Bob', 50);
      debtService.createDebt('Alice', 'Charlie', 25);
      
      const result = debtCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(3);
      expect(messages[0]).toBe('Debts you owe:');
      expect(messages[1]).toContain('$50 to Bob');
      expect(messages[1]).toContain('created on');
      expect(messages[2]).toContain('$25 to Charlie');
      expect(messages[2]).toContain('created on');
    });

    it('should show debts owed to user', () => {
      debtService.createDebt('Bob', 'Alice', 30);
      debtService.createDebt('Charlie', 'Alice', 75);
      
      const result = debtCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(3);
      expect(messages[0]).toBe('Debts owed to you:');
      expect(messages[1]).toContain('$30 from Bob');
      expect(messages[1]).toContain('created on');
      expect(messages[2]).toContain('$75 from Charlie');
      expect(messages[2]).toContain('created on');
    });

    it('should show both types of debts', () => {
      debtService.createDebt('Alice', 'Bob', 50);
      debtService.createDebt('Charlie', 'Alice', 30);
      
      const result = debtCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(4);
      expect(messages[0]).toBe('Debts you owe:');
      expect(messages[1]).toContain('$50 to Bob');
      expect(messages[2]).toBe('Debts owed to you:');
      expect(messages[3]).toContain('$30 from Charlie');
    });

    it('should format dates correctly', () => {
      const date = new Date('2023-01-01');
      const debt = debtService.createDebt('Alice', 'Bob', 50);
      
      const result = debtCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages[1]).toContain('created on 1/1/2023');
    });

    it('should fail with arguments', () => {
      const result = debtCommand.execute(['extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: debt');
    });

    it('should fail if not logged in', () => {
      authService.logout();
      
      const result = debtCommand.execute([]);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('No user is currently logged in');
    });
  });
});
