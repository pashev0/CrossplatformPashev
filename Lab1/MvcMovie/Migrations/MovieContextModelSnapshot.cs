using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using MvcMovie.Data;

namespace MvcMovie.Migrations;

[DbContext(typeof(MovieContext))]
public class MovieContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {

        modelBuilder.HasAnnotation("ProductVersion", "10.0.16");

        modelBuilder.Entity("MvcMovie.Models.Movie", entity =>
        {
            entity.Property<int>("Id")
                .ValueGeneratedOnAdd()
                .HasColumnType("INTEGER");
            entity.Property<string>("Genre")
                .IsRequired()
                .HasMaxLength(40)
                .HasColumnType("TEXT");
            entity.Property<decimal>("Price")
                .HasPrecision(18, 2)
                .HasColumnType("TEXT");
            entity.Property<DateTime>("ReleaseDate")
                .HasColumnType("TEXT");
            entity.Property<string>("Title")
                .IsRequired()
                .HasMaxLength(100)
                .HasColumnType("TEXT");
            entity.HasKey("Id");
            entity.ToTable("Movies");
        });
    }
}
