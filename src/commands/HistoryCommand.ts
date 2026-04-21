import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { TransactionService } from '../services/TransactionService';
import { Result } from '../patterns/Result';
import { TransactionType } from '../domain/models/Transaction';

export class HistoryCommand implements ICommand {
  constructor(
    private authService: AuthService,
    private transactionService: TransactionService
  ) {}

  execute(args: string[]): Result<string[]> {
    if (args.length !== 0) {
      return Result.failure(new Error('Usage: history'));
    }

    const userResult = this.authService.getCurrentUser();
    if (userResult.isFailure()) {
      return Result.failure(userResult.getError());
    }

    const user = userResult.getValue();
    const transactionsResult = this.transactionService.getTransactionHistory(user.name);
    
    if (transactionsResult.isFailure()) {
      return Result.failure(transactionsResult.getError());
    }

    const transactions = transactionsResult.getValue();
    const messages: string[] = [];

    if (transactions.length === 0) {
      messages.push('No transactions found.');
      return Result.success(messages);
    }

    messages.push('Transaction History:');
    messages.push('-------------------');

    // Sort transactions by timestamp (most recent first)
    const sortedTransactions = transactions.sort((a, b) => 
      b.timestamp.getTime() - a.timestamp.getTime()
    );

    sortedTransactions.forEach((transaction, index) => {
      const date = transaction.timestamp.toLocaleDateString();
      const time = transaction.timestamp.toLocaleTimeString();
      const timestamp = `${date} ${time}`;
      
      let transactionInfo = '';
      
      switch (transaction.type) {
        case TransactionType.DEPOSIT:
          transactionInfo = `Deposited $${transaction.amount}`;
          break;
        case TransactionType.WITHDRAW:
          transactionInfo = `Withdrew $${transaction.amount}`;
          break;
        case TransactionType.TRANSFER:
          if (transaction.fromUser === user.name) {
            transactionInfo = `Transferred $${transaction.amount} to ${transaction.toUser}`;
          } else {
            transactionInfo = `Received $${transaction.amount} from ${transaction.fromUser}`;
          }
          break;
      }

      messages.push(`${index + 1}. [${timestamp}] ${transactionInfo}`);
      
      if (transaction.description) {
        messages.push(`   Description: ${transaction.description}`);
      }
    });

    messages.push('-------------------');
    messages.push(`Total transactions: ${transactions.length}`);

    return Result.success(messages);
  }
}
