import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { Observable } from 'rxjs';
import { ApiService } from '../../services/api.service';
import {
  filterOptions,
  SortKey,
  WorkspacePage,
  WorkspaceStateService,
} from '../../services/workspace-state.service';
import { Cell, Command, Entity, Kind, Robot, WorkspaceData } from '../../models/robot.models';
import { failure } from '../../shared/http-error';
import { statuses } from '../../shared/status-labels';
import { Draft, EntityEditorComponent } from '../../components/entity-editor/entity-editor.component';

interface Row {
  id: number;
  name: string;
  position: string;
  metric: number;
  status: string;
  entity: Entity;
}
@Component({
  selector: 'work-page',
  imports: [FormsModule, RouterLink, NgTemplateOutlet, EntityEditorComponent],
  templateUrl: './workspace.component.html',
})
export class WorkspaceComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroy = inject(DestroyRef);
  private readonly stateService = inject(WorkspaceStateService);
  page: WorkspacePage = this.route.snapshot.data['page'];
  kind: Kind = this.page === 'Map' ? 'Routes' : this.page;
  title = { Map: 'Карта движения', Robots: 'Роботы', MapNodes: 'Узлы карты', Routes: 'Маршруты' }[
    this.page
  ];
  addLabel = { Robots: 'Добавить робота', MapNodes: 'Добавить узел', Routes: 'Новый маршрут' }[
    this.kind
  ];
  data: WorkspaceData = { Robots: [], MapNodes: [], Routes: [] };
  statuses = statuses;
  draft?: Draft;
  busy = false;
  error = '';
  notice = '';
  private readonly initialState = this.stateService.load(this.page);
  query = this.initialState.query;
  filter = this.initialState.filter;
  cards = this.initialState.cards;
  order = this.initialState.order;
  direction = this.initialState.direction;
  columns: { key: SortKey; label: string }[] = [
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
  options = filterOptions[this.kind];
  selectedId = Number(this.route.snapshot.queryParamMap.get('route')) || this.initialState.selectedId;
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
          this.applyData(data);
          this.busy = false;
        },
        error: (e) => this.failed(e),
      });
  }
  private applyData(data: WorkspaceData): void {
    this.data = data;
    this.target = undefined;
    this.cells = new Map(data.MapNodes.map((c) => [c.id, c]));
    this.positions.clear();
    for (const r of data.Robots) {
      const k = r.x + ',' + r.y;
      this.positions.set(k, [...(this.positions.get(k) ?? []), r]);
    }
    this.updateBounds(data.MapNodes);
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
  }

  private updateBounds(nodes: Cell[]): void {
    if (!nodes.length) {
      this.minX = 0;
      this.minY = 0;
      this.width = 7;
      this.height = 7;
      return;
    }
    let minX = nodes[0].x,
      maxX = minX;
    let minY = nodes[0].y,
      maxY = minY;
    for (const node of nodes) {
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x);
      maxY = Math.max(maxY, node.y);
    }
    this.minX = minX;
    this.minY = minY;
    this.width = maxX - minX + 1;
    this.height = maxY - minY + 1;
  }
  select(id: number) {
    this.selectedId = id;
    this.path = new Set(this.trip?.nodeIds);
    this.points = (this.trip?.nodeIds ?? [])
      .map((id) => this.cells.get(id))
      .filter((c): c is Cell => !!c)
      .map((c) => (c.x - this.minX + 0.5) * 64 + ',' + (c.y - this.minY + 0.5) * 64)
      .join(' ');
    this.rememberView();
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
  sort(key: SortKey) {
    this.direction = key === this.order ? (this.direction === 1 ? -1 : 1) : 1;
    this.order = key;
    this.rememberView();
  }

  rememberView(): void {
    this.stateService.save(this.page, {
      query: this.query,
      filter: this.filter,
      cards: this.cards,
      order: this.order,
      direction: this.direction,
      selectedId: this.selectedId,
    });
  }
  failed(e: HttpErrorResponse) {
    this.busy = false;
    this.error = failure(e);
    this.notice = '';
  }
  edit(id: number) {
    if (this.busy) return;
    this.busy = true;
    this.api
      .get(this.kind, id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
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
    request.pipe(takeUntilDestroyed(this.destroy)).subscribe({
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
  if (this.kind === 'Routes') this.selectedId = id;
  this.notice = 'Изменения сохранены';
  this.rememberView();
  this.refresh();
}

MyMessage(): void {
  alert('Поздравляю Вас с Наступающим Новым Годом!');
}
}
