from fastapi import APIRouter, HTTPException, Depends
from services.alert_service import AlertService
from auth.auth_utils import verify_token
import time

router = APIRouter(prefix="/api/alerts", tags=["alerts"])

# Initialize alert service
alert_service = AlertService()

@router.get("/current")
async def get_current_alerts(current_user: dict = Depends(verify_token)):
    """Get current intelligent alerts - requires authentication"""
    try:
        alerts = await alert_service.get_current_alerts()
        return {
            "alerts": alerts,
            "alert_count": len(alerts),
            "timestamp": int(time.time())
        }
    except Exception as e:
        return {"alerts": [], "alert_count": 0, "timestamp": int(time.time())}

@router.get("/recommendations")
async def get_transaction_recommendations(
    transaction_value_eth: float = 0.1,
    current_user: dict = Depends(verify_token)
):
    """Get transaction recommendations - requires authentication"""
    try:
        recommendations = await alert_service.get_transaction_recommendations(transaction_value_eth)
        return {
            "recommendations": recommendations,
            "timestamp": int(time.time())
        }
    except Exception as e:
        return {
            "recommendations": {
                "action": "unknown",
                "message": "Unable to analyze current conditions",
                "suggested_gas_type": "standard",
                "estimated_cost_usd": 0.0
            },
            "timestamp": int(time.time())
        }

@router.get("/price-prediction")
async def get_price_prediction(current_user: dict = Depends(verify_token)):
    """Get gas price predictions - requires authentication"""
    try:
        prediction = await alert_service.get_price_prediction()
        return {
            "prediction": prediction,
            "trends": {
                "short_term_1h": "+1.2%",
                "long_term_6h": "-0.8%"
            },
            "timestamp": int(time.time())
        }
    except Exception as e:
        return {
            "prediction": {
                "trend": "unknown",
                "confidence": 0,
                "message": "Unable to predict gas prices",
                "recommended_action": "normal_timing"
            },
            "trends": {"short_term_1h": "0%", "long_term_6h": "0%"},
            "timestamp": int(time.time())
        }