import { useNavigate } from "react-router-dom";

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="site-footer">
      <div className="app-container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="brand-logo" style={{ marginBottom: "10px" }} onClick={() => navigate("/")}>
              <div className="brand-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
                  <path d="M15 2v14" />
                  <path d="M6 2v20" />
                  <path d="M6 7h4a2 2 0 0 0 2-2V2" />
                </svg>
              </div>
              <div className="brand-name">CAMPUS <span>EAT</span></div>
            </div>
            <p>
              Digital campus food ordering connecting students and faculty directly with on-campus cafeterias, night messes, and juice spots.
            </p>
          </div>

          <div className="footer-col">
            <h5>Hostel Delivery</h5>
            <ul className="footer-links-list">
              <li><span>Hostel Block A</span></li>
              <li><span>Hostel Block B</span></li>
              <li><span>Hostel Block C</span></li>
              <li><span>Hostel Block D</span></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Quick Portals</h5>
            <ul className="footer-links-list">
              <li><a href="#restaurants" onClick={(e) => { e.preventDefault(); navigate("/restaurants"); }}>Explore Restaurants</a></li>
              <li><a href="#login" onClick={(e) => { e.preventDefault(); navigate("/login"); }}>Student Login</a></li>
              <li><a href="#staff" onClick={(e) => { e.preventDefault(); navigate("/staff-login"); }}>Delivery Staff Portal</a></li>
              <li><a href="#admin" onClick={(e) => { e.preventDefault(); navigate("/admin-login"); }}>Admin Analytics</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Operating Hours</h5>
            <p style={{ marginBottom: "6px" }}>
              Breakfast &amp; Lunch: 8:00 AM – 3:30 PM<br />
              Evening Snacks: 4:30 PM – 7:30 PM<br />
              Dinner &amp; Night Canteen: 8:00 PM – 11:30 PM
            </p>
            <p style={{ fontSize: "0.78rem", color: "var(--secondary)", fontWeight: 700 }}>
              Active Campus Delivery Service
            </p>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div>&copy; {new Date().getFullYear()} Campus Eat. All rights reserved.</div>
          <div>Direct on-campus delivery &bull; Zero delivery surcharge for hostels</div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
