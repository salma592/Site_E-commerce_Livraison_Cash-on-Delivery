import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import "./PubliciteForm.css";

function EmplacementForm() {
  const { publiciteId } = useParams();
  const [emplacements, setEmplacements] = useState([]);
  const [publicite, setPublicite] = useState(null);

  const availablePages = {
    accueil: "Page d'accueil",
    produit: "Page produit",
    panier: "Panier",
    profil: "Profil utilisateur",
    category: "Page catégorie",
    favorites: "favorites",
    checkout: "Paiement",
  };

  // Définition des positions disponibles par page
  const getAvailablePositions = (page) => {
    switch (page) {
      case "panier":
      case "favorites":
      case "category":
        return {
          haut: "En haut de page",
        };
      case "accueil":
        return {
          haut: "En haut de page",
          bas: "En bas de page",
          entre_sections: "Entre les sections",
        };
      default:
        return {
          haut: "En haut de page",
          milieu: "Au milieu",
          bas: "En bas de page",
        };
    }
  };

  useEffect(() => {
    if (publiciteId) {
      fetchEmplacements();
      fetchPublicite();
    }
  }, [publiciteId]);

  const fetchPublicite = async () => {
    try {
      const response = await axios.get(
        `http://localhost/api/publicite.php?id=${publiciteId}`
      );
      setPublicite(response.data);
    } catch (error) {
      console.error("Erreur récupération publicité:", error);
    }
  };

  const fetchEmplacements = async () => {
    try {
      const response = await axios.get(
        `http://localhost/api/emplacement.php?publicite_id=${publiciteId}`
      );
      setEmplacements(response.data);
    } catch (error) {
      console.error("Erreur emplacements:", error);
    }
  };

  const toggleEmplacement = async (page, position) => {
    const existing = emplacements.find(
      (e) => e.page === page && e.position === position
    );

    try {
      if (existing) {
        await axios.delete(
          `http://localhost/api/emplacement.php?id=${existing.id}`
        );
      } else {
        await axios.post("http://localhost/api/emplacement.php", {
          publicite_id: publiciteId,
          page,
          position,
        });
      }
      fetchEmplacements();
    } catch (error) {
      console.error("Erreur modification emplacement:", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        Gestion des Emplacements pour: {publicite?.titre}
      </h2>

      <div className="alert alert-info">
        Sélectionnez les emplacements où cette publicité doit apparaître
      </div>

      <div className="row">
        {Object.entries(availablePages).map(([pageKey, pageName]) => {
          const positionsForPage = getAvailablePositions(pageKey);

          return (
            <div key={pageKey} className="col-md-6 mb-4">
              <div className="card">
                <div className="card-header bg-primary text-white">
                  <h5>{pageName}</h5>
                </div>
                <div className="card-body">
                  {Object.entries(positionsForPage).map(([posKey, posName]) => {
                    const isActive = emplacements.some(
                      (e) => e.page === pageKey && e.position === posKey
                    );

                    return (
                      <div key={posKey} className="form-check form-switch mb-3">
                        <input
                          type="checkbox"
                          id={`${pageKey}-${posKey}`}
                          checked={isActive}
                          onChange={() => toggleEmplacement(pageKey, posKey)}
                          className="form-check-input"
                          role="switch"
                        />
                        <label
                          htmlFor={`${pageKey}-${posKey}`}
                          className={`form-check-label ${
                            isActive ? "fw-bold" : ""
                          }`}
                        >
                          {posName}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-light rounded">
        <h5>Résumé des emplacements sélectionnés:</h5>
        {emplacements.length > 0 ? (
          <ul>
            {emplacements.map((emp, index) => (
              <li key={index}>
                {availablePages[emp.page]} -{" "}
                {getAvailablePositions(emp.page)[emp.position] || emp.position}
              </li>
            ))}
          </ul>
        ) : (
          <p>Aucun emplacement sélectionné</p>
        )}
      </div>
    </div>
  );
}

export default EmplacementForm;
