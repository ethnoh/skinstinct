# Injection booking choice

Clients can book `injection-treatment` without choosing a product, or expand the product list and book a specific injection. The introductory treatment is unchanged.

The generic choice is derived from active, bookable injection services. Its price range covers their prices and its reservation uses the longest available duration (currently 60 minutes). It is resolved on the server for availability, public bookings and manual administrator bookings, with the same transaction, conflict protection and price snapshots as specific treatments. The admin appointment selector includes it, while the published price list and treatment image cards keep their individual products.

No catalogue/database migration or customer record rewrite is needed. A booked generic appointment has its own service ID, localized title and range quote, without falsely assigning a specific product.
