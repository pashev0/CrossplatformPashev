import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { failure } from '../../shared/http-error';
import { statuses } from '../../shared/status-labels';
import { catchError, of } from 'rxjs';
@Component({
  selector: 'report-page',
  imports: [AsyncPipe],
  templateUrl: './reports.component.html',
})
export class ReportsComponent {
  api = inject(ApiService);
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
