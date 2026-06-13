import React from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import RoomIcon from '@mui/icons-material/Room';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import logo from '../../assets/logo3.png';
import './Footer.css';

const Footer = () => {
  return (
    <Box component="footer" className="footer">
      <Box className="footer-container">
        {/* Logo et Slogan */}
        <Box className="footer-logo-section">
          <img src={logo} alt="ShopEase Logo" className="footer-logo" />
          <Typography variant="h3" className="footer-title">
            ShopEase
          </Typography>
          <Typography variant="body2" className="footer-slogan">
            Cliquez. Commandez. C'est fait !
          </Typography>
        </Box>

        {/* Liens rapides */}
        <Box className="footer-section">
          <Typography variant="h4" component="h3">
            Informations
          </Typography>
          <ul className="footer-links">
            <li><a href="/how-it-works">Fonctionnement</a></li>
            <li><a href="/about">Qui sommes-nous?</a></li>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/legal">Mentions légales</a></li>
          </ul>
        </Box>

        {/* Mon Compte */}
        <Box className="footer-section">
          <Typography variant="h4" component="h3">
            Mon Compte
          </Typography>
          <ul className="footer-links">
            <li><a href="/login">Se Connecter</a></li>
            <li><a href="/panier">Mon panier</a></li>
            <li><a href="/favorites">Mes favoris</a></li>
            <li><a href="/orders">Mes commandes</a></li>
          </ul>
        </Box>

        {/* Contact */}
        <Box className="footer-section">
          <Typography variant="h4" component="h3">
            Contact
          </Typography>
          <Box className="contact-info">
            <RoomIcon fontSize="small" />
            <span>Fès, Maroc</span>
          </Box>
          <Box className="contact-info">
            <PhoneIcon fontSize="small" />
            <span>+212 123 4567</span>
          </Box>
          <Box className="contact-info">
            <EmailIcon fontSize="small" />
            <span>contact@shopease.ma</span>
          </Box>
          
          <Box className="social-icons">
            <IconButton className="social-icon" aria-label="Instagram">
              <InstagramIcon fontSize="small" />
            </IconButton>
            <IconButton className="social-icon" aria-label="Facebook">
              <FacebookIcon fontSize="small" />
            </IconButton>
            <IconButton className="social-icon" aria-label="LinkedIn">
              <LinkedInIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Copyright */}
      <Typography variant="body2" className="copyright">
        © 2025 ShopEase - Conçu par Bellamine Salma & Benarbi Meryem. Tous droits réservés.
      </Typography>
    </Box>
  );
};

export default Footer;