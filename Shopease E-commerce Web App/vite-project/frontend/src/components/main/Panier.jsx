import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  TextField,
  Grid,
  Divider,
  CircularProgress,
  Chip,
} from "@mui/material";
import { Delete as DeleteIcon } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { createTheme, ThemeProvider } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#a898ce',
    },
  },
});

const Panier = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [promotions, setPromotions] = useState({});
  const [shippingCost, setShippingCost] = useState(50.00);
  const [freeShippingThreshold] = useState(500.00);
  const [isEligibleForFreeShipping, setIsEligibleForFreeShipping] = useState(false);
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("userData"));

  const formatPrice = (price) => {
    if (price === null || price === undefined) return "0.00";
    const numericPrice = typeof price === "string" ? parseFloat(price) : price;
    return numericPrice.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const fetchPromotions = async (variationIds) => {
    if (!variationIds.length) return;
    
    try {
      const response = await axios.post("http://localhost/api/get_promotions1.php", {
        variationsIds: variationIds
      });
      
      if (response.data.success) {
        const promotionsMap = {};
        response.data.data.forEach(promo => {
          promotionsMap[promo.variation_id] = {
            discountType: promo.discount_type,
            discountValue: parseFloat(promo.discount_value)
          };
        });
        setPromotions(promotionsMap);
      }
    } catch (error) {
      console.error("Error fetching promotions:", error);
    }
  };

  const getDiscountedPrice = (variationId, originalPrice) => {
    if (!promotions[variationId]) return originalPrice;
    
    const { discountType, discountValue } = promotions[variationId];
    if (discountType === 'percentage') {
      return originalPrice * (1 - discountValue / 100);
    } else if (discountType === 'fixed') {
      return Math.max(0, originalPrice - discountValue);
    }
    return originalPrice;
  };

  const calculateTotalSavings = () => {
    return cartItems.reduce((acc, item) => {
      if (promotions[item.id_var]) {
        const originalPrice = typeof item.prix === "string" ? parseFloat(item.prix) : item.prix;
        const discountedPrice = getDiscountedPrice(item.id_var, originalPrice);
        return acc + (originalPrice - discountedPrice) * item.quantite;
      }
      return acc;
    }, 0);
  };

  const checkFreeShippingEligibility = (currentTotal) => {
    const eligible = currentTotal >= freeShippingThreshold;
    setIsEligibleForFreeShipping(eligible);
    if (eligible) {
      setShippingCost(0.00);
    } else {
      setShippingCost(50.00);
    }
  };

  const calculateTotal = (items) => {
    const sum = items.reduce((acc, item) => {
      const originalPrice = typeof item.prix === "string" ? parseFloat(item.prix) : item.prix;
      const discountedPrice = getDiscountedPrice(item.id_var, originalPrice);
      return acc + discountedPrice * item.quantite;
    }, 0);
    setTotal(sum);
    checkFreeShippingEligibility(sum);
  };

  useEffect(() => {
    if (!userData) {
      toast.info("Veuillez vous connecter pour voir votre panier");
      navigate("/login");
      return;
    }
    
    const fetchCartItems = async () => {
      try {
        const response = await axios.get(
          `http://localhost/api/get_cart.php?userId=${userData.id}`
        );
        if (response.data.success) {
          const items = response.data.cartItems;
          setCartItems(items);
          calculateTotal(items);
          
          const variationIds = items.map(item => item.id_var);
          await fetchPromotions(variationIds);
        } else {
          toast.error(response.data.message);
        }
      } catch (error) {
        console.error("Error fetching cart items:", error);
  
      } finally {
        setLoading(false);
      }
    };

    fetchCartItems();
    const interval = setInterval(fetchCartItems, 120000);
    return () => clearInterval(interval);
  }, [userData, navigate]);

  const handleQuantityChange = async (id, newQuantity) => {
    if (newQuantity < 1) return;
    setUpdating(true);
    try {
      const response = await axios.put("http://localhost/api/update_cart.php", {
        userId: userData.id,
        variationId: id,
        quantity: newQuantity,
      });
      if (response.data.success) {
        const updatedItems = cartItems.map((item) => 
          item.id_var !== id ? item : { ...item, quantite: newQuantity }
        );
        setCartItems(updatedItems);
        calculateTotal(updatedItems);
        toast.success("Quantité mise à jour");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error updating quantity:", error);

      
    } finally {
      setUpdating(false);
    }
  };

  const handleRemoveItem = async (id) => {
  setUpdating(true);
  try {
    const response = await axios.delete(
      "http://localhost/api/remove_from_cart.php",
      {
        data: {
          userId: userData.id,
          variationId: id,
        },
      }
    );
    
    if (response.data.success) {
      // Mettre à jour l'état local
      const updatedItems = cartItems.filter((item) => item.id_var !== id);
      setCartItems(updatedItems);
      calculateTotal(updatedItems);
      
      // Mettre à jour les promotions si nécessaire
      const updatedPromotions = { ...promotions };
      delete updatedPromotions[id];
      setPromotions(updatedPromotions);
      
      toast.success(response.data.message || "Article supprimé du panier");
      
      // Rafraîchir le compteur du panier
      if (updateCartCount) {
        updateCartCount();
      }
    } else {
      toast.error(response.data.message || "Erreur lors de la suppression");
    }
  } catch (error) {
    console.error("Error removing item:", error);
   
  } finally {
    setUpdating(false);
  }
};

const validateCartBeforeCheckout = () => {
  const now = new Date();
  const invalidItems = cartItems.filter(item => {
    // Vérifier si la réservation est expirée
    const isExpired = item.reservation_expiry && new Date(item.reservation_expiry) < now;
    
    // Vérifier si le stock est insuffisant
    const isOutOfStock = item.quantite > item.quantite_en_stock;
    
    return isExpired || isOutOfStock;
  });

  if (invalidItems.length > 0) {
    toast.error(
      <div>
        Certains articles ne sont plus disponibles :
        <ul style={{ marginTop: '8px', marginLeft: '20px' }}>
          {invalidItems.map(item => (
            <li key={item.id_var} style={{ marginBottom: '4px' }}>
              <strong>{item.designation_art}</strong> - 
              {item.reservation_expiry && new Date(item.reservation_expiry) < now 
                ? " Réservation expirée" 
                : ` Stock insuffisant (${item.quantite_en_stock} disponible, vous en demandez ${item.quantite})`}
            </li>
          ))}
        </ul>
        Veuillez mettre à jour votre panier avant de procéder au paiement.
      </div>,
      { 
        autoClose: false,
        closeButton: true,
        style: { maxWidth: '500px' }
      }
    );
    return false;
  }
  
  return true;
};

const handleCheckout = async () => {
  if (cartItems.length === 0) {
    toast.error("Votre panier est vide");
    return;
  }

  // Vérification des réservations et du stock
  if (!validateCartBeforeCheckout()) {
    return;
  }

  // Si tout est valide, procéder au paiement
  try {
    // Optionnel : Rafraîchir les données du panier avant paiement
    const response = await axios.get(
      `http://localhost/api/get_cart.php?userId=${userData.id}`
    );
    
    if (response.data.success) {
      const refreshedItems = response.data.cartItems;
      setCartItems(refreshedItems);
      
      // Re-vérifier après rafraîchissement
      if (!validateCartBeforeCheckout()) {
        return;
      }
      
      // Redirection vers la page de paiement
      navigate("/checkout");
    }
  } catch (error) {
    console.error("Erreur lors du rafraîchissement du panier:", error);
    toast.error("Une erreur est survenue lors de la validation du panier");
  }
};

 

   

  const renderDiscountBadge = (discountType, discountValue) => {
    if (discountType === 'percentage') {
      return `-${discountValue}%`;
    } else if (discountType === 'fixed') {
      return `-${formatPrice(discountValue)} DH`;
    }
    return null;
  };

  if (loading) {
    return (
      <Container
        maxWidth="lg"
        sx={{
          py: 4,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <Box textAlign="center">
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Chargement de votre panier...
          </Typography>
        </Box>
      </Container>
    );
  }

  const renderProductsTable = () => (
    <TableContainer
      component={Paper}
      elevation={3}
      sx={{
        borderRadius: 2,
        height: '100%'
      }}
    >
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: "primary.main" }}>
            <TableCell sx={{ color: "black", fontWeight: "bold" }}>
              Produit
            </TableCell>
            <TableCell
              align="center"
              sx={{ color: "black", fontWeight: "bold" }}
            >
              Prix
            </TableCell>
            <TableCell
              align="center"
              sx={{ color: "black", fontWeight: "bold" }}
            >
              Quantité
            </TableCell>
            <TableCell
              align="center"
              sx={{ color: "black", fontWeight: "bold" }}
            >
              Total
            </TableCell>
            <TableCell
              align="center"
              sx={{ color: "black", fontWeight: "bold" }}
            >
              Action
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {cartItems.map((item) => {
            const originalPrice = typeof item.prix === "string" ? parseFloat(item.prix) : item.prix;
            const discountedPrice = getDiscountedPrice(item.id_var, originalPrice);
            const hasDiscount = promotions[item.id_var];
            const discountBadge = hasDiscount 
              ? renderDiscountBadge(hasDiscount.discountType, hasDiscount.discountValue)
              : null;

            return (
              <TableRow
                key={item.id_var}
                hover
                sx={{ "&:last-child td": { borderBottom: 0 } }}
              >
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <img
                      src={`http://localhost/api/uploads/${item.image_principale}`}
                      alt={item.designation_art}
                      style={{
                        width: 80,
                        height: 80,
                        objectFit: "cover",
                        marginRight: 16,
                        borderRadius: "4px",
                        border: "1px solid #eee",
                      }}
                      onError={(e) => {
                        e.target.src =
                          "http://localhost/api/uploads/default-product.jpg";
                        e.target.onerror = null;
                      }}
                    />
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: "500" }}
                      >
                        {item.designation_art}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.couleur} / {item.taille}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Stock: {item.quantite_en_stock} disponible
                        {item.quantite_en_stock > 1 ? "s" : ""}
                      </Typography>
                      {discountBadge && (
                        <Chip 
                          label={discountBadge}
                          size="small"
                          color="error"
                          sx={{ mt: 0.5, fontSize: '0.75rem' }}
                        />
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: "500" }}>
                  {hasDiscount ? (
                    <Box>
                      <Typography sx={{ textDecoration: 'line-through', color: 'text.secondary', fontSize: '0.875rem' }}>
                        {formatPrice(originalPrice)} DH
                      </Typography>
                      <Typography sx={{ color: 'error.main', fontWeight: 'bold' }}>
                        {formatPrice(discountedPrice)} DH
                      </Typography>
                    </Box>
                  ) : (
                    formatPrice(originalPrice) + " DH"
                  )}
                </TableCell>
                <TableCell align="center">
                  <TextField
                    type="number"
                    value={item.quantite}
                    onChange={(e) =>
                      handleQuantityChange(
                        item.id_var,
                        parseInt(e.target.value)
                      )
                    }
                    inputProps={{
                      min: 1,
                      max: item.quantite_en_stock,
                      style: { textAlign: "center" },
                    }}
                    size="small"
                    sx={{ width: 70 }}
                    disabled={updating}
                  />
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: "500" }}>
                  {formatPrice(discountedPrice * item.quantite)} DH
                </TableCell>
                <TableCell align="center">
                  <IconButton
                    onClick={() => handleRemoveItem(item.id_var)}
                    disabled={updating}
                    sx={{ "&:hover": { color: "error.main" } }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );

 const renderOrderSummary = () => (
  <Paper
    elevation={3}
    sx={{
      p: 3,
      position: "sticky",
      top: 20,
      height: 'fit-content',
      maxWidth: 320, // Limite la largeur
      width: "100%",
      mx: "auto"
    }}
  >
    <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold" }}>
      Récapitulatif de la commande
    </Typography>
    <Divider sx={{ my: 2 }} />
    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1} columnGap={1}>
      <Typography sx={{ fontSize: "0.95rem" }}>
        Articles ({cartItems.reduce((acc, item) => acc + item.quantite, 0)})
      </Typography>
      <Typography sx={{ fontSize: "0.95rem" }}>
        {formatPrice(total)} DH
      </Typography>
    </Box>

    {calculateTotalSavings() > 0 && (
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1} columnGap={1}>
        <Typography sx={{ fontSize: "0.90rem" }}>Économies totales:</Typography>
        <Typography color="error.main" sx={{ fontSize: "0.90rem" }}>
          -{formatPrice(calculateTotalSavings())} DH
        </Typography>
      </Box>
    )}

    <Divider sx={{ my: 2 }} />

    <Box display="flex" justifyContent="space-between" mb={3}>
      <Typography variant="h6" sx={{ fontWeight: "bold" }}>
        Total:
      </Typography>
      <Typography variant="h6" fontWeight="bold" color="primary">
        {formatPrice(total + shippingCost)} DH
      </Typography>
    </Box>

    <Button
      fullWidth
      variant="contained"
      color="primary"
      size="large"
      onClick={handleCheckout}
      sx={{
        py: 1.5,
        fontSize: "1.1rem",
        fontWeight: "bold",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 3,
        },
        mb: 2,
      }}
      disabled={updating || cartItems.length === 0}
    >
      {updating ? (
        <CircularProgress size={24} color="inherit" />
      ) : (
        "Valider panier"
      )}
    </Button>

    <Button
      fullWidth
      variant="outlined"
      color="primary"
      size="large"
      component={Link}
      to="/"
      sx={{
        py: 1.5,
        fontSize: "1rem",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 1,
        },
      }}
    >
      Continuer vos achats
    </Button>
  </Paper>
);

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{ fontWeight: "bold", color: "primary.main", mb: 4 }}
        >
          Votre Panier
        </Typography>

        {cartItems.length === 0 ? (
          <Box
            textAlign="center"
            py={4}
            sx={{
              minHeight: "50vh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
              Votre panier est vide
            </Typography>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              to="/"
              sx={{ mt: 2, px: 4, py: 1.5, fontSize: "1.1rem" }}
            >
              Continuer vos achats
            </Button>
          </Box>
        ) : (
          <Grid container spacing={4}>
            <Grid item xs={12} md={8}>
              {renderProductsTable()}
            </Grid>
            <Grid item xs={12} md={4}>
              {renderOrderSummary()}
            </Grid>
          </Grid>
        )}
      </Container>
    </ThemeProvider>
  );
};

export default Panier;