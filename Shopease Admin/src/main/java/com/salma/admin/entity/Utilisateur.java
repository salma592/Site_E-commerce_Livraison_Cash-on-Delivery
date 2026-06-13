package com.salma.admin.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "utilisateur")
public class Utilisateur {
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
     
	
    private String nom;
    private String prénom;
    private String adresse;
    private String email;
    private String tel;
    private String fonction;
    private String sexe;
    @Column(name = "nom_utilisateur")
    private String nomUtilisateur;
    private String mot_de_passe;
    @Column(name = "is_deleted")
    private Integer isDeleted = 0; // 0 = non supprimé, 1 = supprimé

    @Column(name = "verification_token")
    private String verificationToken;

    public Integer getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Integer isDeleted) {
        this.isDeleted = isDeleted;
    }

    public String getVerificationToken() {
        return verificationToken;
    }

    public void setVerificationToken(String verificationToken) {
        this.verificationToken = verificationToken;
    }

	public Integer getId() {
		return id;
	}
	public void setId(Integer id) {
		this.id = id;
	}
	public String getNom() {
		return nom;
	}
	public void setNom(String nom) {
		this.nom = nom;
	}
	public String getPrénom() {
		return prénom;
	}
	public void setPrénom(String prénom) {
		this.prénom = prénom;
	}
	public String getEmail() {
		return email;
	}
	public void setEmail(String email) {
		this.email = email;
	}
	public String getMot_de_passe() {
		return mot_de_passe;
	}
	public void setMot_de_passe(String mot_de_passe) {
		this.mot_de_passe = mot_de_passe;
	}
	public Utilisateur(Integer id, String nom, String prénom, String email, String mot_de_passe) {
		super();
		this.id = id;
		
		this.nom = nom;
		this.prénom = prénom;
		this.email = email;
		this.mot_de_passe = mot_de_passe;
	}
	public Utilisateur() {
		super();
	}
	public String getAdresse() {
		return adresse;
	}
	public void setAdresse(String adresse) {
		this.adresse = adresse;
	}
	public String getTel() {
		return tel;
	}
	public void setTel(String tel) {
		this.tel = tel;
	}
	public String getFonction() {
		return fonction;
	}
	public void setFonction(String fonction) {
		this.fonction = fonction;
	}
	public String getNom_utilisateur() {
		return nomUtilisateur;
	}
	public void setNom_utilisateur(String nom_utilisateur) {
		this.nomUtilisateur = nom_utilisateur;
	}
	
	public String getSexe() {
		return sexe;
	}
	public void setSexe(String sexe) {
		this.sexe = sexe;
	}
	

}
