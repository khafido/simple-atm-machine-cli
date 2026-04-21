import { DebtService } from '../../../src/services/DebtService';
import { Debt } from '../../../src/domain/models/Debt';
import { InMemoryDebtRepository } from '../../../src/infrastructure/repositories/InMemoryDebtRepository';
import { BusinessError } from '../../../src/errors/BusinessError';

describe('DebtService', () => {
  let debtService: DebtService;
  let debtRepository: InMemoryDebtRepository;

  beforeEach(() => {
    debtRepository = new InMemoryDebtRepository();
    debtService = new DebtService(debtRepository);
  });

  describe('createDebt', () => {
    it('should create new debt', () => {
      const result = debtService.createDebt('Alice', 'Bob', 100);
      
      expect(result.isSuccess()).toBe(true);
      const debt = result.getValue();
      expect(debt.debtor).toBe('Alice');
      expect(debt.creditor).toBe('Bob');
      expect(debt.amount).toBe(100);
    });

    it('should add to existing debt', () => {
      debtService.createDebt('Alice', 'Bob', 100);
      
      const result = debtService.createDebt('Alice', 'Bob', 50);
      
      expect(result.isSuccess()).toBe(true);
      const debt = result.getValue();
      expect(debt.amount).toBe(150);
    });

    it('should fail with negative amount', () => {
      const result = debtService.createDebt('Alice', 'Bob', -10);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(BusinessError);
      expect(result.getError().message).toBe('Debt amount must be positive');
    });

    it('should fail with zero amount', () => {
      const result = debtService.createDebt('Alice', 'Bob', 0);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(BusinessError);
      expect(result.getError().message).toBe('Debt amount must be positive');
    });

    it('should fail for self-debt', () => {
      const result = debtService.createDebt('Alice', 'Alice', 100);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(BusinessError);
      expect(result.getError().message).toBe('Cannot create debt to yourself');
    });
  });

  describe('reduceDebt', () => {
    beforeEach(() => {
      debtService.createDebt('Alice', 'Bob', 100);
    });

    it('should reduce debt amount', () => {
      const result = debtService.reduceDebt('Alice', 'Bob', 30);
      
      expect(result.isSuccess()).toBe(true);
      const debt = result.getValue();
      expect(debt.amount).toBe(70);
    });

    it('should pay off debt completely', () => {
      const result = debtService.reduceDebt('Alice', 'Bob', 100);
      
      expect(result.isSuccess()).toBe(true);
      const debt = result.getValue();
      expect(debt.amount).toBe(0);
      
      // Debt should be deleted
      const findResult = debtRepository.findByUsers('Alice', 'Bob');
      expect(findResult.getValue()).toBeNull();
    });

    it('should not go below zero', () => {
      const result = debtService.reduceDebt('Alice', 'Bob', 150);
      
      expect(result.isSuccess()).toBe(true);
      const debt = result.getValue();
      expect(debt.amount).toBe(0);
    });

    it('should fail with negative amount', () => {
      const result = debtService.reduceDebt('Alice', 'Bob', -10);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(BusinessError);
      expect(result.getError().message).toBe('Reduction amount must be positive');
    });

    it('should fail if debt does not exist', () => {
      const result = debtService.reduceDebt('Charlie', 'Bob', 30);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(BusinessError);
      expect(result.getError().message).toBe('No debt found between these users');
    });
  });

  describe('getDebtsOwedByUser', () => {
    beforeEach(() => {
      debtService.createDebt('Alice', 'Bob', 100);
      debtService.createDebt('Alice', 'Charlie', 50);
      debtService.createDebt('Bob', 'Alice', 25);
    });

    it('should get debts owed by user', () => {
      const result = debtService.getDebtsOwedByUser('Alice');
      
      expect(result.isSuccess()).toBe(true);
      const debts = result.getValue();
      expect(debts).toHaveLength(2);
      expect(debts[0].debtor).toBe('Alice');
      expect(debts[0].creditor).toBe('Bob');
      expect(debts[1].debtor).toBe('Alice');
      expect(debts[1].creditor).toBe('Charlie');
    });

    it('should return empty for user with no debts', () => {
      const result = debtService.getDebtsOwedByUser('Charlie');
      
      expect(result.isSuccess()).toBe(true);
      const debts = result.getValue();
      expect(debts).toHaveLength(0);
    });
  });

  describe('getDebtsOwedToUser', () => {
    beforeEach(() => {
      debtService.createDebt('Alice', 'Bob', 100);
      debtService.createDebt('Charlie', 'Bob', 50);
      debtService.createDebt('Bob', 'Alice', 25);
    });

    it('should get debts owed to user', () => {
      const result = debtService.getDebtsOwedToUser('Bob');
      
      expect(result.isSuccess()).toBe(true);
      const debts = result.getValue();
      expect(debts).toHaveLength(2);
      expect(debts[0].creditor).toBe('Bob');
      expect(debts[0].debtor).toBe('Alice');
      expect(debts[1].creditor).toBe('Bob');
      expect(debts[1].debtor).toBe('Charlie');
    });

    it('should return empty for user with no credits', () => {
      const result = debtService.getDebtsOwedToUser('Charlie');
      
      expect(result.isSuccess()).toBe(true);
      const debts = result.getValue();
      expect(debts).toHaveLength(0);
    });
  });

  describe('getTotalDebtOwedByUser', () => {
    beforeEach(() => {
      debtService.createDebt('Alice', 'Bob', 100);
      debtService.createDebt('Alice', 'Charlie', 50);
    });

    it('should calculate total debt owed by user', () => {
      const result = debtService.getTotalDebtOwedByUser('Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(150);
    });

    it('should return zero for user with no debts', () => {
      const result = debtService.getTotalDebtOwedByUser('Bob');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(0);
    });
  });

  describe('getTotalDebtOwedToUser', () => {
    beforeEach(() => {
      debtService.createDebt('Alice', 'Bob', 100);
      debtService.createDebt('Charlie', 'Bob', 50);
    });

    it('should calculate total debt owed to user', () => {
      const result = debtService.getTotalDebtOwedToUser('Bob');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(150);
    });

    it('should return zero for user with no credits', () => {
      const result = debtService.getTotalDebtOwedToUser('Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(0);
    });
  });

  describe('hasDebt', () => {
    beforeEach(() => {
      debtService.createDebt('Alice', 'Bob', 100);
    });

    it('should return true for existing debt', () => {
      const result = debtService.hasDebt('Alice', 'Bob');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(true);
    });

    it('should return false for non-existing debt', () => {
      const result = debtService.hasDebt('Bob', 'Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(false);
    });

    it('should return false for paid off debt', () => {
      debtService.reduceDebt('Alice', 'Bob', 100);
      
      const result = debtService.hasDebt('Alice', 'Bob');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe(false);
    });
  });

  describe('getDebtsForRepayment', () => {
    beforeEach(() => {
      // Create debts with different timestamps
      const debt1 = new Debt('debt1', 'Alice', 'Bob', 100, new Date('2023-01-01'));
      const debt2 = new Debt('debt2', 'Alice', 'Charlie', 50, new Date('2023-01-02'));
      const debt3 = new Debt('debt3', 'Alice', 'David', 75, new Date('2023-01-01T12:00:00'));
      
      debtRepository.save(debt1);
      debtRepository.save(debt2);
      debtRepository.save(debt3);
    });

    it('should return debts sorted by creation date (FIFO)', () => {
      const result = debtService.getDebtsForRepayment('Alice');
      
      expect(result.isSuccess()).toBe(true);
      const debts = result.getValue();
      expect(debts).toHaveLength(3);
      
      // Check FIFO order (earliest first)
      expect(debts[0].creditor).toBe('Bob'); // 2023-01-01
      expect(debts[1].creditor).toBe('David'); // 2023-01-01T12:00:00
      expect(debts[2].creditor).toBe('Charlie'); // 2023-01-02
    });
  });
});
