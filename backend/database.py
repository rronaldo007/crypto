import sqlite3
import os
from typing import List, Optional, Dict
from datetime import datetime, timedelta

# Set default database path - handle None case
DB_PATH = os.getenv("DB_PATH") or "../data/gas_data.db"

def init_db():
    """Initialize the gas price database"""
    # Ensure data directory exists
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create gas_prices table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gas_prices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            safe_price REAL NOT NULL,
            standard_price REAL NOT NULL,
            fast_price REAL NOT NULL,
            timestamp INTEGER NOT NULL
        )
    ''')
    
    # Create index for timestamp queries
    cursor.execute('''
        CREATE INDEX IF NOT EXISTS idx_timestamp ON gas_prices(timestamp)
    ''')
    
    conn.commit()
    conn.close()
    print(f"Database initialized: {DB_PATH}")

def save_gas_price(safe: float, standard: float, fast: float):
    """Save gas price data to database"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    timestamp = int(datetime.now().timestamp())
    
    cursor.execute('''
        INSERT INTO gas_prices (safe_price, standard_price, fast_price, timestamp)
        VALUES (?, ?, ?, ?)
    ''', (safe, standard, fast, timestamp))
    
    conn.commit()
    conn.close()

def get_latest_gas_price():
    """Get the most recent gas price entry"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, safe_price, standard_price, fast_price, timestamp
        FROM gas_prices
        ORDER BY timestamp DESC
        LIMIT 1
    ''')
    
    result = cursor.fetchone()
    conn.close()
    
    return result

def get_gas_history(hours: int = 24) -> List[Dict]:
    """Get gas price history for the specified number of hours"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Calculate timestamp for X hours ago
    since_timestamp = int((datetime.now() - timedelta(hours=hours)).timestamp())
    
    # Check column structure
    cursor.execute("PRAGMA table_info(gas_prices)")
    columns = cursor.fetchall()
    column_names = [col[1] for col in columns]
    
    if 'safe' in column_names:
        # Old column structure
        cursor.execute('''
            SELECT safe, standard, fast, timestamp
            FROM gas_prices
            WHERE timestamp > ?
            ORDER BY timestamp ASC
        ''', (since_timestamp,))
    else:
        # New column structure
        cursor.execute('''
            SELECT safe_price, standard_price, fast_price, timestamp
            FROM gas_prices
            WHERE timestamp > ?
            ORDER BY timestamp ASC
        ''', (since_timestamp,))
    
    rows = cursor.fetchall()
    conn.close()
    
    # Convert to list of dictionaries
    history = []
    for row in rows:
        history.append({
            'safe': row[0],
            'standard': row[1],
            'fast': row[2],
            'timestamp': row[3]
        })
    
    return history

def get_gas_stats(hours: int = 24) -> Optional[Dict]:
    """Get gas price statistics for the specified time period"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Calculate timestamp for X hours ago
    since_timestamp = int((datetime.now() - timedelta(hours=hours)).timestamp())
    
    # Check column structure
    cursor.execute("PRAGMA table_info(gas_prices)")
    columns = cursor.fetchall()
    column_names = [col[1] for col in columns]
    
    if 'safe' in column_names:
        # Old column structure
        cursor.execute('''
            SELECT 
                MIN(safe) as safe_min,
                MAX(safe) as safe_max,
                AVG(safe) as safe_avg,
                MIN(standard) as standard_min,
                MAX(standard) as standard_max,
                AVG(standard) as standard_avg,
                MIN(fast) as fast_min,
                MAX(fast) as fast_max,
                AVG(fast) as fast_avg,
                COUNT(*) as data_points
            FROM gas_prices
            WHERE timestamp > ?
        ''', (since_timestamp,))
    else:
        # New column structure
        cursor.execute('''
            SELECT 
                MIN(safe_price) as safe_min,
                MAX(safe_price) as safe_max,
                AVG(safe_price) as safe_avg,
                MIN(standard_price) as standard_min,
                MAX(standard_price) as standard_max,
                AVG(standard_price) as standard_avg,
                MIN(fast_price) as fast_min,
                MAX(fast_price) as fast_max,
                AVG(fast_price) as fast_avg,
                COUNT(*) as data_points
            FROM gas_prices
            WHERE timestamp > ?
        ''', (since_timestamp,))
    
    result = cursor.fetchone()
    conn.close()
    
    if result and result[9] > 0:  # Check if we have data points
        return {
            'safe_min': result[0],
            'safe_max': result[1],
            'safe_avg': result[2],
            'standard_min': result[3],
            'standard_max': result[4],
            'standard_avg': result[5],
            'fast_min': result[6],
            'fast_max': result[7],
            'fast_avg': result[8],
            'data_points': result[9]
        }
    
    return None