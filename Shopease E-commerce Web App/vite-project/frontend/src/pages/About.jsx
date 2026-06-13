import React from 'react';
import { Link } from 'react-router-dom';
const About = () => {
  // Styles avec votre palette de couleurs #848d62 et #dce4d8
  const styles = {
    container: {
      width: '90%',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 20px'
    },
    header: {
      backgroundColor: 'white',
      padding: '25px 0',
      boxShadow: '0 2px 15px rgba(0,0,0,0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    },
    logo: {
      fontSize: '1.8rem',
      fontWeight: 'bold',
      color: '#848d62',
      textDecoration: 'none',
      fontFamily: "'Playfair Display', serif",
      letterSpacing: '1px'
    },
    hero: {
      background: `linear-gradient(rgba(220, 228, 216, 0.9), rgba(220, 228, 216, 0.9)), 
                  url('https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      height: '400px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      marginBottom: '60px'
    },
    heroTitle: {
      fontFamily: "'Playfair Display', serif",
      fontSize: '3.2rem',
      color: '#848d62',
      marginBottom: '20px',
      textShadow: '1px 1px 3px rgba(0,0,0,0.1)'
    },
    heroSubtitle: {
      fontSize: '1.2rem',
      color: '#5a5a5a',
      maxWidth: '700px',
      margin: '0 auto',
      lineHeight: '1.8'
    },
    sectionTitle: {
      fontFamily: "'Playfair Display', serif",
      fontSize: '2.5rem',
      color: '#848d62',
      marginBottom: '30px',
      position: 'relative',
      display: 'inline-block',
      '::after': {
        content: '""',
        position: 'absolute',
        bottom: '-10px',
        left: '0',
        width: '50%',
        height: '3px',
        backgroundColor: '#dce4d8'
      }
    },
    valueCard: {
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '12px',
      boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
      transition: 'all 0.3s ease',
      ':hover': {
        transform: 'translateY(-10px)',
        boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
      }
    },
    teamMember: {
      textAlign: 'center',
      margin: '20px'
    },
    teamImg: {
      width: '180px',
      height: '180px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '5px solid #dce4d8',
      boxShadow: '0 3px 10px rgba(0,0,0,0.1)'
    },
    checkItem: {
      marginBottom: '15px',
      paddingLeft: '30px',
      position: 'relative',
      '::before': {
        content: '"✓"',
        position: 'absolute',
        left: '0',
        color: '#848d62',
        fontWeight: 'bold'
      }
    }
  };

  return (
    <div style={{ fontFamily: "'Montserrat', sans-serif", color: '#333' }}>
    

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.container}>
          <div>
            <h1 style={styles.heroTitle}>Notre Histoire</h1>
            <p style={styles.heroSubtitle}>
              Fondée en 2025, SHOPEASE est née de la rencontre entre passion pour la mode éthique 
              et désir de simplifier l'expérience shopping. Notre engagement : vous offrir des pièces 
              intemporelles qui allient esthétique et durabilité.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section style={{ padding: '80px 0', backgroundColor: '#f8faf7' }}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Notre Mission</h2>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '40px',
            alignItems: 'center'
          }}>
            <div>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '25px' }}>
                Chez SHOPEASE, nous croyons que la mode devrait être :
              </p>
              <ul style={{ listStyleType: 'none', paddingLeft: '0' }}>
                {[
                  "Accessible sans compromis qualité",
                  "Respectueuse de l'environnement",
                  "Adaptée à votre quotidien",
                  "Source de confiance en soi"
                ].map((item, index) => (
                  <li key={index} style={styles.checkItem}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <img 
                src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Équipe SHOPEASE" 
                style={{ 
                  width: '100%',
                  borderRadius: '15px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section style={{ padding: '80px 0' }}>
        <div style={styles.container}>
          <h2 style={{ ...styles.sectionTitle, textAlign: 'center', '::after': { left: '25%' } }}>
            Nos Valeurs
          </h2>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
            marginTop: '50px'
          }}>
            {[
              {
                title: "Éthique",
                description: "Nous sélectionnons des partenaires partageant nos valeurs de production responsable.",
                icon: "♻️"
              },
              {
                title: "Authenticité",
                description: "Des pièces uniques qui célèbrent votre individualité sans suivre les tendances éphémères.",
                icon: "✨"
              },
              {
                title: "Transparence",
                description: "De la provenance des matériaux à notre politique de prix, nous prônons la transparence.",
                icon: "🔍"
              }
            ].map((value, index) => (
              <div key={index} style={styles.valueCard}>
                <div style={{ 
                  fontSize: '2.5rem',
                  marginBottom: '20px',
                  color: '#848d62'
                }}>{value.icon}</div>
                <h3 style={{ 
                  fontSize: '1.5rem',
                  color: '#848d62',
                  marginBottom: '15px'
                }}>{value.title}</h3>
                <p style={{ lineHeight: '1.7', color: '#555' }}>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

     

      {/* CTA Section (dernière section) */}
      <section style={{ 
        padding: '100px 0',
        background: `linear-gradient(135deg, #ffffff 0%, #a3ac7e 100%)`,
        color: 'white',
        textAlign: 'center'
      }}>
        <div style={styles.container}>
          <h2 style={{ 
            fontSize: '2.5rem',
            marginBottom: '20px',
            fontFamily: "'Playfair Display', serif"
          }}>
            Prête à vivre l'expérience SHOPEASE ?
          </h2>
          <p style={{ 
            fontSize: '1.2rem',
            maxWidth: '700px',
            margin: '0 auto 40px',
            lineHeight: '1.7'
          }}>
            Découvrez notre collection soigneusement sélectionnée pour vous.
          </p>
          <Link
            to="/main22"
            style={{
              display: 'inline-block',
              backgroundColor: 'white',
              color: '#848d62',
              padding: '15px 40px',
              borderRadius: '30px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '1.1rem',
              transition: 'all 0.3s ease'
            }}
          >
            Voir la collection
          </Link>
        </div>
      </section>
    </div>
  );
};

export default About;