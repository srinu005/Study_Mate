import os
import urllib.request

url = os.getenv("API_HEALTH_URL", "http://127.0.0.1:8000/health")
with urllib.request.urlopen(url, timeout=10) as response:
    print("HTTP", response.status)
    print(response.read().decode())
