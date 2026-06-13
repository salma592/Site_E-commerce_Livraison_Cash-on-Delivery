import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const isValid =
      currentPassword.length > 0 &&
      newPassword.length > 0 &&
      confirmPassword.length > 0 &&
      newPassword === confirmPassword;

    setIsButtonDisabled(!isValid);

    if (newPassword !== confirmPassword && confirmPassword.length > 0) {
      setErrorMessage("Les mots de passe ne correspondent pas");
    } else {
      setErrorMessage("");
    }
  }, [currentPassword, newPassword, confirmPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userData = JSON.parse(localStorage.getItem("userData"));

    if (!userData) {
      alert("Utilisateur non connecté.");
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost/change_password.php",
        {
          id: userData.id,
          currentPassword,
          newPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Réponse du serveur:", response.data);

      if (response.data.success) {
        alert("Mot de passe changé avec succès !");
        navigate("/mon-profil");
      } else {
        alert("Erreur : " + (response.data.message || "Échec de la modification"));
      }
    } catch (error) {
      console.error("Erreur complète:", error.response || error);
      alert("Une erreur est survenue: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="change-password-container">
      {/* Styles intégrés */}
      <style>{`
        .change-password-container {
          padding: 2rem;
          max-width: 600px;
          margin: 2rem auto;
          
          border-radius: 8px;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .change-password-container h2 {
          margin-bottom: 1.5rem;
          color: #333;
        }
        .change-password-container label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }
        .change-password-container input {
          width: 100%;
          padding: 0.5rem;
          margin-bottom: 1rem;
         
          border-radius: 4px;
        }
        .change-password-container button {
          padding: 0.5rem 1rem;
          margin-right: 1rem;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        .change-password-container button[type="submit"] {
          background-color: #848d62;
          color: white;
        }
        .change-password-container button[type="button"] {
          background-color: #6c757d;
          color: white;
        }
        .error-message {
          color: red;
          font-size: 0.9rem;
        }
      `}</style>

      <h2>Changer le mot de passe</h2>
      <form onSubmit={handleSubmit} className="password-form">
        <div className="form-group">
          <label>Mot de passe actuel</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Nouveau mot de passe</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Confirmer le nouveau mot de passe</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className="form-input"
          />
          {errorMessage && <p className="error-message">{errorMessage}</p>}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className={`save-btn ${isButtonDisabled ? "disabled" : ""}`}
            disabled={isButtonDisabled}
          >
            Valider
          </button>
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/mon-profil")}
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
