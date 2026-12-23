import { Observable } from 'rxjs';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  AfterViewInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api, Cell, Robot, Kind, Entity, Input as Payload, failure } from './api';

export interface Draft {
  kind: Kind;
  entity?: Entity;
  target?: number;
}
@Component({
  selector: 'entity-editor',
  imports: [FormsModule],
  template: ` <dialog #modal (cancel)="close.emit()">
    <form #form="ngForm" (ngSubmit)="form.valid && save()" class="stack">
      <div class="between">
        <h2>{{ draft.entity ? 'Изменить' : 'Добавить' }} {{ label }}</h2>
        <button type="button" aria-label="Закрыть" (click)="close.emit()">×</button>
      </div>
      @if (draft.kind === 'Robots') {
        <label
          >Название<input
            name="name"
            required
            minlength="2"
            maxlength="80"
            [(ngModel)]="name"
            placeholder="Например, Robot-03"
        /></label>
        <label
          >Скорость, м/с<input
            name="speed"
            type="number"
            step="any"
            min="0.1"
            max="20"
            required
            [(ngModel)]="speed"
        /></label>
        <small>Название от 2 до 80 символов. Скорость от 0,1 до 20 м/с.</small>
      }
      @if (draft.kind === 'MapNodes') {
        <div class="split">
          <label
            >Координата X<input name="x" type="number" required min="0" max="1000" [(ngModel)]="x"
          /></label>
          <label
            >Координата Y<input name="y" type="number" required min="0" max="1000" [(ngModel)]="y"
          /></label>
        </div>
        <label class="inline"
          ><input name="wall" type="checkbox" [(ngModel)]="wall" /> Препятствие</label
        >
        <small>Целые числа от 0 до 1000. Координаты должны быть уникальны.</small>
      } @else {
        @if (draft.kind === 'Routes') {
          <label
            >Робот<select name="robot" required [(ngModel)]="robotId" (ngModelChange)="cellId = null">
              @for (r of robots; track r.id) {
                <option [ngValue]="r.id" [disabled]="r.status === 'Moving'">
                  {{ r.name }} · #{{ r.id }} ({{ r.x }}, {{ r.y }})
                </option>
              }
            </select></label
          >
          <div class="hint">Старт по позиции робота · № {{ start?.id ?? '—' }}</div>
        }
        <label
          >{{ draft.kind === 'Robots' ? 'Положение' : 'Цель'
          }}<select name="cell" required [(ngModel)]="cellId">
            <option [ngValue]="null">Выберите узел</option>
            @for (c of cells; track c.id) {
              @if (!c.isObstacle && (draft.kind === 'Robots' || c.id !== start?.id)) {
                <option [ngValue]="c.id">№ {{ c.id }} · ({{ c.x }}, {{ c.y }})</option>
              }
            }
          </select></label
        >
      }
      @if (form.invalid || invalid) {
        <em>Заполните поля с учётом ограничений.</em>
      }
      @if (error) {
        <em role="alert">{{ error }}</em>
      }
      <button class="primary" [disabled]="form.invalid || invalid || saving">
        {{ saving ? 'Сохранение…' : 'Сохранить' }}
      </button>
    </form>
  </dialog>`,
})
export class Editor implements AfterViewInit {
  @Input({ required: true }) draft!: Draft;
  @Input({ required: true }) robots!: Robot[];
  @Input({ required: true }) cells!: Cell[];
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<number>();
  @ViewChild('modal') modal!: ElementRef<HTMLDialogElement>;
  api = inject(Api);
  name = '';
  speed = 1;
  x = 0;
  y = 0;
  wall = false;
  robotId?: number;
  cellId: number | null = null;
  saving = false;
  error = '';
  get label() {
    return { Robots: 'робота', MapNodes: 'узел', Routes: 'маршрут' }[this.draft.kind];
  }
  get start() {
    const r = this.robots.find((r) => r.id === this.robotId);
    return this.cells.find((c) => c.x === r?.x && c.y === r?.y);
  }
  get invalid() {
    switch (this.draft.kind) {
      case 'Robots':
        return this.name.trim().length < 2;
      case 'MapNodes':
        return !Number.isInteger(this.x) || !Number.isInteger(this.y);
      case 'Routes':
        return !this.start || !this.cellId || this.cellId === this.start.id;
    }
  }
  ngOnInit() {
    const e = this.draft.entity;
    this.robotId = this.robots.find((r) => r.status !== 'Moving')?.id;
    this.cellId = this.draft.target ?? null;
    if (!e) return;
    if ('name' in e) {
      this.name = e.name;
      this.speed = e.speedMetersPerSecond;
      this.cellId = this.cells.find((c) => c.x === e.x && c.y === e.y)?.id ?? null;
    } else if ('nodeIds' in e) {
      this.robotId = e.robotId;
      this.cellId = e.endNodeId;
    } else {
      this.x = e.x;
      this.y = e.y;
      this.wall = e.isObstacle;
    }
  }
  ngAfterViewInit() {
    this.modal.nativeElement.showModal();
  }
  save() {
    if (this.invalid || this.saving) return;
    const { kind, entity } = this.draft;
    let body: Payload;
    if (kind === 'MapNodes') body = { x: this.x, y: this.y, isObstacle: this.wall };
    else if (kind === 'Robots') {
      const cell = this.cells.find((c) => c.id === this.cellId);
      if (!cell) return;
      body = { name: this.name.trim(), x: cell.x, y: cell.y, speedMetersPerSecond: this.speed };
    } else body = { robotId: this.robotId!, startNodeId: this.start!.id, endNodeId: this.cellId! };
    this.saving = true;
    const request: Observable<Entity | void> = entity
      ? this.api.update(kind, entity.id, body)
      : this.api.create(kind, body);
    request.subscribe({
      next: (result) => this.saved.emit(entity?.id || result?.id),
      error: (e) => {
        this.saving = false;
        this.error = failure(e);
      },
    });
  }
}
