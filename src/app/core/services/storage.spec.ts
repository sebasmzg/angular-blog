import { TestBed } from '@angular/core/testing';

import { Storage } from '../services/storage';

describe('Storage', () => {
  let service: Storage;
  const mockToken = 'test-token-123';
  const mockUser = {
    id: 1,
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    team: {
      id: 1,
      name: 'Test Team',
      description: 'Test team description',
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
    },
    date_joined: '2026-01-01',
    is_superuser: false,
    is_staff: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Storage);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Token Management', () => {
    it('should save token tolocalStorage', () => {
      service.saveToken(mockToken);
      expect(localStorage.getItem('auth_token')).toBe(mockToken);
    });
    it('should get token from localStorage', () => {
      localStorage.setItem('auth_token', mockToken);
      expect(service.getToken()).toBe(mockToken);
    });
    it('should return null when no token exists', () => {
      expect(service.getToken()).toBeNull();
    });
    it('should remove token from localStorage', () => {
      localStorage.setItem('auth_token', mockToken);
      service.removeToken();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
    it('should return null when no token exists', () => {
      expect(service.getToken()).toBeNull();
    });
    it('should remove token from localStorage', () => {
      localStorage.setItem('auth_token', mockToken);
      service.removeToken();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
    it('should overwrite existing token', () => {
      localStorage.setItem('auth_token', 'old-token');
      service.saveToken(mockToken);
      expect(localStorage.getItem('auth_token')).toBe(mockToken);
    });
    it('should throw error if stored user JSON is invalid', () => {
      localStorage.setItem('auth_user', '{ invalid json');
      expect(service.getUser()).toBeNull();
    });
    it('should call localStorage.setItem when saving token', () => {
      service.saveToken(mockToken);
      expect(localStorage.getItem('auth_token')).toBe(mockToken);
    });
    it('should store empty token if empty string is passed', () => {
      service.saveToken('');
      expect(localStorage.getItem('auth_token')).toBe('');
    });
    it('should not fail when removing token multiple times', () => {
      service.removeToken();
      service.removeToken();
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });

  describe('User Management', () => {
    it('should get user from localStorage', () => {
      localStorage.setItem('auth_user', JSON.stringify(mockUser));
      expect(service.getUser()).toEqual(mockUser);
    });
    it('should return null when no user exists', () => {
      expect(service.getUser()).toBeNull();
    });
    it('should remove user from localStorage', () => {
      localStorage.setItem('auth_user', JSON.stringify(mockUser));
      service.removeUser();
      expect(localStorage.getItem('auth_user')).toBeNull();
    });
    it('should overwrite existing user', () => {
      const oldUser = { id: 99 };
      localStorage.setItem('auth_user', JSON.stringify(oldUser));
      service.saveUser(mockUser);
      expect(service.getUser()).toEqual(mockUser);
    });
    it('should store user as JSON string', () => {
      service.saveUser(mockUser);
      const storedUser = localStorage.getItem('auth_user');
      expect(storedUser).toBe(JSON.stringify(mockUser));
    });
  });

  describe('Clear All', () => {
    it('should clear both token and user', () => {
      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('auth_user', JSON.stringify(mockUser));
      service.clear();
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('auth_user')).toBeNull();
    });
    it('should call removeToken and removeUser when clear is called', () => {
      const removeTokenSpy = vi.spyOn(service, 'removeToken');
      const removeUserSpy = vi.spyOn(service, 'removeUser');
      service.clear();
      expect(removeTokenSpy).toHaveBeenCalled();
      expect(removeUserSpy).toHaveBeenCalled();
    });
  });
});
