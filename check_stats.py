import requests
try:
    r = requests.get('http://127.0.0.1:5000/api/debug-status')
    print(r.json())
except Exception as e:
    print(e)
