import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { CircularProgress } from "@mui/material";

const VISIBLE_COUNT = 10;

const circleStyle = {
  width: 100, 
  height: 100, 
  borderRadius: "50%", 
  backgroundColor: "#848d62", 
  color: "#fff",
  fontWeight: 500, 
  fontSize: 14, 
  cursor: "pointer", 
  boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
  display: "flex", 
  alignItems: "center", 
  justifyContent: "center", 
  textAlign: "center", 
  padding: 10, 
  border: "none"
};

const Styleflech = {
  padding: "6px 10px", 
  backgroundColor: "transparent", 
  color: "#444", 
  fontSize: 22, 
  fontWeight: "bold",
  border: "none", 
  cursor: "pointer"
};

const errorStyle = {
  color: "red",
  textAlign: "center",
  padding: "10px",
  margin: "0 auto"
};

const CategoryLine = () => {
  const [start, setStart] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  
  // Charger les catégories depuis l'API dès que le composant est monté
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:8080/api/categories", {
          headers: {
            Accept: "application/json",
          },
        });

        if (response.data && Array.isArray(response.data)) {
          setCategories(response.data);
        } else if (response.data && typeof response.data === "object") {
          setCategories([response.data]);
        } else {
          setError("Format de données inattendu");
          console.error("Format inattendu:", response.data);
        }
      } catch (error) {
        setError("Erreur de chargement des catégories");
        console.error("Erreur API:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);
  
  const next = () => start + VISIBLE_COUNT < categories.length && setStart(start + 1);
  const prev = () => start > 0 && setStart(start - 1);
  const visible = categories.slice(start, start + VISIBLE_COUNT);

  const handleCategoryClick = (categoryId, categoryName) => {
    navigate(`/category/${categoryId}?name=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 30 }}>
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CircularProgress size={30} /> 
          <span>Chargement des catégories...</span>
        </div>
      ) : error ? (
        <div style={errorStyle}>
          {error}
        </div>
      ) : categories.length === 0 ? (
        <div>Aucune catégorie disponible</div>
      ) : (
        <>
          <button 
            onClick={prev} 
            disabled={start === 0} 
            style={{...Styleflech, opacity: start === 0 ? 0.5 : 1}}
          >
            &lt;
          </button>
          <div style={{ display: "flex", gap: 15 }}>
            {visible.map((cat) => (
              <button 
                key={cat.id_cat} 
                style={circleStyle}
                onClick={() => handleCategoryClick(cat.id_cat, cat.description_cat)}
              >
                {cat.description_cat}
              </button>
            ))}
          </div>
          <button 
            onClick={next} 
            disabled={start + VISIBLE_COUNT >= categories.length} 
            style={{...Styleflech, opacity: start + VISIBLE_COUNT >= categories.length ? 0.5 : 1}}
          >
            &gt;
          </button>
        </>
      )}
    </div>
  );
};

export default CategoryLine;