# Лабораторная работа № 1 — ASP.NET Core MVC

**Пашев Александр Алексеевич, АС-23-04.**
Дисциплина: Технологии кроссплатформенной разработки.

Учебный проект MvcMovie — каталог фильмов с CRUD и пример Hello World, по частям 1–6 Microsoft Learn. Проект не связан с API лабораторной № 2. Реализация самостоятельная; структура соответствует учебному заданию.

## Запуск (Windows)

Установите .NET 10 SDK: https://dotnet.microsoft.com/download/dotnet/10.0.
В папке с MvcMovie.csproj выполните:

```powershell
dotnet restore
dotnet build
dotnet run --launch-profile http
```

Или откройте MvcMovie.csproj в IDE / запустите Start.cmd.

- http://localhost:5081/ — главная.
- http://localhost:5081/HelloWorld — приветствие.
- http://localhost:5081/HelloWorld/Welcome?name=Alexander&numTimes=3 — три приветствия.
- http://localhost:5081/Movies — каталог фильмов.

При первом запуске применяется миграция, создающая movies.db и три демонстрационных фильма. После перезапуска данные сохраняются. Остановка: Ctrl+C.

## Проверка CRUD

1. Откройте Movies.
2. Create New: название Example, дата 2024-01-15, жанр Drama, цена 10.50.
3. Details — просмотр.
4. Edit — измените цену на 12.75, Save.
5. Перезапустите сервер: запись должна сохраниться.
6. Delete — сначала Cancel, затем снова Delete и подтверждение.
7. Попробуйте пустое название или цену 0: форма не должна сохраниться.
8. Откройте /Movies/Details/999999 — ожидаемый HTTP 404.

Валидация реализована HTML-ограничениями и DataAnnotations на сервере. POST защищён antiforgery-токеном, который добавляет MVC Form Tag Helper.

## Структура

- Models/Movie.cs — модель фильма, Id, название, дата выхода, жанр, цена.
- Controllers/HelloWorldController.cs — методы Index и Welcome.
- Controllers/MoviesController.cs — асинхронный CRUD; GET для просмотра и открытия форм, POST для изменения данных.
- Data/MovieContext.cs — DbContext, DbSet<Movie>, настройка точности цены.
- Migrations/ — начальная схема SQLite и демонстрационные записи.
- Views/ — Razor-представления, общий Layout, общие поля формы.
- Program.cs — регистрация MVC, DbContext, маршрутизация, применение миграций.
- appsettings.json — строка подключения.
- wwwroot/css/site.css — оформление.

## Защита

MVC: Model содержит данные, View отображает данные, Controller принимает запрос и выбирает действия.
`View(movie)` передаёт объект модели в Razor.
`ModelState.IsValid` проверяет привязку полей и атрибуты валидации.
`SaveChangesAsync()` сохраняет изменения через EF Core.
`RedirectToAction(nameof(Index))` возвращает пользователя на список после POST.
`[Bind]` ограничивает принимаемые поля.
`[ValidateAntiForgeryToken]` защищает POST от подделки межсайтовых запросов.
`ViewData` передаёт имя и число приветствий в Welcome.

Материалы:
https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-mvc-app/start-mvc
https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-mvc-app/controller-methods-views

## GitHub

Распакуйте папку MvcMovie в корень CrossplatformPashev. Старые Lab1, Lab2 и Lab3 не удаляйте.
Из корня репозитория:

```powershell
git add MvcMovie
git status
git commit -m "Add Lab 1 MvcMovie CRUD tutorial"
git push
```

Проверка сборки и запуска должна быть выполнена на компьютере с .NET 10 SDK.
