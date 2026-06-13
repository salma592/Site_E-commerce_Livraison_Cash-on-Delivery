package com.salma.admin.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.salma.admin.entity.Utilisateur;

import jakarta.transaction.Transactional;

public interface UtilisateurRepository extends JpaRepository<Utilisateur,Integer> {
	 Optional<Utilisateur> findByEmail(String email);

	    @Query("SELECT u FROM Utilisateur u WHERE u.email = :email AND u.mot_de_passe = :password")
	    Optional<Utilisateur> findByEmailAndPassword(@Param("email") String email, @Param("password") String password);

	    Optional<Utilisateur> findById(Long id);

	    @Transactional
	    @Modifying
	    void deleteById(Long id);

	    @Transactional
	    @Modifying
	    void deleteByEmail(String email);

		boolean existsByEmail(String email);

		boolean existsByNomUtilisateur(String nomUtilisateur);
		@Query("SELECT u FROM Utilisateur u WHERE u.isDeleted = 0")
		List<Utilisateur> findByIsDeletedFalse();

		@Query("SELECT u FROM Utilisateur u WHERE u.verificationToken IS NULL OR u.verificationToken = ''")
		List<Utilisateur> findByVerificationTokenIsNull();
}
