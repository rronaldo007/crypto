from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
import uvicorn
from datetime import datetime

# Import your existing modules
from database import init_db, get_latest_gas_price, get_gas_stats
from auth.auth_handler import get_current_user

# Import the new routers
from routers.gas import router as gas_router
from routers.recommendations import router as recommendations_router  
from routers.alerts import router as alerts_router

# Your existing auth router (assuming it exists)
try:
    from auth.auth_routes import router as auth_router
except ImportError:
    # Create a basic auth router if it doesn't exist
    from fastapi import APIRouter
    auth_router = APIRouter()

# Background task for gas collection and alert checking
async def gas_collection_task():
    """Background task for collecting gas prices and checking alerts"""
    try:
        from services.gas_service import collect_gas_prices
        # Import alert checking function
        from routers.alerts import check_alerts
        
        while True:
            await asyncio.sleep(30)  # Every 30 seconds
            try:
                # Collect gas prices (if this is async, await it)
                try:
                    await collect_gas_prices()
                except TypeError:
                    # If collect_gas_prices is not async, call it directly
                    from services.gas_service  import main as gas_service_main
                    gas_service_main()
                
                # Check alerts after collecting new data
                await check_alerts()
                
            except Exception as e:
                print(f"Error in gas collection cycle: {e}")
    except Exception as e:
        print(f"Gas collection task error: {e}")

# Lifespan context manager for startup/shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Gas Tracker API v2.0 starting...")
    
    # Initialize databases
    try:
        init_db()
        print("✅ Main database initialized")
        
        # Initialize alerts table
        from routers.alerts import init_alerts_table
        init_alerts_table()
        print("✅ Alerts database initialized")
        
    except Exception as e:
        print(f"❌ Database initialization error: {e}")
    
    # Start background task
    try:
        task = asyncio.create_task(gas_collection_task())
        print("✅ Gas collection and alerts background task started")
    except Exception as e:
        print(f"❌ Background task error: {e}")
    
    print("🚀 Gas Tracker API is ready!")
    print("📊 Available endpoints:")
    print("   - /api/gas (current prices)")
    print("   - /api/gas/history (historical data)")
    print("   - /api/gas/prediction (AI predictions)")
    print("   - /api/gas/multichain (multi-blockchain)")
    print("   - /api/recommendations (smart recommendations)")
    print("   - /api/alerts (price alerts CRUD)")
    print("   - /api/dashboard (user dashboard)")
    
    yield
    
    # Shutdown
    try:
        if 'task' in locals():
            task.cancel()
        print("👋 Gas Tracker API shutting down...")
    except:
        pass

# Create FastAPI app
app = FastAPI(
    title="Gas Tracker API",
    description="Real-time Ethereum gas price tracking, predictions, and optimization",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(gas_router, prefix="/api", tags=["Gas Prices"])
app.include_router(recommendations_router, prefix="/api", tags=["Recommendations"])
app.include_router(alerts_router, prefix="/api", tags=["Alerts"])

# Health check endpoint
@app.get("/health")
async def health_check():
    """System health check"""
    try:
        # Check database connection
        latest = get_latest_gas_price()
        db_status = "connected" if latest else "no_data"
        
        return {
            "status": "healthy",
            "service": "gas-tracker-api",
            "version": "2.0.0",
            "database": db_status,
            "timestamp": datetime.now().isoformat(),
            "features": {
                "gas_tracking": True,
                "predictions": True,
                "recommendations": True,
                "alerts": True,
                "multichain": True
            }
        }
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Service unhealthy: {str(e)}")

# Root endpoint with API documentation
@app.get("/")
async def root():
    """API information and available endpoints"""
    return {
        "message": "Gas Tracker API v2.0 - Real-time Gas Price Intelligence",
        "status": "running",
        "documentation": "/docs",
        "endpoints": {
            "current_gas": "/api/gas",
            "gas_history": "/api/gas/history", 
            "predictions": "/api/gas/prediction",
            "statistics": "/api/gas/stats",
            "multichain": "/api/gas/multichain",
            "recommendations": "/api/recommendations",
            "alerts": {
                "list": "/api/alerts",
                "create": "POST /api/alerts",
                "update": "PUT /api/alerts/{id}",
                "delete": "DELETE /api/alerts/{id}",
                "stats": "/api/alerts/stats"
            },
            "dashboard": "/api/dashboard",
            "health": "/health"
        },
        "features": [
            "Real-time Ethereum gas price tracking",
            "AI-powered price predictions",
            "Smart transaction recommendations", 
            "Customizable price alerts",
            "Multi-blockchain comparison",
            "User authentication & management",
            "Historical data & analytics"
        ]
    }

# User dashboard endpoint  
@app.get("/api/dashboard")
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    """Get comprehensive dashboard data for authenticated user"""
    try:
        # Get current gas prices
        latest = get_latest_gas_price()
        gas_data = None
        if latest:
            gas_data = {
                "safe": latest[1],
                "standard": latest[2],
                "fast": latest[3],
                "timestamp": latest[4]
            }
        
        # Get gas statistics
        try:
            stats = get_gas_stats(24)
        except:
            stats = {"error": "Stats unavailable"}
        
        # Get user alert count
        try:
            from database import get_connection
            conn = get_connection()
            cursor = conn.cursor()
            user_id = current_user.get("user_id", 1)
            cursor.execute('SELECT COUNT(*) FROM gas_alerts WHERE user_id = ? AND is_active = 1', (user_id,))
            active_alerts = cursor.fetchone()[0]
            conn.close()
        except:
            active_alerts = 0
        
        return {
            "user": {
                "id": current_user.get("user_id"),
                "email": current_user.get("email"),
                "subscription": current_user.get("subscription_tier", "free"),
                "active_alerts": active_alerts
            },
            "gas_data": gas_data,
            "statistics": stats,
            "network_status": {
                "condition": "optimal" if gas_data and gas_data["safe"] < 0.15 else "normal" if gas_data and gas_data["safe"] < 0.25 else "congested",
                "recommendation": "Good time to transact" if gas_data and gas_data["safe"] < 0.15 else "Standard conditions" if gas_data and gas_data["safe"] < 0.25 else "Consider waiting"
            },
            "api_info": {
                "version": "2.0.0",
                "endpoints_available": 12,
                "last_data_update": datetime.now().isoformat()
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dashboard error: {str(e)}")

# API usage endpoint for monitoring
@app.get("/api/usage")
async def get_api_usage(current_user: dict = Depends(get_current_user)):
    """Get API usage statistics (for future billing/rate limiting)"""
    return {
        "user_id": current_user.get("user_id"),
        "subscription_tier": current_user.get("subscription_tier", "free"),
        "requests_today": 0,  # Placeholder - implement actual tracking
        "requests_limit": 1000 if current_user.get("subscription_tier") == "free" else 10000,
        "features_enabled": {
            "gas_tracking": True,
            "predictions": True,
            "alerts": True,
            "multichain": current_user.get("subscription_tier") != "free",
            "advanced_recommendations": current_user.get("subscription_tier") == "premium"
        }
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0", 
        port=8000,
        reload=True,
        log_level="info"
    )