from flask import Flask, request, jsonify
from datetime import datetime, timedelta
from flask_cors import CORS
import mysql.connector
import random
from sendotp import send_otp
from datetime import datetime
from signin import login
from app import app

def get_db_connection():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='dharunDP5',
        database='blood_donor_rquester_db'
    )

@app.route('/generate_otp', methods=['POST'])
def store_otp():
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        mobile = data.get('mobile')
        register_signin = data.get('type')
        otp = generate_otp()
        expires_at = datetime.now() + timedelta(minutes=5)
        if not mobile:
            return jsonify({"message": "Mobile number required"}), 400

        if(register_signin == "register"):
            cursor.execute("SELECT * FROM users WHERE mobile_number = %s", (mobile,))
            existing_user = cursor.fetchone()
            if existing_user:
                return jsonify({"message": "Mobile number already exists."}), 409

         #   return jsonify({"message": "OTP sent for registration"}), 200 ##################
            cursor.execute("SELECT * FROM otp_verification WHERE mobile=%s", (mobile,))
            existing_otp = cursor.fetchone()
            if existing_otp:
                # Update existing OTP
                cursor.execute("UPDATE otp_verification SET otp=%s, expires_at=%s, verified=0 WHERE mobile=%s",(otp, expires_at, mobile))
                conn.commit()
            else:
                # Insert new OTP row
                cursor.execute("INSERT INTO otp_verification (mobile, otp, expires_at, verified) VALUES (%s, %s, %s, 0)", (mobile, otp, expires_at))
                conn.commit()
            print("MObile : ",mobile, "OTP :", otp)
            send_otp(mobile, otp)#--------------------------------------------------------------------------------------------------------------
            return jsonify({"message": "OTP sent for registration"}), 200
        elif register_signin == "signin":
            cursor.execute("SELECT * FROM users WHERE mobile_number=%s", (mobile,))
            user = cursor.fetchone()
            if not user:
                return jsonify({"message": "Mobile number not registered"}), 400
           # return jsonify({"message": "OTP sent for signin"}), 200 #################
            # Update OTP
            cursor.execute("SELECT * FROM otp_verification WHERE mobile=%s", (mobile,))
            existing_otp = cursor.fetchone()

            if existing_otp:
                # Update existing OTP
                cursor.execute("UPDATE otp_verification SET otp=%s, expires_at=%s, verified=0 WHERE mobile=%s",(otp, expires_at, mobile))
                conn.commit()
            else:
                # Insert new OTP row
                cursor.execute("INSERT INTO otp_verification (mobile, otp, expires_at, verified) VALUES (%s, %s, %s, 0)", (mobile, otp, expires_at))
                conn.commit()

            send_otp(mobile, otp) #-----------------------------------------------------------------------------------------------------
            print("MObile : ",mobile, "OTP :", otp)
            return jsonify({"message": "OTP sent for signin"}), 200

        else:
            return jsonify({"message": "Invalid type"}), 400
    except Exception as e:
        print("Error:", e)
        return jsonify({"message": "Internal server error"}), 500

    finally:
        cursor.close()
        conn.close()
            


@app.route('/verify_otp', methods=['POST'])
def verify_otp():
    data = request.get_json()
    mobile = data.get('mobile')
    entered_otp = data.get('otp')
    register_signin = data.get('type')
    if not mobile or not entered_otp:
        return jsonify({"message": "Mobile number and OTP required"}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)  # get results as dict
    cursor.execute("SELECT id FROM users WHERE mobile_number=%s", (mobile,))
    user = cursor.fetchone()
    
    '''if register_signin == "signin":
        userid = int(user['id'])
        print("Entered Verify OTP++++++++++++++++++++++++++++++++++++++")
        login(userid, mobile)
    return jsonify({"message": "OTP verified successfully"}), 200'''
    try:
        # Fetch user OTP and expiry
        cursor.execute( "SELECT otp, expires_at FROM otp_verification WHERE mobile=%s AND otp!='0' ORDER BY expires_at DESC LIMIT 1",(mobile,))
        user = cursor.fetchone()
        if not user:
            return jsonify({"message": "Mobile number not found in otp_verification"}), 400

        otp_db = str(user['otp'])
        expires_at = user['expires_at']

        # Check if OTP is expired
        if otp_db == '0' or (expires_at is not None and datetime.now() > expires_at):
            return jsonify({"message": "OTP expired or already used"}), 400

        # Check if OTP matches
        if entered_otp == otp_db:
            # Optional: clear OTP after successful verification
            cursor.execute("UPDATE otp_verification SET otp='0', expires_at='1970-01-01 00:00:00', verified=1 WHERE mobile=%s",(mobile,))
              
            conn.commit()
            
            if register_signin == "signin":
                cursor.execute("SELECT id FROM users WHERE mobile_number=%s", (mobile,))
                user = cursor.fetchone()
                if not user:
                    return jsonify({"message": "Mobile number not found ()"}), 400
                userid = int(user['id'])
                login(userid, mobile)
            return jsonify({"message": "OTP verified successfully"}), 200
        else:
            return jsonify({"message": "Invalid OTP"}), 400

    except Exception as e:
        print("Error:", e)
        return jsonify({"message": "Internal server error"}), 500

    finally:
        cursor.close()
        conn.close()


def generate_otp():
    return str(random.randint(100000, 999999))

    
            

