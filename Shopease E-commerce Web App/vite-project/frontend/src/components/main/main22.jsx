import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai"; // Cœur plein
import { BiCartAlt } from "react-icons/bi";
import { FaStar, FaRegStar } from "react-icons/fa";
import { toast } from 'react-toastify'; // Pour les notifications
import 'react-toastify/dist/ReactToastify.css';

const Main = ({ updateFavoritesCount }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState({});
  const [promotions, setPromotions] = useState({});
  const [visibleArticlesCount, setVisibleArticlesCount] = useState(16);
  const [favorites, setFavorites] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const userData = JSON.parse(localStorage.getItem("userData"));

  // Charger les articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await axios.get("http://localhost/api/get_last_articles2.php");
        if (response.data.success) {
          setArticles(response.data.data);
        } else {
          setError("Aucun article trouvé");
        }
      } catch (err) {
        setError("Erreur lors du chargement des articles");
        console.error("Erreur:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
       
  const interval = setInterval(fetchArticles, 120000);
  return () => clearInterval(interval);
  }, []);
// Charger les promotions
  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const response = await axios.get("http://localhost/api/get_promotions.php", {
          headers: {
            'Accept': 'application/json',
          },
          // withCredentials: true // Décommentez si nécessaire
        });
        if (response.data.success) {
          setPromotions(response.data.data);
        }
      } catch (err) {
        console.error("Erreur lors du chargement des promotions:", err);
        // Optionnel: réessayer après un délai
        setTimeout(fetchPromotions, 3000);
      }
    };
    fetchPromotions();
  }, []);
  // Charger les avis
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get("http://localhost/api/get_reviews.php");
        if (response.data.success) {
          const reviewsMap = {};
          response.data.data.forEach((review) => {
            reviewsMap[review.id_art] = {
              avgNote: parseFloat(review.avg_note),
              reviewCount: parseInt(review.review_count),
            };
          });
          setReviews(reviewsMap);
        }
      } catch (err) {
        console.error("Erreur lors du chargement des avis:", err);
      }
    };
    if (articles.length > 0) {
      fetchReviews();
    }
  }, [articles]);

  // Charger les favoris
  useEffect(() => {
    const fetchFavorites = async () => {
      if (userData) {
        try {
          const response = await axios.get(`http://localhost/api/get_favorites.php?userId=${userData.id}`);
          if (response.data.success) {
            // Stocker les ID des favoris
            setFavorites(response.data.favorites.map(fav => fav.id_var));
          }
        } catch (err) {
          console.error("Erreur lors du chargement des favoris:", err);
        }
      }
    };
    fetchFavorites();
  }, [userData]);
// Calculer le prix après réduction
  const calculateDiscountedPrice = (originalPrice, articleId) => {
    if (!promotions[articleId]) return originalPrice;
    
    const { discount_type, discount_value } = promotions[articleId];
    
    if (discount_type === 'percentage') {
      return originalPrice * (1 - discount_value / 100);
    } else if (discount_type === 'fixed') {
      return Math.max(0, originalPrice - discount_value);
    }
    return originalPrice;
  };
  
  // Ajouter au panier
  const handleAddToCart = (articleId, e) => {
    e.stopPropagation();
    if (!userData) {
      toast.info("Veuillez vous connecter pour ajouter au panier");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    navigate(`/articlee/${articleId}?addToCart=true`);
  };

  // Ajouter ou retirer des favoris
  const handleToggleFavorite = async (variationId, e) => {
    e.stopPropagation();
    
    if (!userData) {
      toast.info("Veuillez vous connecter pour ajouter aux favoris");
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post("http://localhost/api/toggle_favorite.php", {
        userId: userData.id,
        variationId: variationId
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        if (response.data.action === 'added') {
          toast.success(response.data.message);
          setFavorites(prev => [...prev, variationId]);
          updateFavoritesCount(prev => prev + 1);
        } else {
          toast.info(response.data.message);
          setFavorites(prev => prev.filter(id => id !== variationId));
          updateFavoritesCount(prev => prev - 1);
        }
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  // Redirection vers la page détail
  const handleArticleClick = (articleId) => {
    navigate(`/articlee/${articleId}`);
  };

  // Afficher plus d'articles
  const handleLoadMore = () => {
    setVisibleArticlesCount((prevCount) => prevCount + 16);
  };

  // Styles
 // Styles
  const styles = {
    main: {
      padding: "1rem",
      maxWidth: "1200px",
      margin: "0 auto",
    },
    heading: {
      textAlign: "center",
      margin: "10px 0 20px",
      color: "#333",
      fontSize: "1.5rem",
    },
    catalogueContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
      gap: "1.5rem",
      marginTop: "1rem",
    },
    articleCard: {
      border: "1px solid #eee",
      borderRadius: "8px",
      overflow: "hidden",
      backgroundColor: "#fff",
      boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
      transition: "transform 0.2s ease",
      height: "100%",
      cursor: "pointer",
      ":hover": {
        transform: "translateY(-5px)",
      },
    },
    imageContainer: {
      position: "relative",
      overflow: "hidden",
      height: "200px",
    },
    image: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      transition: "transform 0.3s ease",
      ":hover": {
        transform: "scale(1.1)",
      },
    },
    actionIcons: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: "10px",
      fontSize: "1.8rem",
    },
    iconButton: {
      cursor: "pointer",
      color: "#000",
      transition: "opacity 0.2s ease",
      ":hover": {
        opacity: "0.7",
      },
    },
    articleInfo: {
      padding: "1rem",
      textAlign: "center",
      flexGrow: 1,
      display: "flex",
      flexDirection: "column",
    },
    articleTitle: {
      margin: "0 0 5px",
      fontSize: "1rem",
      fontWeight: "600",
      flexGrow: 1,
    },
    articlePrice: {
      color: "#333",
      fontWeight: "bold",
      fontSize: "1.2rem",
      margin: "8px 0",
    },
    originalPrice: {
      textDecoration: "line-through",
      color: "#999",
      fontSize: "0.9rem",
      marginRight: "5px",
    },
    discountedPrice: {
      color: "#e63946",
      fontWeight: "bold",
    },
    promotionBadge: {
      position: "absolute",
      top: "10px",
      right: "10px",
      backgroundColor: "#e63946",
      color: "white",
      padding: "3px 8px",
      borderRadius: "4px",
      fontSize: "0.8rem",
      fontWeight: "bold",
      zIndex: 1,
    },
    reviewSection: {
      marginTop: "10px",
      fontSize: "0.8rem",
      color: "#666",
    },
    starIcon: {
      color: "#ffcc00",
    },
    emptyStarIcon: {
      color: "#ccc",
    },
    loadMoreButton: {
      display: "block",
      margin: "20px auto",
      padding: "10px 20px",
      backgroundColor: "#b2a4d4",
      color: "#fff",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      fontSize: "1rem",
      transition: "background-color 0.3s ease",
      ":hover": {
        backgroundColor: "#0056b3",
      },
    },
  };

  if (loading) {
    return <div>Chargement des produits...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  const visibleArticles = articles.slice(0, visibleArticlesCount);

  return (
    <main style={styles.main}>
      <h2 style={styles.heading}>Nouveaux Produits</h2>
      <div style={styles.catalogueContainer}>
        {visibleArticles.map((article) => {
          const articleReviews = reviews[article.id_art];
          const avgNote = articleReviews?.avgNote || 0;
          const reviewCount = articleReviews?.reviewCount || 0;
          const isFavorite = favorites.includes(article.id_var);
const hasPromotion = promotions[article.id_art];
          const discountedPrice = calculateDiscountedPrice(article.prix, article.id_art);
          return (
            <div
              style={styles.articleCard}
              key={article.id_art}
              onClick={() => handleArticleClick(article.id_art)}
            >
              <div style={styles.imageContainer}>
                <img
                  src={`http://localhost/api/uploads/${article.image_principale}`}
                  alt={article.designation_art}
                    onClick={() => window.location.href = `/articlee/${article.id_art}`}
                  style={styles.image}
                />
                {hasPromotion && (
                  <div style={styles.promotionBadge}>
                    {promotions[article.id_art].discount_type === 'percentage' 
                      ? `-${promotions[article.id_art].discount_value}%`
                      : `-${promotions[article.id_art].discount_value}DH`}
                  </div>
                )}
              </div>
              <div style={styles.articleInfo}>
                <h4 style={styles.articleTitle}>{article.designation_art}</h4>
              <div>
                  {hasPromotion ? (
                    <>
                      <span style={styles.originalPrice}>{article.prix} DH</span>
                      <span style={styles.discountedPrice}>{discountedPrice.toFixed(2)} DH</span>
                    </>
                  ) : (
                    <span style={styles.articlePrice}>{article.prix} DH</span>
                  )}
                </div>
                <div style={styles.actionIcons}>
                  {isFavorite ? (
                    <AiFillHeart
                      style={{ ...styles.iconButton, color: 'red' }}
                      onClick={(e) => handleToggleFavorite(article.id_var, e)}
                      title="Retirer des favoris"
                    />
                  ) : (
                    <AiOutlineHeart
                      style={styles.iconButton}
                      onClick={(e) => handleToggleFavorite(article.id_var, e)}
                      title="Ajouter aux favoris"
                    />
                  )}
                  <BiCartAlt
                    style={styles.iconButton}
                    onClick={(e) => handleAddToCart(article.id_art, e)}
                    title="Ajouter au panier"
                  />
                </div>
                <div style={styles.reviewSection}>
                  {[...Array(5)].map((_, i) =>
                    i < Math.round(avgNote) ? (
                      <FaStar key={i} style={styles.starIcon} />
                    ) : (
                      <FaRegStar key={i} style={styles.emptyStarIcon} />
                    )
                  )}
                  <span style={{ marginLeft: "5px" }}>
                    ({avgNote.toFixed(1)} / 5) - {reviewCount} avis
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {visibleArticlesCount < articles.length && (
        <button style={styles.loadMoreButton} onClick={handleLoadMore}>
          Voir plus
        </button>
      )}
    </main>
  );
};

export default Main;