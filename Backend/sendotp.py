import os
import random
import requests
from dotenv import load_dotenv
from requests.auth import HTTPBasicAuth

# Load environment variables from .env
load_dotenv()

# Twilio credentials
TWILIO_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

def send_otp_via_sms(mobile, otp=None):
    """
    Sends a 6-digit OTP to the given mobile number using Twilio SMS API.
    """
    # Ensure country code prefix
    if not mobile.startswith("+91"):
        mobile = "+91" + mobile

    # Generate OTP if not provided
    if otp is None:
        otp = str(random.randint(100000, 999999))

    # Twilio API URL
    url = f"https://api.twilio.com/2010-04-01/Accounts/{TWILIO_SID}/Messages.json"

    # SMS content
    data = {
        "From": TWILIO_PHONE_NUMBER,
        "To": mobile,
        "Body": f"Your OTP for Blood Donation System Verification is: {otp}"
    }

    # Make POST request
    response = requests.post(url, data=data, auth=HTTPBasicAuth(TWILIO_SID, TWILIO_AUTH_TOKEN))

    if response.status_code == 201:
        print(f"✅ OTP sent successfully to {mobile}")
        return {
            "status": "success",
            "otp": otp,
            "sid": response.json().get("sid")
        }
    else:
        print(f"❌ Failed to send OTP: {response.text}")
        return {
            "status": "failed",
            "error": response.text
        }
