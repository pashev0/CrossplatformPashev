using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace PashevLab1CDT.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "RobotRoutes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    RobotName = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    StartX = table.Column<int>(type: "INTEGER", nullable: false),
                    StartY = table.Column<int>(type: "INTEGER", nullable: false),
                    EndX = table.Column<int>(type: "INTEGER", nullable: false),
                    EndY = table.Column<int>(type: "INTEGER", nullable: false),
                    Speed = table.Column<double>(type: "REAL", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RobotRoutes", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "RobotRoutes",
                columns: new[] { "Id", "EndX", "EndY", "Name", "RobotName", "Speed", "StartX", "StartY" },
                values: new object[,]
                {
                    { 1, 5, 2, "До склада", "Robot-01", 1.0, 0, 0 },
                    { 2, 0, 0, "Возврат на базу", "Robot-02", 1.0, 6, 6 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RobotRoutes");
        }
    }
}
