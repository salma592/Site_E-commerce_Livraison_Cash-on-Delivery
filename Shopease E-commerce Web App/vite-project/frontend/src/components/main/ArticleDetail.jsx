import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Container,
  Grid,
  Typography,
  Button,
  TextField,
  Paper,
  CircularProgress,
  Box,
  Rating,
  Chip,
  Modal,
} from "@mui/material";
import { AddShoppingCart } from "@mui/icons-material";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { BiCartAlt } from "react-icons/bi";
import { FaStar, FaRegStar } from "react-icons/fa";
import "./ArticleDetail.css";
import Slider from "react-slick";

const ArticleDetail = ({ updateCartCount }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(true);
  const [promotions, setPromotions] = useState({});
  const [variationPromotions, setVariationPromotions] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [cartItems, setCartItems] = useState([]);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const [openModal, setOpenModal] = useState(false);

  const mainSliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    adaptiveHeight: true,
  };

  const thumbnailSliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    arrows: true,
    swipeToSlide: true,
    focusOnSelect: true,
  };

  // Récupérer les favoris à l'initialisation
  const fetchFavorites = useCallback(async () => {
    setFavoritesLoading(true);
    if (!userData) {
      setFavorites([]);
      setFavoritesLoading(false);
      return;
    }
    try {
      const res = await axios.get(`http://localhost/api/get_favorites.php?userId=${userData.id}`);
      if (res.data?.success) {
        setFavorites(res.data.data.map(fav => String(fav.id_var)));
      } else {
        setFavorites([]);
      }
    } catch {
      setFavorites([]);
    }
    setFavoritesLoading(false);
  }, [userData]);

  // Récupérer le panier à l'initialisation
  const fetchCart = useCallback(async () => {
    if (!userData) return setCartItems([]);
    try {
      const res = await axios.get(`http://localhost/api/get_cart.php?userId=${userData.id}`);
      if (res.data?.success) {
        setCartItems(res.data.data.map(item => String(item.variationId)));
      } else {
        setCartItems([]);
      }
    } catch {
      setCartItems([]);
    }
  }, [userData]);

  // Ajout/retrait favoris
  const handleToggleFavorite = async (variationId, e) => {
    if (e) e.stopPropagation();
    if (!userData) {
      toast.info("Veuillez vous connecter pour ajouter aux favoris");
      navigate("/login", { state: { from: `/articlee/${id}` } });
      return;
    }
    try {
      const response = await axios.post("http://localhost/api/toggle_favorite.php", {
        userId: userData.id,
        variationId: variationId
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.data.success) {
        if (response.data.action === 'added') {
          toast.success(response.data.message);
          setFavorites(prev => [...prev, String(variationId)]);
        } else {
          toast.info(response.data.message);
          setFavorites(prev => prev.filter(id => id !== String(variationId)));
        }
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      toast.error("Erreur lors de la mise à jour des favoris");
    }
  };

  // Panier pour les produits similaires
  const handleAddToCartSimilar = async (variationId, articleId, e) => {
    e.stopPropagation();
    if (!userData) {
      toast.info("Veuillez vous connecter pour ajouter au panier");
      navigate("/login");
      return;
    }
    navigate(`/articlee/${articleId}?addToCart=true`);
  };

  // Données principales
  const calculateDiscountedPrice = useCallback((originalPrice, productId, promoObj) => {
    if (!originalPrice) return "0.00";
    const promo = promoObj || promotions[productId];
    if (!promo) return originalPrice.toFixed(2);
    return promo.discount_type === "percentage"
      ? (originalPrice * (1 - promo.discount_value / 100)).toFixed(2)
      : Math.max(0, originalPrice - promo.discount_value).toFixed(2);
  }, [promotions]);

  const fetchArticleData = useCallback(async () => {
    try {
      const response = await axios.get(
        `http://localhost/api/get_article.php?id=${id}`
      );
      if (response.data?.success) {
        const articleData = response.data.data;
        setArticle(articleData);
        return articleData;
      }
      return null;
    } catch (err) {
      setError("Erreur lors du chargement de l'article");
      return null;
    }
  }, [id]);

  const fetchPromotions = useCallback(async (variationsIds) => {
    if (!variationsIds || variationsIds.length === 0) return;
    try {
      const response = await axios.post(
        "http://localhost/api/get_promotions1.php",
        { variationsIds }
      );
      if (response.data?.success) {
        const promotionsMap = {};
        response.data.data.forEach((promo) => {
          promotionsMap[promo.variation_id] = {
            discount_type: promo.discount_type,
            discount_value: promo.discount_value,
            name: promo.name,
          };
        });
        setVariationPromotions(promotionsMap);
      }
    } catch {}
  }, []);

  const fetchSimilarProducts = useCallback(
    async (categoryId) => {
      try {
        setSimilarLoading(true);
        const response = await axios.get(
          `http://localhost/api/get_similar_products.php?category=${categoryId}&currentId=${id}`
        );
        if (response.data?.success) {
          setSimilarProducts(response.data.data || []);
        } else {
          setSimilarProducts([]);
        }
      } catch {
        setSimilarProducts([]);
      } finally {
        setSimilarLoading(false);
      }
    },
    [id]
  );

  const fetchReviews = useCallback(async () => {
    try {
      setReviewsLoading(true);
      const response = await axios.get(
        `http://localhost/api/get_reviews.php?id=${id}`
      );
      if (response.data?.success) {
        setReviews(response.data.data || []);
      }
    } catch {} finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        const articleData = await fetchArticleData();
        if (articleData) {
          const variationsIds = articleData.variations?.map((v) => v.id_var) || [];
          if (variationsIds.length > 0) {
            await fetchPromotions(variationsIds);
          }
          if (articleData.id_cat) {
            await fetchSimilarProducts(articleData.id_cat);
          } else {
            setSimilarProducts([]);
          }
          await fetchReviews();
          const defaultVar =
            articleData.variations?.find(
              (v) => v.is_default && v.quantite_en_stock > 0
            ) || articleData.variations?.[0];
          if (defaultVar) {
            setSelectedVariation(defaultVar);
            setSelectedImage(defaultVar.image_principale || "");
            updateTotalPrice(defaultVar, 1);
          }
        }
        if (userData) {
          await fetchFavorites();
          fetchCart();
        } else {
          setFavoritesLoading(false);
        }
      } catch (err) {
        setError("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
    // eslint-disable-next-line
  }, [id, refreshKey, fetchArticleData, fetchPromotions, fetchSimilarProducts, fetchReviews]);

  const updateTotalPrice = useCallback(
    (variation, qty) => {
      if (!variation) return;
      const promo = variationPromotions[variation.id_var];
      let price = variation.prix * qty;
      if (promo) {
        price =
          promo.discount_type === "percentage"
            ? price * (1 - promo.discount_value / 100)
            : Math.max(0, price - promo.discount_value);
      }
      setTotalPrice(price.toFixed(2));
    },
    [variationPromotions]
  );

  const renderPromotionBadge = useCallback((variationId, small = false) => {
    const promo = variationPromotions[variationId];
    if (!promo) return null;
    const badgeText =
      promo.discount_type === "percentage"
        ? `-${promo.discount_value}%`
        : `-${promo.discount_value}DH`;
    return (
      <Box
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          backgroundColor: "error.main",
          color: "white",
          borderRadius: "0 4px 0 4px",
          padding: small ? "1px 4px" : "2px 6px",
          fontSize: small ? "0.6rem" : "0.7rem",
          fontWeight: "bold",
          lineHeight: 1,
          zIndex: 1,
        }}
      >
        {badgeText}
      </Box>
    );
  }, [variationPromotions]);

  const handleQuantityChange = (event) => {
    const newQuantity = Math.max(1, parseInt(event.target.value) || 1);
    setQuantity(newQuantity);
    if (selectedVariation) {
      updateTotalPrice(selectedVariation, newQuantity);
    }
  };

  const handleVariationChange = useCallback(
    (variation) => {
      setSelectedVariation(variation);
      setSelectedImage(variation.image_principale);
      setQuantity(1);
      updateTotalPrice(variation, 1);
    },
    [updateTotalPrice]
  );

const handleAddToCart = async () => {
    if (!selectedVariation) {
        toast.error("Veuillez sélectionner une option");
        return;
    }
    if (!userData) {
        toast.info("Veuillez vous connecter pour ajouter au panier");
        navigate("/login", { state: { from: `/articlee/${id}` } });
        return;
    }
    
    try {
        const response = await axios.post(
            "http://localhost/api/add_to_cart.php",
            {
                userId: userData.id,
                variationId: selectedVariation.id_var,
                quantity: quantity,
                articleId: article.id_art,
            }
        );
        
        if (response.data.success) {
            toast.success(
                <div>
                    Article réservé et ajouté au panier!<br />
                    Vous avez 1 heure pour finaliser votre commande.
                </div>,
                { autoClose: 5000 }
            );
            updateCartCount?.();
            fetchCart();
            
            // Afficher un compte à rebours
            const timer = setInterval(() => {
                const now = new Date();
                const expiry = new Date(response.data.expiresAt);
                const remaining = Math.round((expiry - now) / 1000);
                
                if (remaining <= 0) {
                    clearInterval(timer);
                    toast.info("Le temps de réservation est écoulé");
                }
            }, 1000);
        } else {
            toast.error(response.data.message || "Erreur lors de l'ajout au panier");
        }
    } catch (err) {
        console.error("Erreur add to cart:", err);
        toast.error(err.response?.data.message || "Erreur de connexion au serveur");
    }
};
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!userData) {
      toast.info("Veuillez vous connecter pour donner votre avis");
      navigate("/login", { state: { from: `/articlee/${id}` } });
      return;
    }
    try {
      const response = await axios.post("http://localhost/api/add_review.php", {
        id_art: parseInt(id),
        id_utilisateur: userData.id,
        note: rating,
        commentaire: newReview,
      });
      if (response.data.success) {
        setNewReview("");
        setRating(0);
        setRefreshKey((prev) => prev + 1);
        toast.success("Votre avis a été enregistré !");
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Erreur lors de l'envoi de l'avis"
      );
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" sx={{ textAlign: "center", mt: 4 }}>
        {error}
      </Typography>
    );
  }

  if (!article) {
    return (
      <Typography sx={{ textAlign: "center", mt: 4 }}>
        Article non trouvé
      </Typography>
    );
  }

  const availableColors = [...new Set(article.variations.map((v) => v.couleur))];
  const availableSizes = selectedVariation
    ? article.variations
        .filter((v) => v.couleur === selectedVariation.couleur)
        .map((v) => v.taille)
    : [];

  // Styles favoris (identiques à Main)
  const heartStyle = isActive => ({
    cursor: "pointer",
    color: isActive ? "red" : "#000",
    fontSize: "1.8rem",
    transition: "opacity 0.2s"
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 4, position: 'relative', width: '100%' }} className="article-main-flex">
        {/* Colonne image sticky/fixed à gauche */}
        <Box
          className="sticky-image-col"
          sx={{
            flex: '0 0 420px',
            minWidth: '320px',
            maxWidth: '480px',
            position: 'sticky',
            top: 100,
            alignSelf: 'flex-start',
            height: '100%',
            zIndex: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', height: '100%' }}>
            {/* Miniatures verticales */}
            {selectedVariation && (
              <Box className="vertical-thumbnails">
                <img
                  src={`http://localhost/api/uploads/${selectedVariation.image_principale}`}
                  alt="Miniature principale"
                  className={`thumbnail ${selectedImage === selectedVariation.image_principale ? 'active' : ''}`}
                  onClick={() => setSelectedImage(selectedVariation.image_principale)}
                />
                {selectedVariation.images_supplementaires?.map((img, i) => (
                  <img
                    key={i}
                    src={`http://localhost/api/uploads/${img}`}
                    alt={`Miniature ${i + 1}`}
                    className={`thumbnail ${selectedImage === img ? 'active' : ''}`}
                    onClick={() => setSelectedImage(img)}
                  />
                ))}
              </Box>
            )}
            {/* Grande image principale */}
            <Paper elevation={3} sx={{ p: 1, width: '100%', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }} className="images-section">
              {selectedVariation && renderPromotionBadge(selectedVariation.id_var)}
              <img
                src={`http://localhost/api/uploads/${selectedImage}`}
                alt={article.designation_art}
                className="main-image"
                style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in', borderRadius: 8 }}
                onClick={() => setOpenModal(true)}
                onError={e => (e.target.src = "http://localhost/api/uploads/default-product.jpg")}
              />
            </Paper>
          </Box>
          {/* Modal pour l'image agrandie */}
          <Modal open={openModal} onClose={() => setOpenModal(false)}>
            <Box sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              bgcolor: 'rgba(0,0,0,0.85)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2000
            }}>
              <img
                src={`http://localhost/api/uploads/${selectedImage}`}
                alt="Agrandissement"
                style={{
                  maxWidth: '90vw',
                  maxHeight: '90vh',
                  borderRadius: 12,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  background: '#fff',
                  objectFit: 'contain',
                  animation: 'fadeInZoom 0.5s cubic-bezier(.4,2,.3,1)'
                }}
                onClick={() => setOpenModal(false)}
              />
            </Box>
          </Modal>
        </Box>
        {/* Colonne infos produit avec animation */}
        <Box className="article-infos-animated" sx={{ flex: 1, animation: 'fadeInRight 0.7s cubic-bezier(.4,2,.3,1)' }}>
          <Paper elevation={3} sx={{ p: 3 }} className="product-info">
            <Typography variant="h4" gutterBottom className="product-title">
              {article.designation_art}
            </Typography>
            <Typography variant="body1" paragraph className="product-description">
              {article.description_art}
            </Typography>
            <Box className="price-container">
              {selectedVariation &&
                variationPromotions[selectedVariation.id_var] && (
                  <Chip
                    label={
                      variationPromotions[selectedVariation.id_var]
                        .discount_type === "percentage"
                        ? `-${variationPromotions[selectedVariation.id_var].discount_value}%`
                        : `-${variationPromotions[selectedVariation.id_var].discount_value}DH`
                    }
                    color="error"
                    className="promotion-badge"
                  />
                )}
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Typography variant="h5" className="current-price">
                  {totalPrice} DH
                </Typography>
                {selectedVariation &&
                  variationPromotions[selectedVariation.id_var] && (
                    <Typography
                      variant="body2"
                      sx={{
                        textDecoration: "line-through",
                        color: "text.secondary",
                      }}
                    >
                      {(selectedVariation.prix * quantity).toFixed(2)} DH
                    </Typography>
                  )}
              </Box>
            </Box>
            {/* Color selection */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Couleur:
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {availableColors.map((couleur, index) => {
                  const variation = article.variations.find(
                    (v) => v.couleur === couleur
                  );
                  return (
                    <Box
                      key={index}
                      className={`color-option ${selectedVariation?.couleur === couleur ? 'active' : ''}`}
                      onClick={() => handleVariationChange(variation)}
                      style={{
                        backgroundImage: `url(http://localhost/api/uploads/${variation.image_principale})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    >
                      {renderPromotionBadge(variation.id_var, true)}
                    </Box>
                  );
                })}
              </Box>
            </Box>
            {/* Size selection */}
            {availableSizes.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Taille:
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {availableSizes.map((taille, index) => {
                    const variation = article.variations.find(
                      (v) =>
                        v.couleur === selectedVariation?.couleur &&
                        v.taille === taille
                    );
                    return (
                      <Button
                        key={index}
                        className={`size-option ${selectedVariation?.taille === taille ? 'active' : ''}`}
                        onClick={() => handleVariationChange(variation)}
                      >
                        {taille}
                        {variationPromotions[variation?.id_var] && (
                          <Box
                            sx={{
                              position: "absolute",
                              top: -8,
                              right: -8,
                              width: 16,
                              height: 16,
                              borderRadius: "50%",
                              bgcolor: "error.main",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{ color: "white", fontSize: 10 }}
                            >
                              %
                            </Typography>
                          </Box>
                        )}
                      </Button>
                    );
                  })}
                </Box>
              </Box>
            )}
            {/* Quantity selector */}
            <Box className="quantity-selector">
              <Typography variant="subtitle1" sx={{ mr: 2 }}>
                Quantité:
              </Typography>
              <TextField
                type="number"
                value={quantity}
                onChange={handleQuantityChange}
                inputProps={{
                  min: 1,
                  max: selectedVariation?.quantite_en_stock,
                  style: { textAlign: "center" },
                }}
                size="small"
                className="quantity-input"
              />
            </Box>
            {/* Stock status */}
            <Typography
              variant="body1"
              color={
                selectedVariation?.quantite_en_stock > 0
                  ? "success.main"
                  : "error"
              }
              sx={{ mb: 2 }}
            >
              Stock: {selectedVariation?.quantite_en_stock || 0} disponible
              {selectedVariation?.quantite_en_stock !== 1 ? "s" : ""}
            </Typography>
            {/* Action buttons */}
            {(!selectedVariation || favoritesLoading) ? (
              <Button
                variant="contained"
                fullWidth
                disabled
                className="action-button favorite-btn"
                startIcon={<AiOutlineHeart style={{ color: "white" }} />}
              >
                Chargement...
              </Button>
            ) : (
              <Button
                variant="contained"
                fullWidth
                //className={`action-button ${favorites.includes(String(selectedVariation.id_var)) ? 'favorite-btn' : 'add-to-cart-btn'}`}
                startIcon={
                  favorites.includes(String(selectedVariation.id_var))
                    ? <AiFillHeart style={{ color: "white" }} />
                    : <AiOutlineHeart style={{ color: "white" }} />
                }
                onClick={e => handleToggleFavorite(selectedVariation.id_var, e)}
              >
                {favorites.includes(String(selectedVariation.id_var))
                  ? "Retirer des favoris"
                  : "Ajouter aux favoris"}
              </Button>
            )}
            <Button
              variant="contained"
              //className="action-button add-to-cart-btn"
              fullWidth
             
              startIcon={<AddShoppingCart />}
              onClick={handleAddToCart}
              disabled={
                !selectedVariation || selectedVariation.quantite_en_stock <= 0
              }
            >
              {!selectedVariation
                ? "Sélectionnez une option"
                : selectedVariation.quantite_en_stock <= 0
                ? "Rupture de stock"
                : "Ajouter au panier"}
            </Button>
          </Paper>
        </Box>
      </Box>
      {/* Avis et description en dessous */}
      <Box sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 3, mb: 3 }} className="reviews-section">
          <Typography variant="h6" gutterBottom>
            Avis clients ({reviews.length})
          </Typography>
          {reviewsLoading ? (
            <CircularProgress size={24} />
          ) : reviews.length > 0 ? (
            reviews.map((review) => (
              <Box
                key={review.id}
                className="review-item"
              >
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ mr: 1 }}>
                    {review.utilisateur || "Anonyme"}
                  </Typography>
                  <Rating value={review.note} readOnly precision={0.5} />
                  <Typography
                    variant="caption"
                    sx={{ ml: 1, color: "text.secondary" }}
                  >
                    {new Date(review.date_avis).toLocaleDateString("fr-FR")}
                  </Typography>
                </Box>
                <Typography>{review.commentaire}</Typography>
              </Box>
            ))
          ) : (
            <Typography color="text.secondary">
              Aucun avis pour cet article
            </Typography>
          )}
          {userData && (
            <Box
              component="form"
              onSubmit={handleSubmitReview}
              sx={{ mt: 3 }}
            >
              <Typography variant="subtitle1" gutterBottom>
                Donnez votre avis
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Rating
                  value={rating}
                  onChange={(_, newValue) => setRating(newValue)}
                  precision={1}
                />
                <Typography variant="caption" sx={{ ml: 1 }}>
                  {rating > 0
                    ? `${rating} étoile${rating > 1 ? "s" : ""}`
                    : "Sélectionnez une note"}
                </Typography>
              </Box>
              <TextField
                fullWidth
                multiline
                rows={4}
                variant="outlined"
                placeholder="Votre commentaire..."
                value={newReview}
                onChange={(e) => setNewReview(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!newReview.trim() || rating === 0}
                className="action-button add-to-cart-btn"
              >
                Envoyer l'avis
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
      {/* Produits similaires */}
      <Box sx={{ mt: 6 }}>
        <h2 style={{
          textAlign: "center",
          margin: "10px 0 20px",
          color: "#333",
          fontSize: "1.5rem"
        }}>
          Produits similaires
        </h2>
        {similarLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : similarProducts.length > 0 ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "1.5rem",
            marginTop: "1rem"
          }}>
            {similarProducts.map((article) => {
              const isFavorite = favorites.includes(String(article.id_var));
              const isInCart = cartItems.includes(String(article.id_var));
              const promo = promotions[article.id_art] || article.promotion;
              const originalPrice = parseFloat(article.prix) || 0;
              const discountedPrice = promo
                ? calculateDiscountedPrice(originalPrice, article.id_art, promo)
                : originalPrice.toFixed(2);
              const hasPromotion = !!promo;
              const avgNote = article.avg_note || 0;
              const reviewCount = article.review_count || 0;
              return (
                <div
                  key={article.id_var}
                  style={{
                    border: "1px solid #eee",
                    borderRadius: "8px",
                    overflow: "hidden",
                    backgroundColor: "#fff",
                    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                    transition: "transform 0.2s ease",
                    height: "100%",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column"
                  }}
                  onClick={() => navigate(`/articlee/${article.id_art}`)}
                >
                  <div style={{
                    position: "relative",
                    overflow: "hidden",
                    height: "200px"
                  }}>
                    <img
                      src={
                        article.image_principale
                          ? `http://localhost/api/uploads/${article.image_principale}`
                          : "http://localhost/api/uploads/default-product.jpg"
                      }
                      alt={article.designation_art}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.3s ease"
                      }}
                      onError={e => {
                        e.target.onerror = null;
                        e.target.src = "http://localhost/api/uploads/default-product.jpg";
                      }}
                    />
                    {hasPromotion && (
                      <div style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        backgroundColor: "#e63946",
                        color: "white",
                        padding: "3px 8px",
                        borderRadius: "4px",
                        fontSize: "0.8rem",
                        fontWeight: "bold",
                        zIndex: 1
                      }}>
                        {promo.discount_type === "percentage"
                          ? `-${promo.discount_value}%`
                          : `-${promo.discount_value}DH`}
                      </div>
                    )}
                  </div>
                  <div style={{
                    padding: "1rem",
                    textAlign: "center",
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column"
                  }}>
                    <h4 style={{
                      margin: "0 0 5px",
                      fontSize: "1rem",
                      fontWeight: "600",
                      flexGrow: 1
                    }}>
                      {article.designation_art}
                    </h4>
                    <div>
                      {hasPromotion ? (
                        <>
                          <span style={{
                            textDecoration: "line-through",
                            color: "#999",
                            fontSize: "0.9rem",
                            marginRight: "5px"
                          }}>
                            {originalPrice.toFixed(2)} DH
                          </span>
                          <span style={{
                            color: "#e63946",
                            fontWeight: "bold"
                          }}>
                            {discountedPrice} DH
                          </span>
                        </>
                      ) : (
                        <span style={{
                          color: "#333",
                          fontWeight: "bold",
                          fontSize: "1.2rem",
                          margin: "8px 0"
                        }}>
                          {originalPrice.toFixed(2)} DH
                        </span>
                      )}
                    </div>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: "10px",
                      fontSize: "1.8rem"
                    }}>
                      {favoritesLoading ? (
                        <AiOutlineHeart style={heartStyle(false)} />
                      ) : isFavorite ? (
                        <AiFillHeart
                          style={heartStyle(true)}
                          onClick={e => handleToggleFavorite(article.id_var, e)}
                          title="Retirer des favoris"
                        />
                      ) : (
                        <AiOutlineHeart
                          style={heartStyle(false)}
                          onClick={e => handleToggleFavorite(article.id_var, e)}
                          title="Ajouter aux favoris"
                        />
                      )}
                      <BiCartAlt
                        style={{
                          cursor: "pointer",
                          color: isInCart ? "green" : "#000",
                          transition: "opacity 0.2s"
                        }}
                        onClick={e => handleAddToCartSimilar(article.id_var, article.id_art, e)}
                        title={isInCart ? "Déjà au panier" : "Ajouter au panier"}
                      />
                    </div>
                    <div style={{
                      marginTop: "10px",
                      fontSize: "0.8rem",
                      color: "#666"
                    }}>
                      {[...Array(5)].map((_, i) =>
                        i < Math.round(avgNote) ? (
                          <FaStar key={i} style={{ color: "#ffcc00" }} />
                        ) : (
                          <FaRegStar key={i} style={{ color: "#ccc" }} />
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
        ) : (
          <Typography color="text.secondary">
            Aucun produit similaire trouvé.
          </Typography>
        )}
      </Box>
    </Container>
  );
};

export default ArticleDetail;