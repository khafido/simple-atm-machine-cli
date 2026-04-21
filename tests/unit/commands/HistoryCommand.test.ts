import { HistoryCommand } from '../../../src/commands/HistoryCommand';
import { AuthService } from '../../../src/services/AuthService';
import { TransactionService } from '../../../src/services/TransactionService';
import { User } from '../../../src/domain/models/User';
import { Transaction, TransactionType } from '../../../src/domain/models/Transaction';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../../../src/infrastructure/repositories/InMemoryTransactionRepository';
import { InMemoryDebtRepository } from '../../../src/infrastructure/repositories/InMemoryDebtRepository';
import { DebtService } from '../../../src/services/DebtService';

describe('HistoryCommand', () => {
  let historyCommand: HistoryCommand;
  let authService: AuthService;
  let transactionService: TransactionService;
  let userRepository: InMemoryUserRepository;
  let transactionRepository: InMemoryTransactionRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    transactionRepository = new InMemoryTransactionRepository();
    const debtRepository = new InMemoryDebtRepository();
    
    authService = new AuthService(userRepository);
    const debtService = new DebtService(debtRepository);
    transactionService = new TransactionService(userRepository, transactionRepository, debtService);
    historyCommand = new HistoryCommand(authService, transactionService);
    
    // Setup test users
    userRepository.save(new User('Alice', 100));
    userRepository.save(new User('Bob', 50));
  });

  describe('execute', () => {
    beforeEach(() => {
      authService.login('Alice');
    });

    it('should show no transactions message when user has no history', () => {
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toHaveLength(1);
      expect(messages[0]).toBe('No transactions found.');
    });

    it('should show transaction history with deposits', () => {
      // Create some test transactions
      const deposit1 = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, new Date('2023-01-01T10:00:00'), 'Test deposit 1');
      const deposit2 = new Transaction('tx2', TransactionType.DEPOSIT, 'Alice', 50, undefined, new Date('2023-01-02T15:30:00'), 'Test deposit 2');
      
      transactionRepository.save(deposit1);
      transactionRepository.save(deposit2);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      expect(messages).toContain('Transaction History:');
      expect(messages).toContain('-------------------');
      expect(messages).toContain('Deposited $100');
      expect(messages).toContain('Deposited $50');
      expect(messages).toContain('Description: Test deposit 1');
      expect(messages).toContain('Description: Test deposit 2');
      expect(messages).toContain('Total transactions: 2');
      expect(messages).toContain('-------------------');
    });

    it('should show transaction history with withdrawals', () => {
      const withdraw = new Transaction('tx1', TransactionType.WITHDRAW, 'Alice', 25, undefined, new Date('2023-01-01T10:00:00'), 'Test withdrawal');
      
      transactionRepository.save(withdraw);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Withdrew $25');
      expect(messages).toContain('Description: Test withdrawal');
    });

    it('should show transaction history with sent transfers', () => {
      const transfer = new Transaction('tx1', TransactionType.TRANSFER, 'Alice', 30, 'Bob', new Date('2023-01-01T10:00:00'), 'Test transfer');
      
      transactionRepository.save(transfer);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Transferred $30 to Bob');
      expect(messages).toContain('Description: Test transfer');
    });

    it('should show transaction history with received transfers', () => {
      const transfer = new Transaction('tx1', TransactionType.TRANSFER, 'Bob', 40, 'Alice', new Date('2023-01-01T10:00:00'), 'Test transfer to Alice');
      
      transactionRepository.save(transfer);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(messages).toContain('Received $40 from Bob');
      expect(messages).toContain('Description: Test transfer to Alice');
    });

    it('should show mixed transaction types', () => {
      const deposit = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, new Date('2023-01-01T10:00:00'));
      const withdraw = new Transaction('tx2', TransactionType.WITHDRAW, 'Alice', 25, undefined, new Date('2023-01-01T11:00:00'));
      const transferOut = new Transaction('tx3', TransactionType.TRANSFER, 'Alice', 30, 'Bob', new Date('2023-01-01T12:00:00'));
      const transferIn = new Transaction('tx4', TransactionType.TRANSFER, 'Bob', 40, 'Alice', new Date('2023-01-01T13:00:00'));
      
      transactionRepository.save(deposit);
      transactionRepository.save(withdraw);
      transactionRepository.save(transferOut);
      transactionRepository.save(transferIn);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      expect(messages).toContain('Deposited $100');
      expect(messages).toContain('Withdrew $25');
      expect(messages).toContain('Transferred $30 to Bob');
      expect(messages).toContain('Received $40 from Bob');
      expect(messages).toContain('Total transactions: 4');
    });

    it('should sort transactions by timestamp (most recent first)', () => {
      const oldTransaction = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, new Date('2023-01-01T10:00:00'));
      const newTransaction = new Transaction('tx2', TransactionType.DEPOSIT, 'Alice', 50, undefined, new Date('2023-01-02T10:00:00'));
      
      transactionRepository.save(oldTransaction);
      transactionRepository.save(newTransaction);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      // Newer transaction should appear first
      const deposit50Index = messages.findIndex(msg => msg.includes('Deposited $50'));
      const deposit100Index = messages.findIndex(msg => msg.includes('Deposited $100'));
      
      expect(deposit50Index).toBeLessThan(deposit100Index);
    });

    it('should format timestamps correctly', () => {
      const transaction = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, new Date('2023-01-01T10:30:45'), 'Test deposit');
      
      transactionRepository.save(transaction);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      expect(messages.some(msg => msg.includes('[1/1/2023 10:30:45]'))).toBe(true);
      expect(messages.some(msg => msg.includes('Deposited $100'))).toBe(true);
    });

    it('should number transactions sequentially', () => {
      const tx1 = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, new Date('2023-01-01T10:00:00'));
      const tx2 = new Transaction('tx2', TransactionType.DEPOSIT, 'Alice', 50, undefined, new Date('2023-01-02T10:00:00'));
      
      transactionRepository.save(tx1);
      transactionRepository.save(tx2);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      expect(messages.some(msg => msg.includes('1.'))).toBe(true);
      expect(messages.some(msg => msg.includes('2.'))).toBe(true);
    });

    it('should fail with arguments', () => {
      const result = historyCommand.execute(['extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: history');
    });

    it('should fail if not logged in', () => {
      authService.logout();
      
      const result = historyCommand.execute([]);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('No user is currently logged in');
    });

    it('should handle transactions without descriptions', () => {
      const transaction = new Transaction('tx1', TransactionType.DEPOSIT, 'Alice', 100, undefined, new Date('2023-01-01T10:00:00'));
      
      transactionRepository.save(transaction);
      
      const result = historyCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      expect(messages).toContain('Deposited $100');
      expect(messages.some(msg => msg.includes('Description:'))).toBe(false);
    });
  });
});
