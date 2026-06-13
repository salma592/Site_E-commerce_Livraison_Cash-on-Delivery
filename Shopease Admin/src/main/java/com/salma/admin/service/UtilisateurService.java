package com.salma.admin.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.salma.admin.entity.Utilisateur;
import com.salma.admin.repository.UtilisateurRepository;

@Service
public class UtilisateurService {
	@Autowired
    private UtilisateurRepository utilisateurRepository;

    public List<Utilisateur> findAll() {
        return utilisateurRepository.findAll();
    }

    public Utilisateur save(Utilisateur utilisateur) {
        return utilisateurRepository.save(utilisateur);
    }

    public Utilisateur findById(Integer id) {
        return utilisateurRepository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        utilisateurRepository.deleteById(id);
    }

	public boolean existsByEmail(String email) {		
		return utilisateurRepository.existsByEmail(email);	}

	public boolean existsByNomUtilisateur(String nom_utilisateur) {
		return utilisateurRepository.existsByNomUtilisateur(nom_utilisateur);
	}
	public List<Utilisateur> findAllNotDeleted() {
	    return utilisateurRepository.findByIsDeletedFalse(); // ou findByIsDeleted(0)
	}

	public void softDeleteById(Integer id) {
	    Utilisateur utilisateur = utilisateurRepository.findById(id).orElse(null);
	    if (utilisateur != null) {
	        utilisateur.setIsDeleted(1);
	        utilisateurRepository.save(utilisateur);
	    }
	}

	public List<Utilisateur> findAllVerifiedUsers() {
	    return utilisateurRepository.findByVerificationTokenIsNull();
	}

}
