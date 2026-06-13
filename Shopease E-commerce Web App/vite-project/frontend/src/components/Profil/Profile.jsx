import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Profile.css";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Collapse,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon, ExpandLess as ExpandLessIcon } from "@mui/icons-material";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [activeTab, setActiveTab] = useState("profile"); // 'profile', 'password' ou 'orders'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("userData");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserData(parsedUser);
      setFormData({
        nom_utilisateur: parsedUser.nom_utilisateur || "",
        nom: parsedUser.nom || "",
        prénom: parsedUser.prénom || "",
        email: parsedUser.email || "",
        tel: parsedUser.tel || "",
        adresse: parsedUser.adresse || "",
        sexe: parsedUser.sexe || "Non spécifié",
      });
    } else {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    if (activeTab === "orders" && userData) {
      fetchUserOrders();
    }
  }, [activeTab, userData]);

  const fetchUserOrders = async () => {
    setLoadingOrders(true);
    try {
      const response = await axios.get(
        `http://localhost/api/get_user_orders.php?userId=${userData.id}`
      );

      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        console.error(response.data.message);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost/update_profile.php", {
        id: userData.id,
        ...formData,
      });

      if (response.data.success) {
        const updatedUser = { ...userData, ...formData };
        localStorage.setItem("userData", JSON.stringify(updatedUser));
        setUserData(updatedUser);
        setIsEditing(false);
        alert("Profil mis à jour avec succès !");
      } else {
        alert("Erreur : " + response.data.message);
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur est survenue.");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Voulez-vous vraiment vous déconnecter ?")) {
      localStorage.removeItem("userData");
      navigate("/login");
    }
  };

  const handleExpandOrder = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const handleOpenCancelDialog = (order) => {
    setOrderToCancel(order);
    setOpenCancelDialog(true);
  };

  const handleCloseCancelDialog = () => {
    setOpenCancelDialog(false);
    setOrderToCancel(null);
  };

  const handleCancelOrder = async () => {
    if (!orderToCancel) return;

    setCancelling(true);
    try {
      const response = await axios.put(
        "http://localhost/api/cancel_order.php",
        {
          orderId: orderToCancel.id_commande,
          userId: userData.id,
        }
      );

      if (response.data.success) {
        const updatedOrders = orders.map((order) =>
          order.id_commande === orderToCancel.id_commande
            ? { ...order, statut: "annulée" }
            : order
        );
        setOrders(updatedOrders);
        alert("Commande annulée avec succès");
      } else {
        alert(response.data.message);
      }
    } catch (error) {
      console.error("Error cancelling order:", error);
      alert("Erreur lors de l'annulation de la commande");
    } finally {
      setCancelling(false);
      handleCloseCancelDialog();
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "en attente":
        return "default";
      case "validée":
        return "primary";
      case "expédiée":
        return "secondary";
      case "annulée":
        return "error";
      default:
        return "default";
    }
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return "0.00";
    const numericPrice = typeof price === "string" ? parseFloat(price) : price;
    return numericPrice.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  if (!userData) return <div>Chargement des données...</div>;

  return (
    <div className="profile-container">
      <header className="profile-header">
        <div className="logo-container" onClick={() => navigate("/")}>
          <img src="http://localhost/api/uploads/logo3.png" alt="Logo" height="40" />
          <span className="welcome-message">Bienvenue <span className="username">{userData.username}</span></span>
        </div>
      </header>

      <div className="profile-content">
        <aside className="profile-sidebar">
          <ul>
            <li 
              className={activeTab === "profile" ? "active" : ""} 
              onClick={() => setActiveTab("profile")}
            >
              Mon Profil
            </li>
            <li 
              className={activeTab === "orders" ? "active" : ""} 
              onClick={() => setActiveTab("orders")}
            >
              Mes Commandes
            </li>
            <li 
              className={activeTab === "password" ? "active" : ""} 
              onClick={() => setActiveTab("password")}
            >
              Changer le mot de passe
            </li>
            <li className="logout" onClick={handleLogout}>Déconnexion</li>
          </ul>
        </aside>

        <main className="profile-main">
          {activeTab === "profile" ? (
            !isEditing ? (
              <div className="profile-info">
                <p><strong>Nom :</strong> {userData.nom}</p>
                <p><strong>Prénom :</strong> {userData.prénom}</p>
                <p><strong>Sexe :</strong> {userData.sexe}</p>
                <p><strong>Email :</strong> {userData.email}</p>
                <p><strong>Téléphone :</strong> {userData.tel}</p>
                <p><strong>Adresse :</strong> {userData.adresse}</p>
                <button className="edit-btn" onClick={() => setIsEditing(true)}>Modifier mes informations</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="profile-edit-form">
                <h2>Modifier mes informations</h2>

                <label>Nom :</label>
                <input type="text" name="nom" value={formData.nom} onChange={handleInputChange} required />

                <label>Prénom :</label>
                <input type="text" name="prénom" value={formData.prénom} onChange={handleInputChange} required />

                <label>Sexe :</label>
                <select name="sexe" value={formData.sexe} onChange={handleInputChange}>
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                  <option value="Non spécifié">Non spécifié</option>
                </select>

                <label>Email :</label>
                <input type="email" name="email" value={formData.email} disabled />

                <label>Téléphone :</label>
                <input type="tel" name="tel" value={formData.tel} onChange={handleInputChange} />

                <label>Adresse :</label>
                <textarea name="adresse" value={formData.adresse} onChange={handleInputChange}></textarea>

                <div className="form-actions">
                  <button type="submit" className="save-btn">Enregistrer</button>
                  <button type="button" className="cancel-btn" onClick={() => setIsEditing(false)}>Annuler</button>
                </div>
              </form>
            )
          ) : activeTab === "password" ? (
            <ChangePasswordForm navigate={navigate} />
          ) : (
            <div className="orders-tab">
              <h2>Mes Commandes</h2>
              
              {loadingOrders ? (
                <div className="loading-orders">
                  <p>Chargement de vos commandes...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="no-orders">
                  <p>Vous n'avez aucune commande</p>
                  <button className="shop-btn" onClick={() => navigate("/")}>
                    Commencer vos achats
                  </button>
                </div>
              ) : (
                <TableContainer component={Paper} className="orders-table">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Commande</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Total</TableCell>
                        <TableCell>Statut</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {orders.map((order) => (
                        <React.Fragment key={order.id_commande}>
                          <TableRow>
                            <TableCell>#{order.id_commande}</TableCell>
                            <TableCell>{formatDate(order.date_commande)}</TableCell>
                            <TableCell>{formatPrice(order.montant_total)} DH</TableCell>
                            <TableCell>
                              <Chip
                                label={order.statut}
                                color={getStatusColor(order.statut)}
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell>
                              <div className="order-actions">
                                <button
                                  className="details-btn"
                                  onClick={() => handleExpandOrder(order.id_commande)}
                                >
                                  {expandedOrder === order.id_commande ? (
                                    <>
                                      Masquer <ExpandLessIcon />
                                    </>
                                  ) : (
                                    <>
                                      Détails <ExpandMoreIcon />
                                    </>
                                  )}
                                </button>
                                {order.statut === "en attente" && (
                                  <button
                                    className="cancel-btn"
                                    onClick={() => handleOpenCancelDialog(order)}
                                  >
                                    Annuler
                                  </button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={5} className="order-details-cell">
                              <Collapse in={expandedOrder === order.id_commande} timeout="auto" unmountOnExit>
                                <div className="order-details">
                                  <h3>Détails de la commande #{order.id_commande}</h3>
                                  
                                  <div className="order-info-grid">
                                    <div className="delivery-info">
                                      <h4>Informations de livraison</h4>
                                      <p><strong>Nom:</strong> {order.nom} {order.prenom}</p>
                                      <p><strong>Adresse:</strong> {order.adresse_livraison}</p>
                                      <p><strong>Ville:</strong> {order.ville_livraison}</p>
                                      <p><strong>Téléphone:</strong> {order.tel}</p>
                                      <p><strong>Email:</strong> {order.email}</p>
                                      <p><strong>Délai de livraison:</strong> {order.delai_livraison}</p>
                                      {order.code_promo && (
                                        <p><strong>Code promo:</strong> {order.code_promo}</p>
                                      )}
                                    </div>
                                    
                                    <div className="order-summary">
                                      <h4>Récapitulatif</h4>
                                      <div className="summary-row">
                                        <span>Sous-total:</span>
                                        <span>
                                          {formatPrice(
                                            order.montant_total -
                                            order.frais_livraison +
                                            (order.remise || 0)
                                          )} DH
                                        </span>
                                      </div>
                                      {order.remise > 0 && (
                                        <div className="summary-row discount">
                                          <span>Remise:</span>
                                          <span>-{formatPrice(order.remise)} DH</span>
                                        </div>
                                      )}
                                      <div className="summary-row">
                                        <span>Frais de livraison:</span>
                                        <span>{formatPrice(order.frais_livraison)} DH</span>
                                      </div>
                                      <div className="summary-row total">
                                        <span><strong>Total:</strong></span>
                                        <span><strong>{formatPrice(order.montant_total)} DH</strong></span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <h4>Articles commandés</h4>
                                  <div className="order-items">
                                    {order.items.map((item, index) => (
                                      <div key={index} className="order-item">
                                        <div className="item-image">
                                          <img
                                            src={`http://localhost/api/uploads/${item.image_principale}`}
                                            alt={item.designation_art}
                                          />
                                        </div>
                                        <div className="item-details">
                                          <h5>{item.designation_art}</h5>
                                          <p>{item.couleur} / {item.taille}</p>
                                          {item.promotion_appliquee && (
                                            <p className="promo">Promotion appliquée</p>
                                          )}
                                        </div>
                                        <div className="item-price">
                                          <p>{formatPrice(item.prix_unitaire)} DH</p>
                                          <p>x {item.quantite}</p>
                                          <p className="item-total">
                                            {formatPrice(item.prix_unitaire * item.quantite)} DH
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        </React.Fragment>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              
              {/* Cancel Order Dialog */}
              <Dialog open={openCancelDialog} onClose={handleCloseCancelDialog}>
                <DialogTitle>Confirmer l'annulation</DialogTitle>
                <DialogContent>
                  <p>
                    Êtes-vous sûr de vouloir annuler la commande #
                    {orderToCancel?.id_commande} ?
                  </p>
                  <p className="dialog-note">
                    Cette action est irréversible. Vous ne pourrez pas annuler une
                    commande déjà expédiée.
                  </p>
                </DialogContent>
                <DialogActions>
                  <button className="dialog-cancel" onClick={handleCloseCancelDialog} disabled={cancelling}>
                    Annuler
                  </button>
                  <button
                    className="dialog-confirm"
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                  >
                    {cancelling ? (
                      <CircularProgress size={20} />
                    ) : (
                      "Confirmer l'annulation"
                    )}
                  </button>
                </DialogActions>
              </Dialog>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const ChangePasswordForm = ({ navigate }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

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

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setIsButtonDisabled(true);
    setErrorMessage("");
  };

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

      if (response.data.success) {
        alert("Mot de passe changé avec succès !");
        resetForm();
        navigate("/mon-profil");
      } else {
        alert("Erreur : " + (response.data.message || "Échec de la modification"));
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur est survenue: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="change-password-form">
      <h2>Changer le mot de passe</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Mot de passe actuel</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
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
          />
          {errorMessage && <p className="error-message">{errorMessage}</p>}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={isButtonDisabled}
            className={isButtonDisabled ? "disabled-btn" : "save-btn"}
          >
            Valider
          </button>
          <button
            type="button"
            className="cancel-btn"
            onClick={() => {
              resetForm();
              navigate("/mon-profil");
            }}
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;