import requests
import time

url = "http://localhost:5000/api/admin/seed-menus-now"

for i in range(3):
    try:
        print(f"Attempting to trigger seed: {url}")
        r = requests.get(url, timeout=30)
        print(f"Status: {r.status_code}")
        print(f"Response: {r.text}")
        if r.status_code == 200:
            break
    except Exception as e:
        print(f"Error: {e}")
    time.sleep(2)
