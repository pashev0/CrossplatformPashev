import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';

import {
  Kind,
  Command,
  Robot,
  Cell,
  Trip,
  EntityByKind,
  Mutation,
  Details,
  Fleet,
  Usage,
  WorkspaceData,
  AnalyticsData,
} from '../models/robot.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/';
  data(): Observable<WorkspaceData> {
    return forkJoin({
      Robots: this.http.get<Robot[]>('/api/Robots'),
      MapNodes: this.http.get<Cell[]>('/api/MapNodes'),
      Routes: this.http.get<Trip[]>('/api/Routes'),
    });
  }
  get<K extends Kind>(kind: K, id: number): Observable<EntityByKind[K]> {
    return this.http.get<EntityByKind[K]>(this.base + kind + '/' + id);
  }
  create({ kind, body }: Mutation): Observable<EntityByKind[Kind]> {
    return this.http.post<EntityByKind[Kind]>(this.base + kind, body);
  }
  update(id: number, { kind, body }: Mutation): Observable<void> {
    return this.http.put<void>(this.base + kind + '/' + id, body);
  }
  remove(kind: Kind, id: number): Observable<void> {
    return this.http.delete<void>(this.base + kind + '/' + id);
  }
  command(id: number, action: Command): Observable<Trip> {
    return this.http.post<Trip>('/api/Routes/' + id + '/' + action, {});
  }
  reports(): Observable<AnalyticsData> {
    const url = '/api/Analytics/';
    return forkJoin({
      fleet: this.http.get<Fleet[]>(url + 'robots-with-routes'),
      details: this.http.get<Details[]>(url + 'routes-details'),
      free: this.http.get<Robot[]>(url + 'available-robots'),
      usage: this.http.get<Usage[]>(url + 'most-used-nodes'),
    });
  }
}
