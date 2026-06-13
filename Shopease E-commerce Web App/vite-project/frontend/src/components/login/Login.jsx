import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import video from "../../assets/video.mp4";
import { Link } from "react-router-dom";
import "./Login.css";
import { BsFillShieldLockFill } from "react-icons/bs";
import logo from "../../assets/logo3.png";
import { FaUserShield } from "react-icons/fa";
import { AiOutlineSwapRight } from "react-icons/ai";
import axios from "axios";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginStatus, setLoginStatus] = useState("Saisissez vos identifiants");
  const navigate = useNavigate();
  const location = useLocation();
  
  // Récupérer l'URL de redirection depuis le state ou les paramètres de l'URL
  const searchParams = new URLSearchParams(location.search);
  const from = location.state?.from || searchParams.get('redirect') || "/";

  // Nettoyer le localStorage après avoir récupéré l'URL
  useEffect(() => {
    if (from && from !== "/") {
      localStorage.removeItem("redirectAfterLogin");
    }
  }, [from]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoginStatus("Connexion en cours...");

    try {
      const response = await axios.post(
        "http://localhost/login.php",
        { username, password },
        { headers: { "Content-Type": "application/json" } }
      );

      if (response.data.success) {
        setLoginStatus("Connexion réussie");
        localStorage.setItem("userData", JSON.stringify(response.data.user));
        
        // Redirection selon le rôle de l'utilisateur
        if (response.data.user.role === "Admin") {
          window.location.href = "http://localhost:5174"; // Redirection vers l'interface admin
        } else {
          // Pour les clients, redirection vers la page d'origine ou la page d'accueil
          if (from && from !== "/") {
            navigate(from, { replace: true });
          } else {
            navigate("/");
          }
        }
      } else {
        setLoginStatus(response.data.message || "Erreur de connexion");
      }
    } catch (error) {
      console.error("Erreur:", error);
      setLoginStatus("Erreur lors de la connexion");
    }
  };

  return (
    <div className="loginPage flex">
      <div className="container flex">
        <div className="videoDiv">
          <video src={video} autoPlay muted loop />
          <div className="textDiv">
            <h2 className="title">
              Des pièces uniques pour des femmes uniques
            </h2>
          </div>
          <div className="footerDiv flex">
            <span className="text">Envie de rejoindre notre univers ?</span>
            <Link to="/register" state={{ from }}>
              <button className="btn">Créer mon compte</button>
            </Link>
          </div>
        </div>

        <div className="formDiv flex">
          <div className="headerDiv">
            <img src={logo} alt="Logo Image" />
            <h3>Ravie de vous revoir !</h3>
          </div>
          <form onSubmit={handleSubmit} className="form grid">
            <div
              className={`status-message ${
                loginStatus.includes("réussie")
                  ? "success"
                  : loginStatus.includes("Erreur")
                  ? "error"
                  : ""
              }`}
            >
              {loginStatus}
            </div>

            <div className="inputDiv">
              <label htmlFor="username">Nom d'utilisateur</label>
              <div className="input flex">
                <FaUserShield className="icon" />
                <input
                  type="text"
                  onChange={(e) => setUsername(e.target.value)}
                  id="username"
                  placeholder="Saisissez votre nom d'utilisateur"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="password">Mot de passe</label>
              <div className="input flex">
                <BsFillShieldLockFill className="icon" />
                <input
                  type="password"
                  id="password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Saisissez votre mot de passe"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn flex">
              <span>Connexion</span>
              <AiOutlineSwapRight className="icon" />
            </button>

            <span className="forgotPassword">
              Mot de passe oublié? <Link to="/reset-password">Cliquez ici</Link>
            </span>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;