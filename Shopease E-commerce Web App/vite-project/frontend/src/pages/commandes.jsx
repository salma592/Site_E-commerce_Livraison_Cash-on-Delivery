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
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Divider,
  Grid,
  Collapse,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from "@mui/icons-material";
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

const OrderTracking = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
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

  // Format date helper
  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  // Fetch user orders
  useEffect(() => {
    if (!userData) {
      toast.info("Veuillez vous connecter pour voir vos commandes");
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await axios.get(
          `http://localhost/api/get_user_orders.php?userId=${userData.id}`
        );

        if (response.data.success) {
          setOrders(response.data.orders);
        } else {
          toast.error(response.data.message);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Erreur lors du chargement des commandes");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userData, navigate]);

  // Handle order details expansion
  const handleExpandOrder = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  // Handle cancel order dialog open
  const handleOpenCancelDialog = (order) => {
    setOrderToCancel(order);
    setOpenCancelDialog(true);
  };

  // Handle cancel order dialog close
  const handleCloseCancelDialog = () => {
    setOpenCancelDialog(false);
    setOrderToCancel(null);
  };

  // Handle order cancellation
  const handleCancelOrder = async () => {
    if (!orderToCancel) return;

    setCancelling(true);
    try {
      const response = await axios.put(
        "http://localhost/api/cancel_order.php",
        {
          orderId: orderToCancel.id_commande,
          userId: userData.id,
        }
      );

      if (response.data.success) {
        // Update the order status in local state
        const updatedOrders = orders.map((order) =>
          order.id_commande === orderToCancel.id_commande
            ? { ...order, statut: "annulée" }
            : order
        );
        setOrders(updatedOrders);
        toast.success("Commande annulée avec succès");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Erreur lors de l'annulation de la commande");
    } finally {
      setCancelling(false);
      handleCloseCancelDialog();
    }
  };

  // Get status chip color
  const getStatusColor = (status) => {
    switch (status) {
      case "en attente":
        return "default";
      case "validée":
        return "primary";
      case "expédiée":
        return "secondary";
      case "annulée":
        return "error";
      default:
        return "default";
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
            Chargement de vos commandes...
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
          Suivi de commandes
        </Typography>

        {orders.length === 0 ? (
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
              Vous n'avez aucune commande
            </Typography>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              to="/"
              sx={{ mt: 2, px: 4, py: 1.5, fontSize: "1.1rem" }}
            >
              Commencer vos achats
            </Button>
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={3}
            sx={{ borderRadius: 2 }}
          >
            <Table>
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Commande
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Date
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Total
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Statut
                  </TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <React.Fragment key={order.id_commande}>
                    <TableRow hover>
                      <TableCell>#{order.id_commande}</TableCell>
                      <TableCell>{formatDate(order.date_commande)}</TableCell>
                      <TableCell>
                        {formatPrice(order.montant_total)} DH
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.statut}
                          color={getStatusColor(order.statut)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Button
                            variant="outlined"
                            color="primary"
                            size="small"
                            onClick={() => handleExpandOrder(order.id_commande)}
                            endIcon={
                              expandedOrder === order.id_commande ? (
                                <ExpandLessIcon />
                              ) : (
                                <ExpandMoreIcon />
                              )
                            }
                          >
                            Détails
                          </Button>
                          {order.statut === "en attente" && (
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              onClick={() => handleOpenCancelDialog(order)}
                            >
                              Annuler
                            </Button>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={5} sx={{ py: 0 }}>
                        <Collapse
                          in={expandedOrder === order.id_commande}
                          timeout="auto"
                          unmountOnExit
                        >
                          <Box sx={{ margin: 2 }}>
                            <Typography variant="h6" gutterBottom>
                              Détails de la commande #{order.id_commande}
                            </Typography>
                            <Divider sx={{ my: 2 }} />

                            <Grid container spacing={50}>
                              <Grid item xs={12} md={6}>
                                <Typography
                                  variant="subtitle1"
                                  gutterBottom
                                  sx={{ fontWeight: "bold" }}
                                >
                                  Informations de livraison
                                </Typography>
                                <Typography>
                                  <strong>Nom:</strong> {order.nom}{" "}
                                  {order.prenom}
                                </Typography>
                                <Typography>
                                  <strong>Adresse:</strong>{" "}
                                  {order.adresse_livraison}
                                </Typography>
                                <Typography>
                                  <strong>Ville:</strong>{" "}
                                  {order.ville_livraison}
                                </Typography>
                                <Typography>
                                  <strong>Téléphone:</strong> {order.tel}
                                </Typography>
                                <Typography>
                                  <strong>Email:</strong> {order.email}
                                </Typography>
                                <Typography>
                                  <strong>Délai de livraison:</strong>{" "}
                                  {order.delai_livraison}
                                </Typography>
                                {order.code_promo && (
                                  <Typography>
                                    <strong>Code promo:</strong>{" "}
                                    {order.code_promo}
                                  </Typography>
                                )}
                              </Grid>

                              <Grid item xs={12} md={6}>
                                <Typography
                                  variant="subtitle1"
                                  gutterBottom
                                  sx={{ fontWeight: "bold" }}
                                >
                                  Récapitulatif
                                </Typography>
                                <Box
                                  display="flex"
                                  justifyContent="space-between"
                                >
                                  <Typography>Sous-total:</Typography>
                                  <Typography>
                                    {formatPrice(
                                      order.items.reduce((sum, item)=> sum + (item.prix_unitaire * item.quantite), 0)
                                    )}{" "}
                                    DH
                                  </Typography>
                                </Box>
                                {order.remise > 0 && (
                                  <Box
                                    display="flex"
                                    justifyContent="space-between"
                                  >
                                    <Typography>Remise:</Typography>
                                    <Typography color="error">
                                      -{formatPrice(order.remise)} DH
                                    </Typography>
                                  </Box>
                                )}
                                <Box
                                  display="flex"
                                  justifyContent="space-between"
                                >
                                  <Typography>Frais de livraison:</Typography>
                                  <Typography>
                                    {formatPrice(order.frais_livraison)} DH
                                  </Typography>
                                </Box>
                                <Divider sx={{ my: 1 }} />
                                <Box
                                  display="flex"
                                  justifyContent="space-between"
                                >
                                  <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: "bold" }}
                                  >
                                    Total:
                                  </Typography>
                                  <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: "bold" }}
                                  >
                                    {formatPrice(order.montant_total)} DH
                                  </Typography>
                                </Box>
                              </Grid>
                            </Grid>

                            <Typography
                              variant="subtitle1"
                              gutterBottom
                              sx={{ mt: 3, fontWeight: "bold" }}
                            >
                              Articles commandés
                            </Typography>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>Produit</TableCell>
                                  <TableCell align="right">
                                    Prix unitaire
                                  </TableCell>
                                  <TableCell align="right">Quantité</TableCell>
                                  <TableCell align="right">Total</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {order.items.map((item, index) => (
                                  <TableRow key={index}>
                                    <TableCell>
                                      <Box display="flex" alignItems="center">
                                        <img
                                          src={`http://localhost/api/uploads/${item.image_principale}`}

                                          style={{
                                            width: 50,
                                            height: 50,
                                            marginRight: 10,
                                            objectFit: "cover",
                                          }}
                                        />
                                        <Box>
                                          <Typography>
                                            {item.designation_art}
                                          </Typography>
                                          <Typography
                                            variant="body2"
                                            color="text.secondary"
                                          >
                                            {item.couleur} / {item.taille}
                                          </Typography>
                                          {item.promotion_appliquee && (
                                            <Typography
                                              variant="body2"
                                              color="success.main"
                                            >
                                              Promotion appliquée
                                            </Typography>
                                          )}
                                        </Box>
                                      </Box>
                                    </TableCell>
                                    <TableCell align="right">
                                      {formatPrice(item.prix_unitaire)} DH
                                    </TableCell>
                                    <TableCell align="right">
                                      {item.quantite}
                                    </TableCell>
                                    <TableCell align="right">
                                      {formatPrice(
                                        item.prix_unitaire * item.quantite
                                      )}{" "}
                                      DH
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Cancel Order Dialog */}
        <Dialog open={openCancelDialog} onClose={handleCloseCancelDialog}>
          <DialogTitle>Confirmer l'annulation</DialogTitle>
          <DialogContent>
            <Typography>
              Êtes-vous sûr de vouloir annuler la commande #
              {orderToCancel?.id_commande} ?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Cette action est irréversible. Vous ne pourrez pas annuler une
              commande déjà expédiée.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseCancelDialog} disabled={cancelling}>
              Annuler
            </Button>
            <Button
              onClick={handleCancelOrder}
              color="error"
              variant="contained"
              disabled={cancelling}
            >
              {cancelling ? (
                <CircularProgress size={24} />
              ) : (
                "Confirmer l'annulation"
              )}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </ThemeProvider>
  );
};

export default OrderTracking;