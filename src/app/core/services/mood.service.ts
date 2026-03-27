import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TodayMood } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class MoodService {

  private baseUrl = 'http://localhost:8080/api/mood';

  constructor(private http: HttpClient) {}

  getTodayMood(userId: number): Observable<TodayMood> {
    return this.http.get<TodayMood>(`${this.baseUrl}/today-mood`);
  }

  setTodayMood(userId: number, mood: TodayMood): Observable<TodayMood> {
    return this.http.post<TodayMood>(`${this.baseUrl}/today-mood`, mood);
  }
}