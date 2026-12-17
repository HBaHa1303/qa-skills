# Domain Model Example: what does cancelling a booking free up?

**Question:** Which cancellations should we compare to understand why a seat sometimes stays unavailable?

**Initial model.** A booking links a traveller to a seat on a particular departure. The seat map shows availability for that departure, not for the seat across all journeys. A tester reports that when a held booking was cancelled, the seat appeared available on refresh. Perhaps cancellation releases the seat; another possibility is that the hold expired independently.

**Counterexample.** The tester reports a second booking marked Cancelled but its seat still looks occupied. Unlike the first, this booking had been ticketed. Both observations stand. Track the path, not just the last label:

- Held → Cancelled: seat appeared available; time remaining on the hold unknown.
- Held → Ticketed → Cancelled: seat appeared occupied; refresh delay and any new booking unknown.

**Next comparison.** Look for permitted synthetic booking histories on the same departure, with equivalent seat restrictions and no intervening bookings. Compare cancellations before and after ticketing, away from hold expiry. Check the same seat-map view immediately and again after equal intervals. If both become available later, investigate display timing before treating ticketing as decisive. If the difference persists only for ticketed seats, look for an outstanding ticket or another linked record. If the necessary histories are absent, ask the sandbox owner for matching examples.

The observations can guide that choice without establishing a release deadline, a causal mechanism or whether either outcome is correct. Those claims need different evidence.