import { Injectable } from '@angular/core';
import { Kind } from '../models/robot.models';

export type WorkspacePage = Kind | 'Map';
export type SortKey = 'id' | 'name' | 'position' | 'metric' | 'status';

export interface WorkspaceState {
  query: string;
  filter: string;
  cards: boolean;
  order: SortKey;
  direction: 1 | -1;
  selectedId: number;
}

export const filterOptions: Record<Kind, readonly string[]> = {
  Robots: ['Idle', 'Moving', 'Stopped'],
  MapNodes: ['Open', 'Blocked'],
  Routes: ['Planned', 'InProgress', 'Completed', 'Cancelled'],
};

const sortKeys: readonly SortKey[] = ['id', 'name', 'position', 'metric', 'status'];

@Injectable({ providedIn: 'root' })
export class WorkspaceStateService {
  private readonly prefix = 'vector.workspace.';
  private readonly memory = new Map<WorkspacePage, WorkspaceState>();

  load(page: WorkspacePage): WorkspaceState {
    const defaults: WorkspaceState = {
      query: '',
      filter: '',
      cards: false,
      order: 'id',
      direction: 1,
      selectedId: 0,
    };
    const cached = this.memory.get(page);
    if (cached) return { ...cached };

    try {
      const raw = sessionStorage.getItem(this.prefix + page);
      if (!raw) return defaults;
      const saved = JSON.parse(raw) as Partial<WorkspaceState> | null;
      if (!saved) return defaults;
      const kind = page === 'Map' ? 'Routes' : page;
      return {
        query: typeof saved.query === 'string' ? saved.query : defaults.query,
        filter: saved.filter && filterOptions[kind].includes(saved.filter) ? saved.filter : '',
        cards: saved.cards === true,
        order: saved.order && sortKeys.includes(saved.order) ? saved.order : defaults.order,
        direction: saved.direction === -1 ? -1 : 1,
        selectedId:
          typeof saved.selectedId === 'number' &&
          Number.isSafeInteger(saved.selectedId) &&
          saved.selectedId > 0
            ? saved.selectedId
            : defaults.selectedId,
      };
    } catch {
      return defaults;
    }
  }

  save(page: WorkspacePage, state: WorkspaceState): void {
    this.memory.set(page, { ...state });
    try {
      sessionStorage.setItem(this.prefix + page, JSON.stringify(state));
    } catch {
      // Настройки остаются доступны при переходах, даже если хранилище браузера отключено.
    }
  }
}
