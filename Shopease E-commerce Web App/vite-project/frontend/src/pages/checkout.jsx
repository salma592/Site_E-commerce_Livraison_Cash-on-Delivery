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
  Avatar,
  MenuItem,
  Chip,
} from "@mui/material";
import { Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#a898ce",
    },
  },
});

const Checkout = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [total, setTotal] = useState(0);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [editingInfo, setEditingInfo] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [villes, setVilles] = useState([]);
  const [villeSelectionnee, setVilleSelectionnee] = useState("");
  const [delaiLivraison, setDelaiLivraison] = useState("");
  const [promotions, setPromotions] = useState({});
  const [promoApplied, setPromoApplied] = useState(false);

  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("userData"));

  // Format price helper
  const formatPrice = (price) => {
    if (price === null || price === undefined) return "0.00";
    const numericPrice = typeof price === "string" ? parseFloat(price) : price;
    return numericPrice.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Fonction pour obtenir le prix après promotion
  const getDiscountedPrice = (variationId, originalPrice) => {
    if (!promotions[variationId]) return originalPrice;

    const { discountType, discountValue } = promotions[variationId];
    if (discountType === "percentage") {
      return originalPrice * (1 - discountValue / 100);
    } else if (discountType === "fixed") {
      return Math.max(0, originalPrice - discountValue);
    }
    return originalPrice;
  };

  // Charger les villes de livraison
  useEffect(() => {
    const fetchVilles = async () => {
      try {
        const response = await axios.get("http://localhost/api/get_villes.php");
        if (response.data.success) {
          setVilles(response.data.villes);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };
    fetchVilles();
  }, []);

  // Fetch user info and cart items
  useEffect(() => {
    if (!userData) {
      toast.info("Veuillez vous connecter pour passer une commande");
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch user info
        const userResponse = await axios.get(
          `http://localhost/api/get_user_info.php?userId=${userData.id}`
        );

        if (userResponse.data.success) {
          setUserInfo(userResponse.data.userInfo);
        } else {
          toast.error(userResponse.data.message);
        }

        // Fetch cart items
        const cartResponse = await axios.get(
          `http://localhost/api/get_cart.php?userId=${userData.id}`
        );

        if (cartResponse.data.success) {
          setCartItems(cartResponse.data.cartItems);
          calculateTotal(cartResponse.data.cartItems);
          // Charger les promotions pour ces articles
          const variationIds = cartResponse.data.cartItems.map(
            (item) => item.id_var
          );
          fetchPromotions(variationIds);
        } else {
          toast.error(cartResponse.data.message);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userData, navigate]);

  // Fonction pour charger les promotions
  const fetchPromotions = async (variationIds) => {
    if (!variationIds.length) return;

    try {
      const response = await axios.post(
        "http://localhost/api/get_promotions1.php",
        {
          variationsIds: variationIds,
        }
      );

      if (response.data.success) {
        const promotionsMap = {};
        response.data.data.forEach((promo) => {
          promotionsMap[promo.variation_id] = {
            discountType: promo.discount_type,
            discountValue: parseFloat(promo.discount_value),
          };
        });
        setPromotions(promotionsMap);
      }
    } catch (error) {
      console.error("Error fetching promotions:", error);
    }
  };

  // Calculate totals with promotions
  const calculateTotal = (items) => {
    // Calcul du sous-total avec promotions
    const sum = items.reduce((acc, item) => {
      const originalPrice =
        typeof item.prix === "string" ? parseFloat(item.prix) : item.prix || 0;
      const discountedPrice = getDiscountedPrice(item.id_var, originalPrice);
      const quantity =
        typeof item.quantite === "string"
          ? parseInt(item.quantite)
          : item.quantite || 0;
      return acc + discountedPrice * quantity;
    }, 0);

    // Calcul des frais de livraison
    const shippingPrice = villeSelectionnee
      ? parseFloat(
          villes.find((v) => v.nom_ville === villeSelectionnee)?.prix_livraison
        ) || 0
      : 0;

    // Calcul du total final
    const calculatedSubtotal = parseFloat(sum) || 0;
    const calculatedShipping = parseFloat(shippingPrice) || 0;
    const calculatedDiscount = promoApplied ? parseFloat(discount) || 0 : 0;

    setSubtotal(calculatedSubtotal);
    setShipping(calculatedShipping);
    setTotal(calculatedSubtotal + calculatedShipping - calculatedDiscount);
  };

  // Handle promo code application
  const handleApplyPromo = async () => {
    if (!promoCode) {
      toast.error("Veuillez entrer un code promo");
      return;
    }

    setUpdating(true);
    try {
      const response = await axios.post(
        "http://localhost/api/apply_promo.php",
        {
          promoCode,
          userId: userData.id,
          subtotal,
          total: subtotal + shipping,
        }
      );

      if (response.data.success) {
        const newDiscount = parseFloat(response.data.discount) || 0;
        setDiscount(newDiscount);
        setPromoApplied(true);
        calculateTotal(cartItems);
        toast.success("Code promo appliqué avec succès");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error applying promo:", error);
      toast.error("Erreur lors de l'application du code promo");
    } finally {
      setUpdating(false);
    }
  };

  // Handle remove item from cart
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
        const updatedItems = cartItems.filter((item) => item.id_var !== id);
        setCartItems(updatedItems);
        calculateTotal(updatedItems);
        toast.success("Article supprimé du panier");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error removing item:", error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setUpdating(false);
    }
  };

  // Handle quantity change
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
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setUpdating(false);
    }
  };

  // Handle place order
  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast.error("Votre panier est vide");
      return;
    }

    if (!villeSelectionnee) {
      toast.error("Veuillez sélectionner une ville de livraison");
      return;
    }

    // Vérification des stocks
    const stockErrors = [];
    const updatedCartItems = [];

    try {
      // Vérifier chaque article
      for (const item of cartItems) {
        const response = await axios
          .get(
            `http://localhost/api/check_stock.php?variationId=${item.id_var}`
          )
          .catch((error) => {
            console.error("Erreur de vérification du stock:", error);
            return { data: { success: false } };
          });

        if (!response.data.success) {
          stockErrors.push({
            product: item.designation_art,
            color: item.couleur,
            size: item.taille,
            message: "Erreur de vérification du stock",
          });
          continue;
        }

        const availableStock = response.data.stock;
        if (availableStock <= 0) {
          stockErrors.push({
            product: item.designation_art,
            color: item.couleur,
            size: item.taille,
            requested: item.quantite,
            available: 0,
            message: "Produit en rupture de stock",
          });
          continue;
        }

        if (item.quantite > availableStock) {
          stockErrors.push({
            product: item.designation_art,
            color: item.couleur,
            size: item.taille,
            requested: item.quantite,
            available: availableStock,
          });

          if (availableStock > 0) {
            updatedCartItems.push({
              ...item,
              quantite: availableStock,
            });
          }
        }
        console.log("Données envoyées :", {
          userId: userData.id,
          items: cartItems,
          subtotal,
          shipping,
          discount,
          total,
          villeLivraison: villeSelectionnee,
          delaiLivraison,
          promoCode,
          email: userInfo?.email,
          tel: userInfo?.tel,
          adresse: userInfo?.adresse,
        });
      }

      if (stockErrors.length > 0) {
        stockErrors.forEach((error) => {
          if (error.message) {
            toast.error(
              `${error.product} (${error.color}/${error.size}): ${error.message}`
            );
          } else {
            toast.error(
              `${error.product} (${error.color}/${error.size}): 
              Vous avez demandé ${error.requested}, 
              seulement ${error.available} disponible(s)`
            );
          }
        });

        if (updatedCartItems.length > 0) {
          setCartItems(updatedCartItems);
          calculateTotal(updatedCartItems);
        }

        return;
      }

      // Si tout est OK, passer la commande
      setUpdating(true);
      const response = await axios.post(
        "http://localhost/api/place_order.php",
        {
          userId: userData.id,
          items: cartItems.map((item) => ({
            ...item,
            prix_unitaire: getDiscountedPrice(
              item.id_var,
              typeof item.prix === "string" ? parseFloat(item.prix) : item.prix
            ),
            promotion: promotions[item.id_var] || null,
          })),
          subtotal,
          shipping,
          discount,
          total,
          villeLivraison: villeSelectionnee,
          delaiLivraison,
          promoCode: promoCode || null,

          email: userInfo?.email,
          tel: userInfo?.tel,
          adresse: userInfo?.adresse,
        }
      );

      if (response.data.success) {
        toast.success("Commande passée avec succès!");
        setCartItems([]);
        navigate(`/panier`);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error("Erreur lors de la commande");
    } finally {
      setUpdating(false);
    }
  };

  // Handle user info update
  const handleUpdateInfo = async (updatedInfo) => {
    setUpdating(true);
    try {
      const response = await axios.put(
        "http://localhost/api/update_user_info.php",
        {
          userId: userData.id,
          ...updatedInfo,
        }
      );

      if (response.data.success) {
        setUserInfo(response.data.updatedInfo);
        setEditingInfo(false);
        toast.success("Informations mises à jour avec succès");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error updating user info:", error);
      toast.error("Erreur lors de la mise à jour des informations");
    } finally {
      setUpdating(false);
    }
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
            Chargement de votre commande...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{ fontWeight: "bold", color: "primary.main", mb: 4 }}
        >
          Finaliser votre commande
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
            {/* Left side - User info and cart items */}
            <Grid item xs={12} md={8}>
              {/* User Information Section */}
              <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                    Informations de livraison
                  </Typography>
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() => setEditingInfo(!editingInfo)}
                    color="primary"
                  >
                    Modifier
                  </Button>
                </Box>

                <Divider sx={{ my: 2 }} />

                {editingInfo ? (
                  <UserInfoForm
                    userInfo={userInfo}
                    onSave={handleUpdateInfo}
                    onCancel={() => setEditingInfo(false)}
                  />
                ) : (
                  <UserInfoDisplay userInfo={userInfo} />
                )}
              </Paper>

              {/* Cart Items Section */}
              <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
                  Articles dans votre panier ({cartItems.length})
                </Typography>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: "primary.main" }}>
                        <TableCell sx={{ color: "black", fontWeight: "bold" }}>
                          Produit
                        </TableCell>
                        <TableCell
                          sx={{ color: "black", fontWeight: "bold" }}
                          align="center"
                        >
                          Prix
                        </TableCell>
                        <TableCell
                          sx={{ color: "black", fontWeight: "bold" }}
                          align="center"
                        >
                          Quantité
                        </TableCell>
                        <TableCell
                          sx={{ color: "black", fontWeight: "bold" }}
                          align="center"
                        >
                          Total
                        </TableCell>
                        <TableCell
                          sx={{ color: "black", fontWeight: "bold" }}
                          align="center"
                        >
                          Action
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cartItems.map((item) => {
                        const originalPrice =
                          typeof item.prix === "string"
                            ? parseFloat(item.prix)
                            : item.prix;
                        const discountedPrice = getDiscountedPrice(
                          item.id_var,
                          originalPrice
                        );
                        const hasDiscount = promotions[item.id_var];
                        const discountBadge = hasDiscount
                          ? hasDiscount.discountType === "percentage"
                            ? `-${hasDiscount.discountValue}%`
                            : `-${formatPrice(hasDiscount.discountValue)} DH`
                          : null;

                        return (
                          <TableRow key={item.id_var} hover>
                            <TableCell>
                              <Box display="flex" alignItems="center">
                                <Avatar
                                  src={`http://localhost/api/uploads/${item.image_principale}`}
                                  alt={item.designation_art}
                                  sx={{ width: 60, height: 60, mr: 2 }}
                                />
                                <Box>
                                  <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: "500" }}
                                  >
                                    {item.designation_art}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {item.couleur} / {item.taille}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Stock: {item.quantite_en_stock}
                                  </Typography>
                                  {discountBadge && (
                                    <Chip
                                      label={discountBadge}
                                      size="small"
                                      color="error"
                                      sx={{ mt: 0.5, fontSize: "0.75rem" }}
                                    />
                                  )}
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell
                              align="center"
                              sx={{ fontWeight: "500" }}
                            >
                              {hasDiscount ? (
                                <Box>
                                  <Typography
                                    sx={{
                                      textDecoration: "line-through",
                                      color: "text.secondary",
                                      fontSize: "0.875rem",
                                    }}
                                  >
                                    {formatPrice(originalPrice)} DH
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: "error.main",
                                      fontWeight: "bold",
                                    }}
                                  >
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
                            <TableCell
                              align="center"
                              sx={{ fontWeight: "500" }}
                            >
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
              </Paper>
            </Grid>

            {/* Right side - Order summary */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={3}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  position: "sticky",
                  top: 20,
                  maxWidth: 350,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
                  Récapitulatif de la commande
                </Typography>

                <Divider sx={{ my: 2 }} />

                {/* Promo Code Section */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Code promo
                  </Typography>
                  <Box display="flex">
                    <TextField
                      fullWidth
                      size="small"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Entrez le code promo"
                      sx={{ mr: 1 }}
                    />
                    <Button
                      variant="outlined"
                      onClick={handleApplyPromo}
                      disabled={updating}
                    >
                      Appliquer
                    </Button>
                  </Box>
                </Box>

                {/* Ville de livraison */}
                <Box sx={{ mb: 3 }}>
                  <TextField
                    select
                    fullWidth
                    label="Ville de livraison"
                    value={villeSelectionnee}
                    onChange={(e) => {
                      setVilleSelectionnee(e.target.value);
                      const ville = villes.find(
                        (v) => v.nom_ville === e.target.value
                      );
                      setDelaiLivraison(ville?.delai_livraison || "");
                      calculateTotal(cartItems);
                    }}
                    sx={{ mb: 2 }}
                  >
                    {villes.map((ville) => (
                      <MenuItem key={ville.id_ville} value={ville.nom_ville}>
                        {ville.nom_ville} - {formatPrice(ville.prix_livraison)}{" "}
                        - {ville.delai_livraison}
                      </MenuItem>
                    ))}
                  </TextField>
                  {delaiLivraison && (
                    <Typography variant="body2" color="text.secondary">
                      Délai estimé: {delaiLivraison}
                    </Typography>
                  )}
                </Box>

                {/* Order Summary */}
                <Box>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography>Sous-total:</Typography>
                    <Typography>{formatPrice(subtotal)} DH</Typography>
                  </Box>

                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography>Livraison:</Typography>
                    <Typography>{formatPrice(shipping)} DH</Typography>
                  </Box>

                  {discount > 0 && (
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography>Remise:</Typography>
                      <Typography color="error">
                        -{formatPrice(discount)} DH
                      </Typography>
                    </Box>
                  )}

                  <Divider sx={{ my: 2 }} />

                  <Box display="flex" justifyContent="space-between" mb={3}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                      Total:
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color="primary">
                      {formatPrice(total)} DH
                    </Typography>
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="large"
                    onClick={handlePlaceOrder}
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
                      "Valider la commande"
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
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>
    </ThemeProvider>
  );
};

// User Info Display Component
const UserInfoDisplay = ({ userInfo }) => (
  <Box>
    <Typography variant="subtitle1" sx={{ mb: 1 }}>
      <strong>Nom:</strong> {userInfo?.nom} {userInfo?.prénom}
    </Typography>

    <Typography variant="subtitle1" sx={{ mb: 1 }}>
      <strong>Téléphone:</strong> {userInfo?.tel || "Non spécifié"}
    </Typography>
    <Typography variant="subtitle1">
      <strong>Adresse:</strong> {userInfo?.adresse || "Non spécifiée"}
    </Typography>
  </Box>
);

// User Info Form Component
const UserInfoForm = ({ userInfo, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    nom: userInfo?.nom || "",
    prénom: userInfo?.prénom || "",
    email: userInfo?.email || "",
    tel: userInfo?.tel || "",
    adresse: userInfo?.adresse || "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Nom"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            required
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Prénom"
            name="prénom"
            value={formData.prénom}
            onChange={handleChange}
            required
          />
        </Grid>
   
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Téléphone"
            name="tel"
            value={formData.tel}
            onChange={handleChange}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Adresse"
            name="adresse"
            value={formData.adresse}
            onChange={handleChange}
            multiline
            rows={3}
          />
        </Grid>
        <Grid item xs={12}>
          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button variant="outlined" onClick={onCancel}>
              Annuler
            </Button>
            <Button variant="contained" color="primary" type="submit">
              Enregistrer
            </Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
};

export default Checkout;
