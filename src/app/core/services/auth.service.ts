import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { Router } from '@angular/router';
import { User, LoginRequest, RegisterRequest } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private api = 'http://localhost:8080/api/auth';

  /**
   * User state
   */
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  /**
   * LOGIN
   */
  login(data: LoginRequest): Observable<User> {

    return this.http.post<User>(
      `${this.api}/login`,
      data,
      { withCredentials: true }
    ).pipe(

      tap(user => {

        this.currentUserSubject.next(user);

        this.router.navigate(['/dashboard']);

      })

    );

  }

  /**
   * REGISTER
   */
  register(data: RegisterRequest): Observable<any> {

    return this.http.post(
      `${this.api}/register`,
      data,
      { withCredentials: true }
    );

  }

  /**
   * LOGOUT
   */
  logout(): Observable<any> {

    return this.http.post(
      `${this.api}/logout`,
      {},
      { withCredentials: true }
    ).pipe(

      tap(() => {

        this.currentUserSubject.next(null);

        this.router.navigate(['/login']);

      })

    );

  }

  /**
   * Restore session after refresh
   */
  restoreSession(): Observable<boolean> {

    return this.http.get<User>(
      `${this.api}/check`,
      { withCredentials: true }
    ).pipe(

      tap(user => {

        this.currentUserSubject.next(user);

      }),

      map(() => true),

      catchError(() => {

        this.currentUserSubject.next(null);

        return of(false);

      })

    );

  }

  /**
   * Used by route guards
   */
  isAuthenticated(): Observable<boolean> {

    return this.currentUser$.pipe(
      map(user => !!user)
    );

  }

  /**
   * Synchronous user getter
   */
  getCurrentUser(): User | null {

    return this.currentUserSubject.value;

  }

  /**
   * Role check
   */
  hasRole(role: string): boolean {

    const user = this.getCurrentUser();

    return user?.roles?.includes(role) ?? false;

  }

  /**
   * Refresh token endpoint
   */
  refreshToken(): Observable<any> {

    return this.http.post(
      `${this.api}/refresh`,
      {},
      { withCredentials: true }
    );

  }

}