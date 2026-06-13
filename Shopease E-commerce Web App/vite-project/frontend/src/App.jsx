import React, { useState, useEffect } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "./theme";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import axios from "axios";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ErrorBoundary from './ErrorBoundary';
import ResetPasswordScreen from "./components/login/reset-password.jsx";
import Header1 from "./components/header/Header1";
import Header2 from "./components/header/Header2";
import Footer from "./components/footer/footer.jsx";

import Main from "./components/main/main.jsx";
import Main2 from "./components/main/main2.jsx";
import Main22 from "./components/main/main22.jsx";
import Main3 from "./components/main/main3.jsx";
import Heroo from "./components/hero/Heroo.jsx";
import Login from "./components/login/Login.jsx";
import Register from "./components/Register/Register";
import CategoryCircle from "./components/hero/categorie.jsx";
import ArticleDetail from "./components/main/ArticleDetail.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import Legal from "./pages/Legal";
import Privacy from "./pages/Privacy";

import Profile from "./components/Profil/Profile.jsx";
import ChangePassword from "./components/Profil/ChangePassword.jsx";
import FavoritesPage from "./components/main/FavoritesPage.jsx";
import Panier from "./components/main/Panier.jsx";

import PubliciteList from "./components/gestion_pub/PubliciteList.jsx";
import PubliciteForm from "./components/gestion_pub/PubliciteForm.jsx";
import EmplacementForm from "./components/gestion_pub/EmplacementForm.jsx";
import PubliciteDisplay from "./components/gestion_pub/PubliciteDisplay.jsx";
import Contact from "./pages/Contact.jsx";
import SearchResults from "./pages/SearchResults.jsx";
import Checkout from "./pages/checkout.jsx";
import Commandes from "./pages/commandes.jsx";


const PubliciteWrapper = ({ children }) => {
  const location = useLocation();

  if (location.pathname === '/') {
    return (
      <>
        {children}
      </>
    );
  }

  if (['/category', '/favorites', '/panier', '/articlee'].some(path =>
    location.pathname.startsWith(path))) {
    return (
      <>
        <PubliciteDisplay
          page={location.pathname.split('/')[1]}
          position="haut"
        />
        {children}
      </>
    );
  }

  return children;
};

function App() {
  const [theme, colorMode] = useMode();
  const [favoritesCount, setFavoritesCount] = useState(0);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData) {
      axios.get(`http://localhost/api/get_favorites_count.php?userId=${userData.id}`)
        .then(response => {
          if (response.data.success) {
            setFavoritesCount(response.data.count);
          }
        })
        .catch(error => console.error('Error loading favorites count:', error));
    }
  }, []);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <ErrorBoundary>
            <Header1 favoritesCount={favoritesCount} />
            <Header2 />
            <div style={{ paddingTop: "120px" }}>
              <Routes>
                <Route path="/" element={
                  <>
                    <PubliciteWrapper>
                      <PubliciteDisplay page="accueil" position="haut" />
                      <CategoryCircle />
                      <Main3 />
                      <PubliciteDisplay page="accueil" position="milieu" />
                    </PubliciteWrapper>
                    <Main2 />
                    <PubliciteDisplay page="accueil" position="bas" />
                    <Main updateFavoritesCount={setFavoritesCount} />
                  </>
                } />

                <Route path="/main2" element={
                  <PubliciteWrapper>
                    <Main2 />
                  </PubliciteWrapper>
                } />
                <Route path="/reset-password" element={
                  <PubliciteWrapper>
                    <ResetPasswordScreen />
                  </PubliciteWrapper>
                } />
                <Route path="/main22" element={
                  <PubliciteWrapper>
                    <Main22 />
                  </PubliciteWrapper>
                } />
                <Route path="/orders" element={
                  <PubliciteWrapper>
                    <Commandes />
                  </PubliciteWrapper>
                } />

                <Route path="/articlee/:id" element={
                  <PubliciteWrapper>
                    <ArticleDetail />
                  </PubliciteWrapper>
                } />

                <Route path="/category/:id" element={
                  <PubliciteWrapper>
                    <CategoryPage />
                  </PubliciteWrapper>
                } />

                <Route path="/how-it-works" element={
                  <PubliciteWrapper>
                    <HowItWorks />
                  </PubliciteWrapper>
                } />

                <Route path="/about" element={
                  <PubliciteWrapper>
                    <About />
                  </PubliciteWrapper>
                } />

                <Route path="/faq" element={
                  <PubliciteWrapper>
                    <FAQ />
                  </PubliciteWrapper>
                } />

                <Route path="/legal" element={
                  <PubliciteWrapper>
                    <Legal />
                  </PubliciteWrapper>
                } />

                <Route path="/privacy" element={
                  <PubliciteWrapper>
                    <Privacy />
                  </PubliciteWrapper>
                } />

                <Route path="/mon-profil" element={
                  <PubliciteWrapper>
                    <Profile />
                  </PubliciteWrapper>
                } />

                <Route path="/modifierpassword" element={
                  <PubliciteWrapper>
                    <ChangePassword />
                  </PubliciteWrapper>
                } />

                <Route path="/favorites" element={
                  <PubliciteWrapper>
                    <FavoritesPage updateFavoritesCount={setFavoritesCount} />
                  </PubliciteWrapper>
                } />

                <Route path="/panier" element={
                  <PubliciteWrapper>
                    <Panier />
                  </PubliciteWrapper>
                } />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/publicites" element={<PubliciteList />} />
                <Route path="/publicite/ajouter" element={<PubliciteForm />} />
                <Route path="/publicite/modifier/:id" element={<PubliciteForm />} />
                <Route path="/publicite/emplacements/:publiciteId" element={<EmplacementForm />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/search-results" element={<SearchResults />} />
                <Route path="/checkout" element={<Checkout />} />
              </Routes>
              <Footer />
            </div>
            <ToastContainer position="top-right" autoClose={3000} />
          </ErrorBoundary>
        </Router>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;