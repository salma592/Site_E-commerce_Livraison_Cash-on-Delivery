import {
  Container,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper
} from "@mui/material";

export default function HowItWorksPage() {
  const steps = [
    {
      label: "Parcourez nos produits",
      description:
        "Explorez notre collection de vêtements et accessoires pour femmes. Utilisez les filtres pour trouver rapidement ce que vous cherchez."
    },
    {
      label: "Ajoutez au panier",
      description:
        "Ajoutez facilement vos articles préférés à votre panier. Vous pouvez modifier les quantités ou supprimer des articles à tout moment."
    },
    {
      label: "Confirmez votre commande",
      description:
        "Vérifiez les détails de votre panier, remplissez vos informations de livraison, et confirmez votre commande sans besoin de paiement en ligne."
    },
    {
      label: "Livraison rapide",
      description:
        "Votre commande est préparée avec soin et expédiée rapidement. Nous livrons partout au Maroc avec des partenaires fiables."
    },
    {
      label: "Suivi de commande",
      description:
        "Suivez l’état de votre commande depuis votre espace client. Vous serez informée à chaque étape par e-mail ou SMS."
    }
  ];

  return (
    <Box sx={{ backgroundColor: "white", py: 6 }}>
      <Container maxWidth="md">
        <Typography
          variant="h3"
          gutterBottom
          sx={{ fontWeight: "bold", color: "black", textAlign: "center" }}
        >
          Comment ça marche ?
        </Typography>

        <Stepper
          orientation="vertical"
          sx={{
            my: 4,
            "& .MuiStepIcon-root": {
              color: "#d0d0d0" // couleur des cercles inactifs
            },
            "& .MuiStepIcon-root.Mui-active": {
              color: "#848d62" // olive vert pour les cercles actifs
            },
            "& .MuiStepIcon-root.Mui-completed": {
              color: "#848d62" // olive pour les étapes terminées
            }
          }}
        >
          {steps.map((step) => (
            <Step key={step.label} active>
              <StepLabel>
                <Typography variant="h6" sx={{ fontWeight: 600, color: "#848d62" }}>
                  {step.label}
                </Typography>
              </StepLabel>
              <StepContent>
                <Typography paragraph sx={{ color: "black" }}>
                  {step.description}
                </Typography>
              </StepContent>
            </Step>
          ))}
        </Stepper>

        <Paper elevation={1} sx={{ p: 3, mt: 4, backgroundColor: "#faf2e9" }}>
          <Typography variant="body1" sx={{ fontSize: 18, color: "#848d62" }}>
            Chez <strong>SHOPEASE</strong>, chaque étape a été pensée pour vous offrir une expérience
            de shopping fluide, élégante et rassurante – sans stress, ni complications.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}

