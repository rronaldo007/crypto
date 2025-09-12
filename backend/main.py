from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import asyncio
from datetime import datetime
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Import database initialization
from database import init_db
from gas_service import fetch_gas_prices, save_gas_price
from auth.user_db import init_user_db

# Import all routers
from routers.health import router as health_router
from routers.auth import router as auth_router
from routers.gas import router as gas_router
from routers.alerts import router as alerts_router
from routers.multichain import router as multichain_router

# Create FastAPI app
app = FastAPI(
    title="Gas Tracker API",
    version="1.0.0",
    description="Intelligent multi-chain gas price tracking and optimization platform"
)

# CORS middleware - configured for security
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://127.0.0.1:5173",  # Alternative localhost
        "http://localhost:3000",  # React dev server alternative
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Database initialization
@app.on_event("startup")
async def startup_event():
    """Initialize databases and start background tasks"""
    try:
        # Initialize databases
        init_db()
        init_user_db()
        print("✅ Databases initialized successfully")
        
        # Start background gas collection
        asyncio.create_task(collect_gas_prices())
        print("✅ Gas collection background task started")
        
        print("🚀 Gas Tracker API is ready!")
        
    except Exception as e:
        print(f"❌ Startup error: {e}")

# Include all routers
# Public routes (no authentication required)
app.include_router(health_router)
app.include_router(auth_router)

# Protected routes (authentication required)
app.include_router(gas_router)
app.include_router(alerts_router)
app.include_router(multichain_router)

# Background task for continuous gas price collection
async def collect_gas_prices():
    """Background task to collect gas prices every 30 seconds"""
    print("🔄 Starting gas price collection...")
    
    consecutive_failures = 0
    max_consecutive_failures = 5
    
    while True:
        try:
            # Fetch current gas prices
            gas_prices = await fetch_gas_prices()
            
            # Save to database
            save_gas_price(
                gas_prices['safe'],
                gas_prices['standard'],
                gas_prices['fast']
            )
            
            # Log success
            current_time = datetime.now().strftime("%H:%M:%S")
            print(f"[{current_time}] 💾 Saved: Safe={gas_prices['safe']}, Standard={gas_prices['standard']}, Fast={gas_prices['fast']} gwei")
            
            # Reset failure counter on success
            consecutive_failures = 0
            
        except Exception as e:
            consecutive_failures += 1
            error_time = datetime.now().strftime("%H:%M:%S")
            print(f"[{error_time}] ❌ Gas collection error: {e}")
            
            # If too many consecutive failures, wait longer
            if consecutive_failures >= max_consecutive_failures:
                print(f"[{error_time}] ⚠️ Too many failures ({consecutive_failures}), waiting 5 minutes...")
                await asyncio.sleep(300)  # Wait 5 minutes
                consecutive_failures = 0  # Reset counter
                continue
        
        # Wait 30 seconds before next collection (or 60 seconds if there were recent failures)
        wait_time = 60 if consecutive_failures > 0 else 30
        await asyncio.sleep(wait_time)

# Graceful shutdown
@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    print("🛑 Gas Tracker API shutting down...")

if __name__ == "__main__":
    print("🌟 Starting Gas Tracker API Server...")
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=True,
        log_level="info"
    )