import { HttpErrorResponse } from '@angular/common/http';

export function failure(error: HttpErrorResponse): string {
  const detail: unknown = error.error?.detail;
  if (typeof detail === 'string' && detail.trim()) return detail;
  switch (error.status) {
    case 0:
    case 502:
    case 503:
    case 504:
      return 'Сервер недоступен. Проверьте запуск ЛР2 на порту 5080.';
    case 400:
      return 'Проверьте значения полей.';
    case 404:
      return 'Запись не найдена. Обновите список.';
    case 409:
      return 'Операция конфликтует с текущими данными.';
    case 422:
      return 'Маршрут недоступен.';
    default:
      return 'Ошибка запроса (HTTP ' + error.status + ').';
  }
}
