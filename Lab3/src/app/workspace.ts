import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { Observable } from 'rxjs';
import { Api, Cell, Command, Entity, Kind, Robot, Trip, failure, statuses } from './api';
import { Draft, Editor } from './editor';

interface Row {
  id: number;
  name: string;
  position: string;
  metric: number;
  status: string;
  entity: Entity;
}
type Key = Exclude<keyof Row, 'entity'>;
@Component({
  selector: 'work-page',
  imports: [FormsModule, RouterLink, NgTemplateOutlet, Editor],
  templateUrl: './workspace.html',
})
export class Workspace {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private destroy = inject(DestroyRef);
  page: Kind | 'Map' = this.route.snapshot.data['page'];
  kind: Kind = this.page === 'Map' ? 'Routes' : this.page;
  title = { Map: 'Карта движения', Robots: 'Роботы', MapNodes: 'Узлы карты', Routes: 'Маршруты' }[
    this.page
  ];
  addLabel = { Robots: 'Добавить робота', MapNodes: 'Добавить узел', Routes: 'Новый маршрут' }[
    this.kind
  ];
  data: { Robots: Robot[]; MapNodes: Cell[]; Routes: Trip[] } = { Robots: [], MapNodes: [], Routes: [] };
  statuses = statuses;
  draft?: Draft;
  busy = false;
  error = '';
  notice = '';
  query = '';
  filter = '';
  cards = false;
  order: Key = 'id';
  direction = 1;
  columns: { key: Key; label: string }[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: this.kind === 'MapNodes' ? 'Узел' : 'Робот' },
    { key: 'position', label: this.kind === 'Routes' ? 'Старт → цель' : 'Координаты' },
    {
      key: 'metric',
      label: { Robots: 'Скорость, м/с', Routes: 'Длина, м', MapNodes: 'Соседи' }[this.kind],
    },
    { key: 'status', label: 'Статус' },
  ];
  rows: Row[] = [];
  options: string[] = [];
  selectedId = Number(this.route.snapshot.queryParamMap.get('route'));
  target?: Cell;
  cells = new Map<number, Cell>();
  positions = new Map<string, Robot[]>();
  width = 7;
  height = 7;
  minX = 0;
  minY = 0;
  points = '';
  path = new Set<number>();
  ngOnInit() {
    this.refresh();
  }
  get trip() {
    return this.data.Routes.find((t) => t.id === this.selectedId);
  }
  robot(id: number) {
    return this.data.Robots.find((r) => r.id === id);
  }
  refresh() {
    this.busy = true;
    this.error = '';
    this.api
      .data()
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (data) => {
          this.data = data;
          this.busy = false;
          this.target = undefined;
          this.cells = new Map(data.MapNodes.map((c) => [c.id, c]));
          this.positions.clear();
          for (const r of data.Robots) {
            const k = r.x + ',' + r.y;
            this.positions.set(k, [...(this.positions.get(k) ?? []), r]);
          }
          this.minX = Math.min(...data.MapNodes.map((c) => c.x), 1000);
          this.minY = Math.min(...data.MapNodes.map((c) => c.y), 1000);
          this.width = Math.max(1, ...data.MapNodes.map((c) => c.x - this.minX + 1));
          this.height = Math.max(1, ...data.MapNodes.map((c) => c.y - this.minY + 1));
          this.select(this.trip?.id ?? data.Routes[0]?.id ?? 0);
          const open = new Set(data.MapNodes.filter((c) => !c.isObstacle).map((c) => c.x + ',' + c.y));
          this.rows = data[this.kind].map((entity) => {
            const { id } = entity;
            if ('name' in entity)
              return {
                id,
                name: entity.name,
                position: entity.x + ', ' + entity.y,
                metric: entity.speedMetersPerSecond,
                status: entity.status,
                entity,
              };
            if ('nodeIds' in entity)
              return {
                id,
                name: this.robot(entity.robotId)?.name ?? '—',
                position: entity.startNodeId + ' → ' + entity.endNodeId,
                metric: entity.lengthMeters,
                status: entity.status,
                entity,
              };
            const { x, y, isObstacle } = entity;
            const neighbors = [
              [x + 1, y],
              [x - 1, y],
              [x, y + 1],
              [x, y - 1],
            ].filter((pair) => open.has(pair.join(',')));
            return {
              id,
              name: 'Узел № ' + id,
              position: x + ', ' + y,
              metric: isObstacle ? 0 : neighbors.length,
              status: isObstacle ? 'Blocked' : 'Open',
              entity,
            };
          });
          this.options = [...new Set(this.rows.map((r) => r.status))];
          if (!this.options.includes(this.filter)) this.filter = '';
        },
        error: (e) => this.failed(e),
      });
  }
  select(id: number) {
    this.selectedId = id;
    this.path = new Set(this.trip?.nodeIds);
    this.points = (this.trip?.nodeIds ?? [])
      .map((id) => this.cells.get(id))
      .filter((c): c is Cell => !!c)
      .map((c) => (c.x - this.minX + 0.5) * 64 + ',' + (c.y - this.minY + 0.5) * 64)
      .join(' ');
  }
  get visible() {
    const q = this.query.trim().toLowerCase();
    return this.rows
      .filter(
        (r) =>
          (!this.filter || r.status === this.filter) &&
          [r.id, r.name, r.position, r.metric, statuses[r.status]].join(' ').toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const left = a[this.order],
          right = b[this.order];
        if (typeof left === 'number' && typeof right === 'number')
          return this.direction * (left - right);
        const label = (v: string | number) => (this.order === 'status' ? statuses[v] : String(v));
        return this.direction * label(left).localeCompare(label(right), 'ru', { numeric: true });
      });
  }
  sort(key: Key) {
    this.direction = key === this.order ? -this.direction : 1;
    this.order = key;
  }
  failed(e: HttpErrorResponse) {
    this.busy = false;
    this.error = failure(e);
    this.notice = '';
  }
  edit(id: number) {
    this.busy = true;
    this.api.get(this.kind, id).subscribe({
      next: (entity) => {
        this.busy = false;
        this.draft = { kind: this.kind, entity };
      },
      error: (e) => this.failed(e),
    });
  }
  perform(request: Observable<unknown>, message: string) {
    if (this.busy) return;
    this.busy = true;
    request.subscribe({
      next: () => {
        this.notice = message;
        this.refresh();
      },
      error: (e) => this.failed(e),
    });
  }
  remove(id: number) {
    if (confirm('Удалить запись № ' + id + '?'))
      this.perform(this.api.remove(this.kind, id), 'Запись удалена');
  }
  command(id: number, action: Command) {
    if (action === 'cancel' && !confirm('Отменить маршрут № ' + id + '?')) return;
    this.perform(
      this.api.command(id, action),
      { start: 'Движение начато', complete: 'Робот прибыл в цель', cancel: 'Маршрут отменён' }[action],
    );
  }
  saved(id: number) {
    this.draft = undefined;
    this.selectedId = id;
    this.notice = 'Изменения сохранены';
    this.query = '';
    this.filter = '';
    this.refresh();
  }
}
