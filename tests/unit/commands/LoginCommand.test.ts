import { LoginCommand } from '../../../src/commands/LoginCommand';
import { AuthService } from '../../../src/services/AuthService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { AuthenticationError } from '../../../src/errors/AuthenticationError';

describe('LoginCommand', () => {
  let loginCommand: LoginCommand;
  let authService: AuthService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    authService = new AuthService(userRepository);
    loginCommand = new LoginCommand(authService);
  });

  describe('execute', () => {
    it('should login with valid username', () => {
      const result = loginCommand.execute(['Alice']);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toContain('Hello, Alice!');
      expect(result.getValue()).toContain('Your balance is $0');
    });

    it('should login existing user', () => {
      const user = new User('Alice', 100);
      userRepository.save(user);
      
      const result = loginCommand.execute(['Alice']);
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toContain('Hello, Alice!');
      expect(result.getValue()).toContain('Your balance is $100');
    });

    it('should fail with no arguments', () => {
      const result = loginCommand.execute([]);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: login [username]');
    });

    it('should fail with too many arguments', () => {
      const result = loginCommand.execute(['Alice', 'extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: login [username]');
    });

    it('should fail with empty username', () => {
      const result = loginCommand.execute(['']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
      expect(result.getError().message).toBe('Username cannot be empty');
    });

    it('should fail if already logged in', () => {
      authService.login('Alice');
      
      const result = loginCommand.execute(['Bob']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
      expect(result.getError().message).toBe('Already logged in. Please logout first.');
    });
  });
});
