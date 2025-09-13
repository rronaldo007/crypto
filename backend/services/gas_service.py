import requests
import os
from typing import Dict, Optional
import asyncio
import time
from datetime import datetime
import json

# Import database functions
from database import save_gas_prices, get_latest_gas_price, init_db

async def fetch_gas_prices() -> Dict[str, float]:
    """
    Fetch current gas prices from Etherscan API with retry logic
    Returns dict with safe, standard, and fast gas prices in gwei
    """
    api_key = os.getenv("ETHERSCAN_API_KEY", "YourApiKeyToken")  # Default for testing
    
    url = f"https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey={api_key}"
    
    # Retry configuration
    max_retries = 3
    timeout_seconds = 15
    
    for attempt in range(max_retries):
        try:
            # Use requests in a thread to avoid blocking async
            loop = asyncio.get_event_loop()
            response = await loop.run_in_executor(None, lambda: requests.get(url, timeout=timeout_seconds))
            response.raise_for_status()
            
            data = response.json()
            
            if data.get("status") != "1":
                raise ValueError(f"Etherscan API error: {data.get('message', 'Unknown error')}")
            
            result = data["result"]
            
            return {
                "safe": float(result["SafeGasPrice"]),
                "standard": float(result["ProposeGasPrice"]), 
                "fast": float(result["FastGasPrice"])
            }
            
        except requests.exceptions.Timeout:
            if attempt < max_retries - 1:
                wait_time = (attempt + 1) * 2  # 2, 4, 6 seconds
                print(f"⏰ Timeout on attempt {attempt + 1}, retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Failed to fetch gas prices after {max_retries} attempts: Connection timeout")
                
        except requests.exceptions.ConnectionError:
            if attempt < max_retries - 1:
                wait_time = (attempt + 1) * 3  # 3, 6, 9 seconds
                print(f"🔌 Connection error on attempt {attempt + 1}, retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Failed to fetch gas prices after {max_retries} attempts: Connection error")
                
        except requests.RequestException as e:
            if attempt < max_retries - 1:
                wait_time = (attempt + 1) * 2
                print(f"❌ Request error on attempt {attempt + 1}, retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Failed to fetch gas prices after {max_retries} attempts: {str(e)}")
                
        except (KeyError, ValueError) as e:
            # Don't retry on data format errors
            raise ValueError(f"Invalid response format: {str(e)}")

async def collect_gas_prices() -> bool:
    """
    Main gas collection function - fetches and saves current gas prices
    This is the function imported by main.py for the background task
    """
    try:
        # Fetch current prices
        prices = await fetch_gas_prices()
        
        # Save to database
        success = save_gas_prices(prices["safe"], prices["standard"], prices["fast"])
        
        if success:
            timestamp = datetime.now().strftime("%H:%M:%S")
            print(f"[{timestamp}] 💾 Saved: Safe={prices['safe']}, Standard={prices['standard']}, Fast={prices['fast']} gwei")
            return True
        else:
            print(f"❌ Failed to save gas prices to database")
            return False
            
    except Exception as e:
        print(f"❌ Gas collection error: {str(e)}")
        return False

def collect_gas_prices_sync() -> bool:
    """
    Synchronous version of gas collection for non-async contexts
    """
    try:
        # Run the async function in a new event loop
        return asyncio.run(collect_gas_prices())
    except Exception as e:
        print(f"❌ Sync gas collection error: {str(e)}")
        return False

async def fetch_alternative_sources() -> Dict[str, Dict[str, float]]:
    """
    Fetch gas prices from alternative sources for comparison
    Returns dict with different source prices
    """
    sources = {}
    
    # Try ETH Gas Station (if available)
    try:
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None, 
            lambda: requests.get("https://ethgasstation.info/api/ethgasAPI.json", timeout=10)
        )
        
        if response.status_code == 200:
            data = response.json()
            sources["ethgasstation"] = {
                "safe": data.get("safeLow", 0) / 10,  # Convert to gwei
                "standard": data.get("average", 0) / 10,
                "fast": data.get("fast", 0) / 10
            }
    except Exception as e:
        print(f"⚠️ ETH Gas Station unavailable: {str(e)}")
    
    # Try GasNow (if available) 
    try:
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None,
            lambda: requests.get("https://www.gasnow.org/api/v3/gas/price", timeout=10)
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                result = data["data"]
                sources["gasnow"] = {
                    "safe": result.get("slow", 0) / 1000000000,  # Convert from wei to gwei
                    "standard": result.get("standard", 0) / 1000000000,
                    "fast": result.get("fast", 0) / 1000000000
                }
    except Exception as e:
        print(f"⚠️ GasNow unavailable: {str(e)}")
    
    return sources

async def validate_gas_prices(prices: Dict[str, float]) -> bool:
    """
    Validate gas prices for reasonableness
    """
    # Check if prices are within reasonable ranges
    if not all(0.001 <= price <= 1000 for price in prices.values()):
        print("⚠️ Gas prices outside reasonable range")
        return False
    
    # Check if prices are in correct order (safe <= standard <= fast)
    if not (prices["safe"] <= prices["standard"] <= prices["fast"]):
        print("⚠️ Gas prices not in expected order")
        return False
    
    # Check for extreme price spikes (compared to last price)
    try:
        latest = get_latest_gas_price()
        if latest:
            last_safe = latest[1]
            current_safe = prices["safe"]
            
            # If current price is 10x higher than last price, flag it
            if current_safe > last_safe * 10:
                print(f"⚠️ Extreme price spike detected: {last_safe} -> {current_safe} gwei")
                return False
    except Exception as e:
        print(f"⚠️ Could not validate against historical prices: {e}")
    
    return True

async def enhanced_gas_collection():
    """
    Enhanced gas collection with multiple sources and validation
    """
    try:
        # Get primary source (Etherscan)
        primary_prices = await fetch_gas_prices()
        
        # Validate prices
        if not await validate_gas_prices(primary_prices):
            print("❌ Primary gas prices failed validation")
            return False
        
        # Get alternative sources for comparison
        alt_sources = await fetch_alternative_sources()
        
        # Log comparison if alternative sources available
        if alt_sources:
            print(f"📊 Price comparison available from {len(alt_sources)} alternative sources")
            for source, prices in alt_sources.items():
                print(f"   {source}: Safe={prices['safe']:.3f}, Std={prices['standard']:.3f}, Fast={prices['fast']:.3f}")
        
        # Save primary prices
        success = save_gas_prices(primary_prices["safe"], primary_prices["standard"], primary_prices["fast"])
        
        if success:
            timestamp = datetime.now().strftime("%H:%M:%S")
            print(f"[{timestamp}] 💾 Enhanced: Safe={primary_prices['safe']}, Standard={primary_prices['standard']}, Fast={primary_prices['fast']} gwei")
            return True
        else:
            print("❌ Failed to save enhanced gas prices")
            return False
            
    except Exception as e:
        print(f"❌ Enhanced gas collection error: {str(e)}")
        return False

def check_alerts():
    """
    Check gas price alerts - placeholder for alert system integration
    This function is called by the background task
    """
    try:
        # This will be implemented when alerts system is integrated
        # For now, just a placeholder that doesn't break the background task
        pass
    except Exception as e:
        print(f"❌ Alert checking error: {str(e)}")

def get_gas_collection_status() -> Dict:
    """
    Get status information about gas collection
    """
    try:
        latest = get_latest_gas_price()
        if not latest:
            return {"status": "no_data", "message": "No gas price data available"}
        
        last_update = datetime.fromtimestamp(latest[4])
        time_since_update = datetime.now() - last_update
        
        # Check if data is stale (more than 5 minutes old)
        is_stale = time_since_update.total_seconds() > 300
        
        return {
            "status": "stale" if is_stale else "active",
            "last_update": last_update.isoformat(),
            "seconds_since_update": int(time_since_update.total_seconds()),
            "current_prices": {
                "safe": latest[1],
                "standard": latest[2], 
                "fast": latest[3]
            }
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

async def continuous_collection(interval_seconds: int = 30):
    """
    Run continuous gas price collection
    """
    print(f"🚀 Starting continuous gas collection every {interval_seconds} seconds")
    
    while True:
        try:
            await collect_gas_prices()
            await asyncio.sleep(interval_seconds)
        except KeyboardInterrupt:
            print("⏹️ Gas collection stopped by user")
            break
        except Exception as e:
            print(f"❌ Error in continuous collection: {e}")
            await asyncio.sleep(interval_seconds)  # Wait before retrying

def main():
    """
    Main function for standalone gas service execution
    """
    print("🚀 Gas Tracker Collection Service")
    print("==================================")
    
    # Initialize database
    try:
        init_db()
        print("✅ Database initialized")
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        return
    
    # Test single collection
    try:
        success = collect_gas_prices_sync()
        if success:
            print("✅ Test collection successful")
        else:
            print("❌ Test collection failed")
            return
    except Exception as e:
        print(f"❌ Test collection error: {e}")
        return
    
    # Start continuous collection
    try:
        asyncio.run(continuous_collection(30))
    except KeyboardInterrupt:
        print("\n👋 Gas collection service stopped")
    except Exception as e:
        print(f"❌ Service error: {e}")

if __name__ == "__main__":
    main()
else:
    # When imported as module, initialize database
    try:
        init_db()
    except:
        pass