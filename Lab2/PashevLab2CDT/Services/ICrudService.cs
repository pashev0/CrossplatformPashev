using PashevLab2CDT.Common;
using PashevLab2CDT.Models;

namespace PashevLab2CDT.Services;

public interface ICrudService<T, in TRequest> where T : class, IEntity
{
    IReadOnlyList<T> GetAll();
    Result<T> GetById(int id);
    Result<T> Create(TRequest request);
    Result<T> Update(int id, TRequest request);
    Result<T> Delete(int id);
}
