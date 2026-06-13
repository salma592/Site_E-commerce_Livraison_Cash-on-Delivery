import { 
  Container, 
  Typography, 
  Accordion, 
  AccordionSummary, 
  AccordionDetails,
  Box,
  Button 
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useNavigate } from "react-router-dom";

export default function FAQPage() {
  const navigate = useNavigate();
  const faqCategories = [
    {
      title: "Commandes & Paiements",
      questions: [
        {
          question: "Quels sont les modes de paiement acceptés ?",
          answer: "Notre boutique accepte uniquement le paiement en espèces à la livraison."
        },
        {
          question: "Puis-je modifier ma commande après validation ?",
          answer: "Il n'est pas possible de modifier une commande après validation. Cependant, vous pouvez annuler votre commande tant qu'elle n'est pas en préparation."
        },
        {
          question: "Comment suivre ma commande ?",
          answer: "Un email de confirmation de commande vous sera envoyé dès la validation de votre commande."
        }
      ]
    },
    {
      title: "Livraisons",
      questions: [
        {
          question: "Quels sont les délais de livraison ?",
          answer: "La durée de livraison varie selon la ville de destination."
        },
        {
          question: "Quels sont les frais de livraison ?",
          answer: "Le prix de livraison varie d'une ville à l'autre. Des offres spéciales peuvent inclure la livraison gratuite."
        },
        {
          question: "Puis-je choisir l'heure de livraison ?",
          answer: "Notre livreur vous contactera 1h avant pour convenir d'un créneau précis."
        }
      ]
    },
    {
      title: "Retours & Garanties",
      questions: [
        {
          question: "Puis-je retourner un produit ?",
          answer: "Le retour d'une commande peut se faire uniquement au moment de la livraison."
        },
        {
          question: "Quelle est la politique d'échange ?",
          answer: "Nous ne proposons pas de service d'échange."
        },
        {
          question: "Que faire en cas de produit défectueux ?",
          answer: "Contactez-nous immédiatement. Nous organisons l'échange ou le remboursement sous 48h."
        }
      ]
    },
    {
      title: "Compte & Services",
      questions: [
        {
          question: "Comment créer un compte client ?",
          answer: "La création de compte se fait en remplissant le formulaire . Un lien de vérification vous sera envoyé par email pour activer votre compte."
        },
        {
          question: "J'ai oublié mon mot de passe, que faire ?",
          answer: "Pour réinitialiser votre mot de passe, vous devez fournir votre nom d'utilisateur et votre email pour vérifier votre identité. Un nouveau mot de passe vous sera ensuite demandé."
        },
        {
          question: "Comment contacter le service client ?",
          answer: "Pour contacter notre service client, veuillez remplir le formulaire 'Contactez-nous' disponible sur notre page."
        }
      ]
    }
  ];

  return (
    <Container maxWidth="md" sx={{ 
      py: 6,
      minHeight: 'calc(100vh - 64px)'
    }}>
      <Typography variant="h3" gutterBottom sx={{ 
        color: '#848d62',
        fontWeight: 'bold',
        mb: 4,
        textAlign: 'center'
      }}>
        Foire Aux Questions
      </Typography>
      
      {faqCategories.map((category, catIndex) => (
        <Box key={catIndex} sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ 
            color: '#848d62',
            mb: 3,
            pl: 2,
            borderLeft: '4px solid #848d62'
          }}>
            {category.title}
          </Typography>
          
          <Box sx={{ 
            mt: 2,
            '& .MuiAccordion-root': {
              mb: 2,
              boxShadow: 3,
              borderRadius: '8px !important',
              overflow: 'hidden',
              '&:before': { display: 'none' }
            }
          }}>
            {category.questions.map((faq, index) => (
              <Accordion key={`${catIndex}-${index}`}>
                <AccordionSummary 
                  expandIcon={<ExpandMoreIcon sx={{ color: '#848d62' }} />}
                  sx={{
                    bgcolor: '#dce4d8',
                    '&:hover': { bgcolor: '#dce4d8' },
                    '&.Mui-expanded': { bgcolor: '#dce4d8' }
                  }}
                >
                  <Typography fontWeight="bold" sx={{ color: '#333' }}>
                    {faq.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ 
                  bgcolor: 'white',
                  borderTop: '1px solid #f0f0f0'
                }}>
                  <Typography sx={{ color: '#555', lineHeight: 1.6 }}>
                    {faq.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Box>
      ))}

      <Box sx={{ 
        mt: 6,
        p: 3,
        bgcolor: '#dce4d8',
        borderRadius: 2,
        textAlign: 'center'
      }}>
        <Typography variant="h6" sx={{ mb: 2, color: '#000' }}>
          Vous ne trouvez pas réponse à votre question ?
        </Typography>
        <Typography sx={{ mb: 3 }}>
          Notre service client est disponible du lundi au samedi de 9h à 18h
        </Typography>
        <Button 
          variant="contained" 
          sx={{ 
            bgcolor: '#848d62',
            '&:hover': { bgcolor: '#6a7352' },
            px: 4,
            py: 1
          }}
          onClick={() => navigate('/contact')}
        >
          Nous contacter
        </Button>
      </Box>
    </Container>
  );
}
