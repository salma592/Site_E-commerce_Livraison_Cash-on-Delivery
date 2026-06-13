package com.salma.admin.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import com.salma.admin.entity.Categorie;
import com.salma.admin.service.CategorieService;
import java.util.List;
@CrossOrigin(origins = { "http://localhost:5174","http://localhost:5173"})
@RestController
@RequestMapping("/api")
public class CategorieController {

    @Autowired
    private CategorieService categorieService;

    // Récupérer toutes les catégories
    @GetMapping("/categories")
    public List<Categorie> getAllCategories() {
        return categorieService.getAllCategories();
    }

    // Ajouter une nouvelle catégorie
    @PostMapping("/cat")
    public Categorie postCategorie(@RequestBody Categorie cat) {
        return categorieService.postCategorie(cat);
    }

    // Modifier une catégorie existante
    @PutMapping("/categories/{id_cat}")
    public ResponseEntity<Categorie> updateCategorie(
            @PathVariable("id_cat") Integer id_cat,
            @RequestBody Categorie catDetails) {
        Categorie updatedCategory = categorieService.updateCategorie(id_cat, catDetails);
        return ResponseEntity.ok(updatedCategory);
    }

    // Supprimer une catégorie
    @DeleteMapping("/categories/{id_cat}")
    public ResponseEntity<Void> deleteCategorie(@PathVariable("id_cat") Integer id_cat) {
        categorieService.deleteCategorie(id_cat);
        return ResponseEntity.noContent().build();
    }
}