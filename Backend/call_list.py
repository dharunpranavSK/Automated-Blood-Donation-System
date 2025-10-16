import os
from twilio.rest import Client
from urllib.parse import urlencode
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

# Twilio credentials from environment
ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

# Base URL for your Flask server (e.g., ngrok URL)
FLASK_BASE_URL = os.getenv("FLASK_BASE_URL")

# Initialize Twilio client
client = Client(ACCOUNT_SID, AUTH_TOKEN)

def initiate_donor_call(donor, request_id, hospital_name, hospital_location):
    """
    Initiates a Twilio call to the donor with an IVR message.
    """

    # Clean up message fields
    blood_group = donor['blood_group'].replace('+', 'positive').replace('-', 'negative')
    name = donor['name'].strip().replace(' ', '')
    hospital = hospital_name.strip().replace(' ', '')
    location = hospital_location.strip().replace(' ', '')

    # Message to be spoken
    message = (
        f"Hello {name}, "
        f"A patient needs {blood_group} blood group at {hospital}, located at {location}. "
        f"Press one if you can donate. "
        f"Press two if you are not interested."
    )

    # Build IVR URL with query parameters
    params = urlencode({
        "donor_id": donor['donor_id'],
        "request_id": request_id,
        "message": message
    })
    twiml_url = f"{FLASK_BASE_URL}/ivr?{params}"

    # Make the outbound call
    call = client.calls.create(
        to=donor['mobile_number'],
        from_=TWILIO_NUMBER,
        url=twiml_url,
        method='POST'
    )

    print(f"📞 Call initiated to {donor['mobile_number']}, Call SID: {call.sid}")
