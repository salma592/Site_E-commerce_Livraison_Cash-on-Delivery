import { Container, Typography, Box, Paper } from "@mui/material";

export default function LegalPage() {
  return (
    <Box sx={{ backgroundColor: "white", py: 6 }}>
      <Container maxWidth="md">
        <Typography
          variant="h3"
          gutterBottom
          sx={{ fontWeight: "bold", color: "black", textAlign: "center" }}
        >
          Mentions Légales
        </Typography>

        <Paper elevation={1} sx={{ backgroundColor: "white", p: 4, mt: 4 }}>
          {/* ÉDITEUR */}
          <Typography variant="h5" sx={{ mt: 2, mb: 1, color: "#848d62" }}>
            Éditeur du site
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            Le site <strong>ShopEase.ma</strong> est édité par la société <strong>ShopEase SARL</strong>,
            société à responsabilité limitée au capital de 100 000 MAD, immatriculée au Registre du Commerce de Fès sous le numéro RC 123456.
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            <strong>Siège social :</strong> Rue Hassan II, Fès, Maroc<br />
            <strong>Téléphone :</strong> +212 123 456 789<br />
            <strong>Email :</strong> contact@shopease.ma<br />
            <strong>Directrice de publication :</strong> Salma B.
          </Typography>

          {/* HÉBERGEMENT */}
          <Typography variant="h5" sx={{ mt: 4, mb: 1, color: "#848d62" }}>
            Hébergement
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            Le site est hébergé par <strong>OVH Cloud</strong>, dont le siège social est situé :
            2 Rue Kellermann, 59100 Roubaix, France. Pour plus d'informations : www.ovhcloud.com
          </Typography>

          {/* DONNÉES PERSONNELLES */}
          <Typography variant="h5" sx={{ mt: 4, mb: 1, color: "#848d62" }}>
            Données personnelles
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            Conformément à la loi n°09-08 relative à la protection des données à caractère personnel,
            l’utilisateur dispose d’un droit d’accès, de rectification, d’opposition et de suppression des données le concernant.
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            Pour exercer ces droits, vous pouvez nous contacter à l’adresse : <strong>privacy@shopease.ma</strong>.
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            Le site ShopEase a fait l’objet d’une déclaration auprès de la CNDP sous le numéro : <strong>XXXX</strong>.
          </Typography>

          {/* PROPRIÉTÉ INTELLECTUELLE */}
          <Typography variant="h5" sx={{ mt: 4, mb: 1, color: "#848d62" }}>
            Propriété intellectuelle
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            L'ensemble du contenu du site (textes, images, logos, vidéos, icônes, sons, etc.)
            est la propriété exclusive de ShopEase ou de ses partenaires, et est protégé par les lois marocaines et internationales.
            Toute reproduction ou représentation, totale ou partielle, sans autorisation écrite préalable, est strictement interdite.
          </Typography>

          {/* RESPONSABILITÉ */}
          <Typography variant="h5" sx={{ mt: 4, mb: 1, color: "#848d62" }}>
            Responsabilité
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            ShopEase s’efforce d’assurer au mieux l’exactitude des informations diffusées sur son site.
            Toutefois, la responsabilité de ShopEase ne saurait être engagée en cas d’erreurs ou omissions involontaires.
          </Typography>

          {/* CONTACT */}
          <Typography variant="h5" sx={{ mt: 4, mb: 1, color: "#848d62" }}>
            Contact
          </Typography>
          <Typography paragraph sx={{ color: "black" }}>
            Pour toute question concernant ces mentions légales, veuillez nous contacter à :
            <strong> legal@shopease.ma</strong>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
