import requests
try:
    r = requests.get('http://localhost:5000/api/admin/reviews')
    if r.status_code == 200:
        data = r.json()
        print(f"Total reviews in system: {len(data)}")
    else:
        print(f"Error {r.status_code}: {r.text}")
except Exception as e:
    print(f"Failed: {e}")
