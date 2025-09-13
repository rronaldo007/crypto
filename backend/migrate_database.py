#!/usr/bin/env python3
"""
Database migration script to fix gas_prices table schema
"""

import sqlite3
import os
from datetime import datetime

def get_connection():
    """Get database connection"""
    db_path = os.getenv("DB_PATH", "../data/gas_data.db")
    return sqlite3.connect(db_path)

def migrate_database():
    """Migrate the database to the correct schema"""
    print("Starting database migration...")
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check if gas_prices table exists
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='gas_prices'")
        table_exists = cursor.fetchone()
        
        if table_exists:
            # Check current columns
            cursor.execute("PRAGMA table_info(gas_prices)")
            columns = [row[1] for row in cursor.fetchall()]
            print(f"Current columns: {columns}")
            
            # If we already have the correct schema, no migration needed
            if 'safe_gas' in columns and 'standard_gas' in columns and 'fast_gas' in columns:
                print("Database schema is already correct. No migration needed.")
                conn.close()
                return True
            
            # Back up existing data
            cursor.execute("SELECT * FROM gas_prices")
            existing_data = cursor.fetchall()
            print(f"Found {len(existing_data)} existing records to migrate")
            
            # Create new table with correct schema
            cursor.execute('''
                CREATE TABLE gas_prices_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    safe_gas REAL NOT NULL,
                    standard_gas REAL NOT NULL,
                    fast_gas REAL NOT NULL,
                    timestamp INTEGER NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # Create index for the new table
            cursor.execute('CREATE INDEX idx_timestamp_new ON gas_prices_new (timestamp)')
            
            # Migrate existing data
            migrated_count = 0
            for row in existing_data:
                try:
                    # Try to map old columns to new ones
                    # Assuming old schema was: id, safe, standard, fast, timestamp, ...
                    if len(row) >= 5:
                        cursor.execute('''
                            INSERT INTO gas_prices_new (safe_gas, standard_gas, fast_gas, timestamp)
                            VALUES (?, ?, ?, ?)
                        ''', (row[1], row[2], row[3], row[4]))
                        migrated_count += 1
                    else:
                        print(f"Skipping row with insufficient data: {row}")
                except Exception as e:
                    print(f"Error migrating row {row}: {e}")
            
            print(f"Successfully migrated {migrated_count} records")
            
            # Drop old table and rename new one
            cursor.execute("DROP TABLE gas_prices")
            cursor.execute("ALTER TABLE gas_prices_new RENAME TO gas_prices")
            
            print("Database migration completed successfully!")
            
        else:
            print("No existing gas_prices table found. Creating new table...")
            # Create new table with correct schema
            cursor.execute('''
                CREATE TABLE gas_prices (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    safe_gas REAL NOT NULL,
                    standard_gas REAL NOT NULL,
                    fast_gas REAL NOT NULL,
                    timestamp INTEGER NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # Create index
            cursor.execute('CREATE INDEX idx_timestamp ON gas_prices (timestamp)')
            print("New gas_prices table created successfully!")
        
        conn.commit()
        conn.close()
        
        # Verify the migration
        verify_migration()
        
        return True
        
    except Exception as e:
        print(f"Migration failed: {e}")
        return False

def verify_migration():
    """Verify that the migration was successful"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check table structure
        cursor.execute("PRAGMA table_info(gas_prices)")
        columns = cursor.fetchall()
        
        print("\nVerification Results:")
        print("Table structure:")
        for col in columns:
            print(f"  {col[1]} ({col[2]})")
        
        # Check data count
        cursor.execute("SELECT COUNT(*) FROM gas_prices")
        count = cursor.fetchone()[0]
        print(f"Total records: {count}")
        
        # Check latest record
        if count > 0:
            cursor.execute("SELECT safe_gas, standard_gas, fast_gas, timestamp FROM gas_prices ORDER BY timestamp DESC LIMIT 1")
            latest = cursor.fetchone()
            timestamp = datetime.fromtimestamp(latest[3])
            print(f"Latest record: Safe={latest[0]}, Standard={latest[1]}, Fast={latest[2]}, Time={timestamp}")
        
        conn.close()
        print("Migration verification completed!")
        
    except Exception as e:
        print(f"Verification failed: {e}")

if __name__ == "__main__":
    success = migrate_database()
    if success:
        print("\nDatabase migration completed successfully!")
        print("You can now restart your Gas Tracker backend.")
    else:
        print("\nDatabase migration failed!")
        print("Please check the errors above and try again.")