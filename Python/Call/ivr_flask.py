from flask import Flask, request, Response
from twilio.twiml.voice_response import VoiceResponse, Gather
import csv
import os

app = Flask(__name__)
responses_file = 'responses.csv'

# Ensure CSV exists
if not os.path.exists(responses_file):
    with open(responses_file, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['PhoneNumber', 'DTMF'])

@app.route("/ivr", methods=['POST'])
def ivr():
    resp = VoiceResponse()
    gather = Gather(num_digits=1, action='/handle_key', method='POST')
    gather.say(
        "Welcome to Blood Donation Center. Press 1 for Donor Registration, 2 for Blood Request.",
        voice='alice', language='en-IN'
    )
    resp.append(gather)
    resp.say("No input received. Goodbye!", voice='alice', language='en-IN')
    return Response(str(resp), mimetype='application/xml')

@app.route("/handle_key", methods=['POST'])
def handle_key():
    digit = request.form.get('Digits', '')
    from_number = request.form.get('From', 'Unknown')

    # Log safely
    with open(responses_file, 'a', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([from_number, digit])

    resp = VoiceResponse()
    if digit == '1':
        resp.say("You chose Donor Registration. We will contact you shortly.", voice='alice', language='en-IN')
    elif digit == '2':
        resp.say("You chose Blood Request. We will contact you shortly.", voice='alice', language='en-IN')
    else:
        resp.say("Invalid option. Goodbye!", voice='alice', language='en-IN')

    return Response(str(resp), mimetype='application/xml')

if __name__ == "__main__":
    app.run(debug=True)
