import style from "./Home.module.css";

export default function Aboutus() {
  return (
    <div>
      <div className={style.aboutus}>
        <h2>About us</h2>
        <div className={style.aboutusContainer}>
          <div className={style.features}>
            <h3>Request Blood</h3>
            <p>
              As a user you can request blood of the type you need.
              {/*<span className={style.warningNote}>
                <br />
                Note :- There is no guarantee that 100% a donor will be found
              </span> */}
            </p>
          </div>

          <div className={style.features}>
            <h3>Donate Blood</h3>
            <p>
              You can register as a donor. At emergency situations a call will
              be made to confirm your availability to donate blood.
              {/*<span className={style.warningNote}>
                <br />
               Note :- At Emergency situation an automatic call will be made to
                ensure the donors availability.
              </span> */}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
