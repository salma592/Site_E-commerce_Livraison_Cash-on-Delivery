import { 
  Container, 
  Typography, 
  Box, 
  List, 
  ListItem, 
  ListItemIcon,
  Divider 
} from "@mui/material";
import { 
  FiberManualRecord as BulletIcon,
  Security as SecurityIcon,
  AccountCircle as AccountIcon,
  CreditCard as PaymentIcon,
  Mail as ContactIcon
} from "@mui/icons-material";

export default function PrivacyPage() {
  return (
    <Container maxWidth="md" sx={{ 
      py: 6,
      color: 'black'
    }}>
      {/* Titre principal */}
      <Box sx={{ 
        bgcolor: '#faf2e9', 
        p: 4,
        borderRadius: 2,
        mb: 4,
        borderLeft: '4px solid #848d62'
      }}>
        <Typography 
          variant="h2" 
          gutterBottom 
          sx={{ 
            color: '#848d62',
            fontWeight: 'bold'
          }}
        >
          Politique de Confidentialité
        </Typography>
        <Typography variant="h6">
          Dernière mise à jour : {new Date().toLocaleDateString()}
        </Typography>
      </Box>

      {/* Introduction */}
      <Typography paragraph sx={{ mb: 4 }}>
        Chez ShopEase, votre vie privée est notre priorité. Cette politique détaille comment nous collectons, 
        utilisons et protégeons vos informations personnelles conformément au RGPD et aux lois marocaines.
      </Typography>

      <Divider sx={{ my: 4, borderColor: '#848d62' }} />

      {/* Section 1 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ 
          color: '#848d62',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <SecurityIcon fontSize="large" />
          Collecte des Données
        </Typography>
        
        <List dense>
          {[
            "Informations de compte (nom, email, téléphone)",
            "Adresse de livraison et facturation",
            "Historique des commandes et préférences",
            "Données de paiement sécurisées (cryptées)",
            "Interactions avec notre service client"
          ].map((item, index) => (
            <ListItem key={index} sx={{ alignItems: 'flex-start' }}>
              <ListItemIcon sx={{ minWidth: 32, color: '#848d62' }}>
                <BulletIcon fontSize="small" />
              </ListItemIcon>
              <Typography>{item}</Typography>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Section 2 */}
      <Box sx={{ mb: 4, bgcolor: '#faf2e9', p: 3, borderRadius: 2 }}>
        <Typography variant="h4" sx={{ 
          color: '#848d62',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <AccountIcon fontSize="large" />
          Utilisation des Données
        </Typography>
        
        <Box component="ul" sx={{ pl: 4 }}>
          <Typography component="li" paragraph>
            <strong>Finalités principales :</strong> Traitement des commandes, service client, personnalisation de l'expérience utilisateur
          </Typography>
          <Typography component="li" paragraph>
            <strong>Analytics :</strong> Amélioration de notre plateforme via des statistiques anonymisées
          </Typography>
          <Typography component="li" paragraph>
            <strong>Marketing :</strong> Uniquement avec votre consentement explicite
          </Typography>
        </Box>
      </Box>

      {/* Section 3 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ 
          color: '#848d62',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <PaymentIcon fontSize="large" />
          Sécurité des Données
        </Typography>
        
        <Typography paragraph>
          Nous utilisons des mesures de sécurité avancées :
        </Typography>
        
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2,
          mb: 3
        }}>
          {[
            "Cryptage SSL 256-bit",
            "Paiements sécurisés via CMI",
            "Stockage conforme PCI DSS",
            "Audits de sécurité réguliers"
          ].map((item, index) => (
            <Box key={index} sx={{ 
              bgcolor: 'white',
              p: 2,
              borderRadius: 1,
              border: '1px solid #faf2e9',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <BulletIcon sx={{ color: '#848d62', fontSize: 'small' }} />
              <Typography>{item}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Section 4 */}
      <Box sx={{ 
        bgcolor: '#faf2e9',
        p: 3,
        borderRadius: 2,
        border: '1px dashed #848d62'
      }}>
        <Typography variant="h4" sx={{ 
          color: '#848d62',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <ContactIcon fontSize="large" />
          Vos Droits
        </Typography>
        
        <Typography paragraph>
          Conformément à la loi 09-08 relative à la protection des données personnelles, vous disposez des droits suivants :
        </Typography>
        
        <List>
          {[
            "Droit d'accès à vos données",
            "Droit de rectification",
            "Droit à l'effacement",
            "Droit à la portabilité",
            "Droit d'opposition"
          ].map((item, index) => (
            <ListItem key={index} sx={{ alignItems: 'flex-start' }}>
              <ListItemIcon sx={{ minWidth: 32, color: '#848d62' }}>
                <BulletIcon fontSize="small" />
              </ListItemIcon>
              <Typography fontWeight="bold">{item}</Typography>
            </ListItem>
          ))}
        </List>
        
        <Typography paragraph sx={{ mt: 2 }}>
          Pour exercer ces droits, contactez notre DPO à l'adresse : 
          <Box component="span" sx={{ color: '#848d62', ml: 1 }}>
            dpo@shopease.ma
          </Box>
        </Typography>
      </Box>

      {/* Conclusion */}
      <Typography paragraph sx={{ 
        mt: 4,
        fontStyle: 'italic',
        textAlign: 'center'
      }}>
        Cette politique peut être mise à jour périodiquement. Nous vous invitons à la consulter régulièrement.
      </Typography>
    </Container>
  );
}