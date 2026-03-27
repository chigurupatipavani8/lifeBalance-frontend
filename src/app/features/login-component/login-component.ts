import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-auth',
  templateUrl: './login-component.html',
  imports: [
    CommonModule,
    FormsModule
  ]
})
export class LoginComponent {

  isLoginMode = true;

  name = '';
  email = '';
  password = '';

  constructor(private authService: AuthService,
    private router: Router) {}

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
  }

  login() {

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: () => {
  
        console.log("Login success");
  
        this.router.navigate(['/dashboard']);   // ✅ redirect
  
      },
      error: (err) => {
        console.error("Login failed", err);
      }
    });
  
  }

  register() {

    this.authService.register({
      name: this.name,
      email: this.email,
      password: this.password
    }).subscribe({
      next: () => {
        alert("Registration successful");
        this.isLoginMode = true;
      },
      error: (err) => {
        console.error("Registration failed", err);
      }
    });

  }

}