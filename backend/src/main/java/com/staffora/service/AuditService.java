package com.staffora.service;

import com.staffora.domain.entity.AuditLog;
import com.staffora.domain.entity.User;
import com.staffora.dto.DashboardDtos.AuditLogResponse;
import com.staffora.repository.AuditLogRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public void log(User actor, String action, String entityType, String entityId, String details) {
        AuditLog entry = new AuditLog();
        entry.setActorUser(actor);
        entry.setActorEmail(actor != null ? actor.getEmail() : "system@staffora.local");
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setDetails(details);
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getRecentLogs() {
        return auditLogRepository.findTop50ByOrderByCreatedAtDesc().stream()
            .map(a -> new AuditLogResponse(
                a.getId(), a.getActorEmail(), a.getAction(),
                a.getEntityType(), a.getEntityId(), a.getDetails(), a.getCreatedAt()
            ))
            .toList();
    }
}
