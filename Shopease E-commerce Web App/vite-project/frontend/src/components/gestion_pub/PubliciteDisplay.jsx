import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './PubliciteDisplay.css';

function PubliciteDisplay({ page, position }) {
  const [publicites, setPublicites] = useState([]);
  const [textPublicites, setTextPublicites] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    const fetchPublicites = async () => {
      try {
        const response = await axios.get(
          `http://localhost/api/publicite.php?page=${page}&position=${position}`
        );
        
        if (response.data && response.data.length > 0) {
          // Séparer les publicités avec image et sans image
          const withImage = response.data.filter(pub => pub.image_url);
          const withoutImage = response.data.filter(pub => !pub.image_url);
          
          // Trier les deux groupes par ordre d'affichage
          const sortedWithImage = [...withImage].sort((a, b) => 
            (b.ordre_affichage || 0) - (a.ordre_affichage || 0)
          );
          
          const sortedWithoutImage = [...withoutImage].sort((a, b) => 
            (b.ordre_affichage || 0) - (a.ordre_affichage || 0)
          );
          
          setPublicites(sortedWithImage);
          setTextPublicites(sortedWithoutImage);
        }
      } catch (error) {
        console.error("Erreur chargement publicités:", error);
      }
    };
    
    fetchPublicites();
  }, [page, position]);

  const nextPub = useCallback(() => {
    setCurrentIndex(prevIndex => 
      (prevIndex + 1) % publicites.length
    );
  }, [publicites.length]);

  const prevPub = () => {
    setCurrentIndex(prevIndex => 
      (prevIndex - 1 + publicites.length) % publicites.length
    );
  };

  // Défilement automatique seulement pour les publicités avec image
  useEffect(() => {
    if (publicites.length <= 1) return;
    
    const timer = setInterval(() => {
      nextPub();
    }, 5000); // Change toutes les 10 secondes

    return () => clearInterval(timer);
  }, [publicites.length, nextPub]);

  // Si aucune publicité (ni image ni texte)
  if (publicites.length === 0 && textPublicites.length === 0) {
    return null;
  }

  const currentPub = publicites[currentIndex];

  return (
    <div className={`publicite-container publicite-${position}`}>
      {/* Affichage des publicités avec images (carousel) */}
      {publicites.length > 0 && (
        <div className="publicite-carousel">
          <div className="carousel-wrapper">
            {publicites.length > 1 && (
              <button className="nav-button prev" onClick={prevPub}>
                <FaChevronLeft />
              </button>
            )}
            
            <div className="publicite-item">
              <a href={currentPub.lien || '#'} target="_blank" rel="noopener noreferrer">
                <img
                  src={`http://localhost/api/uploads/${currentPub.image_url}`}
                  alt="Publicité"
                  className="publicite-image"
                />
              </a>
            </div>
            
            {publicites.length > 1 && (
              <button className="nav-button next" onClick={nextPub}>
                <FaChevronRight />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Affichage des publicités texte seulement (fixe) */}
      {textPublicites.length > 0 && (
        <div className="text-publicites">
          {textPublicites.map((pub, index) => (
            <div key={index} className="publicite-text-item">
              {pub.description}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PubliciteDisplay;