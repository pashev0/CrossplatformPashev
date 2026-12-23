using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using PashevLab2CDT.Models;
using PashevLab2CDT.Common;

namespace PashevLab2CDT.Data;

public interface IRobotRepository
{
    IReadOnlyList<T> List<T>() where T : class, IEntity;
    T? Find<T>(int id) where T : class, IEntity;
    bool Exists<T>(Expression<Func<T, bool>> predicate) where T : class, IEntity;
    void Add<T>(T entity) where T : class, IEntity;
    void Remove<T>(T entity) where T : class, IEntity;
    Result<T> Write<T>(Func<Result<T>> operation) where T : notnull;
}

public sealed class RobotRepository(RobotDbContext db) : IRobotRepository
{
    public IReadOnlyList<T> List<T>() where T : class, IEntity =>
        db.Set<T>().AsNoTracking().OrderBy(item => item.Id).ToList();

    public T? Find<T>(int id) where T : class, IEntity => db.Set<T>().Find(id);

    public bool Exists<T>(Expression<Func<T, bool>> predicate) where T : class, IEntity =>
        db.Set<T>().Any(predicate);

    public void Add<T>(T entity) where T : class, IEntity => db.Set<T>().Add(entity);
    public void Remove<T>(T entity) where T : class, IEntity => db.Set<T>().Remove(entity);

    // Проверки и изменения выполняются в одной транзакции SQLite.
    public Result<T> Write<T>(Func<Result<T>> operation) where T : notnull
    {
        using var transaction = db.Database.BeginTransaction();
        var result = operation();
        if (result is Result<T>.Success)
        {
            db.SaveChanges();
            transaction.Commit();
        }
        else
        {
            db.ChangeTracker.Clear();
        }
        return result;
    }
}
