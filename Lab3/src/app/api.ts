import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

export type Kind = 'Robots' | 'MapNodes' | 'Routes';
export type Command = 'start' | 'complete' | 'cancel';
export interface Point {
  id: number;
  x: number;
  y: number;
}
export interface Cell extends Point {
  isObstacle: boolean;
}
export interface Robot extends Point {
  name: string;
  speedMetersPerSecond: number;
  status: 'Idle' | 'Moving' | 'Stopped';
}
export interface Trip {
  id: number;
  robotId: number;
  startNodeId: number;
  endNodeId: number;
  nodeIds: number[];
  lengthMeters: number;
  status: 'Planned' | 'InProgress' | 'Completed' | 'Cancelled';
}
export type Entity = Robot | Cell | Trip;
export type Input =
  | Omit<Robot, 'id' | 'status'>
  | Omit<Cell, 'id'>
  | Pick<Trip, 'robotId' | 'startNodeId' | 'endNodeId'>;
interface Details extends Pick<Trip, 'nodeIds' | 'lengthMeters' | 'status'> {
  routeId: number;
  robot: string;
  start: Cell;
  end: Cell;
  estimatedTravelTimeSeconds: number;
}
interface Fleet {
  robotId: number;
  name: string;
  routeIds: number[];
}
interface Usage extends Omit<Point, 'id'> {
  nodeId: number;
  routeCount: number;
}
export const statuses: Record<string, string> = {
  Idle: 'Свободен',
  Moving: 'В пути',
  Stopped: 'Остановлен',
  Planned: 'Запланирован',
  InProgress: 'Выполняется',
  Completed: 'Завершён',
  Cancelled: 'Отменён',
  Blocked: 'Препятствие',
  Open: 'Проход',
};
export function failure(e: HttpErrorResponse): string {
  return (
    e.error?.detail ||
    (e.status === 400
      ? 'Проверьте значения полей.'
      : 'Сервер недоступен. Проверьте запуск ЛР2 на порту 5080.')
  );
}
@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  private base = '/api/';
  data() {
    return forkJoin({
      Robots: this.http.get<Robot[]>('/api/Robots'),
      MapNodes: this.http.get<Cell[]>('/api/MapNodes'),
      Routes: this.http.get<Trip[]>('/api/Routes'),
    });
  }
  get(kind: Kind, id: number) {
    return this.http.get<Entity>(this.base + kind + '/' + id);
  }
  create(kind: Kind, body: Input) {
    return this.http.post<Entity>(this.base + kind, body);
  }
  update(kind: Kind, id: number, body: Input) {
    return this.http.put<void>(this.base + kind + '/' + id, body);
  }
  remove(kind: Kind, id: number) {
    return this.http.delete<void>(this.base + kind + '/' + id);
  }
  command(id: number, action: Command) {
    return this.http.post<Trip>('/api/Routes/' + id + '/' + action, {});
  }
  reports() {
    const url = '/api/Analytics/';
    return forkJoin({
      fleet: this.http.get<Fleet[]>(url + 'robots-with-routes'),
      details: this.http.get<Details[]>(url + 'routes-details'),
      free: this.http.get<Robot[]>(url + 'available-robots'),
      usage: this.http.get<Usage[]>(url + 'most-used-nodes'),
    });
  }
}
