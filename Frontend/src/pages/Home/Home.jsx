import style from "./Home.module.css";
import { Link } from "react-router-dom";
import Footer from "./Footer";
import Aboutus from "./Aboutus";
export default function Home() {
  return (
    <div>
      <div class="">
        <div class={style.langmenu}>
          <a href="#">English</a>
          <a href="#">தமிழ்</a>
          <a href="#">हिंदी</a>
          <a href="#">ಕನ್ನಡ</a>
          <a href="#">മലയാളം</a>
          <a href="#">తెలుగు</a>
          <a href="#">ગુજરાતી</a>
          <a href="#">मराठी</a>
          <a href="#">বাংলা</a>
          <a href="#">اردو</a>
          <a href="#">简体中文</a>
          <a href="#">繁體中文</a>
        </div>
        <div className={style.homeHeaderimg}>
          <div className={style.signin_signup_btn}>
            <Link to="/login">
              <button>Login</button>
            </Link>
            <Link to="/register">
              <button>Signup</button>
            </Link>
          </div>

          <div className={style.headerquote}>
            <p>Every drop of blood is a heartbeat of life</p>
          </div>
        </div>
        <Aboutus />
        <Footer />
      </div>
    </div>
  );
}
