from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from pydantic import BaseModel
import sqlite3
from auth.auth_handler import get_current_user
from database import get_connection, get_latest_gas_price

router = APIRouter()

class AlertCreate(BaseModel):
    alert_type: str  # "above", "below"
    threshold_gwei: float
    gas_tier: str  # "safe", "standard", "fast"
    notification_method: str = "email"  # "email", "telegram", "webhook"
    is_active: bool = True
    note: Optional[str] = None

class AlertUpdate(BaseModel):
    alert_type: Optional[str] = None
    threshold_gwei: Optional[float] = None
    gas_tier: Optional[str] = None
    notification_method: Optional[str] = None
    is_active: Optional[bool] = None
    note: Optional[str] = None

def init_alerts_table():
    """Initialize alerts table if it doesn't exist"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS gas_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                alert_type TEXT NOT NULL CHECK (alert_type IN ('above', 'below')),
                threshold_gwei REAL NOT NULL,
                gas_tier TEXT NOT NULL CHECK (gas_tier IN ('safe', 'standard', 'fast')),
                notification_method TEXT DEFAULT 'email',
                is_active BOOLEAN DEFAULT 1,
                note TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_triggered TIMESTAMP,
                trigger_count INTEGER DEFAULT 0
            )
        ''')
        
        # Create index for faster queries
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_alerts_user_active ON gas_alerts (user_id, is_active)')
        
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Error initializing alerts table: {e}")

# Initialize table on import
init_alerts_table()

@router.get("/alerts")
async def get_user_alerts(current_user: dict = Depends(get_current_user)):
    """Get all alerts for the current user"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        user_id = current_user.get("user_id", 1)  # Default to 1 for now
        
        cursor.execute('''
            SELECT id, alert_type, threshold_gwei, gas_tier, notification_method,
                   is_active, note, created_at, last_triggered, trigger_count
            FROM gas_alerts 
            WHERE user_id = ?
            ORDER BY created_at DESC
        ''', (user_id,))
        
        alerts = cursor.fetchall()
        conn.close()
        
        formatted_alerts = []
        for alert in alerts:
            formatted_alerts.append({
                "id": alert[0],
                "alert_type": alert[1],
                "threshold_gwei": alert[2],
                "gas_tier": alert[3],
                "notification_method": alert[4],
                "is_active": bool(alert[5]),
                "note": alert[6],
                "created_at": alert[7],
                "last_triggered": alert[8],
                "trigger_count": alert[9]
            })
        
        return {
            "alerts": formatted_alerts,
            "total_alerts": len(formatted_alerts),
            "active_alerts": len([a for a in formatted_alerts if a["is_active"]])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get alerts: {str(e)}")

@router.post("/alerts")
async def create_alert(alert_data: AlertCreate, current_user: dict = Depends(get_current_user)):
    """Create a new gas price alert"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        user_id = current_user.get("user_id", 1)
        
        # Check if user has reached alert limit (max 10 alerts per user)
        cursor.execute('SELECT COUNT(*) FROM gas_alerts WHERE user_id = ? AND is_active = 1', (user_id,))
        active_count = cursor.fetchone()[0]
        
        if active_count >= 10:
            conn.close()
            raise HTTPException(status_code=400, detail="Maximum of 10 active alerts allowed per user")
        
        # Validate threshold
        if alert_data.threshold_gwei <= 0:
            raise HTTPException(status_code=400, detail="Threshold must be greater than 0")
        
        if alert_data.threshold_gwei > 1000:
            raise HTTPException(status_code=400, detail="Threshold too high (max 1000 gwei)")
        
        # Insert new alert
        cursor.execute('''
            INSERT INTO gas_alerts (user_id, alert_type, threshold_gwei, gas_tier, 
                                  notification_method, is_active, note)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            user_id,
            alert_data.alert_type,
            alert_data.threshold_gwei,
            alert_data.gas_tier,
            alert_data.notification_method,
            alert_data.is_active,
            alert_data.note
        ))
        
        alert_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return {
            "id": alert_id,
            "message": "Alert created successfully",
            "alert": {
                "id": alert_id,
                "alert_type": alert_data.alert_type,
                "threshold_gwei": alert_data.threshold_gwei,
                "gas_tier": alert_data.gas_tier,
                "notification_method": alert_data.notification_method,
                "is_active": alert_data.is_active,
                "note": alert_data.note
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create alert: {str(e)}")

@router.put("/alerts/{alert_id}")
async def update_alert(alert_id: int, alert_data: AlertUpdate, current_user: dict = Depends(get_current_user)):
    """Update an existing alert"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        user_id = current_user.get("user_id", 1)
        
        # Check if alert exists and belongs to user
        cursor.execute('SELECT id FROM gas_alerts WHERE id = ? AND user_id = ?', (alert_id, user_id))
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=404, detail="Alert not found")
        
        # Build update query dynamically based on provided fields
        update_fields = []
        update_values = []
        
        if alert_data.alert_type is not None:
            update_fields.append("alert_type = ?")
            update_values.append(alert_data.alert_type)
        
        if alert_data.threshold_gwei is not None:
            if alert_data.threshold_gwei <= 0 or alert_data.threshold_gwei > 1000:
                raise HTTPException(status_code=400, detail="Invalid threshold value")
            update_fields.append("threshold_gwei = ?")
            update_values.append(alert_data.threshold_gwei)
        
        if alert_data.gas_tier is not None:
            update_fields.append("gas_tier = ?") 
            update_values.append(alert_data.gas_tier)
        
        if alert_data.notification_method is not None:
            update_fields.append("notification_method = ?")
            update_values.append(alert_data.notification_method)
        
        if alert_data.is_active is not None:
            update_fields.append("is_active = ?")
            update_values.append(alert_data.is_active)
        
        if alert_data.note is not None:
            update_fields.append("note = ?")
            update_values.append(alert_data.note)
        
        if not update_fields:
            conn.close()
            raise HTTPException(status_code=400, detail="No fields to update")
        
        update_values.append(alert_id)
        update_values.append(user_id)
        
        query = f"UPDATE gas_alerts SET {', '.join(update_fields)} WHERE id = ? AND user_id = ?"
        cursor.execute(query, update_values)
        
        conn.commit()
        conn.close()
        
        return {"message": "Alert updated successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update alert: {str(e)}")

@router.delete("/alerts/{alert_id}")
async def delete_alert(alert_id: int, current_user: dict = Depends(get_current_user)):
    """Delete an alert"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        user_id = current_user.get("user_id", 1)
        
        cursor.execute('DELETE FROM gas_alerts WHERE id = ? AND user_id = ?', (alert_id, user_id))
        
        if cursor.rowcount == 0:
            conn.close()
            raise HTTPException(status_code=404, detail="Alert not found")
        
        conn.commit()
        conn.close()
        
        return {"message": "Alert deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete alert: {str(e)}")

@router.get("/alerts/check")
async def check_alerts():
    """Check all active alerts against current gas prices (background task endpoint)"""
    try:
        # Get current gas prices
        latest = get_latest_gas_price()
        if not latest:
            return {"message": "No gas price data available", "triggered": 0}
        
        current_prices = {
            "safe": latest[1],
            "standard": latest[2],
            "fast": latest[3]
        }
        
        conn = get_connection()
        cursor = conn.cursor()
        
        # Get all active alerts
        cursor.execute('''
            SELECT id, user_id, alert_type, threshold_gwei, gas_tier, 
                   notification_method, last_triggered
            FROM gas_alerts 
            WHERE is_active = 1
        ''')
        
        alerts = cursor.fetchall()
        triggered_alerts = []
        
        for alert in alerts:
            alert_id, user_id, alert_type, threshold, gas_tier, method, last_triggered = alert
            
            current_price = current_prices.get(gas_tier, 0)
            should_trigger = False
            
            # Check trigger condition
            if alert_type == "above" and current_price > threshold:
                should_trigger = True
            elif alert_type == "below" and current_price < threshold:
                should_trigger = True
            
            if should_trigger:
                # Check cooldown period (don't trigger same alert within 30 minutes)
                if last_triggered:
                    last_trigger_time = datetime.fromisoformat(last_triggered.replace('Z', '+00:00'))
                    if datetime.now() - last_trigger_time < timedelta(minutes=30):
                        continue
                
                # Update trigger count and last triggered time
                cursor.execute('''
                    UPDATE gas_alerts 
                    SET last_triggered = CURRENT_TIMESTAMP, trigger_count = trigger_count + 1
                    WHERE id = ?
                ''', (alert_id,))
                
                triggered_alerts.append({
                    "alert_id": alert_id,
                    "user_id": user_id,
                    "alert_type": alert_type,
                    "threshold": threshold,
                    "current_price": current_price,
                    "gas_tier": gas_tier,
                    "notification_method": method
                })
        
        conn.commit()
        conn.close()
        
        # Here you would integrate with notification services (email, telegram, etc.)
        # For now, just return the triggered alerts
        
        return {
            "message": f"Checked {len(alerts)} alerts, triggered {len(triggered_alerts)}",
            "triggered_alerts": triggered_alerts,
            "current_prices": current_prices,
            "checked_at": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to check alerts: {str(e)}")

@router.get("/alerts/stats")
async def get_alert_stats(current_user: dict = Depends(get_current_user)):
    """Get alert statistics for the user"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        user_id = current_user.get("user_id", 1)
        
        # Get various statistics
        cursor.execute('SELECT COUNT(*) FROM gas_alerts WHERE user_id = ?', (user_id,))
        total_alerts = cursor.fetchone()[0]
        
        cursor.execute('SELECT COUNT(*) FROM gas_alerts WHERE user_id = ? AND is_active = 1', (user_id,))
        active_alerts = cursor.fetchone()[0]
        
        cursor.execute('SELECT SUM(trigger_count) FROM gas_alerts WHERE user_id = ?', (user_id,))
        total_triggers = cursor.fetchone()[0] or 0
        
        cursor.execute('''
            SELECT gas_tier, COUNT(*) 
            FROM gas_alerts 
            WHERE user_id = ? AND is_active = 1 
            GROUP BY gas_tier
        ''', (user_id,))
        alerts_by_tier = dict(cursor.fetchall())
        
        cursor.execute('''
            SELECT alert_type, COUNT(*) 
            FROM gas_alerts 
            WHERE user_id = ? AND is_active = 1 
            GROUP BY alert_type
        ''', (user_id,))
        alerts_by_type = dict(cursor.fetchall())
        
        conn.close()
        
        return {
            "total_alerts": total_alerts,
            "active_alerts": active_alerts,
            "inactive_alerts": total_alerts - active_alerts,
            "total_triggers": total_triggers,
            "alerts_by_tier": alerts_by_tier,
            "alerts_by_type": alerts_by_type,
            "alert_limit": 10,
            "remaining_slots": max(0, 10 - active_alerts)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get alert stats: {str(e)}")