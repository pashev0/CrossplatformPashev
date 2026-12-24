using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace PashevLab1CDT.Models;

public sealed class RobotRoute : IValidatableObject
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Введите название маршрута.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "От 2 до 80 символов.")]
    [Display(Name = "Маршрут")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Введите имя робота.")]
    [StringLength(60, MinimumLength = 2, ErrorMessage = "От 2 до 60 символов.")]
    [Display(Name = "Робот")]
    public string RobotName { get; set; } = string.Empty;

    [BindRequired]
    [Range(0, 1000, ErrorMessage = "Координата от 0 до 1000.")]
    [Display(Name = "Начало X")]
    public int StartX { get; set; }

    [BindRequired]
    [Range(0, 1000, ErrorMessage = "Координата от 0 до 1000.")]
    [Display(Name = "Начало Y")]
    public int StartY { get; set; }

    [BindRequired]
    [Range(0, 1000, ErrorMessage = "Координата от 0 до 1000.")]
    [Display(Name = "Цель X")]
    public int EndX { get; set; }

    [BindRequired]
    [Range(0, 1000, ErrorMessage = "Координата от 0 до 1000.")]
    [Display(Name = "Цель Y")]
    public int EndY { get; set; }

    [BindRequired]
    [Range(0.1, 20, ErrorMessage = "Скорость от 0,1 до 20 м/с.")]
    [Display(Name = "Скорость, м/с")]
    public double Speed { get; set; } = 1;

    // Движение по двум взаимно перпендикулярным осям без препятствий.
    public int CalculateLength() => Math.Abs(EndX - StartX) + Math.Abs(EndY - StartY);

    public double CalculateTravelTime() => CalculateLength() / Speed;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Name.Trim().Length < 2)
            yield return new ValidationResult("Введите название от двух символов.", [nameof(Name)]);
        if (RobotName.Trim().Length < 2)
            yield return new ValidationResult("Введите имя от двух символов.", [nameof(RobotName)]);
        if (!double.IsFinite(Speed))
            yield return new ValidationResult("Скорость должна быть конечным числом.", [nameof(Speed)]);
        if (StartX == EndX && StartY == EndY)
            yield return new ValidationResult("Начальная и конечная точки должны различаться.");
    }
}
