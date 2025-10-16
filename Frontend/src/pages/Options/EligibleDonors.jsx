import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import style from "../Dashboard/Dashboard.module.css";

export default function EligibleDonors() {
  const { user } = useOutletContext();
  const [donors, setDonors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEligibleDonors = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/eligible-donors", {
          method: "GET",
          credentials: "include",
        });

        if (res.status === 401) {
          console.error("Unauthorized");
          return;
        }

        const data = await res.json();
        setDonors(data);
      } catch (err) {
        console.error("Failed to fetch donors:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEligibleDonors();
  }, []);

  const filteredDonors = donors.filter(
    (d) =>
      d.donor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.donor_mobile.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.donor_response.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <p>Loading eligible donors...</p>;
  if (!donors.length) return <p>No eligible donors found for your requests.</p>;

  // Helper for colored response badge
  const getResponseBadge = (response) => {
    const base = {
      padding: "4px 8px",
      borderRadius: "6px",
      fontWeight: "bold",
    };
    switch (response) {
      case "Available":
        return <span style={{ ...base, backgroundColor: "#c8f7c5", color: "#1b5e20" }}>Available</span>;
      case "Not Available":
        return <span style={{ ...base, backgroundColor: "#ffcdd2", color: "#b71c1c" }}>Not Available</span>;
      default:
        return <span style={{ ...base, backgroundColor: "#fff9c4", color: "#f57f17" }}>No Response</span>;
    }
  };

  return (
    <div className={style.container}>
      <div className={style.searchContainer}>
        <input
          type="text"
          placeholder="Search by donor name, mobile, or response..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={style.searchInput}
        />
      </div>

      <div className={style.cardsContainer}>
        {filteredDonors.map((donor) => (
          <div key={donor.id} className={style.card}>
            <div className={style.cardHeader}>
              <h2>{donor.donor_name}</h2>
            </div>
            <div className={style.cardBody}>
              <p><strong>Mobile:</strong> {donor.donor_mobile}</p>
              <p><strong>Response:</strong> {getResponseBadge(donor.donor_response)}</p>
              <p><strong>Responded At:</strong> {donor.response_time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
