import React, { useEffect, useState } from "react";
import style from "./Dashboard.module.css";

function DashboardOptions() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/blood-requests")
      .then(res => res.json())
      .then(data => setRequests(data))
      .catch(err => console.error(err));
  }, []);

  const [searchTerm, setSearchTerm] = useState("");

// Filter requests based on search term
const filteredRequests = requests.filter((req) => 
  req.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  req.blood_group.toLowerCase().includes(searchTerm.toLowerCase()) ||
  req.hospital_name.toLowerCase().includes(searchTerm.toLowerCase())
);

  return (
    <div className={style.container}>
      <div className={style.searchContainer}>
  <input
    type="text"
    placeholder="Search by patient, blood group or hospital..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className={style.searchInput}
  />
</div>

      {!selectedRequest ? (
        <div className={style.cardsContainer}>
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              className={style.card}
              onClick={() => setSelectedRequest(req)}
            >
              <div className={style.cardHeader}>
                <h2>{req.blood_group}</h2>
                <span className={style.location}>{req.hospital_location}</span>
              </div>
              <div className={style.cardBody}>
                <p>Units: {req.units_required}</p>
                <p>Hospital: {req.hospital_name}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={style.detailCard}>
          <button
            onClick={() => setSelectedRequest(null)}
            className={style.backBtn}
          >
            ← Back
          </button>
          <h2 className={style.detailTitle}>Patient : {selectedRequest.patient_name}</h2>
          <div className={style.detailGrid}>
            <div>
              <strong>Attender:</strong> {selectedRequest.attender_name}
            </div>
            <div>
              <strong>Mobile Number:</strong> {selectedRequest.mobile_number}
            </div>
            <div>
              <strong>Blood Group:</strong> {selectedRequest.blood_group}
            </div>
            <div>
              <strong>Units Required:</strong> {selectedRequest.units_required}
            </div>
            <div>
              <strong>Hospital:</strong> {selectedRequest.hospital_name}
            </div>
            <div>
              <strong>Location:</strong> {selectedRequest.hospital_location}
            </div>
            <div>
              <strong>Required Date:</strong> {selectedRequest.required_date}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardOptions;



{/* <div
        className={style.card}
        onClick={() => navigate("/dashboard/blood-request")}
      >
        Blood Request
      </div>

      <div
        className={style.card}
        onClick={() => navigate("/dashboard/donor-registration")}
      >
        Donor Registration
      </div>

      <div
        className={style.card}
        onClick={() => navigate("/dashboard/update-data")}
      >
        Update details
      </div>*/}