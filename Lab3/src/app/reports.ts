import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Api, failure, statuses } from './api';
import { catchError, of } from 'rxjs';
@Component({
  selector: 'report-page',
  imports: [AsyncPipe],
  template: ` <div class="between head">
      <h1>Аналитика</h1>
      <button (click)="reports = load()">Обновить</button>
    </div>
    @if (reports | async; as data) {
      <section class="panel">
        <h2>Параметры маршрутов</h2>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>Маршрут</th>
                <th>Робот</th>
                <th>Состояние</th>
                <th>Узлы</th>
                <th>Длина</th>
                <th>Время</th>
              </tr>
            </thead>
            <tbody>
              @for (d of data.details; track d.routeId) {
                <tr>
                  <td>№ {{ d.routeId }}</td>
                  <td>{{ d.robot }}</td>
                  <td>{{ statuses[d.status] }}</td>
                  <td>{{ d.start.id }} → {{ d.end.id }}</td>
                  <td>{{ d.lengthMeters }} м</td>
                  <td>{{ d.estimatedTravelTimeSeconds }} с</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6">Нет маршрутов</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
      <div class="cards">
        <section class="panel">
          <h2>Маршруты роботов</h2>
          @for (r of data.fleet; track r.robotId) {
            <p class="between">
              {{ r.name }}<b>{{ r.routeIds.join(', ') || 'Нет' }}</b>
            </p>
          } @empty {
            Нет роботов
          }
        </section>
        <section class="panel">
          <h2>Свободные роботы</h2>
          @for (r of data.free; track r.id) {
            <p class="between">
              {{ r.name }}<b>{{ r.speedMetersPerSecond }} м/с</b>
            </p>
          } @empty {
            Нет свободных роботов
          }
        </section>
        <section class="panel">
          <h2>Частота посещения узлов</h2>
          <small>Число сохранённых маршрутов через узел</small>
          @for (n of data.usage; track n.nodeId) {
            <p class="between">
              № {{ n.nodeId }} ({{ n.x }}, {{ n.y }})<meter
                min="0"
                [max]="data.usage[0].routeCount"
                [value]="n.routeCount"
              ></meter
              ><b>{{ n.routeCount }}</b>
            </p>
          } @empty {
            Нет данных
          }
        </section>
      </div>
    } @else {
      <p>{{ error || 'Загрузка…' }}</p>
    }`,
})
export class Reports {
  api = inject(Api);
  statuses = statuses;
  error = '';
  reports = this.load();
  load() {
    this.error = '';
    return this.api.reports().pipe(
      catchError((e) => {
        this.error = failure(e);
        return of(null);
      }),
    );
  }
}
