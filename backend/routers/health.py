from fastapi import APIRouter
from models import HealthCheck
import os
import time

router = APIRouter(tags=["health"])

@router.get("/health", response_model=HealthCheck)
async def health_check():
    """Public health check endpoint - no authentication required"""
    return HealthCheck(
        status="healthy",
        timestamp=int(time.time()),
        api_key_configured=bool(os.getenv("ETHERSCAN_API_KEY")),
        database_accessible=True
    )

@router.get("/")
async def root():
    """Public API info endpoint - no authentication required"""
    return {
        "message": "Gas Tracker API",
        "version": "1.0.0",
        "status": "running",
        "authentication": "required",
        "endpoints": {
            "public": ["/health", "/api/auth/register", "/api/auth/login"],
            "protected": ["/api/gas/*", "/api/alerts/*", "/api/multichain/*"]
        }
    }