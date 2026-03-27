import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Journal, JournalMood } from '../../../core/models/journal.model';
import { JournalService } from '../../../core/services/journal.service';


@Component({
  selector: 'app-journal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './journal.html',
  styleUrls: ['./journal.css']
})
export class JournalComponent implements OnInit {
  private svc     = inject(JournalService);
  private fb      = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  entries: Journal[]   = [];
  loading              = true;
  submitting           = false;
  editingId: number | null = null;
  deleteTargetId: number | null = null;
  showForm             = false;

  // search
  searchQuery          = '';
  private search$      = new Subject<string>();

  // date filter
  filterFrom           = '';
  filterTo             = '';

  moods: Array<{ value: JournalMood; emoji: string; label: string; color: string; bg: string }> = [
    { value: 'HAPPY',    emoji: '😊', label: 'Happy',    color: '#0F6E56', bg: '#E1F5EE' },
    { value: 'GRATEFUL', emoji: '🙏', label: 'Grateful', color: '#3C3489', bg: '#EEEDFE' },
    { value: 'NEUTRAL',  emoji: '😐', label: 'Neutral',  color: '#5F5E5A', bg: '#F1EFE8' },
    { value: 'SAD',      emoji: '😢', label: 'Sad',      color: '#185FA5', bg: '#E6F1FB' },
    { value: 'ANXIOUS',  emoji: '😰', label: 'Anxious',  color: '#854F0B', bg: '#FAEEDA' },
    { value: 'ANGRY',    emoji: '😡', label: 'Angry',    color: '#A32D2D', bg: '#FCEBEB' },
  ];

  form = this.fb.group({
    title:     [''],
    content:   ['', [Validators.required, Validators.minLength(10)]],
    mood:      [null as JournalMood | null],
    entryDate: [new Date().toISOString().split('T')[0]]
  });

  ngOnInit(): void {
    this.loadEntries();

    // debounced search
    this.search$.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(q => {
      if (q.trim()) {
        this.svc.search(q).subscribe(r => this.entries = r);
      } else {
        this.loadEntries();
      }
    });
  }

  loadEntries(): void {
    this.loading = true;
    const obs = (this.filterFrom && this.filterTo)
      ? this.svc.getByRange(this.filterFrom, this.filterTo)
      : this.svc.getAll();

    obs.pipe(finalize(() => {
      this.loading = false;
      this.cdr.detectChanges();        // ← added
    })).subscribe({
      next: data => {
        this.entries = data;
        this.cdr.detectChanges();      // ← added
      }
    });
  }

  saveEntry(): void {
    if (this.form.invalid) return;
    this.submitting = true;

    const payload = {
      title:     this.form.value.title   || undefined,
      content:   this.form.value.content!,
      mood:      this.form.value.mood    || undefined,
      entryDate: this.form.value.entryDate!
    };

    const obs = this.editingId
      ? this.svc.update(this.editingId, payload)
      : this.svc.create(payload);

    obs.pipe(finalize(() => {
      this.submitting = false;
      this.cdr.detectChanges();        // ← added
    })).subscribe({
      next: saved => {
        if (this.editingId) {
          const i = this.entries.findIndex(e => e.id === this.editingId);
          if (i > -1) this.entries[i] = saved;
        } else {
          this.entries.unshift(saved);
        }
        this.cancelForm();
        this.cdr.detectChanges();      // ← added
      }
    });
  }

  onSearch(q: string): void {
    this.searchQuery = q;
    this.search$.next(q);
  }

  applyDateFilter(): void {
    if (this.filterFrom && this.filterTo) this.loadEntries();
  }

  clearDateFilter(): void {
    this.filterFrom = '';
    this.filterTo   = '';
    this.loadEntries();
  }

  // ── form ──
  openNew(): void {
    this.editingId = null;
    this.form.reset({
      entryDate: new Date().toISOString().split('T')[0]
    });
    this.showForm = true;
  }

  editEntry(entry: Journal): void {
    this.editingId = entry.id;
    this.form.patchValue({
      title:     entry.title ?? '',
      content:   entry.content,
      mood:      entry.mood ?? null,
      entryDate: entry.entryDate
    });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm(): void {
    this.showForm  = false;
    this.editingId = null;
    this.form.reset();
  }


  // ── delete ──
  confirmDelete(id: number): void { this.deleteTargetId = id; }
  cancelDelete(): void            { this.deleteTargetId = null; }

  doDelete(): void {
    if (!this.deleteTargetId) return;
    const id = this.deleteTargetId;
    this.svc.delete(id).subscribe({
      next: () => {
        this.entries = this.entries.filter(e => e.id !== id);
        this.deleteTargetId = null;
      }
    });
  }

  // ── helpers ──
  getMood(value?: JournalMood | null) {
    return this.moods.find(m => m.value === value);
  }

  selectMood(value: JournalMood): void {
    const current = this.form.value.mood;
    this.form.patchValue({ mood: current === value ? null : value });
  }

  accentColor(entry: Journal): string {
    const map: Record<JournalMood, string> = {
      HAPPY: '#1D9E75', GRATEFUL: '#534AB7', NEUTRAL: '#888780',
      SAD: '#378ADD',   ANXIOUS:  '#BA7517', ANGRY:   '#E24B4A'
    };
    return entry.mood ? map[entry.mood] : '#888780';
  }

  scoreColor(score?: number): string {
    if (!score) return '#888780';
    if (score >= 70) return '#0F6E56';
    if (score >= 40) return '#854F0B';
    return '#A32D2D';
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-US',
      { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
  }

  get charCount(): number { return this.form.value.content?.length ?? 0; }

  get today(): string { return new Date().toISOString().split('T')[0]; }

  trackEntry(_: number, e: Journal) { return e.id; }
}