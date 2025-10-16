import os
from twilio.rest import Client

account_sid = os.getenv("TWILIO_ACCOUNT_SID")
auth_token = os.getenv("TWILIO_AUTH_TOKEN")
twilio_number = os.getenv("TWILIO_PHONE_NUMBER")

client = Client(account_sid, auth_token)

twiml_url = os.getenv("FLASK_BASE_URL") + '/ivr'

with open('numbers.txt', 'r') as f:
    numbers = [line.strip() for line in f]

for number in numbers:
    call = client.calls.create(
        to=number,
        from_=twilio_number,
        url=twiml_url
    )
    print(f"Call initiated to {number}, SID: {call.sid}")
