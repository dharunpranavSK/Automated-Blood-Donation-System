from flask import Flask, request, Response
from twilio.twiml.voice_response import VoiceResponse, Gather
from getDonors import get_db_connection

app = Flask(__name__)

@app.route("/ivr", methods=['GET', 'POST'])
def ivr():
    # Get dynamic message from query params
    message = request.args.get('message', "There is an emergency, if you are willing to donate blood please press 1")
    donor_id = request.args.get('donor_id')
    request_id = request.args.get('request_id')

    resp = VoiceResponse()
    gather = Gather(num_digits=1, action=f'/handle_key?donor_id={donor_id}&request_id={request_id}', method='POST')
  #  gather.say(message, voice='alice', language='en-IN')
     # Use SSML for clear pronunciation and pauses
    ssml_message = f"""
    <speak>
      {message}
    </speak>
    """
    gather.say(ssml_message, voice='Polly.Aditi', language='en-IN')
    resp.append(gather)
    resp.say("No input received. Goodbye!", voice='alice', language='en-IN')
    return Response(str(resp), mimetype='application/xml')


@app.route("/handle_key", methods=['POST'])
def handle_key():
    digit = request.form.get('Digits', '')
    donor_id = request.args.get('donor_id')
    request_id = request.args.get('request_id')

    donor_response = 'Available' if digit == '1' else 'Not Available'

    # Store response in eligibleDonors table
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        print("DEBUG:", donor_id, request_id, digit, donor_response)  # donor['mobile_number'] removed
        cursor.execute("""
            INSERT INTO eligibleDonors (request_id, donor_id, donor_mobile, donor_response, response_time)
            SELECT %s, d.donor_id, u.mobile_number, %s, NOW()
            FROM donors d
            JOIN users u ON d.user_id = u.id
            WHERE d.donor_id = %s
        """, (request_id, donor_response, donor_id))
        conn.commit()
    finally:
        cursor.close()
        conn.close()


    # Here you can directly update the database or log
    print(f"Donor {donor_id}, Request {request_id}, Pressed: {digit}")

    resp = VoiceResponse()
    if digit == '1':
        resp.say("Thank you! Your willingness to donate has been recorded.", voice='Polly.Aditi', language='en-IN')
    else:
        resp.say("Thank you for your response.", voice='Polly.Aditi', language='en-IN')

    return Response(str(resp), mimetype='application/xml')


if __name__ == "__main__":
    # Run on port 5000
    app.run(debug=True, host='0.0.0.0', port=5001)
