from call_list import call_donor
import mysql.connector

def get_db_connection():
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='dharunDP5',
        database='blood_donor_rquester_db'
    )

def getDonors(request_id, user_id, user_mobile, mobile, bloodGroup, units, hospital_name, hospital_location, required_date):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT d.donor_id, u.name, u.mobile_number, u.blood_group, d.last_donation
            FROM donors d
            JOIN users u ON d.user_id = u.id
            WHERE u.blood_group = %s
              AND (d.last_donation IS NULL OR d.last_donation <= DATE_SUB(CURDATE(), INTERVAL 3 MONTH))
              AND d.emergency_donation = 1
        """, (bloodGroup,))
        donors = cursor.fetchall()
        
        # Call each donor using call_list.py function
        for donor in donors:
            country_code = '+91'
            mobile_number = donor['mobile_number']
    
            if not mobile_number.startswith('+'):
                mobile_number = country_code + mobile_number

            # Update donor dict with full number
            donor['mobile_number'] = mobile_number

            # Call donor
            call_donor(donor, request_id=request_id, hospital_name=hospital_name, hospital_location = hospital_location)
            print(donor['mobile_number'])


        return donors

    finally:
        cursor.close()
        conn.close()
