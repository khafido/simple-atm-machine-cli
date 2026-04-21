import { Debt } from '../models/Debt';
import { Result } from '../../patterns/Result';

export interface IDebtRepository {
  save(debt: Debt): Result<void>;
  findById(id: string): Result<Debt | null>;
  findByDebtor(debtor: string): Result<Debt[]>;
  findByCreditor(creditor: string): Result<Debt[]>;
  findByUsers(debtor: string, creditor: string): Result<Debt | null>;
  findAll(): Result<Debt[]>;
  delete(id: string): Result<void>;
  deletePaidOffDebts(): Result<void>;
}
