using System.ComponentModel.DataAnnotations;

namespace MvcMovie.Models;

public class Movie
{
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string Title { get; set; } = string.Empty;

    [Display(Name = "Release Date")]
    [DataType(DataType.Date)]
    public DateTime ReleaseDate { get; set; } = DateTime.Today;

    [Required, StringLength(40)]
    public string Genre { get; set; } = string.Empty;

    [Range(typeof(decimal), "0.01", "1000")]
    [DataType(DataType.Currency)]
    public decimal Price { get; set; }
}
