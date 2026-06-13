import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function PubliciteForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    image_url: "",
    lien: "",
    date_debut: "",
    date_fin: "",
    statut: "actif",
    ordre_affichage: 0,
  });
  const [selectedEmplacements, setSelectedEmplacements] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Configuration des positions disponibles par page
  const getAvailablePositions = (page) => {
    switch(page) {
      case 'panier':
      case 'favorites':
      case 'category':
        return ['haut']; 
      case 'accueil':
        return ['haut', 'bas', 'milieu'];  
      default:
        return ['haut', 'milieu', 'bas']; 
    }
  };

  const availablePages = [
    { id: 'accueil', name: "Page d'accueil" },
    { id: 'favorites', name: "favorites" },
    { id: 'panier', name: "Panier" },
    { id: 'category', name: "category" }
  ];

  useEffect(() => {
    if (id) {
      fetchPublicite();
    }
  }, [id]);

  const fetchPublicite = async () => {
    try {
      const [pubResponse, empResponse] = await Promise.all([
        axios.get(`http://localhost/api/publicite.php?id=${id}`),
        axios.get(`http://localhost/api/emplacement.php?publicite_id=${id}`),
      ]);
      
      const publiciteData = {
        ...pubResponse.data,
        date_debut: pubResponse.data.date_debut?.replace(" ", "T") || "",
        date_fin: pubResponse.data.date_fin?.replace(" ", "T") || "",
      };
      
      setFormData(publiciteData);
      setSelectedEmplacements(empResponse.data);
    } catch (error) {
      console.error("Erreur lors de la récupération:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("La taille de l'image ne doit pas dépasser 5MB");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await axios.post(
        "http://localhost/api/upload.php",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (progressEvent) => {
            setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
          },
        }
      );

      if (response.data.success) {
        setFormData((prev) => ({ ...prev, image_url: response.data.filePath }));
        setUploadProgress(0);
      } else {
        throw new Error(response.data.message || "Erreur lors de l'upload");
      }
    } catch (error) {
      console.error("Erreur upload:", error);
      alert(`Erreur lors de l'upload: ${error.message}`);
      setUploadProgress(0);
    }
  };

  const toggleEmplacement = (page, position) => {
    setSelectedEmplacements(prev => {
      const exists = prev.some(e => e.page === page && e.position === position);
      return exists
        ? prev.filter(e => !(e.page === page && e.position === position))
        : [...prev, { publicite_id: id, page, position }];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!formData.titre || !formData.date_debut || !formData.date_fin) {
      alert("Veuillez remplir le titre et les dates");
      return;
    }

    try {
      const formattedData = {
        ...formData,
        date_debut: formData.date_debut ? new Date(formData.date_debut).toISOString().slice(0, 19).replace("T", " ") : null,
        date_fin: formData.date_fin ? new Date(formData.date_fin).toISOString().slice(0, 19).replace("T", " ") : null,
      };

      let publiciteId = id;
      if (id) {
        await axios.put("http://localhost/api/publicite.php", formattedData);
      } else {
        const response = await axios.post("http://localhost/api/publicite.php", formattedData);
        publiciteId = response.data.id;
      }

      if (publiciteId) {
        await axios.post(`http://localhost/api/update_emplacements.php`, {
          publicite_id: publiciteId,
          emplacements: selectedEmplacements,
        });
        if (typeof window.updatePublicites === "function") {
          window.updatePublicites();
        }
      }

      navigate("/publicites");
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      alert("Une erreur est survenue lors de la sauvegarde.");
    }
  };

  return (
    <div className="publicite-form-container">
      <h2 className="publicite-header">
        {id ? "Modifier" : "Ajouter"} une Publicité
      </h2>

      <form onSubmit={handleSubmit} className="publicite-form-grid">
        {/* Section Informations de base */}
        <div className="form-section">
          <h3>Informations de base</h3>
          <div className="form-field">
            <label className="required">Titre</label>
            <input
              type="text"
              name="titre"
              value={formData.titre}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>

          <div className="form-field">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-control"
              rows="4"
            />
          </div>

          <div className="form-field">
            <label>Image (optionnel)</label>
            <input
              type="file"
              onChange={handleImageUpload}
              className="form-control"
              accept="image/*"
            />
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="progress-bar">
                <div className="progress" style={{ width: `${uploadProgress}%` }}>
                  {uploadProgress}%
                </div>
              </div>
            )}
            {formData.image_url && (
              <div className="image-preview">
                <img
                  src={`http://localhost/api/uploads/${formData.image_url}`}
                  alt="Preview"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/300x200?text=Image+Non+Disponible";
                  }}
                />
                <p className="image-name">{formData.image_url}</p>
              </div>
            )}
          </div>
        </div>

        {/* Section Paramètres */}
        <div className="form-section">
          <h3>Paramètres</h3>
          <div className="form-field">
            <label>Lien</label>
            <input
              type="url"
              name="lien"
              value={formData.lien}
              onChange={handleChange}
              className="form-control"
              placeholder="https://example.com"
            />
          </div>

          <div className="form-field">
            <label>Statut</label>
            <select
              name="statut"
              value={formData.statut}
              onChange={handleChange}
              className="form-control"
            >
              <option value="actif">Actif</option>
              <option value="inactif">Inactif</option>
            </select>
          </div>

          <div className="form-field">
            <label>Ordre d'affichage</label>
            <input
              type="number"
              name="ordre_affichage"
              value={formData.ordre_affichage}
              onChange={handleChange}
              className="form-control"
              min="0"
            />
          </div>
        </div>

        {/* Section Dates */}
        <div className="form-section full-width">
          <h3>Période d'affichage</h3>
          <div className="publicite-form-grid">
            <div className="form-field">
              <label className="required">Date de début</label>
              <input
                type="datetime-local"
                name="date_debut"
                value={formData.date_debut}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
            <div className="form-field">
              <label className="required">Date de fin</label>
              <input
                type="datetime-local"
                name="date_fin"
                value={formData.date_fin}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
          </div>
        </div>

        {/* Section Emplacements */}
        <div className="form-section full-width">
          <h3>Emplacements</h3>
          <div className="emplacements-grid">
            {availablePages.map((page) => (
              <div key={page.id} className="emplacement-group">
                <h4>{page.name}</h4>
                {getAvailablePositions(page.id).map((position) => (
                  <div key={position} className="checkbox-item">
                    <input
                      type="checkbox"
                      id={`${page.id}-${position}`}
                      checked={selectedEmplacements.some(
                        e => e.page === page.id && e.position === position
                      )}
                      onChange={() => toggleEmplacement(page.id, position)}
                    />
                    <label htmlFor={`${page.id}-${position}`}>
                      {position.replace("_", " ")}
                    </label>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="submit-section">
          <button type="submit" className="btn-submit">
            {id ? "Mettre à jour" : "Créer"} la publicité
          </button>
        </div>
      </form>

    

      <style>{`
                .publicite-form-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 30px 20px 80px;
                    min-height: calc(100vh - 200px);
                }
                
                .publicite-header {
                    color: #2c3e50;
                    font-weight: 600;
                    border-bottom: 2px solid #3498db;
                    padding-bottom: 15px;
                    margin-bottom: 30px;
                }
                
                .publicite-form-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 25px;
                }
                
                @media (min-width: 992px) {
                    .publicite-form-grid {
                        grid-template-columns: 1fr 1fr;
                    }
                    
                    .full-width {
                        grid-column: span 2;
                    }
                }
                
                .form-section {
                    margin-bottom: 30px;
                    background: #f8f9fa;
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                }
                
                .form-section h3 {
                    margin-top: 0;
                    color: #3498db;
                    font-size: 1.2rem;
                }
                
                .form-field {
                    margin-bottom: 20px;
                }
                
                .form-field label {
                    display: block;
                    margin-bottom: 8px;
                    font-weight: 500;
                    color: #495057;
                }
                
                .form-field label.required:after {
                    content: " *";
                    color: #e74c3c;
                }
                
                .form-control {
                    width: 100%;
                    padding: 12px 15px;
                    border: 1px solid #ced4da;
                    border-radius: 6px;
                    font-size: 16px;
                    transition: all 0.3s;
                }
                
                .form-control:focus {
                    border-color: #3498db;
                    box-shadow: 0 0 0 0.2rem rgba(52, 152, 219, 0.25);
                }
                
                .progress-bar {
                    margin-top: 10px;
                    height: 20px;
                    background: #e9ecef;
                    border-radius: 4px;
                    overflow: hidden;
                }
                
                .progress {
                    height: 100%;
                    background: #3498db;
                    color: white;
                    text-align: center;
                    font-size: 12px;
                    line-height: 20px;
                    transition: width 0.3s;
                }
                
                .image-preview {
                    margin-top: 15px;
                    text-align: center;
                }
                
                .image-preview img {
                    max-width: 100%;
                    max-height: 200px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    padding: 5px;
                    background: white;
                }
                
                .image-name {
                    margin-top: 5px;
                    font-size: 12px;
                    color: #6c757d;
                    word-break: break-all;
                }
                
                .emplacements-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
                    gap: 15px;
                }
                
                .emplacement-group {
                    background: white;
                    padding: 15px;
                    border-radius: 6px;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                }
                
                .emplacement-group h4 {
                    margin-top: 0;
                    color: #2c3e50;
                    font-size: 1rem;
                    text-transform: capitalize;
                }
                
                .checkbox-item {
                    display: flex;
                    align-items: center;
                    margin-bottom: 8px;
                }
                
                .checkbox-item input {
                    margin-right: 10px;
                    width: 18px;
                    height: 18px;
                }
                
                .submit-section {
                    grid-column: span 2;
                    text-align: center;
                    margin-top: 30px;
                    padding-top: 30px;
                    border-top: 1px solid #eee;
                }
                
                .btn-submit {
                    padding: 12px 30px;
                    background-color: #3498db;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    font-size: 16px;
                    cursor: pointer;
                    transition: background-color 0.3s;
                }
                
                .btn-submit:hover {
                    background-color: #2980b9;
                }
                
                @media (max-width: 768px) {
                    .publicite-form-container {
                        padding: 20px 15px 60px;
                    }
                    
                    .emplacements-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
    </div>
  );
}

export default PubliciteForm;
