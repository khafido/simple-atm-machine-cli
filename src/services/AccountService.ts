import { IUserRepository } from '../domain/interfaces/IUserRepository';
import { ITransactionRepository } from '../domain/interfaces/ITransactionRepository';
import { Result } from '../patterns/Result';
import { Logger } from '../infrastructure/logging/Logger';
import { Transaction, TransactionType } from '../domain/models/Transaction';
import { ValidationError } from '../errors/ValidationError';

// Simple UUID generator for now
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export class AccountService {
  private logger = Logger.getInstance();

  constructor(
    private userRepository: IUserRepository,
    private transactionRepository: ITransactionRepository
  ) {}

  deposit(username: string, amount: number): Result<string> {
    try {
      if (amount <= 0) {
        return Result.failure(new ValidationError('Deposit amount must be positive'));
      }

      const userResult = this.userRepository.findByName(username);
      if (userResult.isFailure()) {
        return Result.failure(userResult.getError());
      }

      const user = userResult.getValue();
      if (!user) {
        return Result.failure(new ValidationError('User not found'));
      }

      user.addToBalance(amount);
      
      const saveResult = this.userRepository.save(user);
      if (saveResult.isFailure()) {
        return Result.failure(saveResult.getError());
      }

      const transaction = new Transaction(
        generateId(),
        TransactionType.DEPOSIT,
        username,
        amount,
        undefined,
        new Date(),
        `Deposited $${amount}`
      );

      const transactionSaveResult = this.transactionRepository.save(transaction);
      if (transactionSaveResult.isFailure()) {
        return Result.failure(transactionSaveResult.getError());
      }

      this.logger.info(`Deposit: ${username} deposited $${amount}`);
      
      return Result.success(`Your balance is $${user.balance}`);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  withdraw(username: string, amount: number): Result<string> {
    try {
      if (amount <= 0) {
        return Result.failure(new ValidationError('Withdrawal amount must be positive'));
      }

      const userResult = this.userRepository.findByName(username);
      if (userResult.isFailure()) {
        return Result.failure(userResult.getError());
      }

      const user = userResult.getValue();
      if (!user) {
        return Result.failure(new ValidationError('User not found'));
      }

      if (!user.canWithdraw(amount)) {
        return Result.failure(new ValidationError('Insufficient balance'));
      }

      user.subtractFromBalance(amount);
      
      const saveResult = this.userRepository.save(user);
      if (saveResult.isFailure()) {
        return Result.failure(saveResult.getError());
      }

      const transaction = new Transaction(
        generateId(),
        TransactionType.WITHDRAW,
        username,
        amount,
        undefined,
        new Date(),
        `Withdrew $${amount}`
      );

      const transactionSaveResult = this.transactionRepository.save(transaction);
      if (transactionSaveResult.isFailure()) {
        return Result.failure(transactionSaveResult.getError());
      }

      this.logger.info(`Withdrawal: ${username} withdrew $${amount}`);
      
      return Result.success(`Your balance is $${user.balance}`);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getBalance(username: string): Result<string> {
    try {
      const userResult = this.userRepository.findByName(username);
      if (userResult.isFailure()) {
        return Result.failure(userResult.getError());
      }

      const user = userResult.getValue();
      if (!user) {
        return Result.failure(new ValidationError('User not found'));
      }

      return Result.success(`Your balance is $${user.balance}`);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }
}
