import { Debt } from '../../domain/models/Debt';
import { IDebtRepository } from '../../domain/interfaces/IDebtRepository';
import { Result } from '../../patterns/Result';

export class InMemoryDebtRepository implements IDebtRepository {
  private debts: Map<string, Debt> = new Map();

  save(debt: Debt): Result<void> {
    try {
      this.debts.set(debt.id, debt);
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findById(id: string): Result<Debt | null> {
    try {
      const debt = this.debts.get(id) || null;
      return Result.success(debt);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findByDebtor(debtor: string): Result<Debt[]> {
    try {
      const debtorDebts = Array.from(this.debts.values())
        .filter(debt => debt.debtor === debtor);

      console.log(this.debts.values());
      console.log(this.findAll());
      console.log({ debtor });
      console.log('debtor debts in repo', debtorDebts);

      return Result.success(debtorDebts);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findByCreditor(creditor: string): Result<Debt[]> {
    try {
      const creditorDebts = Array.from(this.debts.values())
        .filter(debt => debt.creditor === creditor);
      return Result.success(creditorDebts);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findByUsers(debtor: string, creditor: string): Result<Debt | null> {
    try {
      const debt = Array.from(this.debts.values())
        .find(d => d.debtor === debtor && d.creditor === creditor) || null;

      console.log(this.debts.values());
      console.log(this.findAll());
      console.log({ debtor, creditor });
      console.log('debt in repo', debt);

      return Result.success(debt);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findAll(): Result<Debt[]> {
    try {
      const debts = Array.from(this.debts.values());
      return Result.success(debts);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  delete(id: string): Result<void> {
    try {
      this.debts.delete(id);
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  deletePaidOffDebts(): Result<void> {
    try {
      for (const [id, debt] of this.debts) {
        if (debt.isPaidOff()) {
          this.debts.delete(id);
        }
      }
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  clear(): void {
    this.debts.clear();
  }
}
