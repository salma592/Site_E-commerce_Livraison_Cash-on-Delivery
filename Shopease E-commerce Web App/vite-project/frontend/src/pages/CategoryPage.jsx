import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { BiCartAlt } from "react-icons/bi";
import { FaStar, FaRegStar } from "react-icons/fa";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CategoryPage = ({ updateFavoritesCount }) => {
  const { id } = useParams();
  const [articles, setArticles] = useState([]);
  const [filteredArticles, setFilteredArticles] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [reviews, setReviews] = useState({});
  const [promotions, setPromotions] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [searchParams] = useSearchParams();
  const nomCategorie = searchParams.get("name");
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("userData"));

  useEffect(() => {
    const fetchArticlesByCategory = async () => {
      try {
        const response = await axios.get(
          `http://localhost/api/get_articles_by_category.php?id_cat=${id}`
        );
        if (response.data.success) {
          setArticles(response.data.data);
          setFilteredArticles(response.data.data);
          extractFilters(response.data.data);
        }
      } catch (err) {
        console.error("Erreur de chargement des articles:", err);
      }
    };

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
        console.error("Erreur de chargement des avis:", err);
      }
    };

    const fetchPromotions = async () => {
      try {
        const response = await axios.get("http://localhost/api/get_promotions.php", {
          headers: {
            'Accept': 'application/json',
          },
        });
        if (response.data.success) {
          setPromotions(response.data.data);
        }
      } catch (err) {
        console.error("Erreur lors du chargement des promotions:", err);
        setTimeout(fetchPromotions, 3000);
      }
    };

    const fetchFavorites = async () => {
      if (userData) {
        try {
          const response = await axios.get(
           `http://localhost/api/get_favorites.php?userId=${userData.id}`
          );
          if (response.data.success) {
            setFavorites(response.data.favorites.map(fav => fav.id_art));
          }
        } catch (err) {
          console.error("Erreur lors du chargement des favoris:", err);
        }
      }
    };

    const extractFilters = (data) => {
      const colorSet = new Set();
      const sizeSet = new Set();
      data.forEach((item) => {
        if (item.couleur) colorSet.add(item.couleur);
        if (item.taille) sizeSet.add(item.taille);
      });
      setColors([...colorSet]);
      setSizes([...sizeSet]);
    };

    if (id) {
      fetchArticlesByCategory();
      fetchReviews();
      fetchPromotions();
      fetchFavorites();
    }
  }, [id]);

  useEffect(() => {
    let result = [...articles];
    if (selectedColor) {
      result = result.filter((a) => a.couleur === selectedColor);
    }
    if (selectedSize) {
      result = result.filter((a) => a.taille === selectedSize);
    }
    result = result.filter(
      (a) => parseFloat(a.prix) >= priceRange[0] && parseFloat(a.prix) <= priceRange[1]
    );
    setFilteredArticles(result);
  }, [selectedColor, selectedSize, priceRange, articles]);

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

  const handleAddToCart = (articleId, e) => {
    e.stopPropagation();
    if (!userData) {
      toast.info("Veuillez vous connecter pour ajouter au panier");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    navigate(`/articlee/${articleId}?addToCart=true`);
  };

  const handleToggleFavorite = async (articleId, e) => {
    e.stopPropagation();

    if (!userData) {
      toast.info("Veuillez vous connecter pour ajouter aux favoris");
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post("http://localhost/api/toggle_favorite.php", {
        userId: userData.id,
        variationId: articleId
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        if (response.data.action === 'added') {
          toast.success(response.data.message);
          setFavorites(prev => [...prev, articleId]);
          updateFavoritesCount(prev => prev + 1);
        } else {
          toast.info(response.data.message);
          setFavorites(prev => prev.filter(id => id !== articleId));
          updateFavoritesCount(prev => prev - 1);
        }
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  const handleArticleClick = (articleId) => {
    navigate(`/articlee/${articleId}`);
  };

  const styles = {
    container: {
      display: "flex",
      padding: "1rem",
      maxWidth: "1200px",
      margin: "0 auto",
    },
    filters: {
      width: "250px",
      marginRight: "1rem",
    },
    main: {
      flexGrow: 1,
    },
    heading: {
      textAlign: "",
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
      color: "#666" 
    },
    starIcon: { 
      color: "#ffcc00" 
    },
    emptyStarIcon: { 
      color: "#ccc" 
    },
  };

  return (
    <div style={styles.container}>
      <aside style={styles.filters}>
        <h4>Couleur</h4>
        {colors.map((color) => (
          <div key={color}>
            <input
              type="radio"
              name="color"
              value={color}
              checked={selectedColor === color}
              onChange={() => setSelectedColor(color)}
            /> {color}
          </div>
        ))}

        <h4 style={{ marginTop: "1rem" }}>Taille</h4>
        {sizes.map((size) => (
          <div key={size}>
            <input
              type="radio"
              name="size"
              value={size}
              checked={selectedSize === size}
              onChange={() => setSelectedSize(size)}
            /> {size}
          </div>
        ))}

        <h4 style={{ marginTop: "1rem" }}>Prix</h4>
        <input
          type="range"
          min="0"
          max="1000"
          step="10"
          value={priceRange[1]}
          onChange={(e) => setPriceRange([0, parseFloat(e.target.value)])}
        />
        <p>Jusqu'à {priceRange[1]} DH</p>
      </aside>

      <main style={styles.main}>
        <h2 style={styles.heading}>{nomCategorie}</h2>
        <div style={styles.catalogueContainer}>
          {filteredArticles.map((article) => {
            const review = reviews[article.id_art] || { avgNote: 0, reviewCount: 0 };
            const isFavorite = favorites.includes(article.id_art);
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
                        onClick={(e) => handleToggleFavorite(article.id_art, e)}
                        title="Retirer des favoris"
                      />
                    ) : (
                      <AiOutlineHeart
                        style={styles.iconButton}
                        onClick={(e) => handleToggleFavorite(article.id_art, e)}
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
                      i < Math.round(review.avgNote) ? (
                        <FaStar key={i} style={styles.starIcon} />
                      ) : (
                        <FaRegStar key={i} style={styles.emptyStarIcon} />
                      )
                    )}
                    <span style={{ marginLeft: "5px" }}>
                      ({review.avgNote.toFixed(1)} / 5) - {review.reviewCount} avis
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default CategoryPage;