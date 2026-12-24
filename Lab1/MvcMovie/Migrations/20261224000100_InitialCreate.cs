using Microsoft.EntityFrameworkCore.Migrations;

namespace MvcMovie.Migrations;

public partial class InitialCreate : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Movies",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Title = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                ReleaseDate = table.Column<DateTime>(type: "TEXT", nullable: false),
                Genre = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                Price = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_Movies", movie => movie.Id));

        migrationBuilder.InsertData(
            table: "Movies",
            columns: new[] { "Id", "Title", "ReleaseDate", "Genre", "Price" },
            values: new object[,]
            {
                { 1, "Interstellar", new DateTime(2014, 11, 7), "Science fiction", 12.50m },
                { 2, "The Martian", new DateTime(2015, 10, 2), "Adventure", 9.90m },
                { 3, "The Grand Budapest Hotel", new DateTime(2014, 3, 7), "Comedy", 8.50m }
            });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "Movies");
    }
}
