package com.salma.admin.service;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.salma.admin.entity.Utilisateur;
import com.salma.admin.repository.UtilisateurRepository;

@Service
public class UtilisateurService2 {
	@Autowired
    private UtilisateurRepository utilisateurRepository2;

    public List<Utilisateur> findAll() {
        return utilisateurRepository2.findAll();
    }

    public Utilisateur save(Utilisateur utilisateur) {
        return utilisateurRepository2.save(utilisateur);
    }

    public Utilisateur findById(Integer id) {
        return utilisateurRepository2.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        utilisateurRepository2.deleteById(id);
    }

	public boolean existsByEmail(String email) {		
		return utilisateurRepository2.existsByEmail(email);	}


	public boolean existsByNomUtilisateur(String nom_utilisateur) {
		return utilisateurRepository2.existsByNomUtilisateur(nom_utilisateur);
	}
	 

	public void softDeleteById(Integer id) {
	    Utilisateur utilisateur = utilisateurRepository2.findById(id).orElse(null);
	    if (utilisateur != null) {
	        utilisateur.setIsDeleted(1);
	        utilisateurRepository2.save(utilisateur);
	    }
	}

}