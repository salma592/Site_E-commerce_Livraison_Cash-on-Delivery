import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaUserShield } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { BsFillShieldLockFill, BsGenderAmbiguous, BsFillTelephoneFill } from "react-icons/bs";
import video from "../../assets/video.mp4";
import logo from '../../assets/logo3.png';
import { AiOutlineSwapRight } from "react-icons/ai";
import '../Login/Login.css';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    nom: '',
    prenom: '',
    email: '',
    sexe: '',
    address: '',
    telephone: '',
    password: ''
  });
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  // Stocker l'URL de redirection dans le localStorage
  React.useEffect(() => {
    if (from && from !== "/") {
      localStorage.setItem("redirectAfterLogin", from);
    }
  }, [from]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
  
    try {
      // Ajouter l'URL de redirection aux données d'inscription
      const registerData = {
        ...formData,
        redirectUrl: from
      };

      const response = await fetch('http://localhost/register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData),
      });
  
      const result = await response.json();
      
      if (result.status === 'success') {
        alert(result.message);
        setFormData({
          username: '',
          nom: '',
          prenom: '',
          email: '',
          sexe: '',
          address: '',
          telephone: '',
          password: '',
        });
        // Redirection vers la page de connexion avec l'URL de redirection
        navigate('/login', { state: { from } });
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error(error);
      alert('Une erreur est survenue.');
    } finally {
      setIsLoading(false);
    }
  };
  const handleSexeChange = (e) => {
    setFormData({
      ...formData,
      sexe: e.target.value
    });
  };
  return (
    <div className="RegisterPage flex">
      <div className="container flex">
        <div className="videoDiv">
          <video src={video} autoPlay muted loop />
          <div className="textDiv">
            <h2 className="title">Des pièces uniques pour des femmes uniques</h2>
          </div>
          <div className="footerDiv flex">
            <span className="text">Bienvenue dans notre univers ?</span>
            <button className="btn" onClick={() => navigate('/login', { state: { from } })}>Connexion</button>
          </div>
        </div>

        <div className="formDiv flex">
          <div className="headerDiv">
            <img src={logo} alt="Logo" />
            <h3>Créez votre compte !</h3>
          </div>
          
          <form onSubmit={handleSubmit} className="form grid">
            <div className="inputDiv">
              <label htmlFor="username">Nom d'utilisateur:</label>
              <div className="input flex">
                <FaUserShield className="icon" />
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Saisissez votre nom d'utilisateur"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="nom">Nom:</label>
              <div className="input flex">
                <FaUserShield className="icon" />
                <input
                  type="text"
                  id="nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Saisissez votre nom"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="prenom">Prénom:</label>
              <div className="input flex">
                <FaUserShield className="icon" />
                <input
                  type="text"
                  id="prenom"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  placeholder="Saisissez votre prénom"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="email">Email:</label>
              <div className="input flex">
                <MdEmail className="icon" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Saisissez votre email"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="sexe">Sexe:</label>
              <div className="input flex">
                <BsGenderAmbiguous className="icon" />
                <select
                  id="sexe"
                  name="sexe"
                  value={formData.sexe}
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionnez votre sexe</option>
                  <option value="Femme">Femme</option>
                  <option value="Homme">Homme</option>
                </select>
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="address">Adresse:</label>
              <div className="input flex">
                <FaUserShield className="icon" />
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Saisissez votre adresse"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="telephone">Téléphone:</label>
              <div className="input flex">
                <BsFillTelephoneFill className="icon" />
                <input
                  type="text"
                  id="telephone"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  placeholder="Saisissez votre téléphone"
                  required
                />
              </div>
            </div>

            <div className="inputDiv">
              <label htmlFor="password">Mot de passe:</label>
              <div className="input flex">
                <BsFillShieldLockFill className="icon" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Saisissez votre mot de passe"
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn flex"
              disabled={isLoading}
            >
              <span>
                {isLoading ? 'Création en cours...' : 'Créer mon compte'}
              </span>
              {!isLoading && <AiOutlineSwapRight className="icon" />}
            </button>
          </form>

          {message && (
            <div className={`message ${message.includes('succès') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;