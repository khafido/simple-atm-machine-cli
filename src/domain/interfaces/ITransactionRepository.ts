import { Transaction } from '../models/Transaction';
import { Result } from '../../patterns/Result';

export interface ITransactionRepository {
  save(transaction: Transaction): Result<void>;
  findById(id: string): Result<Transaction | null>;
  findByUser(username: string): Result<Transaction[]>;
  findAll(): Result<Transaction[]>;
  delete(id: string): Result<void>;
}
