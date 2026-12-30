package com.staffora.campusops;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

public final class LabBatchBalancer {
    public record LabBatch(String batchId, int enrolled, int capacity) {
        int freeSeats() { return capacity - enrolled; }
    }

    public Optional<String> pickBatch(List<LabBatch> batches) {
        if (batches == null) return Optional.empty();
        return batches.stream()
            .filter(b -> b.freeSeats() > 0)
            .max(Comparator.comparingInt(LabBatch::freeSeats).thenComparing(LabBatch::batchId, Comparator.reverseOrder()))
            .map(LabBatch::batchId);
    }
}
