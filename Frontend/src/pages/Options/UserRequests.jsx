import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import style from "../Dashboard/Dashboard.module.css";

export default function UserRequests() {
  const { user } = useOutletContext(); // get logged-in user from Dashboard outlet
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/my-requests", {
          method: "GET",
          credentials: "include", // important for session
        });

        if (res.status === 401) {
          console.error("Unauthorized");
          return;
        }

        const data = await res.json();
        setRequests(data);
      } catch (err) {
        console.error("Failed to fetch requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // Filter based on search term
  const filteredRequests = requests.filter(
    (req) =>
      req.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.blood_group.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.hospital_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <p>Loading your requests...</p>;
  if (!requests.length) return <p>You have not made any requests yet.</p>;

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
          <h2 className={style.detailTitle}>
            Patient: {selectedRequest.patient_name}
          </h2>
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
