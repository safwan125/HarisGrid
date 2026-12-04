ALTER TABLE worker_profiles ADD COLUMN booking_contact varchar(20);
CREATE TABLE booking_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES bookings,
  sender_id uuid NOT NULL REFERENCES users, message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX booking_messages_thread ON booking_messages(booking_id,created_at);
ALTER TABLE private_evidence ADD COLUMN uploaded_at timestamptz NOT NULL DEFAULT now();
