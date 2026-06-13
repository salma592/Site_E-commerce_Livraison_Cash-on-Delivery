import React, { useState, useEffect } from "react";
import {
  Container,
  Button,
  Menu,
  MenuItem,
  Typography,
  Box,
  CircularProgress,
} from "@mui/material";
import WindowIcon from "@mui/icons-material/Window";
import KeyboardArrowRightOutlinedIcon from "@mui/icons-material/KeyboardArrowRightOutlined";
import { useTheme } from "@mui/material/styles";
import PhoneIcon from "@mui/icons-material/Phone";
import { Link } from "react-router-dom";
import axios from "axios";

const Header2 = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const open = Boolean(anchorEl);
  const theme = useTheme();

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

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Container maxWidth="lg" sx={{ 
      position: "fixed",
      top: "55px", // Hauteur approximative du Header1
      left: 0,
      right: 0,
      bgcolor: "background.paper",
      zIndex: 39,
      borderBottom: "1px solid #ddd"
    }}>
      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        alignItems="center"
        gap={2}
        py={1}
      >
        {/* Bouton Catégories */}
        <Button
          onClick={handleClick}
          sx={{
            textTransform: "none",
            display: "flex",
            alignItems: "center",
            color: theme.palette.text.primary,
            marginRight: { xs: 0, sm: 4 }, // Augmentation de la marge à droite
          }}
        >
          <WindowIcon sx={{ color: theme.palette.text.primary }} />
          <Typography sx={{ mx: 1 }}>Catégories</Typography>
          <KeyboardArrowRightOutlinedIcon
            sx={{ color: theme.palette.text.primary }}
          />
        </Button>

        <Box 
          display="flex" 
          flexWrap="wrap" 
          gap={{ xs: 1, sm: 3 }} // Augmentation de l'espacement
          justifyContent="center"
          sx={{ 
            width: { xs: '100%', sm: 'auto' },
            marginLeft: { sm: 2 } // Ajout de marge à gauche
          }}
        >
          <Button
            component={Link}
            to="/main22"
            sx={{
              textTransform: "none",
              color: "inherit",
              border: "none",
              outline: "none",
              background: "none",
              display: "inline-flex",
              alignItems: "center",
              padding: { xs: '10px 10px', sm: '10px 12px' },
              marginRight: { xs: 0, sm: 6} // Espacement supplémentaire
            }}
          >
            Nouveautés
          </Button>
          <Button
            component={Link}
            to="/faq"
            sx={{
              textTransform: "none",
              color: "inherit",
              border: "none",
              outline: "none",
              background: "none",
              display: "inline-flex",
              alignItems: "center",
              padding: { xs: '10px 10px', sm: '10px 12px' },
              marginRight: { xs: 0, sm: 6 } // Espacement supplémentaire
            }}
          >
            FAQ
          </Button>
          <Button
            component={Link}
            to="/about"
            sx={{
              textTransform: "none",
              color: "inherit",
              border: "none",
              outline: "none",
              background: "none",
              display: "inline-flex",
              alignItems: "center",
              padding: { xs: '10px 10px', sm: '10px 12px' },
              marginRight: { xs: 0, sm: 6 } // Espacement supplémentaire
            }}
          >
            QSN
          </Button>
          <Button
            component={Link}
            to="/legal"
            sx={{
              textTransform: "none",
              color: "inherit",
              border: "none",
              outline: "none",
              background: "none",
              display: "inline-flex",
              alignItems: "center",
              padding: { xs: '10px 10px', sm: '10px 12px' },
              marginRight: { xs: 0, sm: 6 } // Espacement supplémentaire
            }}
          >
            Mentions légales
          </Button>
          <Button
            component={Link}
            to="/contact"
            sx={{
              textTransform: "none",
              color: "inherit",
              border: "none",
              outline: "none",
              background: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              padding: { xs: '6px 8px', sm: '8px 12px' },
            }}
          >
            <PhoneIcon fontSize="small" />
            Contactez-nous
          </Button>
        </Box>
      </Box>

      {/* Menu déroulant des catégories */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{ "aria-labelledby": "basic-button" }}
      >
        {loading && (
          <MenuItem>
            <CircularProgress size={20} sx={{ mr: 1 }} /> Chargement...
          </MenuItem>
        )}

        {error && (
          <MenuItem sx={{ color: "error.main" }}>
            Erreur de chargement des catégories
          </MenuItem>
        )}

        {!loading && !error && categories.length === 0 && (
          <MenuItem>Aucune catégorie disponible</MenuItem>
        )}

        {!loading &&
          categories.map((category) => (
            <MenuItem
              key={category.id_cat}
              component={Link}
              to={`/category/${category.id_cat}?name=${encodeURIComponent(category.description_cat)}`}
              onClick={handleClose}
            >
              {category.description_cat}
            </MenuItem>
          ))}
      </Menu>
    </Container>
  );
};

export default Header2;