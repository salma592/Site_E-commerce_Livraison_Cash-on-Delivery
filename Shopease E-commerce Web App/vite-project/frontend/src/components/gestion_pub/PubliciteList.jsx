import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./PubliciteList.css";

function PubliciteList() {
  const [publicites, setPublicites] = useState([]);

  useEffect(() => {
    fetchPublicites();
  }, []);

  const fetchPublicites = async () => {
    try {
      const response = await axios.get("http://localhost/api/publicite.php");
      // Trier par ID descendant pour afficher les plus récentes en premier
      const sortedPublicites = [...response.data].sort((a, b) => b.id - a.id);
      setPublicites(sortedPublicites);
    } catch (error) {
      console.error("Erreur lors de la récupération des publicités:", error);
    }
  };

  const deletePublicite = async (id) => {
    if (
      window.confirm("Êtes-vous sûr de vouloir supprimer cette publicité ?")
    ) {
      try {
        await axios.delete(`http://localhost/api/publicite.php?id=${id}`);
        fetchPublicites();
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
      }
    }
  };

  const toggleStatut = async (id, currentStatut) => {
    const newStatut = currentStatut === "actif" ? "inactif" : "actif";
    try {
      await axios.put(`http://localhost/api/publicite.php`, {
        id,
        statut: newStatut,
      });
      fetchPublicites();
    } catch (error) {
      console.error("Erreur lors du changement de statut:", error);
    }
  };

  return (
    <div className="containe">
      <h2 className="mb-4">Gestion des Publicités</h2>
      <Link to="/publicite/ajouter" className="btn btn-primary mb-3">
        Ajouter une publicité
      </Link>

      <div className="table-responsive">
        <table className="table ">
          <thead className="thead-dark">
            <tr>
              <th>Titre</th>
              <th>Image</th>
              <th>Statut</th>
              <th>Dates</th>
              <th>Ordre/Priorité</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {publicites.map((pub) => (
              <tr key={pub.id}>
                <td>{pub.titre}</td>
                <td>
                  {pub.image_url && (
                    <img
                      src={`http://localhost/api/uploads/${pub.image_url}`}
                      alt={pub.titre}
                      style={{ maxWidth: "100px", maxHeight: "60px" }}
                    />
                  )}
                </td>
                <td>
                  
                    {pub.statut}
               
                </td>
                <td>
                  {pub.date_debut
                    ? new Date(pub.date_debut).toLocaleDateString()
                    : "N/A"}{" "}
                  au
                  <br />
                  {pub.date_fin
                    ? new Date(pub.date_fin).toLocaleDateString()
                    : "N/A"}
                </td>
                <td>{pub.ordre_affichage}</td>
                <td>
                  <Link
                    to={`/publicite/modifier/${pub.id}`}
                    className="btn btn-sm btn-warning"
                  >
                    Modifier
                  </Link>
                  <button
                    onClick={() => deletePublicite(pub.id)}
                    className="btn btn-sm btn-danger"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PubliciteList;