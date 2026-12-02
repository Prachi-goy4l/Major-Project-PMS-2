package com.worksphere.pms.service;

public package com.worksphere.pms.service;

import java.time.Instant;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.worksphere.pms.model.Note;
import com.worksphere.pms.model.Project;
import com.worksphere.pms.repository.NoteRepository;
import com.worksphere.pms.repository.ProjectRepository;
import static com.worksphere.pms.service.JsonUtil.boolValue;
import static com.worksphere.pms.service.JsonUtil.instant;
import static com.worksphere.pms.service.JsonUtil.longValue;
import static com.worksphere.pms.service.JsonUtil.put;
import static com.worksphere.pms.service.JsonUtil.putId;
import static com.worksphere.pms.service.JsonUtil.required;
import static com.worksphere.pms.service.JsonUtil.text;
import static com.worksphere.pms.service.JsonUtil.touch;

@Service
public class NoteHandler extends AbstractJpaHandler<Note> {

    private final NoteRepository notes;
    private final ProjectRepository projects;

    public NoteHandler(ObjectMapper mapper, NoteRepository notes, ProjectRepository projects) {
        super(mapper);
        this.notes = notes;
        this.projects = projects;
    }

    @Override public String name() { return "notes"; }
    @Override protected JpaRepository<Note, Long> repository() { return notes; }
    @Override protected Note newEntity() { return new Note(); }

    @Override
    protected void apply(Note note, ObjectNode json, boolean full) {
        if (touch(json, full, "projectId")) {
            Long projectId = longValue(json, "projectId");
            Project project = projectId == null ? null : projects.findById(projectId).orElse(null);
            if (project == null) {
                throw new IllegalArgumentException("'projectId' must refer to an existing project");
            }
            note.setProject(project);
        }
        if (touch(json, full, "projectName")) note.setProjectName(text(json, "projectName"));
        if (touch(json, full, "title")) note.setTitle(required(json, "title"));
        if (touch(json, full, "content")) note.setContent(required(json, "content"));
        if (touch(json, full, "category")) note.setCategory(text(json, "category"));
        if (touch(json, full, "isPinned")) note.setPinned(boolValue(json, "isPinned"));
        if (touch(json, full, "createdBy")) note.setCreatedBy(longValue(json, "createdBy"));
        if (touch(json, full, "createdByName")) note.setCreatedByName(text(json, "createdByName"));
        if (touch(json, full, "createdAt")) {
            Instant createdAt = instant(json, "createdAt");
            note.setCreatedAt(createdAt != null ? createdAt : (note.getCreatedAt() != null ? note.getCreatedAt() : Instant.now()));
        }
        if (touch(json, full, "updatedAt")) {
            Instant updatedAt = instant(json, "updatedAt");
            note.setUpdatedAt(updatedAt != null ? updatedAt : Instant.now());
        }
    }

    @Override
    protected ObjectNode toJson(Note note) {
        ObjectNode out = newNode();
        putId(out, "id", note.getId());
        putId(out, "projectId", note.getProject() == null ? null : note.getProject().getId());
        put(out, "projectName", note.getProjectName());
        put(out, "title", note.getTitle());
        put(out, "content", note.getContent());
        put(out, "category", note.getCategory());
        out.put("isPinned", note.isPinned());
        putId(out, "createdBy", note.getCreatedBy());
        put(out, "createdByName", note.getCreatedByName());
        put(out, "createdAt", note.getCreatedAt());
        put(out, "updatedAt", note.getUpdatedAt());
        return out;
    }
}
 {
    
}
