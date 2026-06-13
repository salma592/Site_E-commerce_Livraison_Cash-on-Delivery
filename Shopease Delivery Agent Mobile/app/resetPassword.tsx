import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import axios from "axios";

export default function ResetPasswordScreen() {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const router = useRouter();

  // Vérification utilisateur/email
  const handleVerify = async () => {
    if (!username || !email) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    try {
      const response = await axios.post(
        "http://192.168.100.27/api/agent/api.php?action=verifier_utilisateur",
        { username, email },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data as { success: boolean; error?: string };
      if (data.success) {
        setStep(2);
      } else {
        Alert.alert("Erreur", data.error || "Utilisateur ou email incorrect.");
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de vérifier l'utilisateur.");
    }
  };

  // Changement du mot de passe
  const handleReset = async () => {
    if (!newPassword || !confirm) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    if (newPassword !== confirm) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
      return;
    }
    try {
      const response = await axios.post(
        "http://192.168.100.27/api/agent/api.php?action=changer_mot_de_passe",
        { username, email, newPassword },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data as { success: boolean; error?: string };
      if (data.success) {
        Alert.alert("Succès", "Mot de passe modifié.", [
          { text: "OK", onPress: () => router.replace("/") }
        ]);
      } else {
        Alert.alert("Erreur", data.error || "Erreur lors du changement.");
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de changer le mot de passe.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Réinitialisation du mot de passe</Text>
      {step === 1 ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Nom d'utilisateur"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TouchableOpacity style={styles.button} onPress={handleVerify}>
            <Text style={styles.buttonText}>Vérifier</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Nouveau mot de passe"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Confirmer le nouveau mot de passe"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
          />
          <TouchableOpacity style={styles.button} onPress={handleReset}>
            <Text style={styles.buttonText}>Changer le mot de passe</Text>
          </TouchableOpacity>
        </>
      )}
      <TouchableOpacity onPress={() => router.replace("/")}>
        <Text style={styles.link}>Retour à la connexion</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 25, backgroundColor: "#f8f9fa", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "bold", color: "#8e44ad", marginBottom: 20, textAlign: "center" },
  input: { height: 50, borderColor: "#bdc3c7", borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, backgroundColor: "#fff", fontSize: 16, marginBottom: 20 },
  button: { backgroundColor: "#9b59b6", padding: 15, borderRadius: 8, alignItems: "center", marginBottom: 15 },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
  link: { color: "#8e44ad", fontWeight: "bold", textAlign: "center" },
});