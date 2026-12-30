import sqlite3
from pathlib import Path

DB_NAME = Path(__file__).resolve().parent / "agromaxx.db"


def create_tables():
    with sqlite3.connect(DB_NAME) as conn:
        cursor = conn.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS crops (
                crop_id INTEGER PRIMARY KEY AUTOINCREMENT,
                crop_name TEXT NOT NULL,
                soil_type TEXT,
                season TEXT
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS market_prices (
                price_id INTEGER PRIMARY KEY AUTOINCREMENT,
                crop_name TEXT NOT NULL,
                market_name TEXT NOT NULL,
                price_per_quintal REAL NOT NULL,
                price_date TEXT NOT NULL
            )
        """)

        conn.commit()


def insert_sample_data():
    with sqlite3.connect(DB_NAME) as conn:
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) FROM market_prices")
        count = cursor.fetchone()[0]

        if count == 0:
            cursor.executemany("""
                INSERT INTO market_prices
                (crop_name, market_name, price_per_quintal, price_date)
                VALUES (?, ?, ?, ?)
            """, [
                ("Wheat", "Nashik", 2500, "2026-11-26"),
                ("Wheat", "Pune", 2450, "2026-11-26"),
                ("Onion", "Nashik", 1800, "2026-11-26"),
                ("Onion", "Pune", 1950, "2026-11-26"),
            ])

        conn.commit()


if __name__ == "__main__":
    create_tables()
    insert_sample_data()
    print("SQLite database, tables, and sample data ready!")