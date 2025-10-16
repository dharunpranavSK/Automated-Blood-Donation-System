import http.client
import json

conn = http.client.HTTPSConnection("api.infobip.com")
payload = json.dumps({
    "messages": [
        {
            "destinations": [{"to":"919894157543"}],
            "from": "447491163443",
            "text": "Congratulations on sending your first message. Go ahead and check the delivery report in the next step."
        }
    ]
})
headers = {
    'Authorization': 'App 9a5e3bd376595d877f22ba9114e9dbde-f4087516-043b-48e2-a78b-aa6f40458fc6',
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}
conn.request("POST", "/sms/2/text/advanced", payload, headers)
res = conn.getresponse()
data = res.read()
print(data.decode("utf-8"))