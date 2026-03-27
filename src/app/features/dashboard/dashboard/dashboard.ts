import { Component, OnInit, inject, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { forkJoin } from 'rxjs';
import { DashboardService } from '../../../core/services/dashboard.service';

interface ChatMsg { role: 'USER' | 'ASSISTANT'; message: string; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit {
  @ViewChild('chatBottom') chatBottom!: ElementRef;

  private svc = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);


  // ── mood state ──
  moods = [
    { name: 'Happy',    emoji: '😊', happiness: 100 },
    { name: 'Good',     emoji: '🙂', happiness: 80 },
    { name: 'Neutral',  emoji: '😐', happiness: 50 },
    { name: 'Tired',    emoji: '😴', happiness: 20 },
    { name: 'Stressed', emoji: '😰', happiness: 0 },
  ];
  selectedMood  = '😊';
  energyLevel   = 70;
  stressLevel   = 30;
  sleepHours    = 7;
  workHours     = 8;
  savingMood    = false;
  refreshingMood = false;

  // ── habit state ──
  habits: any[]    = [];
  refreshingHabits = false;

  // ── task state ──
  tasks: any[]    = [];
  totalToday      = 0;
  completedToday  = 0;
  refreshingTasks = false;

  // ── insight / AI ──
  insightMessage    = '';
  refreshingInsight = false;
  showChat          = false;
  chatMessages: ChatMsg[] = [];
  chatInput         = '';
  sendingChat       = false;
  loadingHistory    = false;

  // ── wellness score (derived) ──
  get wellnessScore(): number {
    const habitRate = this.habits.filter(h => h.completedToday).length
      / Math.max(this.habits.length, 1);
    const taskRate  = this.completedToday / Math.max(this.totalToday, 1);
    const energy    = this.energyLevel / 100;
    const stress    = 1 - (this.stressLevel / 100);
    return Math.round(((habitRate + taskRate + energy + stress) / 4) * 100);
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadMood();
    this.loadHabits();
    this.loadTasks();
    this.loadInsight();
  }

  // ─────────────────────────────────────────
  //  MOOD
  // ─────────────────────────────────────────
  loadMood(): void {
    this.refreshingMood = true;
    this.svc.getTodayMood().pipe(
      finalize(() => {this.refreshingMood = false
        this.cdr.detectChanges();   // ensure UI updates after async load
      }
    )
    ).subscribe({
      next: mood => {
        if (mood) {
          this.selectedMood = mood.mood ?? this.selectedMood;
          this.energyLevel  = mood.energyLevel  ?? 70;
          this.stressLevel  = mood.stressLevel  ?? 30;
          this.sleepHours   = mood.sleepHours   ?? 7;
          this.workHours    = mood.workHours     ?? 8;
        }
      },
      error: () => {}   // fallback to defaults if no mood logged today
    });
  }

  saveMood(): void {
    this.savingMood = true;
    this.svc.saveMoodLog({
      moods: {
        emoji: this.selectedMood,
        name: this.moods.find(m => m.emoji === this.selectedMood)?.name ?? 'Unknown',
        happiness: this.moods.find(m => m.emoji === this.selectedMood)?.happiness ?? 0
      },
      energyLevel:  this.energyLevel,
      stressLevel:  this.stressLevel,
      sleepHours:   this.sleepHours,
      workHours:    this.workHours
    }).pipe(finalize(() => {this.savingMood = false;
      this.cdr.detectChanges();   // ensure UI updates after async load
    }))
      .subscribe();
  }

  selectMood(emoji: string): void { this.selectedMood = emoji; }
  onEnergy(e: Event): void { this.energyLevel = +(e.target as HTMLInputElement).value; }
  onStress(e: Event): void { this.stressLevel = +(e.target as HTMLInputElement).value; }

  // ─────────────────────────────────────────
  //  HABITS
  // ─────────────────────────────────────────
  loadHabits(): void {
    this.refreshingHabits = true;
    this.svc.getWeeklyHabits().pipe(
      finalize(() => {this.refreshingHabits = false
        this.cdr.detectChanges();   // ensure UI updates after async load
      
      })
    ).subscribe({
      next: res => { this.habits = res?.habits ?? []; }
    });
  }

  toggleHabit(habit: any): void {
    habit.completedToday = !habit.completedToday;
    if (habit.completedToday) {
      this.svc.logHabit(habit.habitId).subscribe({
        error: () => habit.completedToday = false   // revert on error
      });
    }
  }

  // ─────────────────────────────────────────
  //  TASKS
  // ─────────────────────────────────────────
  loadTasks(): void {
    this.refreshingTasks = true;
    this.svc.getTodayTasks().pipe(
      finalize(() => {this.refreshingTasks = false
        this.cdr.detectChanges();   // ensure UI updates after async load
      })
    ).subscribe({
      next: res => {
        this.tasks          = res?.upcomingTasks ?? [];
        this.totalToday     = res?.totalToday    ?? 0;
        this.completedToday = res?.completedToday ?? 0;
      }
    });
  }

  toggleTask(task: any): void {
    const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    this.svc.updateTaskStatus(task.id, newStatus).subscribe({
      next: updated => {
        task.status = updated.status;
        this.completedToday = this.tasks.filter(t => t.status === 'DONE').length;
      }
    });
  }

  // ─────────────────────────────────────────
  //  AI INSIGHT
  // ─────────────────────────────────────────
  loadInsight(): void {
    this.refreshingInsight = true;
    this.svc.getLatestInsight().pipe(
      finalize(() => {this.refreshingInsight = false
        this.cdr.detectChanges();   // ensure UI updates after async load
      })
    ).subscribe({
      next: res => {
        const list = Array.isArray(res) ? res : [];
        this.insightMessage = list[0]?.insightText
          ?? 'No insight yet — your AI coach is still learning your patterns.';
      },
      error: () => {
        this.insightMessage = 'AI insights will appear here once your data builds up.';
      }
    });
  }

  // ─────────────────────────────────────────
  //  AI CHAT
  // ─────────────────────────────────────────
  openChat(): void {
    this.showChat = true;
    if (this.chatMessages.length === 0) this.loadChatHistory();
  }

  closeChat(): void { this.showChat = false; }

  loadChatHistory(): void {
    this.loadingHistory = true;
    this.svc.getChatHistory().pipe(
      finalize(() => {this.loadingHistory = false;
        this.cdr.detectChanges();   // ensure UI updates after async load
      })
    ).subscribe({
      next: msgs => {
        this.chatMessages = Array.isArray(msgs) ? msgs : [];
        this.scrollToBottom();
      }
    });
  }

  sendMessage(): void {
    const text = this.chatInput.trim();
    if (!text || this.sendingChat) return;

    this.chatMessages.push({ role: 'USER', message: text });
    this.chatInput  = '';
    this.sendingChat = true;
    this.scrollToBottom();

    this.svc.sendChatMessage(text).pipe(
      finalize(() => this.sendingChat = false)
    ).subscribe({
      next: res => {
        this.chatMessages.push({
          role: 'ASSISTANT',
          message: res?.message ?? res?.content ?? ''
        });
        this.scrollToBottom();
      },
      error: () => {
        this.chatMessages.push({
          role: 'ASSISTANT',
          message: 'Sorry, I could not reach the AI coach right now. Try again shortly.'
        });
        this.scrollToBottom();
      }
    });
  }

  onChatKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.sendMessage();
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      this.chatBottom?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  trackHabit(_: number, h: any) { return h.habitId; }
  trackTask(_: number, t: any)  { return t.id; }
  trackMsg(_: number, m: ChatMsg) { return m.message; }
}