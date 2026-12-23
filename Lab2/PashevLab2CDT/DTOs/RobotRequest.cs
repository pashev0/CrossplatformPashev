using System.ComponentModel.DataAnnotations;

namespace PashevLab2CDT.DTOs;

public sealed class RobotRequest
{
    [Required, StringLength(80, MinimumLength = 2)]
    public required string Name { get; init; }

    [Range(0, 1000)]
    public required int X { get; init; }

    [Range(0, 1000)]
    public required int Y { get; init; }

    [Range(0.1, 20)]
    public required double SpeedMetersPerSecond { get; init; }
}
