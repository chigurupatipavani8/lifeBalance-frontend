import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api';

  // ── Mood ──
  getTodayMood(): Observable<any> {
    return this.http.get(this.base + '/mood/today-mood');
  }
  saveMoodLog(payload: {
    moods: {
        name: string; emoji: string; happiness: number;
    }; energyLevel: number;
    stressLevel: number; sleepHours: number; workHours: number;
  }): Observable<any> {
    return this.http.post(this.base + '/mood/today-mood', payload);
  }

  // ── Habits ──
  getWeeklyHabits(): Observable<any> {
    return this.http.get(this.base + '/habits/weekly-overview');
  }
  logHabit(habitId: number): Observable<any> {
    return this.http.post(this.base + `/habits/${habitId}/logs`, {
      logDate: new Date().toISOString().split('T')[0]
    });
  }

  // ── Tasks ──
  getTodayTasks(): Observable<any> {
    return this.http.get(this.base + '/tasks/dashboard');
  }
  updateTaskStatus(id: number, status: string): Observable<any> {
    return this.http.patch(this.base + `/tasks/${id}/status`, { status });
  }

  // ── AI ──
  getLatestInsight(): Observable<any> {
    return this.http.get(this.base + '/ai/insights?type=DAILY');
  }
  sendChatMessage(message: string): Observable<any> {
    return this.http.post(this.base + '/ai/chat', { message });
  }
  getChatHistory(): Observable<any> {
    return this.http.get(this.base + '/ai/chat/history');
  }
}