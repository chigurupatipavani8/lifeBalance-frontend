import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HttpClientModule],
  templateUrl: './app.html',
})
export class App implements OnInit {

  protected readonly title = signal('life-balance-ai');

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {

    this.authService.restoreSession().subscribe(isAuthenticated => {

      if (isAuthenticated) {
        this.router.navigate(['/dashboard']);
      } else {
        this.router.navigate(['/login']);
      }

    });

  }

}