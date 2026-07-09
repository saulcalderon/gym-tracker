# Postgres as source of truth, with a client queue

Session history, Sets, Body Check-ins, and related data live in Postgres — not device-only storage — so progress survives reinstalls and can later support more Trainees. Log Set must still feel instant at the gym: the client queues writes and syncs when the network is available, rather than blocking on a successful round-trip.
