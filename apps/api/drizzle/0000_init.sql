CREATE TYPE "public"."mission_tier" AS ENUM('horizon', 'apogee', 'zenith');--> statement-breakpoint
CREATE TYPE "public"."reservation_status" AS ENUM('held', 'confirmed', 'cancelled');--> statement-breakpoint
CREATE TABLE "flights" (
	"id" text PRIMARY KEY NOT NULL,
	"departs_on" date NOT NULL,
	"returns_on" date NOT NULL,
	"seats_total" smallint NOT NULL,
	CONSTRAINT "flights_seats_total_positive" CHECK ("flights"."seats_total" > 0),
	CONSTRAINT "flights_returns_after_departure" CHECK ("flights"."returns_on" > "flights"."departs_on")
);
--> statement-breakpoint
CREATE TABLE "reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"flight_id" text NOT NULL,
	"tier" "mission_tier" NOT NULL,
	"guests" smallint NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"notes" text,
	"total_usd" integer NOT NULL,
	"deposit_usd" integer NOT NULL,
	"status" "reservation_status" DEFAULT 'held' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_reference_unique" UNIQUE("reference"),
	CONSTRAINT "reservations_guests_range" CHECK ("reservations"."guests" between 1 and 2),
	CONSTRAINT "reservations_amounts_positive" CHECK ("reservations"."total_usd" > 0 and "reservations"."deposit_usd" > 0)
);
--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_flight_id_flights_id_fk" FOREIGN KEY ("flight_id") REFERENCES "public"."flights"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "reservations_flight_email_live" ON "reservations" USING btree ("flight_id","email") WHERE "reservations"."status" <> 'cancelled';