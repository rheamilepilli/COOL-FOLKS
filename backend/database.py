
import sqlite3
import json
from pathlib import Path


# Database file location
BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "coolfolks.db"


# Connect to the database
def get_db_connection():

    connection = sqlite3.connect(DATABASE_PATH)

    connection.row_factory = sqlite3.Row

    return connection


# Create database tables
def init_db():

    connection = get_db_connection()

    cursor = connection.cursor()

    # ---------------------------------
    # PRODUCTS TABLE
    # ---------------------------------

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS products (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            category TEXT NOT NULL,

            price REAL NOT NULL,

            image TEXT,

            description TEXT,

            sizes TEXT DEFAULT '[]',

            colors TEXT DEFAULT '[]'

        )
    """)

    # Add missing columns safely
    existing_columns = [
        column["name"]
        for column in cursor.execute(
            "PRAGMA table_info(products)"
        ).fetchall()
    ]

    if "image" not in existing_columns:
        cursor.execute(
            "ALTER TABLE products ADD COLUMN image TEXT"
        )

    if "description" not in existing_columns:
        cursor.execute(
            "ALTER TABLE products ADD COLUMN description TEXT"
        )

    if "sizes" not in existing_columns:
        cursor.execute(
            "ALTER TABLE products ADD COLUMN sizes TEXT DEFAULT '[]'"
        )

    if "colors" not in existing_columns:
        cursor.execute(
            "ALTER TABLE products ADD COLUMN colors TEXT DEFAULT '[]'"
        )

    # ---------------------------------
    # ORDERS TABLE
    # ---------------------------------

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            customer_name TEXT NOT NULL,

            phone TEXT NOT NULL,

            email TEXT,

            address TEXT NOT NULL,

            city TEXT NOT NULL,

            state TEXT NOT NULL,

            pincode TEXT NOT NULL,

            total_amount REAL NOT NULL,

            payment_method TEXT DEFAULT 'Cash on Delivery',

            payment_status TEXT DEFAULT 'Pending',

            order_status TEXT DEFAULT 'Pending',

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        )
    """)

    # ---------------------------------
    # ORDER ITEMS TABLE
    # ---------------------------------

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS order_items (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            order_id INTEGER NOT NULL,

            product_id INTEGER,

            product_name TEXT NOT NULL,

            price REAL NOT NULL,

            quantity INTEGER NOT NULL,

            selected_size TEXT,

            selected_color TEXT,

            FOREIGN KEY (order_id)
                REFERENCES orders(id),

            FOREIGN KEY (product_id)
                REFERENCES products(id)

        )
    """)

    connection.commit()

    connection.close()

    print("Cool Folks database initialized successfully!")


# Initialize database when this file is executed directly
if __name__ == "__main__":

    init_db()
