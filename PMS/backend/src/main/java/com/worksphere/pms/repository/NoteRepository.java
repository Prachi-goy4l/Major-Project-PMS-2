package com.worksphere.pms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.worksphere.pms.model.Note;

public interface NoteRepository extends JpaRepository<Note, Long> {
}
