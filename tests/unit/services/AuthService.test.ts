import { AuthService } from '../../../src/services/AuthService';
import { User } from '../../../src/domain/models/User';
import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';
import { AuthenticationError } from '../../../src/errors/AuthenticationError';

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    authService = new AuthService(userRepository);
  });

  describe('login', () => {
    it('should login existing user', () => {
      const user = new User('Alice', 100);
      userRepository.save(user);
      
      const result = authService.login('Alice');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toContain('Hello, Alice!');
      expect(result.getValue()).toContain('Your balance is $100');
      expect(authService.isLoggedIn()).toBe(true);
      expect(authService.getCurrentUsername()).toBe('Alice');
    });

    it('should create new user if not exists', () => {
      const result = authService.login('Bob');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toContain('Hello, Bob!');
      expect(result.getValue()).toContain('Your balance is $0');
      expect(authService.isLoggedIn()).toBe(true);
      
      const userResult = userRepository.findByName('Bob');
      expect(userResult.isSuccess()).toBe(true);
      expect(userResult.getValue()).toBeDefined();
    });

    it('should fail with empty username', () => {
      const result = authService.login('');
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
      expect(result.getError().message).toBe('Username cannot be empty');
    });

    it('should fail with whitespace username', () => {
      const result = authService.login('   ');
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
    });

    it('should fail if already logged in', () => {
      authService.login('Alice');
      
      const result = authService.login('Bob');
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
      expect(result.getError().message).toBe('Already logged in. Please logout first.');
    });
  });

  describe('logout', () => {
    it('should logout logged in user', () => {
      authService.login('Alice');
      
      const result = authService.logout();
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue()).toBe('Goodbye, Alice!');
      expect(authService.isLoggedIn()).toBe(false);
      expect(authService.getCurrentUsername()).toBeNull();
    });

    it('should fail if no user is logged in', () => {
      const result = authService.logout();
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
      expect(result.getError().message).toBe('No user is currently logged in');
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user if logged in', () => {
      const user = new User('Alice', 100);
      userRepository.save(user);
      authService.login('Alice');
      
      const result = authService.getCurrentUser();
      
      expect(result.isSuccess()).toBe(true);
      expect(result.getValue().name).toBe('Alice');
      expect(result.getValue().balance).toBe(100);
    });

    it('should fail if no user is logged in', () => {
      const result = authService.getCurrentUser();
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBeInstanceOf(AuthenticationError);
    });
  });

  describe('isLoggedIn', () => {
    it('should return false initially', () => {
      expect(authService.isLoggedIn()).toBe(false);
    });

    it('should return true after login', () => {
      authService.login('Alice');
      expect(authService.isLoggedIn()).toBe(true);
    });

    it('should return false after logout', () => {
      authService.login('Alice');
      authService.logout();
      expect(authService.isLoggedIn()).toBe(false);
    });
  });

  describe('getCurrentUsername', () => {
    it('should return null initially', () => {
      expect(authService.getCurrentUsername()).toBeNull();
    });

    it('should return username after login', () => {
      authService.login('Alice');
      expect(authService.getCurrentUsername()).toBe('Alice');
    });

    it('should return null after logout', () => {
      authService.login('Alice');
      authService.logout();
      expect(authService.getCurrentUsername()).toBeNull();
    });
  });
});
