import { User } from '../domain/models/User';
import { Transaction, TransactionType } from '../domain/models/Transaction';
import { IUserRepository } from '../domain/interfaces/IUserRepository';
import { ITransactionRepository } from '../domain/interfaces/ITransactionRepository';
import { DebtService } from './DebtService';
import { Result } from '../patterns/Result';
import { Logger } from '../infrastructure/logging/Logger';
import { ValidationError } from '../errors/ValidationError';

// Simple UUID generator
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export class TransactionService {
  private logger = Logger.getInstance();

  constructor(
    private userRepository: IUserRepository,
    private transactionRepository: ITransactionRepository,
    private debtService: DebtService
  ) {}

  transfer(fromUser: string, toUser: string, amount: number): Result<string[]> {
    try {
      if (amount <= 0) {
        return Result.failure(new ValidationError('Transfer amount must be positive'));
      }

      if (fromUser === toUser) {
        return Result.failure(new ValidationError('Cannot transfer to yourself'));
      }

      const fromUserResult = this.userRepository.findByName(fromUser);
      const toUserResult = this.userRepository.findByName(toUser);

      if (fromUserResult.isFailure()) {
        return Result.failure(fromUserResult.getError());
      }
      if (toUserResult.isFailure()) {
        return Result.failure(toUserResult.getError());
      }

      let sender = fromUserResult.getValue();
      let receiver = toUserResult.getValue();

      if (!sender) {
        return Result.failure(new ValidationError('Sender not found'));
      }

      // Create receiver if doesn't exist
      if (!receiver) {
        receiver = new User(toUser);
        const saveResult = this.userRepository.save(receiver);
        if (saveResult.isFailure()) {
          return Result.failure(saveResult.getError());
        }
        this.logger.info(`Created new user during transfer: ${toUser}`);
      }

      const messages: string[] = [];

      // Check if receiver owes money to sender (debt cancellation scenario)
      const debtResult = this.debtService.hasDebt(toUser, fromUser);
      if (debtResult.isFailure()) {
        return Result.failure(debtResult.getError());
      }

      console.log('debtResult', debtResult);
      // Check if receiver owes money to sender
      if (debtResult.getValue()) {
        // Get the debt amount
        const debtsResult = this.debtService.getDebtsOwedByUser(toUser);
        if (debtsResult.isFailure()) {
          return Result.failure(debtsResult.getError());
        }

        const userDebts = debtsResult.getValue();
        const debtToSender = userDebts.find(d => d.creditor === fromUser);
        
        console.log('debtToSender', debtToSender);
        if (debtToSender) {
          const reductionAmount = Math.min(amount, debtToSender.amount);
          
          // Reduce the debt
          const reduceDebtResult = this.debtService.reduceDebt(toUser, fromUser, reductionAmount);
          if (reduceDebtResult.isFailure()) {
            return Result.failure(reduceDebtResult.getError());
          }

          messages.push(`Your balance is $${sender.balance}`);
          
          if (reductionAmount < amount) {
            // Transfer remaining amount after debt cancellation
            const remainingAmount = amount - reductionAmount;
            const transferResult = this.performTransfer(sender, receiver, remainingAmount);
            if (transferResult.isFailure()) {
              return Result.failure(transferResult.getError());
            }
            messages.push(`Transferred $${remainingAmount} to ${toUser}`);
          }

          // Update owed message
          const updatedDebtResult = this.debtService.hasDebt(toUser, fromUser);
          if (updatedDebtResult.isFailure()) {
            return Result.failure(updatedDebtResult.getError());
          }

          if (updatedDebtResult.getValue()) {
            const totalDebtResult = this.debtService.getTotalDebtOwedByUser(toUser);
            if (totalDebtResult.isFailure()) {
              return Result.failure(totalDebtResult.getError());
            }
            messages.push(`Owed $${totalDebtResult.getValue()} to ${toUser}`);
          }

          return Result.success(messages);
        }
      }
      
      // Check if transfer would cause overdraft
      if (sender.balance < amount) {
        const overdraftAmount = amount - sender.balance;
        
        // Transfer available amount first
        const transferResult = this.performTransfer(sender, receiver, sender.balance);
        if (transferResult.isFailure()) {
          return Result.failure(transferResult.getError());
        }

        messages.push(`Transferred $${sender.balance} to ${toUser}`);
        
        // Set balance to 0 and create debt
        sender.setBalance(0);
        
        const debtResult = this.debtService.createDebt(fromUser, toUser, overdraftAmount);
        if (debtResult.isFailure()) {
          return Result.failure(debtResult.getError());
        }

        messages.push(`Owed $${overdraftAmount} to ${toUser}`);
        messages.push(`your balance is $${sender.balance}`);
      } else {
        // Normal transfer (no overdraft)
        const transferResult = this.performTransfer(sender, receiver, amount);
        if (transferResult.isFailure()) {
          return Result.failure(transferResult.getError());
        }

        messages.push(`Transferred $${amount} to ${toUser}`);
        messages.push(`your balance is $${sender.balance}`);
      }

      // Save updated users
      const saveSenderResult = this.userRepository.save(sender);
      const saveReceiverResult = this.userRepository.save(receiver);

      if (saveSenderResult.isFailure()) {
        return Result.failure(saveSenderResult.getError());
      }
      if (saveReceiverResult.isFailure()) {
        return Result.failure(saveReceiverResult.getError());
      }

      return Result.success(messages);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  private performTransfer(sender: User, receiver: User, amount: number): Result<void> {
    try {
      const transferAmount = Math.min(amount, sender.balance);
      
      sender.subtractFromBalance(transferAmount);
      receiver.addToBalance(transferAmount);

      // Create transaction record
      const transaction = new Transaction(
        generateId(),
        TransactionType.TRANSFER,
        sender.name,
        transferAmount,
        receiver.name,
        new Date(),
        `Transferred $${transferAmount} to ${receiver.name}`
      );

      const saveResult = this.transactionRepository.save(transaction);
      if (saveResult.isFailure()) {
        return Result.failure(saveResult.getError());
      }

      this.logger.info(`Transfer: ${sender.name} transferred $${transferAmount} to ${receiver.name}`);
      
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getTransactionHistory(username: string): Result<Transaction[]> {
    try {
      return this.transactionRepository.findByUser(username);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }
}

