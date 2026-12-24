import { Observable } from 'rxjs';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  AfterViewInit,
  OnInit,
  DestroyRef,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Cell, Robot, Kind, Entity, Mutation } from '../../models/robot.models';
import { failure } from '../../shared/http-error';

export interface Draft {
  kind: Kind;
  entity?: Entity;
  target?: number;
}
@Component({
  selector: 'entity-editor',
  imports: [FormsModule],
  templateUrl: './entity-editor.component.html',
})
export class EntityEditorComponent implements OnInit, AfterViewInit {
  @Input({ required: true }) draft!: Draft;
  @Input({ required: true }) robots!: Robot[];
  @Input({ required: true }) cells!: Cell[];
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<number>();
  @ViewChild('modal') modal!: ElementRef<HTMLDialogElement>;
  private readonly api = inject(ApiService);
  private readonly destroy = inject(DestroyRef);
  name = '';
  speed: number | null = 1;
  x: number | null = 0;
  y: number | null = 0;
  wall = false;
  robotId: number | null = null;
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
  // Формируем DTO только когда все значения корректны.
  private get mutation(): Mutation | null {
    const kind = this.draft.kind;
    const goal = this.cells.find((c) => c.id === this.cellId && !c.isObstacle);
    switch (kind) {
      case 'MapNodes': {
        const { x, y } = this;
        if (
          x === null ||
          y === null ||
          !Number.isInteger(x) ||
          !Number.isInteger(y) ||
          x < 0 ||
          x > 1000 ||
          y < 0 ||
          y > 1000
        )
          return null;
        return { kind, body: { x, y, isObstacle: this.wall } };
      }
      case 'Robots': {
        const name = this.name.trim();
        const speed = this.speed;
        if (
          !goal ||
          name.length < 2 ||
          name.length > 80 ||
          speed === null ||
          !Number.isFinite(speed) ||
          speed < 0.1 ||
          speed > 20
        )
          return null;
        return { kind, body: { name, x: goal.x, y: goal.y, speedMetersPerSecond: speed } };
      }
      case 'Routes': {
        const robot = this.robots.find((r) => r.id === this.robotId && r.status !== 'Moving');
        const start = this.start;
        if (!robot || !start || start.isObstacle || !goal || start.id === goal.id) return null;
        return { kind, body: { robotId: robot.id, startNodeId: start.id, endNodeId: goal.id } };
      }
    }
  }

  get invalid(): boolean {
    return this.mutation === null;
  }

  changeRobot(id: number | null): void {
    this.robotId = id;
    if (this.cellId === this.start?.id) this.cellId = null;
  }

  cancel(event?: Event): void {
    event?.preventDefault();
    if (!this.saving) this.close.emit();
  }

  ngOnInit() {
    const e = this.draft.entity;
    this.robotId = this.robots.find((r) => r.status !== 'Moving')?.id ?? null;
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
  save(): void {
    const mutation = this.mutation;
    if (!mutation || this.saving) return;
    const entity = this.draft.entity;
    this.saving = true;
    this.error = '';
    const request: Observable<number> = entity
      ? this.api.update(entity.id, mutation).pipe(map(() => entity.id))
      : this.api.create(mutation).pipe(map((result) => result.id));
    request.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: (id) => this.saved.emit(id),
      error: (e) => {
        this.saving = false;
        this.error = failure(e);
      },
    });
  }
}
