import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function ResetPasswordScreen() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const navigate = useNavigate();

  // Vérification utilisateur/email
  const handleVerify = async () => {
    if (!username || !email) {
      alert("Erreur: Veuillez remplir tous les champs.");
      return;
    }
    try {
      const response = await axios.post(
        "http://192.168.1.6/api/agent/api.php?action=verifier_utilisateur",
        { username, email },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      if (data.success) {
        setStep(2);
      } else {
        alert("Erreur: " + (data.error || "Utilisateur ou email incorrect."));
      }
    } catch (error) {
      alert("Erreur: Impossible de vérifier l'utilisateur.");
    }
  };

  // Changement du mot de passe
  const handleReset = async () => {
    if (!newPassword || !confirm) {
      alert("Erreur: Veuillez remplir tous les champs.");
      return;
    }
    if (newPassword !== confirm) {
      alert("Erreur: Les mots de passe ne correspondent pas.");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost/api/agent/api.php?action=changer_mot_de_passe",
        { username, email, newPassword },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data;
      if (data.success) {
        alert("Succès: Mot de passe modifié.");
        navigate("/");
      } else {
        alert("Erreur: " + (data.error || "Erreur lors du changement."));
      }
    } catch (error) {
      alert("Erreur: Impossible de changer le mot de passe.");
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Réinitialisation du mot de passe</h1>
      {step === 1 ? (
        <>
          <input
            style={styles.input}
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoCapitalize="none"
          />
          <input
            style={styles.input}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoCapitalize="none"
            type="email"
          />
          <button style={styles.button} onClick={handleVerify}>
            Vérifier
          </button>
        </>
      ) : (
        <>
          <input
            style={styles.input}
            placeholder="Nouveau mot de passe"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            type="password"
          />
          <input
            style={styles.input}
            placeholder="Confirmer le nouveau mot de passe"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            type="password"
          />
          <button style={styles.button} onClick={handleReset}>
            Changer le mot de passe
          </button>
        </>
      )}
      <button style={styles.link} onClick={() => navigate("/login")}>
        Retour à la connexion
      </button>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    padding: "25px",
   
    justifyContent: "center",
    maxWidth: "500px",
    margin: "0 auto",
    height: "100vh",
  },
  title: {
    fontSize: "22px",
    fontWeight: "bold",
    color: "#848d62",
    marginBottom: "20px",
    textAlign: "center",
  },
  input: {
    height: "50px",
    borderColor: "#bdc3c7",
    borderWidth: "1px",
    borderRadius: "8px",
    paddingHorizontal: "15px",
    backgroundColor: "#fff",
    fontSize: "16px",
    marginBottom: "20px",
  },
  button: {
    backgroundColor: "#848d62",
    padding: "15px",
    borderRadius: "8px",
    alignItems: "center",
    marginBottom: "15px",
    color: "#fff",
    fontSize: "18px",
    fontWeight: "600",
    border: "none",
    cursor: "pointer",
  },
  link: {
    color: "#848d62",
    fontWeight: "bold",
    textAlign: "center",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
  },
}; 