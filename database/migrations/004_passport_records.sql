ALTER TABLE worker_profiles ADD COLUMN previous_review_count integer NOT NULL DEFAULT 0;
ALTER TABLE worker_profiles ADD COLUMN previous_rating numeric(3,2) NOT NULL DEFAULT 0;
CREATE TABLE passport_work_history (
  worker_id uuid NOT NULL REFERENCES worker_profiles(user_id),
  source_code text NOT NULL, service text NOT NULL, feedback text NOT NULL,
  rating smallint NOT NULL CHECK(rating BETWEEN 1 AND 5), completed_on date NOT NULL,
  PRIMARY KEY(worker_id,source_code)
);
