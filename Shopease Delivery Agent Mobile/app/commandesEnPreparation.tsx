import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const CommandesEnPreparation = () => {
  const { agentId, agentName } = useLocalSearchParams();
  const router = useRouter();

  interface Commande {
    id_commande: number;
    email: string;
    ville_livraison: string;
    montant_total: number;
    statut: string;
  }

  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [commandesPreparees, setCommandesPreparees] = useState<Commande[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [section, setSection] = useState<'a_preparer' | 'preparees'>('a_preparer');

  const fetchCommandes = async () => {
    try {
      const response = await axios.get(
        'http://192.168.100.27/api/agent/api.php?action=get_commandes_a_preparer'      );
      setCommandes(response.data as Commande[]);
    } catch (error) {
      console.error('Erreur:', error);
      Alert.alert('Erreur', 'Impossible de charger les commandes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCommandesPreparees = async () => {
    try {
      const response = await axios.get(
        `http://192.168.100.27/api/agent/api.php?action=get_commandes_preparees&id_agent=${agentId}`
      );
      setCommandesPreparees(response.data as Commande[]);
    } catch (error) {
      console.error('Erreur:', error);
      Alert.alert('Erreur', 'Impossible de charger les commandes préparées');
    }
  };

  useEffect(() => {
    fetchCommandes();
    fetchCommandesPreparees();
  }, []);

  const handlePreparerCommande = (idCommande: number): void => {
    router.push({
        pathname: '/detailsCommande',
        params: { 
            idCommande: idCommande,
            agentId: agentId as string
        }
    });
  };
  
  const handleLogout = () => {
    // Ajoutez ici la logique de déconnexion (clear storage, navigation, etc.)
    router.replace('/');
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCommandes();
    fetchCommandesPreparees();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8e44ad" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>
          Bienvenue !
        </Text>
        <Button title="Déconnexion" color="#e74c3c" onPress={handleLogout} />
      </View>

      {/* Switch between sections */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 15 }}>
        <TouchableOpacity
          style={[
            styles.switchButton,
            section === 'a_preparer' && styles.switchButtonActive
          ]}
          onPress={() => setSection('a_preparer')}
        >
          <Text style={[
            styles.switchButtonText,
            section === 'a_preparer' && styles.switchButtonTextActive
          ]}>
            Commandes à préparer
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.switchButton,
            section === 'preparees' && styles.switchButtonActive
          ]}
          onPress={() => setSection('preparees')}
        >
          <Text style={[
            styles.switchButtonText,
            section === 'preparees' && styles.switchButtonTextActive
          ]}>
            Commandes préparées({commandesPreparees.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Commandes en préparation */}
      {section === 'a_preparer' ? (
        <>
          <Text style={styles.title}>Commandes à préparer</Text>
          <FlatList
            data={commandes}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#8e44ad']}
              />
            }
            keyExtractor={(item) => item.id_commande.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.commandeItem}
                onPress={() => handlePreparerCommande(item.id_commande)}
              >
                <Text style={styles.commandeId}>Commande #{item.id_commande}</Text>
                
                <Text>Total: {item.montant_total} MAD</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Aucune commande à préparer</Text>
              </View>
            }
          />
        </>
      ) : (
        <>
          <Text style={styles.title}>
            Commandes préparées ({commandesPreparees.length})
          </Text>
          <FlatList
            data={commandesPreparees}
            keyExtractor={(item) => item.id_commande.toString()}
            renderItem={({ item }) => (
              <View style={styles.commandeItem}>
                <Text style={styles.commandeId}>Commande #{item.id_commande}</Text>
              
                <Text>Total: {item.montant_total} MAD</Text>
                
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Aucune commande préparée</Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
  paddingTop:60,
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5D3A9B',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8e44ad',
    marginBottom: 10,
    marginTop: 20,
  },
  commandeItem: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  commandeId: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#5D3A9B',
    marginBottom: 5,
  },
  statutText: {
    marginTop: 5,
    fontStyle: 'italic',
    color: '#27ae60',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  switchButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#eee',
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  switchButtonActive: {
    backgroundColor: '#8e44ad',
  },
  switchButtonText: {
    color: '#8e44ad',
    fontWeight: 'bold',
  },
  switchButtonTextActive: {
    color: '#fff',
  },
});

export default CommandesEnPreparation;