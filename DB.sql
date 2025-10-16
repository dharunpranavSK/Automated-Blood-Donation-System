CREATE DATABASE blood_donor_rquester_db;
USE blood_donor_rquester_db;

CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    mobile_number VARCHAR(15) NOT NULL,
    dob DATE NOT NULL,
    blood_group VARCHAR(10),
    current_location VARCHAR(100),
    native VARCHAR(100),
    willing_to_donate TINYINT(1) NOT NULL DEFAULT 0
);



CREATE TABLE bloodrequests (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    mobile_number VARCHAR(15) NOT NULL,
    patient_name VARCHAR(100),
    attender_name VARCHAR(100),
    blood_group VARCHAR(10),
    units_required INT,
    hospital_name VARCHAR(100),
    hospital_location VARCHAR(100),
    required_date DATE NOT NULL,
    declaration TINYINT(1) NOT NULL DEFAULT 0,
    user_id INT,
    user_mobile varchar(15)
);

CREATE TABLE donors (
    donor_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    last_donation DATE,
    emergency_donation TINYINT(1) NOT NULL DEFAULT 0,
    INDEX (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE eligibleDonors (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    donor_id INT NOT NULL,
    donor_mobile VARCHAR(15) NOT NULL,
    donor_response ENUM('Available','Not Available','No Response') DEFAULT 'No Response',
    response_time DATETIME,
    INDEX (request_id),
    INDEX (donor_id),
    FOREIGN KEY (request_id) REFERENCES bloodrequests(id),
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id)
);

CREATE TABLE otp_verification (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    mobile VARCHAR(20) NOT NULL,
    otp VARCHAR(6) NOT NULL,
    expires_at DATETIME NOT NULL,
    verified TINYINT(1) DEFAULT 0
);
show tables;
