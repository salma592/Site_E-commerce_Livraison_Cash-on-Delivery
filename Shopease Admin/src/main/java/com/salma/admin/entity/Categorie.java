package com.salma.admin.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data

public class Categorie {
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Integer id_cat  ;
	
	private String description_cat ;
	public int getId_cat() {
		return id_cat;
	}
	public void setId_cat(int id_cat) {
		this.id_cat = id_cat;
	}
	public String getDescription_cat() {
		return description_cat;
	}
	public void setDescription_cat(String description_cat) {
		this.description_cat = description_cat;
	}
	public Categorie(int id_cat, String description_cat) {
		super();
		this.id_cat = id_cat;
		this.description_cat = description_cat;
	}
	public Categorie() {
		super();
	}
	
	

}
