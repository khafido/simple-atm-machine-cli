import * as readline from 'readline';
import { CommandParser } from './CommandParser';
import { LoginCommand } from '../commands/LoginCommand';
import { LogoutCommand } from '../commands/LogoutCommand';
import { DepositCommand } from '../commands/DepositCommand';
import { WithdrawCommand } from '../commands/WithdrawCommand';
import { TransferCommand } from '../commands/TransferCommand';
import { BalanceCommand } from '../commands/BalanceCommand';
import { DebtCommand } from '../commands/DebtCommand';
import { HistoryCommand } from '../commands/HistoryCommand';
import { HelpCommand } from '../commands/HelpCommand';
import { ExitCommand } from '../commands/ExitCommand';
import { AuthService } from '../services/AuthService';
import { AccountService } from '../services/AccountService';
import { TransactionService } from '../services/TransactionService';
import { DebtService } from '../services/DebtService';
import { InMemoryUserRepository } from '../infrastructure/repositories/InMemoryUserRepository';
import { InMemoryTransactionRepository } from '../infrastructure/repositories/InMemoryTransactionRepository';
import { InMemoryDebtRepository } from '../infrastructure/repositories/InMemoryDebtRepository';

export class CLIApplication {
  private parser!: CommandParser;
  private authService!: AuthService;
  private rl: readline.Interface;

  constructor() {
    this.setupDependencies();
    this.setupCommands();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  private setupDependencies(): void {
    const userRepository = new InMemoryUserRepository();
    const transactionRepository = new InMemoryTransactionRepository();
    const debtRepository = new InMemoryDebtRepository();

    this.authService = new AuthService(userRepository);
    const accountService = new AccountService(userRepository, transactionRepository);
    const debtService = new DebtService(debtRepository);
    const transactionService = new TransactionService(userRepository, transactionRepository, debtService);

    this.parser = new CommandParser();
    this.parser.registerCommand('login', new LoginCommand(this.authService));
    this.parser.registerCommand('logout', new LogoutCommand(this.authService));
    this.parser.registerCommand('deposit', new DepositCommand(this.authService, accountService));
    this.parser.registerCommand('withdraw', new WithdrawCommand(this.authService, accountService));
    this.parser.registerCommand('transfer', new TransferCommand(this.authService, transactionService));
    this.parser.registerCommand('balance', new BalanceCommand(this.authService, accountService, debtService));
    this.parser.registerCommand('debt', new DebtCommand(this.authService, debtService));
    this.parser.registerCommand('history', new HistoryCommand(this.authService, transactionService));
    this.parser.registerCommand('help', new HelpCommand());
    this.parser.registerCommand('exit', new ExitCommand());
  }

  private setupCommands(): void {
    // Commands are registered in setupDependencies
  }

  public start(): void {
    console.log('Welcome to the ATM CLI Application');
    console.log('Available commands: login, logout, deposit, withdraw, transfer, balance, debt, history, help, exit');
    console.log('Type "help" for command information or "exit" to quit the application');
    console.log('');

    this.prompt();
  }

  private prompt(): void {
    this.rl.question('> ', (input) => {
      this.handleInput(input);
    });
  }

  private handleInput(input: string): void {
    const parseResult = this.parser.parse(input);
    
    if (parseResult.isFailure()) {
      console.error(parseResult.getError().message);
      this.prompt();
      return;
    }

    const { command, args } = parseResult.getValue();
    const result = command.execute(args);

    if (result.isFailure()) {
      console.error(result.getError().message);
    } else {
      const output = result.getValue();
      if (typeof output === 'string') {
        if (output === 'exit' || output === 'quit' || output === 'q') {
          this.shutdown();
          return;
        }
        console.log(output);
      } else if (Array.isArray(output)) {
        output.forEach(line => console.log(line));
      }
    }

    console.log('');
    this.prompt();
  }

  private shutdown(): void {
    console.log('Goodbye!');
    this.rl.close();
    process.exit(0);
  }
}
