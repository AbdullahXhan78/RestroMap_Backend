import requests
url = "http://localhost:5000/public-seed-test"
print(f"Hitting {url}")
r = requests.get(url)
print(f"Status: {r.status_code}")
print(f"JSON: {r.json()}")
