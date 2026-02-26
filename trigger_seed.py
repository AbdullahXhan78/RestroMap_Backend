import requests
import time

url = 'http://127.0.0.1:5000/api/admin/seed-reviews'
print(f"Requesting {url}...")
try:
    # 30 second timeout
    r = requests.get(url, timeout=30)
    print(f"Status: {r.status_code}")
    print(f"Response: {r.text}")
except requests.exceptions.Timeout:
    print("Request timed out (but it might still be seeding in the background)")
except Exception as e:
    print(f"Failed: {e}")
