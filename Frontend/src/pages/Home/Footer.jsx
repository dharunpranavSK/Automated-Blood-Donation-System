import style from "./Home.module.css";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <div>
      <div className={style.footer}>
        {/* Feedback Section */}
        <div className={style.feedback}>
          <h3>Feedback</h3>
          <form>
            <input type="text" placeholder="your email or mobile" />
            <textarea
              placeholder="Your Feedback please...."
              rows="4"
            ></textarea>
            <button type="submit">Submit</button>
          </form>
        </div>

        {/* Contact Section */}
        <div className={style.contact}>
          <h3>Contact us</h3>
          <p>blooddonation@gmail.com</p>
          <div className={style.socialIcons}>
            <a href="#">
              <i className="fab fa-linkedin"></i>
            </a>
            <a href="#">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#">
              <i className="fab fa-whatsapp"></i>
            </a>
          </div>
          <p>@copyrights reserved</p>
        </div>
      </div>
    </div>
  );
}
