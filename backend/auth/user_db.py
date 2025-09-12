import sqlite3
import os
from datetime import datetime
from typing import Optional
from models import User, UserInDB, UserCreate
from auth.auth_utils import get_password_hash, verify_password

DB_PATH = os.getenv("DB_PATH", "../data/gas_data.db")

def init_user_db():
    """Initialize user tables in the database"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            hashed_password TEXT NOT NULL,
            full_name TEXT NOT NULL,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            subscription_tier TEXT DEFAULT 'free'
        )
    ''')
    
    # Create user sessions table (for token blacklisting if needed)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            token_hash TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    conn.commit()
    conn.close()

def create_user(user: UserCreate) -> UserInDB:
    """Create a new user in the database"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Check if user already exists
    cursor.execute("SELECT email FROM users WHERE email = ?", (user.email,))
    if cursor.fetchone():
        conn.close()
        raise ValueError("User with this email already exists")
    
    # Hash password and create user
    hashed_password = get_password_hash(user.password)
    
    cursor.execute('''
        INSERT INTO users (email, hashed_password, full_name)
        VALUES (?, ?, ?)
    ''', (user.email, hashed_password, user.full_name))
    
    user_id = cursor.lastrowid
    conn.commit()
    
    # Fetch the created user
    cursor.execute('''
        SELECT id, email, hashed_password, full_name, is_active, created_at, subscription_tier
        FROM users WHERE id = ?
    ''', (user_id,))
    
    row = cursor.fetchone()
    conn.close()
    
    return UserInDB(
        id=row[0],
        email=row[1],
        hashed_password=row[2],
        full_name=row[3],
        is_active=bool(row[4]),
        created_at=datetime.fromisoformat(row[5]),
        subscription_tier=row[6]
    )

def get_user_by_email(email: str) -> Optional[UserInDB]:
    """Get user by email"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, email, hashed_password, full_name, is_active, created_at, subscription_tier
        FROM users WHERE email = ?
    ''', (email,))
    
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return UserInDB(
            id=row[0],
            email=row[1],
            hashed_password=row[2],
            full_name=row[3],
            is_active=bool(row[4]),
            created_at=datetime.fromisoformat(row[5]),
            subscription_tier=row[6]
        )
    return None

def get_user_by_id(user_id: int) -> Optional[UserInDB]:
    """Get user by ID"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, email, hashed_password, full_name, is_active, created_at, subscription_tier
        FROM users WHERE id = ?
    ''', (user_id,))
    
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return UserInDB(
            id=row[0],
            email=row[1],
            hashed_password=row[2],
            full_name=row[3],
            is_active=bool(row[4]),
            created_at=datetime.fromisoformat(row[5]),
            subscription_tier=row[6]
        )
    return None

def authenticate_user(email: str, password: str) -> Optional[UserInDB]:
    """Authenticate user with email and password"""
    user = get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

def get_current_user(token_data: dict) -> UserInDB:
    """Get current user from token data"""
    user = get_user_by_email(token_data["email"])
    if user is None:
        raise ValueError("User not found")
    return user