USE bluemoon_sprint1;

CREATE TABLE IF NOT EXISTS residency_records (
    id CHAR(36) PRIMARY KEY,
    resident_id CHAR(36) NOT NULL,
    type ENUM('temporary', 'absent') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(1000) NOT NULL,
    created_by CHAR(36) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    request_id CHAR(36) NOT NULL UNIQUE,
    CONSTRAINT fk_residency_resident
        FOREIGN KEY (resident_id) REFERENCES residents(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_residency_account
        FOREIGN KEY (created_by) REFERENCES accounts(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CHECK (end_date > start_date),
    CHECK (CHAR_LENGTH(TRIM(reason)) > 0),
    INDEX idx_residency_person_dates (resident_id, start_date, end_date),
    INDEX idx_residency_type_dates (type, start_date, end_date),
    INDEX idx_residency_created (resident_id, created_at)
);
