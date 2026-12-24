import { HttpClientModule } from '@angular/common/http';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { ApiService } from './api.service';
import { AppInterceptorProvider } from './app.interceptor';
import { AuthService } from './auth/auth-service.service';

describe('AppInterceptor', () => {
  const USER_KEY = '[user]';
  let http: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.removeItem(USER_KEY);
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [AppInterceptorProvider, { provide: Router, useValue: router }],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem(USER_KEY);
  });

  for (const action of ['login', 'register'] as const) {
    it(`should not store a user when ${action} fails`, () => {
      const auth = TestBed.inject(AuthService);
      const next = jasmine.createSpy('next');
      const error = jasmine.createSpy('error');

      auth[action]('a@example.com', 'wrong').subscribe({ next, error });
      http
        .expectOne(`http://localhost:3030/users/${action}`)
        .flush({ message: 'Rejected' }, { status: 400, statusText: 'Bad Request' });

      expect(next).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledTimes(1);
      expect(auth.isLogged).toBeFalse();
      expect(localStorage.getItem(USER_KEY)).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/error']);
    });
  }

  it('should clear an expired session and open the login page on 401', () => {
    localStorage.setItem(USER_KEY, JSON.stringify({ email: 'a@example.com', accessToken: 'expired' }));
    const auth = TestBed.inject(AuthService);
    expect(auth.isLogged).toBeTrue();
    const error = jasmine.createSpy('error');

    TestBed.inject(ApiService).deleteItem('1', 'expired').subscribe({ error });
    http
      .expectOne('http://localhost:3030/data/catalog/1')
      .flush({ message: 'Invalid' }, { status: 401, statusText: 'Unauthorized' });

    expect(error).toHaveBeenCalledTimes(1);
    expect(auth.isLogged).toBeFalse();
    expect(localStorage.getItem(USER_KEY)).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('should not log the request, which holds passwords and tokens', () => {
    const log = spyOn(console, 'log');

    TestBed.inject(AuthService).login('a@example.com', 'secret').subscribe();
    http
      .expectOne('http://localhost:3030/users/login')
      .flush({ email: 'a@example.com', accessToken: 'token' });

    expect(log).not.toHaveBeenCalled();
  });
});
