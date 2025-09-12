import requests
import os
from typing import Dict
import asyncio

async def fetch_gas_prices() -> Dict[str, float]:
    """
    Fetch current gas prices from Etherscan API
    Returns dict with safe, standard, and fast gas prices in gwei
    """
    api_key = os.getenv("ETHERSCAN_API_KEY")
    if not api_key:
        raise ValueError("ETHERSCAN_API_KEY environment variable not set")
    
    url = f"https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey={api_key}"
    
    try:
        response = requests.get(url, timeout=10)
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
        
    except requests.RequestException as e:
        raise ValueError(f"Failed to fetch gas prices: {str(e)}")
    except (KeyError, ValueError) as e:
        raise ValueError(f"Invalid response format: {str(e)}")

def save_gas_price(safe: float, standard: float, fast: float):
    """
    Save gas price to database - wrapper function
    This is imported by main.py for the background task
    """
    from database import save_gas_price as db_save_gas_price
    db_save_gas_price(safe, standard, fast)