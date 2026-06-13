package com.salma.admin.service ;
import java.util.List;

import org.springframework.stereotype.Service;

import com.salma.admin.entity.Categorie;
import com.salma.admin.repository.CategorieRepository;

@Service
public class CategorieService {

    private final CategorieRepository categorieRepository;

    public CategorieService(CategorieRepository categorieRepository) {
        this.categorieRepository = categorieRepository;
    }

    // Récupérer toutes les catégories
    public List<Categorie> getAllCategories() {
        return categorieRepository.findAll();
    }

    // Ajouter une nouvelle catégorie
    public Categorie postCategorie(Categorie cat) {
        return categorieRepository.save(cat);
    }

    // Modifier une catégorie existante
    public Categorie updateCategorie(Integer id_cat, Categorie catDetails) {
        Categorie existingCat = categorieRepository.findById(id_cat)
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée avec l'id : " + id_cat));
        existingCat.setDescription_cat(catDetails.getDescription_cat());
        return categorieRepository.save(existingCat);
    }

    // Supprimer une catégorie
    public void deleteCategorie(Integer id_cat) {
        if (!categorieRepository.existsById(id_cat)) {
            throw new RuntimeException("Catégorie non trouvée avec l'id : " + id_cat);
        }
        categorieRepository.deleteById(id_cat);
    }
}