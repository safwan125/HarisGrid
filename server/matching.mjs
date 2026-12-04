import { many, insert } from "./database.mjs";
import { samples } from "./domain.mjs";

const weights = samples.intelligence.weights.balanced;
export async function candidates(db, bookingIds) {
  if (!bookingIds.length) return {};
  const rows = await many(
    db,
    `SELECT b.id AS booking,d.id,d.name,d.trade,d.city,d.rating,d.years,
    coalesce(round((ST_Distance(ad.location,w.current_location,false)/1000)::numeric,2)::float,d.distance) AS distance,
    (SELECT min(CASE ws.proficiency_level WHEN 'expert' THEN 100 WHEN 'advanced' THEN 90 WHEN 'intermediate' THEN 75 ELSE 60 END)
     FROM worker_skills ws JOIN service_required_skills rs ON rs.skill_id=ws.skill_id WHERE rs.service_id=b.service_id AND ws.worker_id=d.id) AS skill_score
    FROM bookings b JOIN addresses ad ON ad.id=b.service_address_id JOIN worker_directory d ON d.society_id=b.society_id JOIN worker_profiles w ON w.user_id=d.id
    WHERE b.id=ANY($1::uuid[]) AND d.verification='approved' AND d.availability='available'
    AND NOT EXISTS (SELECT 1 FROM service_required_skills rs WHERE rs.service_id=b.service_id AND rs.is_mandatory AND NOT EXISTS (
      SELECT 1 FROM worker_skills ws WHERE ws.worker_id=d.id AND ws.skill_id=rs.skill_id AND ws.verification_status='approved'
      AND array_position(ARRAY['beginner','intermediate','advanced','expert'],ws.proficiency_level::text)>=array_position(ARRAY['beginner','intermediate','advanced','expert'],rs.minimum_proficiency::text)))
    AND NOT EXISTS (SELECT 1 FROM booking_assignments a WHERE a.booking_id=b.id AND a.worker_id=d.id AND a.assignment_status='rejected')
    AND NOT EXISTS (SELECT 1 FROM worker_time_off t WHERE t.worker_id=d.id AND tstzrange(t.starts_at,t.ends_at) && tstzrange(b.requested_for,b.requested_for+coalesce(b.estimated_duration_minutes,60)*interval '1 minute'))
    AND NOT EXISTS (SELECT 1 FROM booking_assignments a JOIN bookings other ON other.id=a.booking_id WHERE a.worker_id=d.id AND a.booking_id<>b.id AND a.assignment_status IN ('accepted','in_progress') AND tstzrange(other.requested_for,other.requested_for+coalesce(other.estimated_duration_minutes,60)*interval '1 minute') && tstzrange(b.requested_for,b.requested_for+coalesce(b.estimated_duration_minutes,60)*interval '1 minute'))`,
    [bookingIds],
  );
  const results = {};
  for (const row of rows) {
    const factors = [
      row.skill_score ?? 75,
      100,
      row.distance == null ? 50 : Math.max(0, 100 - row.distance * 5),
      100,
      Math.min(100, row.years * 10),
      row.rating ? row.rating * 20 : 50,
    ];
    const score =
      Math.round(factors.reduce((sum, x, i) => sum + x * weights[i], 0)) / 100;
    (results[row.booking] ??= []).push({ ...row, factors, score });
  }
  for (const list of Object.values(results))
    list.sort(
      (a, b) =>
        b.score - a.score ||
        (a.distance ?? Infinity) - (b.distance ?? Infinity) ||
        a.id.localeCompare(b.id),
    );
  return results;
}
export async function recordMatches(tx, b) {
  const list = (await candidates(tx, [b.id]))[b.id] ?? [];
  const run = await insert(tx, "matching_runs", {
    booking_id: b.id,
    algorithm_version: "cooperative-balanced-v1",
    input_features: JSON.stringify({
      service: b.service_id,
      urgency: b.urgency,
      weights,
      factors: samples.intelligence.factors,
    }),
  });
  for (const [i, w] of list.entries()) {
    const [skill, cert, distance, availability, experience, performance] =
      w.factors;
    await insert(tx, "worker_match_recommendations", {
      matching_run_id: run.id,
      worker_id: w.id,
      skill_score: skill,
      certification_score: cert,
      distance_score: distance,
      availability_score: availability,
      experience_score: experience,
      performance_score: performance,
      total_score: w.score,
      rank_position: i + 1,
      explanation: JSON.stringify({
        distanceKm: w.distance,
        years: w.years,
        rating: w.rating,
        scheduleAvailable: true,
      }),
    });
  }
  return list;
}
