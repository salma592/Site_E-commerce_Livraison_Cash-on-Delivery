import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Définir les types TypeScript
type Article = {
  id_var: number;
  id_art: number;
  designation_art: string;
  description_art: string;
  couleur: string;
  taille: string;
  quantite: number;
  image_principale: string;
};

type Commande = {
  id_commande: number;
  email: string;
  tel: string;
  adresse_livraison: string;
  ville_livraison: string;
  montant_total: number;
};

type ApiResponse = {
  commande: Commande;
  articles: Article[];
};

const DetailsCommande = () => {
  const { idCommande, agentId } = useLocalSearchParams();
  const idCommandeNum = Number(idCommande);
  const agentIdNum = Number(agentId);
  const [commande, setCommande] = useState<Commande | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get<ApiResponse>(
          `http://192.168.100.27/api/agent/api.php?action=get_details_commande&id_commande=${idCommande}`
        );
        setCommande(response.data.commande);
        setArticles(response.data.articles);
      } catch (error) {
        console.error('Erreur:', error);
        Alert.alert('Erreur', 'Impossible de charger les détails');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [idCommande]);

  const handleValiderPreparation = async () => {
    try {
      const response = await axios.post(
        'http://192.168.100.27/api/agent/api.php?action=valider_preparation',
        {
          id_commande: idCommandeNum,
          id_agent: agentIdNum
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = response.data as { success: boolean; message?: string; error?: string };
      if (data.success) {
        Alert.alert(
          'Succès', 
          data.message || 'Commande validée',
          [
            {
              text: 'OK',
              onPress: () => router.replace({ pathname: '/commandesEnPreparation', params: { agentId, agentName: commande?.email } })
            }
          ]
        );
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Erreur:', error);
      const errorMessage = (error as any).response?.data?.error || 'Impossible de valider la préparation';
      Alert.alert('Erreur', errorMessage);
    }
  };

  // Ajoutez ce handler dans votre composant
  const handleCommencerPreparation = async () => {
    try {
      await axios.post(
        'http://192.168.100.27/api/agent/api.php?action=commencer_preparation',
        {
          id_commande: idCommandeNum,
          id_agent: agentIdNum
        }
      );
      Alert.alert('Préparation commencée');
    } catch (error) {
      console.error('Erreur:', error);
      const errorMessage = (error as any).response?.data?.error || 'Impossible de commencer la préparation';
      Alert.alert('Erreur', errorMessage);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8e44ad" />
      </View>
    );
  }

  if (!commande) {
    return (
      <View style={styles.container}>
        <Text>Commande introuvable</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: '#f8f9fa' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <TouchableOpacity
          onPress={() =>
            router.replace({
              pathname: '/commandesEnPreparation',
              params: { agentId, agentName: commande?.email }
            })
          }
          style={{
            backgroundColor: '#f1e6fa',
            borderRadius: 20,
            padding: 6,
            marginRight: 10,
            elevation: 2,
            shadowColor: '#8e44ad',
            shadowOpacity: 0.2,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
          }}
        >
          <Ionicons name="arrow-back" size={26} color="#8e44ad" />
        </TouchableOpacity>
        <Text style={styles.title}>Détails de la commande #{idCommande}</Text>
      </View>
      
      

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Articles à préparer</Text>
        {articles.map((item) => (
          <View style={styles.articleItem} key={item.id_var}>
            <Image
              source={{ uri: `http://192.168.100.27/api/uploads/${item.image_principale}` }}
              style={styles.articleImage}
            />
            <View style={styles.articleDetails}>
              <Text style={styles.articleName}>{item.designation_art}</Text>
              <Text>Couleur: {item.couleur}</Text>
              <Text>Taille: {item.taille}</Text>
              <Text>Quantité: {item.quantite}</Text>
            </View>
          </View>
        ))}
      </View>
      <TouchableOpacity
        style={[styles.validateButton, { backgroundColor: '#27ae60' }]}
        onPress={handleCommencerPreparation}
      >
        <Text style={styles.validateButtonText}>Commencer la préparation</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.validateButton}
        onPress={handleValiderPreparation}
      >
        <Text style={styles.validateButtonText}>Valider la préparation</Text>
      </TouchableOpacity>

      
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop:0,
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    paddingTop: 30,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#8e44ad',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5D3A9B',
    marginBottom: 10,
  },
  articleItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  articleImage: {
    width: 80,
    height: 80,
    borderRadius: 4,
    marginRight: 10,
  },
  articleDetails: {
    flex: 1,
  },
  articleName: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  validateButton: {
    backgroundColor: '#8e44ad',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  validateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

});

export default DetailsCommande;