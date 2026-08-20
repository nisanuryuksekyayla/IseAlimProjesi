using System;
using System.Data;
using Npgsql;

namespace Truncater
{
    class Program
    {
        static void Main(string[] args)
        {
            string connStr = "Host=localhost;Port=5432;Database=IseAlimDbV2;Username=postgres;Password=123456";
            using var conn = new NpgsqlConnection(connStr);
            conn.Open();

            using var cmd = new NpgsqlCommand("SELECT \"Id\", \"Eposta\", \"Sifre\" FROM \"Adaylar\"", conn);
            using var reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                Console.WriteLine($"Id: {reader["Id"]}, Eposta: {reader["Eposta"]}, Sifre: {reader["Sifre"]}");
            }
            Console.WriteLine("Done reading.");
        }
    }
}
