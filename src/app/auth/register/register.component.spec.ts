import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { RegisterComponent } from './register.component';
import { AuthModule } from '../auth.module';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AuthModule, HttpClientTestingModule, RouterTestingModule],
    });
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send the registration without logging the password', () => {
    const log = spyOn(console, 'log');
    component.form.setValue({
      email: 'a@example.com',
      passGroup: { password: 'secret', confirm_password: 'secret' },
    });
    log.calls.reset(); // the email validator logs its true/false result

    component.register();

    const req = TestBed.inject(HttpTestingController).expectOne('/api/users/register');
    expect(req.request.body).toEqual({ email: 'a@example.com', password: 'secret' });
    expect(log).not.toHaveBeenCalled();
  });
});
