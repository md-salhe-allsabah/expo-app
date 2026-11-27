import requests

url = "https://backend-of-allsabah.onrender.com/"

try:
    response = requests.get(url, timeout=30)

    print("Status Code:", response.status_code)
    print("URL:", response.url)
    print("Headers:", response.headers)
    print("Response:", response.text)

except requests.exceptions.RequestException as e:
    print("Request failed:", e)
