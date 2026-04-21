import { Debt } from '../domain/models/Debt';
import { IDebtRepository } from '../domain/interfaces/IDebtRepository';
import { Result } from '../patterns/Result';
import { Logger } from '../infrastructure/logging/Logger';
import { BusinessError } from '../errors/BusinessError';

// Simple UUID generator
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export class DebtService {
  private logger = Logger.getInstance();

  constructor(
    private debtRepository: IDebtRepository
  ) {}

  createDebt(debtor: string, creditor: string, amount: number): Result<Debt> {
    try {
      if (amount <= 0) {
        return Result.failure(new BusinessError('Debt amount must be positive'));
      }

      if (debtor === creditor) {
        return Result.failure(new BusinessError('Cannot create debt to yourself'));
      }

      // Check if debt already exists
      const existingDebtResult = this.debtRepository.findByUsers(debtor, creditor);
      if (existingDebtResult.isFailure()) {
        return Result.failure(existingDebtResult.getError());
      }

      const existingDebt = existingDebtResult.getValue();
      if (existingDebt) {
        // Add to existing debt
        existingDebt.increaseAmount(amount);
        const saveResult = this.debtRepository.save(existingDebt);
        if (saveResult.isFailure()) {
          return Result.failure(saveResult.getError());
        }
        this.logger.info(`Updated existing debt: ${debtor} owes ${creditor} $${existingDebt.amount}`);
        return Result.success(existingDebt);
      }

      // Create new debt
      const debt = new Debt(generateId(), debtor, creditor, amount);
      const saveResult = this.debtRepository.save(debt);
      if (saveResult.isFailure()) {
        return Result.failure(saveResult.getError());
      }

      this.logger.info(`Created new debt: ${debtor} owes ${creditor} $${amount}`);
      return Result.success(debt);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  reduceDebt(debtor: string, creditor: string, amount: number): Result<Debt> {
    try {
      if (amount <= 0) {
        return Result.failure(new BusinessError('Reduction amount must be positive'));
      }

      const debtResult = this.debtRepository.findByUsers(debtor, creditor);
      if (debtResult.isFailure()) {
        return Result.failure(debtResult.getError());
      }

      const debt = debtResult.getValue();
      if (!debt) {
        return Result.failure(new BusinessError('No debt found between these users'));
      }

      debt.reduceAmount(amount);
      
      const saveResult = this.debtRepository.save(debt);
      if (saveResult.isFailure()) {
        return Result.failure(saveResult.getError());
      }

      if (debt.isPaidOff()) {
        this.logger.info(`Debt fully paid: ${debtor} paid off debt to ${creditor}`);
        // Delete paid off debt
        this.debtRepository.delete(debt.id);
      } else {
        this.logger.info(`Debt reduced: ${debtor} now owes ${creditor} $${debt.amount}`);
      }

      return Result.success(debt);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getDebtsOwedByUser(debtor: string): Result<Debt[]> {
    try {
      return this.debtRepository.findByDebtor(debtor);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getDebtsOwedToUser(creditor: string): Result<Debt[]> {
    try {
      return this.debtRepository.findByCreditor(creditor);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getTotalDebtOwedByUser(debtor: string): Result<number> {
    try {
      const debtsResult = this.getDebtsOwedByUser(debtor);
      if (debtsResult.isFailure()) {
        return Result.failure(debtsResult.getError());
      }

      const total = debtsResult.getValue().reduce((sum, debt) => sum + debt.amount, 0);
      return Result.success(total);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getTotalDebtOwedToUser(creditor: string): Result<number> {
    try {
      const debtsResult = this.getDebtsOwedToUser(creditor);
      if (debtsResult.isFailure()) {
        return Result.failure(debtsResult.getError());
      }

      const total = debtsResult.getValue().reduce((sum, debt) => sum + debt.amount, 0);
      return Result.success(total);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  // Get debts in FIFO order for repayment
  getDebtsForRepayment(debtor: string): Result<Debt[]> {
    try {
      const debtsResult = this.getDebtsOwedByUser(debtor);
      if (debtsResult.isFailure()) {
        return Result.failure(debtsResult.getError());
      }

      // Sort by creation date (FIFO)
      const sortedDebts = debtsResult.getValue()
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

      return Result.success(sortedDebts);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  // Check if user owes money to another user
  hasDebt(debtor: string, creditor: string): Result<boolean> {
    try {
      console.log('all debt', this.debtRepository.findAll());
      const debtResult = this.debtRepository.findByUsers(debtor, creditor);

      console.log('debtResult service', debtResult);
      if (debtResult.isFailure()) {
        return Result.failure(debtResult.getError());
      }

      const debt = debtResult.getValue();
      return Result.success(debt !== null && !debt.isPaidOff());
    } catch (error) {
      return Result.failure(error as Error);
    }
  }
}
