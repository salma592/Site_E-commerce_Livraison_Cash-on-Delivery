package com.salma.admin.repository;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.salma.admin.entity.Categorie;
@Repository
public interface CategorieRepository extends JpaRepository<Categorie , Integer> {
}
