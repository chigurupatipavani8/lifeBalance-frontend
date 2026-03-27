import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Journal, JournalRequest } from '../models/journal.model';

@Injectable({ providedIn: 'root' })
export class JournalService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api/journals';

  getAll(): Observable<Journal[]> {
    return this.http.get<Journal[]>(this.base);
  }

  getOne(id: number): Observable<Journal> {
    return this.http.get<Journal>(`${this.base}/${id}`);
  }

  getByRange(from: string, to: string): Observable<Journal[]> {
    return this.http.get<Journal[]>(`${this.base}/range`,
      { params: new HttpParams().set('from', from).set('to', to) });
  }

  search(keyword: string): Observable<Journal[]> {
    return this.http.get<Journal[]>(`${this.base}/search`,
      { params: new HttpParams().set('keyword', keyword) });
  }

  create(req: JournalRequest): Observable<Journal> {
    return this.http.post<Journal>(this.base, req);
  }

  update(id: number, req: JournalRequest): Observable<Journal> {
    return this.http.put<Journal>(`${this.base}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}