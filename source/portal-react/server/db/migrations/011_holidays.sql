-- The holidays of an organization, besides Sundays and the national holidays.
CREATE TABLE holidays (tenant TEXT NOT NULL, day TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY (tenant, day));
