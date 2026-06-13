import React, { useState, useContext, useEffect } from "react";
import { Box, Container, Stack, IconButton, InputBase, Button, Paper, Avatar, Menu, MenuItem, Typography, Badge, useMediaQuery } from "@mui/material";
import { LightModeOutlined, DarkModeOutlined } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { FaSearch, FaUser } from "react-icons/fa";
import { GrFavorite } from "react-icons/gr";
import { TiShoppingCart } from "react-icons/ti";
import { ColorModeContext } from "../../theme";
import Logo from "../../assets/logo3.png";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { FiPackage } from "react-icons/fi";
import "./Header1.css";

export default function Header1({ favoritesCount }) {
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const isLoggedIn = !!userData;
  const [cartCount, setCartCount] = useState(0);
  const [localFavoritesCount, setLocalFavoritesCount] = useState(favoritesCount);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (isLoggedIn) {
      fetchCartCount();
      fetchFavoritesCount();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    setLocalFavoritesCount(favoritesCount);
  }, [favoritesCount]);

  const fetchCartCount = async () => {
    if (!userData) return;
    try {
      const response = await axios.get(`http://localhost/api/get_cart.php?userId=${userData.id}`);
      if (response.data.success) {
        const count = response.data.cartItems.reduce((total, item) => total + item.quantite, 0);
        setCartCount(count);
      }
    } catch (error) {
      console.error("Error fetching cart count:", error);
    }
  };

  const fetchFavoritesCount = async () => {
    if (!userData) return;
    try {
      const response = await axios.get(`http://localhost/api/get_favorites.php?userId=${userData.id}`);
      if (response.data.success) {
        setLocalFavoritesCount(response.data.count);
      }
    } catch (error) {
      console.error("Error fetching favorites count:", error);
    }
  };

  const handleOrdersClick = () => {
    if (!isLoggedIn) {
      toast.info("Veuillez vous connecter pour voir vos commandes");
      navigate("/login");
    } else {
      navigate("/orders");
    }
  };

  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await axios.get(`http://localhost/api/search.php?query=${encodeURIComponent(query)}`);
      if (response.data.success && Array.isArray(response.data.data)) {
        setSuggestions(response.data.data);
      } else {
        setSuggestions([]);
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      setSuggestions([]);
      navigate(`/search-results?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSearchSubmit(event);
    }
  };

  const handleToggle = () => {
    const newMode = theme.palette.mode === "dark" ? "light" : "dark";
    localStorage.setItem("mode", newMode);
    colorMode.toggleColorMode();
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("userData");
    handleMenuClose();
    navigate("/login");
  };

  const handleFavoriteClick = () => {
    if (!isLoggedIn) {
      toast.info("Veuillez vous connecter pour voir vos favoris");
      navigate("/login", { state: { from: "/favorites" } });
    } else {
      navigate("/favorites");
    }
  };

  const handleCartClick = () => {
    if (!isLoggedIn) {
      toast.info("Veuillez vous connecter pour voir votre panier");
      navigate("/login", { state: { from: "/panier" } });
    } else {
      navigate("/panier");
    }
  };

  return (
    <Box sx={{ 
      boxShadow: 2, 
      bgcolor: "background.paper", 
      zIndex: 40, 
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      width: "100%"
    }}>
      <Box sx={{ bgcolor: " #848d62 ", py: isMobile ? 1 : 0.5, px: isMobile ? 1 : 0 }}>
        <Container maxWidth="xl">
          <Stack direction={isMobile ? "column" : "row"} spacing={isMobile ? 1 : 2} alignItems="center" justifyContent="space-between" sx={{ flexWrap: "wrap", rowGap: isMobile ? 2 : 0 }}>
            {/* Logo et nom */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, order: isMobile ? 0 : 0, flex: isMobile ? "0 0 100%" : "0 0 auto", justifyContent: isMobile ? "center" : "flex-start" }}>
              <Link to="/" style={{ textDecoration: "none", color: "inherit", display: "flex", alignItems: "center", gap: 8 }}>
                <img src={Logo} alt="logo" style={{ width: isMobile ? 32 : 40, height: isMobile ? 32 : 40, objectFit: "contain", cursor: "pointer" }} />
                <span style={{ fontWeight: "bold", fontSize: isMobile ? 18 : 24, color: "#000000" }}>Shopease</span>
              </Link>
            </Box>

            {/* Barre de recherche améliorée */}
            <Box sx={{ flex: isMobile ? "1 1 100%" : 1, maxWidth: isMobile ? "100%" : 400, mx: "auto", width: "100%", order: isMobile ? 2 : 0, px: isMobile ? 1 : 0, position: "relative" }}>
              <Paper component="form" onSubmit={handleSearchSubmit} sx={{ p: "2px 8px", display: "flex", alignItems: "center", borderRadius: "999px", border: "1px solid #ccc", bgcolor: "background.paper", position: "relative" }}>
                <FaSearch style={{ marginRight: 8, color: "#888", fontSize: isMobile ? 14 : 16 }} />
                <InputBase
                  placeholder="Rechercher un produit..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    fetchSuggestions(e.target.value);
                  }}
                  onKeyDown={handleKeyDown}
                  sx={{ ml: 1, flex: 1, fontSize: isMobile ? 14 : 16 }}
                  inputProps={{ "aria-label": "search" }}
                />
              </Paper>

              {/* Suggestions de recherche */}
              {suggestions.length > 0 && (
                <Paper sx={{ position: "absolute", top: "100%", left: 0, right: 0, mt: 1, maxHeight: 300, overflowY: "auto", zIndex: 1000, boxShadow: 3 }}>
                  {suggestions.map((product) => {
                    const variation = product.variations?.[0];
                    return (
                      <Box
                        key={product.id_art}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          p: 1,
                          gap: 2,
                          cursor: "pointer",
                          borderBottom: "1px solid #eee",
                          "&:hover": { bgcolor: "action.hover" },
                        }}
                        onClick={() => {
                          navigate(`/articlee/${product.id_art}`);
                          setSearchQuery(product.designation_art);
                          setSuggestions([]);
                        }}
                      >
                        {variation?.image_principale && (
                          <img
                            src={`http://localhost/api/uploads/${variation.image_principale}`}
                            alt={product.designation_art}
                            style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }}
                          />
                        )}
                        <Box>
                          <Typography fontWeight="bold">{product.designation_art}</Typography>
                          {variation?.prix && <Typography variant="body2" color="text.secondary">{variation.prix} DH</Typography>}
                        </Box>
                      </Box>
                    );
                  })}
                </Paper>
              )}
            </Box>

            {/* Actions utilisateur */}
            <Stack direction="row" spacing={isMobile ? 2 : 3} alignItems="center" sx={{ order: isMobile ? 1 : 0, ml: isMobile ? 0 : "auto", justifyContent: isMobile ? "space-between" : "flex-end", width: isMobile ? "100%" : "auto" }}>
              {/* Bouton login/profil */}
              {isLoggedIn ? (
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <IconButton onClick={handleMenuOpen} size={isMobile ? "small" : "medium"}>
                    <Avatar sx={{ width: isMobile ? 28 : 32, height: isMobile ? 28 : 32, bgcolor: "#a898ce", color: "black" }}>
                      {userData.username.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    disableAutoFocusItem={true}
                    MenuListProps={{
                      onClick: (e) => e.stopPropagation(),
                      onMouseDown: (e) => e.preventDefault(),
                    }}
                    sx={{ zIndex: 9999 }}
                  >
                    <MenuItem onClick={() => {
                      handleMenuClose();
                      navigate("/mon-profil");
                    }}>
                      <Typography variant={isMobile ? "body2" : "body1"}>Mon Profil</Typography>
                    </MenuItem>
                    <MenuItem onClick={() => {
                      handleMenuClose();
                      navigate("/orders");
                    }}>
                      <Typography variant={isMobile ? "body2" : "body1"}>Mes commandes</Typography>
                    </MenuItem>
                    {userData.role === "Admin" && (
                      <MenuItem onClick={() => {
                        handleMenuClose();
                       window.open("http://localhost:5174/", "_blank");
                      }}>
                        <Typography variant={isMobile ? "body2" : "body1"}>Administration</Typography>
                      </MenuItem>
                    )}
                    <MenuItem onClick={() => {
                      handleLogout();
                      handleMenuClose();
                    }}>
                      <Typography color="error" variant={isMobile ? "body2" : "body1"}>Déconnexion</Typography>
                    </MenuItem>
                  </Menu>
                </Box>
              ) : (
                <Link to="/login" style={{ textDecoration: "none" }}>
                  <Button
                    variant="contained"
                    size={isMobile ? "small" : "medium"}
                    sx={{
                      background: "linear-gradient(to right, #faf2e9 0%, #848d62 100%)",
                      borderRadius: "999px",
                      px: isMobile ? 2 : 3,
                      py: isMobile ? 0.5 : 1,
                      color: "#000000",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      textTransform: "none",
                      fontSize: isMobile ? 12 : 14,
                    }}
                  >
                    {!isMobile && "Login"}
                    <FaUser size={isMobile ? 12 : 14} />
                  </Button>
                </Link>
              )}

              <Stack direction="row" spacing={isMobile ? 2 : 3} alignItems="center" sx={{ order: isMobile ? 1 : 0, ml: isMobile ? 0 : "auto", justifyContent: isMobile ? "space-between" : "flex-end", width: isMobile ? "100%" : "auto" }}>
                <IconButton onClick={handleOrdersClick} size={isMobile ? "small" : "medium"} sx={{ color: "#000000" }}>
                  <Badge badgeContent={0} color="error" overlap="circular" max={99}>
                    <FiPackage size={isMobile ? 16 : 20} />
                  </Badge>
                </IconButton>
              </Stack>

              {/* Favoris */}
              <IconButton onClick={handleFavoriteClick} size={isMobile ? "small" : "medium"} sx={{ color: "#000000" }}>
                <Badge badgeContent={localFavoritesCount} color="error" overlap="circular" max={99}>
                  <GrFavorite size={isMobile ? 16 : 20} />
                </Badge>
              </IconButton>

              {/* Panier */}
              <IconButton onClick={handleCartClick} size={isMobile ? "small" : "medium"} sx={{ color: "#000000" }}>
                <Badge badgeContent={cartCount} color="error" overlap="circular" max={99}>
                  <TiShoppingCart size={isMobile ? 18 : 22} />
                </Badge>
              </IconButton>

              {/* Toggle dark/light mode */}
              <IconButton onClick={handleToggle} size={isMobile ? "small" : "medium"} sx={{ color: "#000000" }}>
                {theme.palette.mode === "light" ? (
                  <LightModeOutlined sx={{ fontSize: isMobile ? 18 : 20 }} />
                ) : (
                  <DarkModeOutlined sx={{ fontSize: isMobile ? 18 : 20 }} />
                )}
              </IconButton>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}