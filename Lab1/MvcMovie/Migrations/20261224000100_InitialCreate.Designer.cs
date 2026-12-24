using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using MvcMovie.Data;

namespace MvcMovie.Migrations;

[DbContext(typeof(MovieContext))]
[Migration("20261224000100_InitialCreate")]
partial class InitialCreate
{
    protected override void BuildTargetModel(ModelBuilder modelBuilder)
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
