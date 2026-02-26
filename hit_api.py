import requests
try:
    url = "http://localhost:5000/api/restaurants/695e09cf2e41131f34741d1a"
    print(f"Requesting {url}...")
    r = requests.get(url, timeout=5)
    print(f"Status: {r.status_code}")
    print(f"Body: {r.text[:500]}")
except Exception as e:
    print(f"Error: {e}")
