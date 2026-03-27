import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Habit, HabitWeeklyOverviewResponse, HabitRequest } from '../models/habit.model';

@Injectable({ providedIn: 'root' })
export class HabitService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api/habits';

  getWeeklyOverview(): Observable<HabitWeeklyOverviewResponse> {
    return this.http.get<HabitWeeklyOverviewResponse>(`${this.base}/weekly-overview`);
  }

  getAll(): Observable<Habit[]> {
    return this.http.get<Habit[]>(this.base);
  }

  create(req: HabitRequest): Observable<Habit> {
    return this.http.post<Habit>(this.base, req);
  }

  update(id: number, req: HabitRequest): Observable<Habit> {
    return this.http.put<Habit>(`${this.base}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  logHabit(habitId: number): Observable<any> {
    return this.http.post(`${this.base}/${habitId}/logs`, {
      logDate: new Date().toISOString().split('T')[0]
    });
  }

  deleteLog(habitId: number, logId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${habitId}/logs/${logId}`);
  }

  getStreak(habitId: number): Observable<any> {
    return this.http.get(`${this.base}/${habitId}/streak`);
  }
}