package com.salma.admin.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.salma.admin.entity.Utilisateur;
import com.salma.admin.service.UtilisateurService;

import java.util.List;
@CrossOrigin(origins = { "http://localhost:5174","http://localhost:5173"})
@RestController
@RequestMapping("/api/utilisateurs2")
public class UtilisateurController2 {

    @Autowired
    private UtilisateurService utilisateurService2;

    @GetMapping
    public List<Utilisateur> getAllUsers() {
        return utilisateurService2.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Utilisateur utilisateur) {
        boolean emailExists = utilisateurService2.existsByEmail(utilisateur.getEmail());
        boolean usernameExists = utilisateurService2.existsByNomUtilisateur(utilisateur.getNom_utilisateur());

        if (emailExists) {
            return ResponseEntity.badRequest().body("Email déjà utilisé");
        }

        if (usernameExists) {
            return ResponseEntity.badRequest().body("Nom d'utilisateur déjà utilisé");
        }

        Utilisateur savedUser = utilisateurService2.save(utilisateur);
        return ResponseEntity.ok(savedUser);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Utilisateur> updateUser(@PathVariable Integer id, @RequestBody Utilisateur utilisateur) {
        Utilisateur existingUser = utilisateurService2.findById(id);
        if (existingUser == null) {
            return ResponseEntity.notFound().build();
        }
        utilisateur.setId(id);
        return ResponseEntity.ok(utilisateurService2.save(utilisateur));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Integer id) {
        utilisateurService2.softDeleteById(id);
        return ResponseEntity.noContent().build();
    }
}