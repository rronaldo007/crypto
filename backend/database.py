import sqlite3
import os
from typing import List, Optional, Dict
from datetime import datetime, timedelta
import statistics

# Set default database path - handle None case
DB_PATH = os.getenv("DB_PATH") or "../data/gas_data.db"

def get_connection():
    """Get database connection"""
    # Ensure data directory exists
    db_dir = os.path.dirname(DB_PATH)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir, exist_ok=True)
    
    return sqlite3.connect(DB_PATH)

def init_db():
    """Initialize the gas price database"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Create gas_prices table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS gas_prices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                safe_gas REAL NOT NULL,
                standard_gas REAL NOT NULL,
                fast_gas REAL NOT NULL,
                timestamp INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create index for faster queries
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_timestamp ON gas_prices (timestamp)')
        
        conn.commit()
        conn.close()
        print("Gas prices database initialized successfully")
        
    except Exception as e:
        print(f"Error initializing database: {e}")

def save_gas_prices(safe: float, standard: float, fast: float) -> bool:
    """Save gas prices to database"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        timestamp = int(datetime.now().timestamp())
        
        cursor.execute('''
            INSERT INTO gas_prices (safe_gas, standard_gas, fast_gas, timestamp)
            VALUES (?, ?, ?, ?)
        ''', (safe, standard, fast, timestamp))
        
        conn.commit()
        conn.close()
        return True
        
    except Exception as e:
        print(f"Error saving gas prices: {e}")
        return False

def get_latest_gas_price() -> Optional[tuple]:
    """Get the most recent gas price entry"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, safe_gas, standard_gas, fast_gas, timestamp
            FROM gas_prices 
            ORDER BY timestamp DESC 
            LIMIT 1
        ''')
        
        result = cursor.fetchone()
        conn.close()
        return result
        
    except Exception as e:
        print(f"Error getting latest gas price: {e}")
        return None

def get_gas_history_db(hours: int = 24) -> List[tuple]:
    """Get gas price history from database"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check what columns exist in the table
        cursor.execute("PRAGMA table_info(gas_prices)")
        columns = [row[1] for row in cursor.fetchall()]
        
        # Calculate timestamp for X hours ago
        cutoff_time = datetime.now() - timedelta(hours=hours)
        cutoff_timestamp = int(cutoff_time.timestamp())
        
        if 'safe_gas' in columns:
            # New schema
            cursor.execute('''
                SELECT id, safe_gas, standard_gas, fast_gas, timestamp
                FROM gas_prices 
                WHERE timestamp >= ?
                ORDER BY timestamp ASC
            ''', (cutoff_timestamp,))
        elif 'safe' in columns:
            # Alternative schema
            cursor.execute('''
                SELECT id, safe, standard, fast, timestamp
                FROM gas_prices 
                WHERE timestamp >= ?
                ORDER BY timestamp ASC
            ''', (cutoff_timestamp,))
        else:
            # No valid schema
            return []
        
        results = cursor.fetchall()
        conn.close()
        return results
        
    except Exception as e:
        print(f"Error getting gas history: {e}")
        return []

def get_gas_stats(hours: int = 24) -> Dict:
    """Get gas price statistics"""
    try:
        history = get_gas_history_db(hours)
        if not history:
            return {"error": "No data available"}
        
        safe_prices = [row[1] for row in history]
        standard_prices = [row[2] for row in history]
        fast_prices = [row[3] for row in history]
        
        def calc_stats(prices):
            if not prices:
                return {"min": 0, "max": 0, "avg": 0, "median": 0}
            return {
                "min": round(min(prices), 6),
                "max": round(max(prices), 6),
                "avg": round(sum(prices) / len(prices), 6),
                "median": round(statistics.median(prices), 6)
            }
        
        return {
            "period_hours": hours,
            "data_points": len(history),
            "safe": calc_stats(safe_prices),
            "standard": calc_stats(standard_prices),
            "fast": calc_stats(fast_prices)
        }
        
    except Exception as e:
        return {"error": str(e)}

def cleanup_old_data(days: int = 7) -> int:
    """Remove gas price data older than specified days"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cutoff_time = datetime.now() - timedelta(days=days)
        cutoff_timestamp = int(cutoff_time.timestamp())
        
        cursor.execute('DELETE FROM gas_prices WHERE timestamp < ?', (cutoff_timestamp,))
        deleted_count = cursor.rowcount
        
        conn.commit()
        conn.close()
        
        print(f"Cleaned up {deleted_count} old gas price records")
        return deleted_count
        
    except Exception as e:
        print(f"Error cleaning up old data: {e}")
        return 0

def get_price_trend(hours: int = 6) -> str:
    """Analyze price trend over specified hours"""
    try:
        history = get_gas_history_db(hours * 2)  # Get double the time for comparison
        if len(history) < 10:
            return "insufficient_data"
        
        # Split into two halves
        mid_point = len(history) // 2
        older_half = history[:mid_point]
        recent_half = history[mid_point:]
        
        if not older_half or not recent_half:
            return "insufficient_data"
        
        # Calculate averages
        older_avg = sum(row[1] for row in older_half) / len(older_half)
        recent_avg = sum(row[1] for row in recent_half) / len(recent_half)
        
        # Determine trend
        change_percent = (recent_avg - older_avg) / older_avg * 100
        
        if change_percent > 10:
            return "increasing"
        elif change_percent < -10:
            return "decreasing"
        else:
            return "stable"
            
    except Exception as e:
        print(f"Error calculating trend: {e}")
        return "unknown"

def get_database_info() -> Dict:
    """Get information about the database"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Get total record count
        cursor.execute('SELECT COUNT(*) FROM gas_prices')
        total_records = cursor.fetchone()[0]
        
        # Get date range
        cursor.execute('SELECT MIN(timestamp), MAX(timestamp) FROM gas_prices')
        min_ts, max_ts = cursor.fetchone()
        
        # Get database file size
        db_size = os.path.getsize(DB_PATH) if os.path.exists(DB_PATH) else 0
        
        conn.close()
        
        return {
            "database_path": DB_PATH,
            "total_records": total_records,
            "date_range": {
                "earliest": datetime.fromtimestamp(min_ts).isoformat() if min_ts else None,
                "latest": datetime.fromtimestamp(max_ts).isoformat() if max_ts else None
            },
            "file_size_bytes": db_size,
            "file_size_mb": round(db_size / (1024 * 1024), 2)
        }
        
    except Exception as e:
        return {"error": str(e)}

# Test functions for development
def create_sample_data(count: int = 100):
    """Create sample gas price data for testing"""
    import random
    import time
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        base_time = int(time.time()) - (count * 30)  # 30 seconds apart
        
        for i in range(count):
            # Generate realistic gas prices
            base_safe = 0.15 + random.uniform(-0.05, 0.15)  # 0.1 to 0.3 gwei
            standard = base_safe + random.uniform(0.01, 0.05)
            fast = standard + random.uniform(0.02, 0.10)
            
            timestamp = base_time + (i * 30)
            
            cursor.execute('''
                INSERT INTO gas_prices (safe_gas, standard_gas, fast_gas, timestamp)
                VALUES (?, ?, ?, ?)
            ''', (base_safe, standard, fast, timestamp))
        
        conn.commit()
        conn.close()
        print(f"Created {count} sample gas price records")
        
    except Exception as e:
        print(f"Error creating sample data: {e}")

# Initialize database on import
if __name__ == "__main__":
    init_db()
    print("Database initialized successfully")
else:
    # Auto-initialize when imported
    try:
        init_db()
    except:
        pass  # Fail silently if database can't be initialized