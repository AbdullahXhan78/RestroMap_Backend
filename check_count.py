import requests
try:
    r = requests.get('http://localhost:5000/api/restaurants/db-count')
    print(f"Status: {r.status_code}")
    print(f"Data: {r.text}")
except Exception as e:
    print(f"Failed: {e}")
