from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from passlib.context import CryptContext
import sqlite3
import os

# Security configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 720  # 12 hours

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Token scheme
security = HTTPBearer()

def get_connection():
    """Get database connection"""
    db_path = os.getenv("DB_PATH", "../data/gas_data.db")
    return sqlite3.connect(db_path)

def init_users_table():
    """Initialize users table if it doesn't exist"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT,
                hashed_password TEXT NOT NULL,
                is_active BOOLEAN DEFAULT 1,
                subscription_tier TEXT DEFAULT 'free',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
        print("✅ Users table initialized")
    except Exception as e:
        print(f"❌ Error initializing users table: {e}")

# Initialize on import
init_users_table()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password"""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """Verify and decode a JWT token"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            return None
        return {"email": email, "exp": payload.get("exp")}
    except JWTError:
        return None

def get_user_by_email(email: str) -> Optional[dict]:
    """Get user from database by email"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, email, full_name, hashed_password, is_active, subscription_tier, created_at
            FROM users WHERE email = ?
        ''', (email,))
        
        user = cursor.fetchone()
        conn.close()
        
        if user:
            return {
                "id": user[0],
                "email": user[1],
                "full_name": user[2],
                "hashed_password": user[3],
                "is_active": bool(user[4]),
                "subscription_tier": user[5],
                "created_at": user[6]
            }
        return None
    except Exception as e:
        print(f"Error getting user: {e}")
        return None

def create_user(email: str, password: str, full_name: str = None) -> dict:
    """Create a new user"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Check if user exists
        if get_user_by_email(email):
            raise ValueError("User already exists")
        
        hashed_password = get_password_hash(password)
        
        cursor.execute('''
            INSERT INTO users (email, full_name, hashed_password)
            VALUES (?, ?, ?)
        ''', (email, full_name, hashed_password))
        
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return {
            "id": user_id,
            "email": email,
            "full_name": full_name,
            "subscription_tier": "free"
        }
    except Exception as e:
        print(f"Error creating user: {e}")
        raise

def authenticate_user(email: str, password: str) -> Optional[dict]:
    """Authenticate user with email and password"""
    user = get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user["hashed_password"]):
        return None
    if not user["is_active"]:
        return None
    return user

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Get current authenticated user from JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        token_data = verify_token(token)
        if token_data is None:
            raise credentials_exception
        
        email = token_data.get("email")
        if email is None:
            raise credentials_exception
            
    except Exception:
        raise credentials_exception
    
    user = get_user_by_email(email)
    if user is None:
        raise credentials_exception
    
    return {
        "user_id": user["id"],
        "email": user["email"],
        "full_name": user["full_name"],
        "subscription_tier": user["subscription_tier"],
        "is_active": user["is_active"]
    }

# Optional: Get current user but allow None (for optional auth endpoints)
async def get_current_user_optional(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Optional[dict]:
    """Get current user but don't raise exception if not authenticated"""
    if not credentials:
        return None
    
    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None