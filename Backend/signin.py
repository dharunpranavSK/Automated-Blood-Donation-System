# app.py
import os
from datetime import timedelta
from flask import Flask, request, session, jsonify
from flask_session import Session
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from flask_cors import CORS
from app import app
from sqlalchemy import select, join, desc


# ====== CONFIG (use env vars in prod) ======
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret')   # set real secret in prod
# MySQL (SQLAlchemy/pymysql) - set DB URI in env
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get(
    'DATABASE_URL',
    'mysql+pymysql://root:dharunDP5@localhost/blood_donor_rquester_db'
)


app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Use server-side session. For dev you can use filesystem; in prod use 'redis'
app.config['SESSION_TYPE'] = os.environ.get('SESSION_TYPE', 'filesystem')  # 'redis' recommended in prod
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=7)

# Cookie security flags (toggle during local dev)
IS_PROD = os.environ.get('FLASK_ENV') == 'production'
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SECURE'] = IS_PROD   # True in production (requires HTTPS)
# If frontend is on different origin and you need cross-site cookies, use 'None' (requires Secure & HTTPS)
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax' if IS_PROD else 'Lax'

# Enable CORS for your frontend origin (if different host/port)

Session(app)
db = SQLAlchemy(app)

# ====== DB model ======
class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=True)
    mobile_number = db.Column(db.String(15), nullable=False, unique=True)
    dob = db.Column(db.Date, nullable=False)
    blood_group = db.Column(db.String(10), nullable=True)
    current_location = db.Column(db.String(100), nullable=True)
    native = db.Column(db.String(100), nullable=True)
    willing_to_donate = db.Column(db.Boolean, nullable=False, default=False)



# ====== DB model for blood requests ======
class BloodRequest(db.Model):
    __tablename__ = 'bloodRequests'

    id = db.Column(db.Integer, primary_key=True)
    mobile_number = db.Column(db.String(15), nullable=False)
    patient_name = db.Column(db.String(100), nullable=False)
    attender_name = db.Column(db.String(100), nullable=False)
    blood_group = db.Column(db.String(10), nullable=False)
    units_required = db.Column(db.Integer, nullable=False)
    hospital_name = db.Column(db.String(100), nullable=False)
    hospital_location = db.Column(db.String(100), nullable=False)
    required_date = db.Column(db.Date, nullable=False)
    declaration = db.Column(db.Boolean, nullable=False)
    user_id = db.Column(db.Integer, nullable=False)
    user_mobile = db.Column(db.String(15), nullable=False)


# ===== Donor Model =====
class Donor(db.Model):
    __tablename__ = 'donors'

    donor_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    last_donation = db.Column(db.Date)
    emergency_donation = db.Column(db.Boolean, nullable=False, default=False)

    # Relationship to User
    user = db.relationship('User', backref='donor_profiles', lazy=True)

    # Relationship to EligibleDonor
    eligible_donations = db.relationship('EligibleDonor', backref='donor', lazy=True)

    def __repr__(self):
        return f"<Donor id={self.donor_id}, user_id={self.user_id}>"


# ===== EligibleDonor Model =====
class EligibleDonor(db.Model):
    __tablename__ = 'eligibleDonors'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    request_id = db.Column(db.Integer, db.ForeignKey('bloodRequests.id'), nullable=False)
    donor_id = db.Column(db.Integer, db.ForeignKey('donors.donor_id'), nullable=False)  # link to Donor table
    donor_mobile = db.Column(db.String(15), nullable=False)
    donor_response = db.Column(
        db.Enum('Available', 'Not Available', 'No Response', name='donor_response_enum'),
        default='No Response'
    )
    response_time = db.Column(db.DateTime, nullable=True)

    # Relationship to BloodRequest
    request = db.relationship('BloodRequest', backref='eligible_donors', lazy=True)

    def __repr__(self):
        return f"<EligibleDonor id={self.id}, donor_id={self.donor_id}, request_id={self.request_id}>"




# ====== Route: Get requests by user ======
@app.route('/api/my-requests', methods=['GET'])
def my_requests():
    if 'user_id' not in session:
        return jsonify({'msg':'Unauthorized'}), 401
    
    user_id = session['user_id']
    
    # Query the DB for this user's requests
    requests = BloodRequest.query.filter_by(user_id=user_id).all()
    
    # Convert to list of dicts
    requests_data = []
    for req in requests:
        requests_data.append({
            'id': req.id,
            'mobile_number': req.mobile_number,
            'patient_name': req.patient_name,
            'attender_name': req.attender_name,
            'blood_group': req.blood_group,
            'units_required': req.units_required,
            'hospital_name': req.hospital_name,
            'hospital_location': req.hospital_location,
            'required_date': req.required_date.strftime('%Y-%m-%d')
        })
    
    return jsonify(requests_data), 200



# ====== Login ======
#@app.route('/api/login', methods=['POST'])
def login(id, mobile):
    if not id or not mobile:
        return jsonify({'msg': 'Bad request'}), 400
    # Clear previous session and set minimal info
    session.clear()
    session['user_id'] = id
    session['mobile'] = mobile
    session.permanent = True  # uses PERMANENT_SESSION_LIFETIME
    # Optionally return a small non-sensitive body
    return jsonify({'msg': 'Logged in successfully'}), 200
    

# ====== Dashboard data ======
@app.route('/api/dashboard', methods=['GET'])
def dashboard():
    if 'user_id' not in session:
        return jsonify({'msg':'Unauthorized'}), 401
    user = User.query.get(session['user_id'])
    # Return only the data you need on the dashboard
    donor_profile = Donor.query.filter_by(user_id=user.id).first()
    is_donor = donor_profile is not None
    '''return jsonify({
        'user': {
            'id': user.id,
            'name': user.name,
            'mobile': user.mobile_number,
            'dob': user.dob.strftime('%Y-%m-%d'),
            'blood_group': user.blood_group,
            'current_location': user.current_location,
            'native': user.native,
            'willing_to_donate': bool(user.willing_to_donate)
        }
    }), 200'''

    dashboard_data = {
        'user': {
            'id': user.id,
            'name': user.name,
            'mobile': user.mobile_number,
            'dob': user.dob.strftime('%Y-%m-%d'),
            'blood_group': user.blood_group,
            'current_location': user.current_location,
            'native': user.native,
            'willing_to_donate': bool(user.willing_to_donate),
            'is_donor': is_donor
        }
    }

    # If user is a donor, include donor-specific info user.donor_details
    if is_donor:
        dashboard_data['user']['donor_details'] = {
            'donor_id': donor_profile.donor_id,
            'last_donation': donor_profile.last_donation.strftime('%Y-%m-%d') if donor_profile.last_donation else None,
            'emergency_donation': bool(donor_profile.emergency_donation)
        }
    #print(dashboard_data['user']['donor_details'])
    return jsonify(dashboard_data), 200


@app.route('/api/eligible-donors', methods=['GET'])
def get_eligible_donors():
    if 'user_id' not in session:
        return jsonify({'msg': 'Unauthorized'}), 401

    user_id = session['user_id']

    # Join BloodRequest -> EligibleDonor -> Donor -> User
    j = join(
        BloodRequest, EligibleDonor, BloodRequest.id == EligibleDonor.request_id
    ).join(
        Donor, EligibleDonor.donor_id == Donor.donor_id
    ).join(
        User, Donor.user_id == User.id
    )

    stmt = select(
        EligibleDonor.id.label('eligible_id'),
        EligibleDonor.donor_mobile,
        EligibleDonor.donor_response,
        EligibleDonor.response_time,
        User.name.label('donor_name')
    ).select_from(j).where(BloodRequest.user_id == user_id).order_by(desc(EligibleDonor.response_time))

    result = db.session.execute(stmt).all()

    donors = []
    for row in result:
        donors.append({
            'eligible_id': row.eligible_id,
            'donor_name': row.donor_name,
            'donor_mobile': row.donor_mobile,
            'donor_response': row.donor_response,
            'response_time': row.response_time.strftime('%Y-%m-%d %H:%M:%S') if row.response_time else "N/A"
        })

    return jsonify(donors), 200




# ====== Logout ======
@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'msg':'logged out'}), 200

