-- Warehouse integrity checks.

-- 1. No duplicate NCT IDs.
SELECT nct_id, COUNT(*) AS n
FROM studies
GROUP BY nct_id
HAVING COUNT(*) > 1;

-- 2. Every outcome belongs to a study.
SELECT o.outcome_id
FROM outcomes o
LEFT JOIN studies s ON s.nct_id = o.nct_id
WHERE s.nct_id IS NULL;

-- 3. Enrollment is non-negative.
SELECT nct_id, enrollment_count
FROM studies
WHERE enrollment_count < 0;

-- 4. Results date cannot precede completion date.
SELECT nct_id, completion_date, results_first_post_date
FROM studies
WHERE results_first_post_date < completion_date;

-- 5. Synthetic PROM observations are within plausible bounds.
SELECT observation_id, outcome, value
FROM prom_observations
WHERE (outcome = 'COMI' AND (value < 0 OR value > 10))
   OR (outcome = 'PROMIS_PF' AND (value < 10 OR value > 90))
   OR (outcome = 'EQ5D_INDEX' AND (value < -1 OR value > 1));
