from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from app import app
import otp
import signin
from getDonors import getDonors

def get_db_connection():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='dharunDP5',
        database='blood_donor_rquester_db'
    )

@app.route('/signup', methods=['POST'])
def sign_up():
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Get data from frontend
        name = data.get('name')
        mobile = data.get('mobile')
        dob = data.get('dob')
        blood_group = data.get('bloodGroup')
        location = data.get('location')
        native = data.get('native')
        willing = data.get('willing')  # True/False
        last_donated = data.get('lastDonated') or None
        emergency_donation = data.get('declaration') or False  # maps to donors.emergency_donation

        # Check if user already exists
        cursor.execute("SELECT * FROM users WHERE mobile_number = %s", (mobile,))
        existing_user = cursor.fetchone()
        if existing_user:
            return jsonify({"message": "Mobile number already exists."}), 409

        # Insert into users table
        sql_users = """INSERT INTO users(
                           name, mobile_number, dob, blood_group, current_location, native, willing_to_donate
                       ) VALUES (%s, %s, %s, %s, %s, %s, %s)"""
        user_values = (name, mobile, dob, blood_group, location, native, willing)
        cursor.execute(sql_users, user_values)
        conn.commit()

        # Get the auto-generated user_id
        user_id = cursor.lastrowid

        # If user is willing, insert into donors table
        if willing:
            sql_donors = """INSERT INTO donors(
                                user_id, last_donation, emergency_donation
                            ) VALUES (%s, %s, %s)"""
            donor_values = (user_id, last_donated, emergency_donation)
            cursor.execute(sql_donors, donor_values)
            conn.commit()

        return jsonify({"message": "Signup successful"}), 200

    except Exception as e:
        print("ERROR during signup:", e)
        return jsonify({"message": "Signup failed", "error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()



@app.route('/donor-register', methods=['POST'])
def donor_registration():
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Get data from frontend
        mobile = data.get('mobile')
        last_donation = data.get('lastDonated') or None
        emergency_donation = data.get('declaration') or False  # maps to donors.emergency_donation

        # Check if user already exists
        cursor.execute("SELECT id FROM users WHERE mobile_number = %s", (mobile,))
        result = cursor.fetchone()
        if not result:
            return jsonify({"message": "Mobile number does not exist"}), 409
        
        user_id = result[0]
        cursor.execute("SELECT donor_id FROM donors WHERE user_id = %s", (user_id,))
        if cursor.fetchone():
            return jsonify({"message": "Donor already registered"}), 409

        sql_donors = """INSERT INTO donors(user_id, last_donation, emergency_donation) VALUES (%s, %s, %s)"""
        donor_values = (user_id, last_donation, emergency_donation)
        cursor.execute(sql_donors, donor_values)
        sql_update_user = "UPDATE users SET willing_to_donate = 1 WHERE id = %s"
        cursor.execute(sql_update_user, (user_id,))
        conn.commit()
        
        return jsonify({"message": "Donor Registration Successfull"}), 200
    except Exception as e:
        print("ERROR during signup:", e)
        return jsonify({"message": "failed", "error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()
            

@app.route('/request-blood', methods=['POST'])
def request_blood():
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Get data from frontend
        user_id = data.get('user_id')
        user_mobile = data.get('user_mobile')
        mobile = data.get('mobile')
        patient_name = data.get('patient_name')
        attender_name = data.get('attender_name')
        bloodGroup = data.get('bloodGroup')
        units = data.get('units')
        hospital_name = data.get('hospital_name')
        hospital_location = data.get('hospital_location')
        required_date = data.get('required_date')
        declaration = data.get('declaration')

        # Insert into users table
        sql_users = """INSERT INTO bloodRequests(
                           mobile_number, patient_name, attender_name, blood_group, units_required, hospital_name, hospital_location, required_date, declaration, user_id, user_mobile
                            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""
        user_values = (mobile, patient_name, attender_name, bloodGroup, units, hospital_name, hospital_location, required_date, declaration, user_id, user_mobile)
        cursor.execute(sql_users, user_values)
        conn.commit()
        request_id = cursor.lastrowid
        donors = getDonors(request_id, user_id, user_mobile, mobile,bloodGroup, units, hospital_name, hospital_location, required_date)
        return jsonify({"message": "Blood request submitted successfully"}), 200
    except Exception as e:
        print("ERROR during signup:", e)
        return jsonify({"message": "failed", "error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()




@app.route('/blood-requests', methods=['GET'])
def get_blood_requests():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)  # Important! dictionary=True
    cursor.execute("SELECT * FROM bloodRequests")
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(results)

@app.route('/blood-requests/<int:id>', methods=['GET'])
def get_blood_request_detail(id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)  # dictionary=True
    cursor.execute("SELECT * FROM bloodRequests WHERE id=%s", (id,))
    result = cursor.fetchone()
    cursor.close()
    conn.close()
    return jsonify(result)


if __name__ == '__main__':
    app.run(debug=True, port=5000)