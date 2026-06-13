import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AiFillHeart } from 'react-icons/ai';
import { BiCartAlt } from 'react-icons/bi';
import { FaStar, FaRegStar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './favorite.css';

const FavoritesPage = ({ updateFavoritesCount }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [promotions, setPromotions] = useState({});
  const [reviews, setReviews] = useState({});
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem('userData'));

  const fetchFavorites = async () => {
    if (!userData) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      const [favoritesResponse, promotionsResponse, reviewsResponse] = await Promise.all([
        axios.get(`http://localhost/api/get_favorites.php?userId=${userData.id}`),
        axios.get('http://localhost/api/get_promotions.php'),
        axios.get('http://localhost/api/get_reviews.php')
      ]);
      
      if (favoritesResponse.data.success) {
        setFavorites(favoritesResponse.data.favorites);
        updateFavoritesCount(favoritesResponse.data.favorites.length);
      } else {
        toast.error('Erreur lors du chargement des favoris');
      }

      if (promotionsResponse.data.success) {
        setPromotions(promotionsResponse.data.data);
      }

      if (reviewsResponse.data.success) {
        const reviewsMap = {};
        reviewsResponse.data.data.forEach((review) => {
          reviewsMap[review.id_art] = {
            avgNote: parseFloat(review.avg_note),
            reviewCount: parseInt(review.review_count),
          };
        });
        setReviews(reviewsMap);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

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

  const handleRemoveFavorite = async (favoriteId, variationId, e) => {
    e.stopPropagation();
    try {
      const response = await axios.post('http://localhost/api/toggle_favorite.php', {
        userId: userData.id,
        variationId: variationId
      });

      if (response.data.success && response.data.action === 'removed') {
        toast.success('Retiré des favoris');
        const updatedFavorites = favorites.filter(item => item.id !== favoriteId);
        setFavorites(updatedFavorites);
        updateFavoritesCount(updatedFavorites.length);
      } else if (!response.data.success) {
        toast.error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Error removing favorite:', error);
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleAddToCart = (variationId, e) => {
    e.stopPropagation();
    navigate(`/articlee/${variationId}?addToCart=true`);
  };

  const handleNavigateToProduct = (variationId) => {
    navigate(`/articlee/${variationId}`);
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  if (loading) {
    return <div className="loading">Chargement en cours...</div>;
  }

  return (
    <div className="favorites-container">
      <h2>Mes Favoris</h2>
      
      {favorites.length === 0 ? (
        <div className="no-favorites">
          <p>Vous n'avez aucun favoris pour le moment</p>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map(item => {
            const hasPromotion = promotions[item.id_art];
            const discountedPrice = calculateDiscountedPrice(item.prix, item.id_art);
            const articleReviews = reviews[item.id_art];
            const avgNote = articleReviews?.avgNote || 0;
            const reviewCount = articleReviews?.reviewCount || 0;

            return (
              <div key={`fav-${item.id}-${item.id_var}-${item.id_art}`} className="favorite-item">
                <div className="favorite-image-container">
                  <img 
                    src={`http://localhost/api/uploads/${item.image_principale || 'default.jpg'}`} 
                    alt={item.designation_art}
                    onClick={() => handleNavigateToProduct(item.id_art)}
                    className="favorite-image"
                    onError={(e) => {
                      e.target.src = 'http://localhost/api/uploads/default.jpg';
                    }}
                  />
                  {hasPromotion && (
                    <div className="promotion-badge">
                      {promotions[item.id_art].discount_type === 'percentage' 
                        ? `-${promotions[item.id_art].discount_value}%`
                        : `-${promotions[item.id_art].discount_value}DH`}
                    </div>
                  )}
                </div>
                <div className="favorite-details">
                  <h3>{item.designation_art}</h3>
                  
                  <div className="price-cart-container">
                    {hasPromotion ? (
                      <>
                        <span className="original-price">{item.prix} DH</span>
                        <span className="discounted-price">{discountedPrice.toFixed(2)} DH</span>
                      </>
                    ) : (
                      <span>{item.prix} DH</span>
                    )}
                    <button
                      onClick={(e) => handleAddToCart(item.id_var, e)}
                      className="add-to-cart"
                      title="Ajouter au panier"
                    >
                      <BiCartAlt size={20} />
                    </button>
                  </div>
                  <div className="review-section">
                    {[...Array(5)].map((_, i) =>
                      i < Math.round(avgNote) ? (
                        <FaStar key={i} className="star-icon" />
                      ) : (
                        <FaRegStar key={i} className="empty-star-icon" />
                      )
                    )}
                    <span className="review-text">
                      ({avgNote.toFixed(1)} / 5) - {reviewCount} avis
                    </span>
                  </div>
                </div>
                <button 
                  onClick={(e) => handleRemoveFavorite(item.id, item.id_var, e)}
                  className="remove-favorite"
                  title="Retirer des favoris"
                >
                 <div className="align-left">
  <AiFillHeart size={24} color="red" />
</div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;