import { Transaction } from '../../domain/models/Transaction';
import { ITransactionRepository } from '../../domain/interfaces/ITransactionRepository';
import { Result } from '../../patterns/Result';

export class InMemoryTransactionRepository implements ITransactionRepository {
  private transactions: Map<string, Transaction> = new Map();

  save(transaction: Transaction): Result<void> {
    try {
      this.transactions.set(transaction.id, transaction);
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findById(id: string): Result<Transaction | null> {
    try {
      const transaction = this.transactions.get(id) || null;
      return Result.success(transaction);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findByUser(username: string): Result<Transaction[]> {
    try {
      const userTransactions = Array.from(this.transactions.values())
        .filter(transaction => transaction.isInvolvingUser(username));
      return Result.success(userTransactions);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findAll(): Result<Transaction[]> {
    try {
      const transactions = Array.from(this.transactions.values());
      return Result.success(transactions);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  delete(id: string): Result<void> {
    try {
      this.transactions.delete(id);
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  clear(): void {
    this.transactions.clear();
  }
}
