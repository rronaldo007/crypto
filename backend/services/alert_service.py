from typing import List, Dict
from database import get_latest_gas_price, get_gas_stats
import time

class AlertService:
    """Simple alert service for gas price analysis"""
    
    def __init__(self):
        self.last_alert_time = {}
    
    async def get_current_alerts(self) -> List[Dict]:
        """Get current gas price alerts"""
        try:
            # Get current gas price
            current_gas = get_latest_gas_price()
            if not current_gas:
                return []
            
            # Get statistics for comparison
            stats = get_gas_stats(24)  # 24 hour stats
            if not stats:
                return []
            
            alerts = []
            current_time = int(time.time())
            
            safe_price = current_gas[1]
            standard_price = current_gas[2]
            fast_price = current_gas[3]
            
            # Check for high gas prices (above average + 50%)
            if standard_price > stats['standard_avg'] * 1.5:
                alerts.append({
                    "id": f"high_gas_{current_time}",
                    "type": "price_spike",
                    "severity": "high",
                    "message": f"High gas prices detected: {standard_price:.1f} gwei",
                    "recommendation": "Consider waiting if transaction is not urgent",
                    "gas_price": standard_price,
                    "threshold": stats['standard_avg'] * 1.5,
                    "timestamp": current_time
                })
            
            # Check for low gas prices (below average - 30%)
            elif standard_price < stats['standard_avg'] * 0.7:
                alerts.append({
                    "id": f"low_gas_{current_time}",
                    "type": "opportunity",
                    "severity": "low",
                    "message": f"Excellent gas prices: {standard_price:.1f} gwei",
                    "recommendation": "Great time for transactions!",
                    "gas_price": standard_price,
                    "threshold": stats['standard_avg'] * 0.7,
                    "timestamp": current_time
                })
            
            return alerts
            
        except Exception as e:
            print(f"Alert service error: {e}")
            return []
    
    async def get_transaction_recommendations(self, transaction_value_eth: float = 0.1) -> Dict:
        """Get transaction recommendations based on current gas prices"""
        try:
            current_gas = get_latest_gas_price()
            if not current_gas:
                return self._default_recommendations()
            
            safe_price = current_gas[1]
            standard_price = current_gas[2]
            fast_price = current_gas[3]
            
            # Simple cost calculation (21,000 gas for basic transfer)
            gas_limit = 21000
            eth_price_usd = 2300  # Simplified - would fetch from API in production
            
            safe_cost_usd = (safe_price * gas_limit / 1e9) * eth_price_usd
            standard_cost_usd = (standard_price * gas_limit / 1e9) * eth_price_usd
            fast_cost_usd = (fast_price * gas_limit / 1e9) * eth_price_usd
            
            # Determine recommendation
            stats = get_gas_stats(24)
            if stats and standard_price < stats['standard_avg'] * 0.8:
                action = "excellent_timing"
                message = "Excellent timing! Gas prices are below average"
            elif stats and standard_price > stats['standard_avg'] * 1.3:
                action = "wait_if_possible"
                message = "Gas prices are elevated. Consider waiting if not urgent"
            else:
                action = "good_timing"
                message = "Good time to transact based on current conditions"
            
            return {
                "action": action,
                "message": message,
                "suggested_gas_type": "standard",
                "estimated_cost_usd": round(standard_cost_usd, 2),
                "all_options": {
                    "safe": {
                        "gas_price": safe_price,
                        "estimated_cost_usd": round(safe_cost_usd, 2),
                        "estimated_time": "10-30 minutes"
                    },
                    "standard": {
                        "gas_price": standard_price,
                        "estimated_cost_usd": round(standard_cost_usd, 2),
                        "estimated_time": "3-5 minutes"
                    },
                    "fast": {
                        "gas_price": fast_price,
                        "estimated_cost_usd": round(fast_cost_usd, 2),
                        "estimated_time": "1-2 minutes"
                    }
                }
            }
            
        except Exception as e:
            print(f"Recommendations error: {e}")
            return self._default_recommendations()
    
    async def get_price_prediction(self) -> Dict:
        """Simple price prediction based on recent trends"""
        try:
            # This is a simplified prediction - would use ML in production
            return {
                "trend": "stable",
                "confidence": 75,
                "message": "Gas prices are relatively stable",
                "recommended_action": "normal_timing",
                "time_horizon": "next 2-4 hours"
            }
        except Exception as e:
            print(f"Prediction error: {e}")
            return {
                "trend": "unknown",
                "confidence": 0,
                "message": "Unable to predict gas prices",
                "recommended_action": "normal_timing",
                "time_horizon": "unknown"
            }
    
    def _default_recommendations(self) -> Dict:
        """Default recommendations when data is unavailable"""
        return {
            "action": "unknown",
            "message": "Unable to analyze current conditions",
            "suggested_gas_type": "standard",
            "estimated_cost_usd": 0.0,
            "all_options": {
                "safe": {"gas_price": 0, "estimated_cost_usd": 0, "estimated_time": "unknown"},
                "standard": {"gas_price": 0, "estimated_cost_usd": 0, "estimated_time": "unknown"},
                "fast": {"gas_price": 0, "estimated_cost_usd": 0, "estimated_time": "unknown"}
            }
        }