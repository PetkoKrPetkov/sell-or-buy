import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth-service.service';

describe('AuthService', () => {
  const USER_KEY = '[user]';

  beforeEach(() => {
    localStorage.removeItem(USER_KEY);
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
  });

  afterEach(() => localStorage.removeItem(USER_KEY));

  it('should start logged out without a stored user', () => {
    expect(TestBed.inject(AuthService).isLogged).toBeFalse();
  });

  it('should restore a valid stored user', () => {
    const user = { email: 'a@example.com', accessToken: 'token', _id: '1' };
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    const service = TestBed.inject(AuthService);

    expect(service.isLogged).toBeTrue();
    expect(service.user?.email).toBe('a@example.com');
    expect(localStorage.getItem(USER_KEY)).not.toBeNull();
  });

  const invalid: Record<string, string> = {
    'a stored HTTP error': JSON.stringify({ status: 400, message: 'Rejected' }),
    'a user without accessToken': JSON.stringify({ email: 'a@example.com' }),
    'a user without email': JSON.stringify({ accessToken: 'token' }),
    'null': 'null',
    'broken JSON': '{',
  };

  for (const [name, stored] of Object.entries(invalid)) {
    it(`should ignore and remove ${name}`, () => {
      localStorage.setItem(USER_KEY, stored);

      expect(TestBed.inject(AuthService).isLogged).toBeFalse();
      expect(localStorage.getItem(USER_KEY)).toBeNull();
    });
  }
});
