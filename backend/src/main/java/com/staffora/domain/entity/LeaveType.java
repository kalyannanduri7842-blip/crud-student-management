package com.staffora.domain.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "leave_types")
public class LeaveType extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(name = "default_annual_days", nullable = false)
    private int defaultAnnualDays;

    @Column(length = 255)
    private String description;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getDefaultAnnualDays() { return defaultAnnualDays; }
    public void setDefaultAnnualDays(int defaultAnnualDays) { this.defaultAnnualDays = defaultAnnualDays; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
