import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {

    return this.authService.currentUser$.pipe(

      switchMap(user => {

        /**
         * If user already exists in memory
         */
        if (user) {
          return of(true);
        }

        /**
         * If page refreshed and Angular state lost
         * restore session from backend
         */
        return this.authService.restoreSession();

      }),

      map(isAuthenticated => {

        if (isAuthenticated) {
          return true;
        }

        this.router.navigate(['/login']);
        return false;

      }),

      catchError(() => {

        this.router.navigate(['/login']);
        return of(false);

      })

    );

  }

}