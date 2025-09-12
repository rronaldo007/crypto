import requests
import os
from typing import Dict
import asyncio
import time

async def fetch_gas_prices() -> Dict[str, float]:
    """
    Fetch current gas prices from Etherscan API with retry logic
    Returns dict with safe, standard, and fast gas prices in gwei
    """
    api_key = os.getenv("ETHERSCAN_API_KEY")
    if not api_key:
        raise ValueError("ETHERSCAN_API_KEY environment variable not set")
    
    url = f"https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey={api_key}"
    
    # Retry configuration
    max_retries = 3
    timeout_seconds = 15
    
    for attempt in range(max_retries):
        try:
            response = requests.get(url, timeout=timeout_seconds)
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
                print(f"Timeout on attempt {attempt + 1}, retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Failed to fetch gas prices after {max_retries} attempts: Connection timeout")
                
        except requests.exceptions.ConnectionError:
            if attempt < max_retries - 1:
                wait_time = (attempt + 1) * 3  # 3, 6, 9 seconds
                print(f"Connection error on attempt {attempt + 1}, retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Failed to fetch gas prices after {max_retries} attempts: Connection error")
                
        except requests.RequestException as e:
            if attempt < max_retries - 1:
                wait_time = (attempt + 1) * 2
                print(f"Request error on attempt {attempt + 1}, retrying in {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Failed to fetch gas prices after {max_retries} attempts: {str(e)}")
                
        except (KeyError, ValueError) as e:
            # Don't retry on data format errors
            raise ValueError(f"Invalid response format: {str(e)}")

def save_gas_price(safe: float, standard: float, fast: float):
    """
    Save gas price to database - wrapper function
    This is imported by main.py for the background task
    """
    from database import save_gas_price as db_save_gas_price
    db_save_gas_price(safe, standard, fast)