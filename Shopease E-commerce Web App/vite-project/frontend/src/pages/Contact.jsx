import React, { useState } from 'react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState({ message: '', isError: false });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('http://localhost/api/contact.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (result.status === 'success') {
        setStatus({ message: result.message, isError: false });
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus({ message: result.message, isError: true });
      }
    } catch (error) {
      setStatus({ message: 'Erreur de connexion au serveur', isError: true });
    }
  };

  return (
    <section style={{ 
      padding: '40px 0',  // Réduit le padding vertical
      backgroundColor: '#f8faf7',
      marginTop: '0'     // Assure qu'il n'y a pas de marge supplémentaire
    }}>
      <div style={{
        width: '90%',
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: 'white',
        padding: '30px',  // Padding interne réduit
        borderRadius: '12px',
        boxShadow: '0 5px 20px rgba(0,0,0,0.05)'
      }}>
        <h2 style={{
          textAlign: 'center',
          color: '#848d62',
          fontFamily: "'Playfair Display', serif",
          fontSize: '2rem',  // Taille de police légèrement réduite
          marginBottom: '20px'  // Marge inférieure réduite
        }}>
          Contactez-nous
        </h2>

        {status.message && (
          <div style={{
            color: status.isError ? 'red' : 'green',
            marginBottom: '15px',  // Marge réduite
            textAlign: 'center'
          }}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '15px'  // Espacement réduit entre les champs
        }}>
          <input 
            type="text" 
            name="name" 
            placeholder="Votre nom" 
            value={formData.name}
            onChange={handleChange}
            required 
            style={inputStyle} 
          />
          <input 
            type="email" 
            name="email" 
            placeholder="Votre adresse email" 
            value={formData.email}
            onChange={handleChange}
            required 
            style={inputStyle} 
          />
          <textarea 
            name="message" 
            rows="5" 
            placeholder="Votre message" 
            value={formData.message}
            onChange={handleChange}
            required 
            style={inputStyle} 
          />
          
          <button 
            type="submit" 
            style={{
              backgroundColor: '#848d62',
              color: 'white',
              border: 'none',
              padding: '12px',  // Padding réduit
              borderRadius: '30px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              ':hover': {
                backgroundColor: '#6a7350'
              }
            }}
          >
            Envoyer le message
          </button>
        </form>
      </div>
    </section>
  );
};

const inputStyle = {
  padding: '12px 15px',  // Padding réduit
  border: '1px solid #dce4d8',
  borderRadius: '8px',
  fontSize: '0.95rem',  // Taille de police légèrement réduite
  fontFamily: "'Montserrat', sans-serif"
};

export default Contact;