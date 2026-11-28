-- Keep the V2 catalog names consistent with the approved professional labels.
-- Existing successful diagnoses retain their historical role_name_snapshot.

UPDATE assessment_roles
   SET name = CASE id
       WHEN 'backend-dev-jr' THEN 'Backend Developer'
       WHEN 'frontend-dev-jr' THEN 'Frontend Developer'
       WHEN 'fullstack-dev-jr' THEN 'Full Stack Developer'
       WHEN 'qa-jr' THEN 'QA Tester'
       WHEN 'data-analyst-jr' THEN 'Data Analyst'
       WHEN 'cloud-jr' THEN 'Cloud Engineer'
       ELSE name
   END
 WHERE id IN ('backend-dev-jr', 'frontend-dev-jr', 'fullstack-dev-jr', 'qa-jr', 'data-analyst-jr', 'cloud-jr');
