import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

// Assurez-vous que le chemin est correct
const logo = require("../assets/logo3.png"); // Ajustez le chemin selon votre structure

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://192.168.100.27/api/loginnn.php", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();
      console.log("Réponse API:", data); // Ajoutez ceci pour déboguer

      if (data.success) {
        if (data.fonction === "Agent") {
          Alert.alert("Succès", "Connexion réussie");
          // Correction ici : accès à l'id dans data.user.id
          if (data.user && data.user.id) {
            router.push({
              pathname: "/commandesEnPreparation",
              params: { agentId: data.user.id.toString() }
            });
          } else {
            Alert.alert("Erreur", "Identifiant agent manquant dans la réponse.");
          }
        } else {
          Alert.alert(
            "Accès refusé",
            "Vous devez être un livreur pour accéder à cette application"
          );
        }
      } else {
        Alert.alert("Erreur", data.message || "Identifiants incorrects");
      }
    } catch (error) {
      console.error("Erreur:", error);
      Alert.alert(
        "Erreur", 
        "Échec de la connexion. Vérifiez votre réseau."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={logo} style={styles.logo} />
      
      <Text style={styles.title}>Veuillez vous connecter!</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Nom d'utilisateur</Text>
        <TextInput
          style={styles.input}
          placeholder="Entrez votre nom d'utilisateur"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.input}
          placeholder="Entrez votre mot de passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <View style={{ alignItems: "flex-end", marginBottom: 10 }}>
        <TouchableOpacity onPress={() => router.push("/resetPassword")}>
          <Text style={{ color: "#8e44ad", fontWeight: "bold" }}>Mot de passe oublié ?</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#8e44ad" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Se connecter</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    
    padding: 25,
    backgroundColor: "#f8f9fa",
    marginTop: 50
  },
  logo: {
    width: 100,
    height: 100,
    alignSelf: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#8e44ad",
    textAlign: "center",
    marginBottom: 30,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: "#5D3A9B",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    height: 50,
    borderColor: "#bdc3c7",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#9b59b6",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});

